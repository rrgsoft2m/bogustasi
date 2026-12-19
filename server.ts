import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
});

function extractBase64Data(raw: string): {mimeType: string; data: string} {
  const trimmed = raw.trim();
  const dataUrlMatch = /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/.exec(trimmed);
  if (dataUrlMatch) {
    return {mimeType: dataUrlMatch[1], data: dataUrlMatch[2]};
  }
  return {mimeType: 'image/jpeg', data: trimmed};
}

function getFriendlyApiError(err: unknown): {status: number; message: string} {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('api key')) {
    return {
      status: 401,
      message: 'API kalit topilmadi yoki noto‘g‘ri. Sozlamalar > Secrets bo‘limini tekshiring.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('quota') || lower.includes('429')) {
    return {
      status: 429,
      message: 'So‘rovlar limiti vaqtincha tugadi. Birozdan so‘ng qayta urinib ko‘ring.',
    };
  }
  return {
    status: 500,
    message: 'AI tahlilida xatolik yuz berdi. Qayta urinib ko‘ring.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '18mb'}));

  app.get('/api/health', (_req, res) => {
    res.json({ok: true});
  });

  // Real Gemini Vision analysis for fruit tree scanning
  app.post('/api/analyze-tree', async (req, res) => {
    try {
      const {imageBase64, mimeType, treeHint} = req.body as {
        imageBase64?: string;
        mimeType?: string;
        treeHint?: string;
      };

      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY sozlanmagan. Iltimos, Settings > Secrets bo‘limida API kalitni tekshiring.',
        });
      }

      if (!imageBase64 || typeof imageBase64 !== 'string') {
        return res.status(400).json({error: 'Tahlil qilish uchun daraxt rasmi yuborilmadi.'});
      }

      const parsed = extractBase64Data(imageBase64);
      const finalMime = mimeType && mimeType.startsWith('image/') ? mimeType : parsed.mimeType;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'Siz tajribali o‘zbek bog‘boni va agronomisiz. Foydalanuvchi yuborgan mevali daraxt suratini diqqat bilan tahlil qiling va faqat tabiiy, aniq o‘zbek tilida (lotin alifbosida) javob bering. Agar rasmda mevali daraxt emas, balki boshqa narsa bo‘lsa ham, samimiy tushuntiring va eng yaqin maslahat bering. Marker koordinatalari (x, y) 12 dan 88 gacha bo‘lgan foizlarda daraxt shoxlari joylashgan nuqtalarga to‘g‘ri kelsin.',
        input: [
          {
            type: 'image',
            mime_type: finalMime,
            data: parsed.data,
          },
          {
            type: 'text',
            text: `Ushbu daraxt rasmini butash va parvarish bo‘yicha tahlil qiling.${treeHint ? ` Foydalanuvchi taxmini: ${treeHint}.` : ''} Quyidagi JSON tuzilmasida javob bering: daraxt turi, taxminiy yoshi, sog‘liq holati (Yaxshi / E’tibor kerak / Shoshilinch parvarish), qisqa xulosa, 4-5 ta shox nuqtasi (keep/check/prune), hamda 3-4 ta aniq butash maslahati.`,
          },
        ],
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              species: {type: 'string', description: 'Daraxt turi, masalan: Shaftoli daraxti'},
              estimatedAge: {type: 'string', description: 'Taxminiy yoshi, masalan: 5 yosh'},
              healthLabel: {type: 'string', description: 'Holat: Yaxshi, E’tibor kerak yoki Parvarish zarur'},
              summary: {type: 'string', description: '1-2 gapli qisqa xulosa'},
              primaryWarningTitle: {type: 'string', description: 'Asosiy tavsiya sarlavhasi'},
              primaryWarningText: {type: 'string', description: 'Asosiy tavsiya izohi'},
              recommendedSeason: {type: 'string', description: 'Eng qulay butash mavsumi'},
              markers: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: {type: 'string'},
                    x: {type: 'number', description: 'Rasm bo‘yicha chapdan foiz (15-85)'},
                    y: {type: 'number', description: 'Rasm bo‘yicha tepadan foiz (15-75)'},
                    status: {type: 'string', enum: ['keep', 'check', 'prune']},
                    title: {type: 'string'},
                    reason: {type: 'string'},
                  },
                  required: ['id', 'x', 'y', 'status', 'title', 'reason'],
                },
              },
              pruningSteps: {
                type: 'array',
                items: {type: 'string'},
                description: '3-4 ta qisqa, amaliy butash qadami',
              },
            },
            required: [
              'species',
              'estimatedAge',
              'healthLabel',
              'summary',
              'primaryWarningTitle',
              'primaryWarningText',
              'recommendedSeason',
              'markers',
              'pruningSteps',
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        return res.status(502).json({error: 'AI bo‘sh javob qaytardi. Qayta urinib ko‘ring.'});
      }

      const data = JSON.parse(rawText);
      return res.json({analysis: data});
    } catch (err) {
      console.error('Analyze tree error:', err);
      const {status, message} = getFriendlyApiError(err);
      return res.status(status).json({error: message});
    }
  });

  // Real Gemini Vision verification comparing Before and After pruning photos
  app.post('/api/verify-pruning', async (req, res) => {
    try {
      const {beforeBase64, beforeMimeType, afterBase64, afterMimeType, species} = req.body as {
        beforeBase64?: string;
        beforeMimeType?: string;
        afterBase64?: string;
        afterMimeType?: string;
        species?: string;
      };

      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY sozlanmagan. Iltimos, Settings > Secrets bo‘limida API kalitni tekshiring.',
        });
      }

      if (!beforeBase64 || !afterBase64) {
        return res.status(400).json({error: 'Oldin va Keyin suratlari kerak.'});
      }

      const before = extractBase64Data(beforeBase64);
      const after = extractBase64Data(afterBase64);

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'Siz o‘zbek bog‘dorchilik mutaxassisisiz. Oldin va keyin olingan daraxt suratlarini solishtirib, butash sifati, yorug‘lik o‘tishi va keyingi parvarish haqida qisqa, tushunarli o‘zbek tilida xulosa bering.',
        input: [
          {
            type: 'image',
            mime_type: beforeMimeType && beforeMimeType.startsWith('image/') ? beforeMimeType : before.mimeType,
            data: before.data,
          },
          {
            type: 'image',
            mime_type: afterMimeType && afterMimeType.startsWith('image/') ? afterMimeType : after.mimeType,
            data: after.data,
          },
          {
            type: 'text',
            text: `Birinchi rasm — butashdan OLDIN, ikkinchi rasm — butashdan KEYIN (${species || 'mevali daraxt'}). Natijani JSON shaklida baholang.`,
          },
        ],
        generation_config: {thinking_level: 'low'},
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              passed: {type: 'boolean'},
              verdictTitle: {type: 'string', description: 'Masalan: Butash muvaffaqiyatli!'},
              verdictSummary: {type: 'string', description: '2 gapdan iborat izoh'},
              improvements: {
                type: 'array',
                items: {type: 'string'},
                description: '2-3 ta ijobiy jihat yoki tavsiya',
              },
              nextCheckDays: {type: 'number', description: 'Keyingi tekshiruvgacha kunlar soni'},
            },
            required: ['passed', 'verdictTitle', 'verdictSummary', 'improvements', 'nextCheckDays'],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        return res.status(502).json({error: 'AI bo‘sh javob qaytardi.'});
      }
      return res.json({verification: JSON.parse(rawText)});
    } catch (err) {
      console.error('Verify pruning error:', err);
      const {status, message} = getFriendlyApiError(err);
      return res.status(status).json({error: message});
    }
  });

  // Real Gemini Agronomist Q&A in Uzbek
  app.post('/api/ask-agronomist', async (req, res) => {
    try {
      const {question, context} = req.body as {
        question?: string;
        context?: string;
      };

      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY sozlanmagan. Iltimos, Settings > Secrets bo‘limida API kalitni tekshiring.',
        });
      }

      if (!question || !question.trim()) {
        return res.status(400).json({error: 'Iltimos, savolingizni kiriting.'});
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'Siz "Bog‘ Ustasi AI" ilovasining tajribali bog‘bon-agronomisiz. O‘zbekiston iqlimi va mevali daraxtlari (shaftoli, olma, nok, o‘rik, gilos, uzum, anor) bo‘yicha aniq, amaliy va qisqa maslahatlar bering. Faqat to‘g‘ri o‘zbek tilida (lotin alifbosi) yozing. Javob 3-5 ta qisqa band yoki 2 ta ravon xatboshidan oshmasin.',
        input: context ? `Kontekst: ${context}\n\nSavol: ${question.trim()}` : question.trim(),
        generation_config: {thinking_level: 'low'},
      });

      const answer = interaction.output_text?.trim();
      if (!answer) {
        return res.status(502).json({error: 'Javob olib bo‘lmadi.'});
      }
      return res.json({answer});
    } catch (err) {
      console.error('Ask agronomist error:', err);
      const {status, message} = getFriendlyApiError(err);
      return res.status(status).json({error: message});
    }
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const templatePath = path.resolve(__dirname, 'index.html');
        let html = fs.readFileSync(templatePath, 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({'Content-Type': 'text/html'}).end(html);
      } catch (e) {
        next(e);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bog' Ustasi AI server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
