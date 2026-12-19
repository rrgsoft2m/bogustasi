import {GoogleGenAI} from '@google/genai';

export interface VercelLikeRequest {
  method?: string;
  body?: unknown;
}

export interface VercelLikeResponse {
  status: (code: number) => VercelLikeResponse;
  json: (payload: unknown) => unknown;
  setHeader: (name: string, value: string) => void;
  end: () => unknown;
}

function getAiClient() {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
  });
}

export function parseJsonBody<T>(raw: unknown): T {
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as T;
    } catch {
      return {} as T;
    }
  }
  if (raw && typeof raw === 'object') {
    return raw as T;
  }
  return {} as T;
}

export function extractBase64Data(raw: string): {mimeType: string; data: string} {
  const trimmed = raw.trim();
  const dataUrlMatch = /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/.exec(trimmed);
  if (dataUrlMatch) {
    return {mimeType: dataUrlMatch[1], data: dataUrlMatch[2]};
  }
  return {mimeType: 'image/jpeg', data: trimmed};
}

export function getFriendlyApiError(err: unknown): {status: number; message: string} {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('api key')) {
    return {
      status: 401,
      message: 'API kalit topilmadi yoki noto‘g‘ri. Vercel Environment Variables bo‘limida GEMINI_API_KEY ni tekshiring.',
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

export async function analyzeTreeCore(body: {
  imageBase64?: string;
  mimeType?: string;
  treeHint?: string;
}): Promise<{status: number; payload: Record<string, unknown>}> {
  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      payload: {
        error: 'GEMINI_API_KEY sozlanmagan. Iltimos, Vercel loyiha sozlamalarida (Environment Variables) GEMINI_API_KEY ni qo‘shing.',
      },
    };
  }

  if (!body.imageBase64 || typeof body.imageBase64 !== 'string') {
    return {
      status: 400,
      payload: {error: 'Tahlil qilish uchun daraxt rasmi yuborilmadi.'},
    };
  }

  try {
    const ai = getAiClient();
    const parsed = extractBase64Data(body.imageBase64);
    const finalMime = body.mimeType && body.mimeType.startsWith('image/') ? body.mimeType : parsed.mimeType;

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
          text: `Ushbu daraxt rasmini butash va parvarish bo‘yicha tahlil qiling.${body.treeHint ? ` Foydalanuvchi taxmini: ${body.treeHint}.` : ''} Quyidagi JSON tuzilmasida javob bering: daraxt turi, taxminiy yoshi, sog‘liq holati (Yaxshi / E’tibor kerak / Shoshilinch parvarish), qisqa xulosa, 4-5 ta shox nuqtasi (keep/check/prune), hamda 3-4 ta aniq butash maslahati.`,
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
      return {status: 502, payload: {error: 'AI bo‘sh javob qaytardi. Qayta urinib ko‘ring.'}};
    }

    return {status: 200, payload: {analysis: JSON.parse(rawText)}};
  } catch (err) {
    console.error('Analyze tree error:', err);
    const {status, message} = getFriendlyApiError(err);
    return {status, payload: {error: message}};
  }
}

export async function verifyPruningCore(body: {
  beforeBase64?: string;
  beforeMimeType?: string;
  afterBase64?: string;
  afterMimeType?: string;
  species?: string;
}): Promise<{status: number; payload: Record<string, unknown>}> {
  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      payload: {
        error: 'GEMINI_API_KEY sozlanmagan. Iltimos, Vercel loyiha sozlamalarida (Environment Variables) GEMINI_API_KEY ni qo‘shing.',
      },
    };
  }

  if (!body.beforeBase64 || !body.afterBase64) {
    return {status: 400, payload: {error: 'Oldin va Keyin suratlari kerak.'}};
  }

  try {
    const ai = getAiClient();
    const before = extractBase64Data(body.beforeBase64);
    const after = extractBase64Data(body.afterBase64);

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'Siz o‘zbek bog‘dorchilik mutaxassisisiz. Oldin va keyin olingan daraxt suratlarini solishtirib, butash sifati, yorug‘lik o‘tishi va keyingi parvarish haqida qisqa, tushunarli o‘zbek tilida xulosa bering.',
      input: [
        {
          type: 'image',
          mime_type:
            body.beforeMimeType && body.beforeMimeType.startsWith('image/')
              ? body.beforeMimeType
              : before.mimeType,
          data: before.data,
        },
        {
          type: 'image',
          mime_type:
            body.afterMimeType && body.afterMimeType.startsWith('image/')
              ? body.afterMimeType
              : after.mimeType,
          data: after.data,
        },
        {
          type: 'text',
          text: `Birinchi rasm — butashdan OLDIN, ikkinchi rasm — butashdan KEYIN (${body.species || 'mevali daraxt'}). Natijani JSON shaklida baholang.`,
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
      return {status: 502, payload: {error: 'AI bo‘sh javob qaytardi.'}};
    }
    return {status: 200, payload: {verification: JSON.parse(rawText)}};
  } catch (err) {
    console.error('Verify pruning error:', err);
    const {status, message} = getFriendlyApiError(err);
    return {status, payload: {error: message}};
  }
}

export async function askAgronomistCore(body: {
  question?: string;
  context?: string;
}): Promise<{status: number; payload: Record<string, unknown>}> {
  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      payload: {
        error: 'GEMINI_API_KEY sozlanmagan. Iltimos, Vercel loyiha sozlamalarida (Environment Variables) GEMINI_API_KEY ni qo‘shing.',
      },
    };
  }

  if (!body.question || !body.question.trim()) {
    return {status: 400, payload: {error: 'Iltimos, savolingizni kiriting.'}};
  }

  try {
    const ai = getAiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'Siz "Bog‘ Ustasi AI" ilovasining tajribali bog‘bon-agronomisiz. O‘zbekiston iqlimi va mevali daraxtlari (shaftoli, olma, nok, o‘rik, gilos, uzum, anor) bo‘yicha aniq, amaliy va qisqa maslahatlar bering. Faqat to‘g‘ri o‘zbek tilida (lotin alifbosi) yozing. Javob 3-5 ta qisqa band yoki 2 ta ravon xatboshidan oshmasin.',
      input: body.context ? `Kontekst: ${body.context}\n\nSavol: ${body.question.trim()}` : body.question.trim(),
      generation_config: {thinking_level: 'low'},
    });

    const answer = interaction.output_text?.trim();
    if (!answer) {
      return {status: 502, payload: {error: 'Javob olib bo‘lmadi.'}};
    }
    return {status: 200, payload: {answer}};
  } catch (err) {
    console.error('Ask agronomist error:', err);
    const {status, message} = getFriendlyApiError(err);
    return {status, payload: {error: message}};
  }
}
