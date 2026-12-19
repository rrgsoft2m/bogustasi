import {useState} from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronLeft,
  Loader2,
  Send,
  Sprout,
} from 'lucide-react';
import {APP_IMAGES, GRAFTING_METHODS, GRAFTING_VARIETIES} from '../data';
import type {GraftingMethodId} from '../types';
import {SafeImage} from './BrandMark';

interface GraftingViewProps {
  mode: 'form' | 'success';
  onBack: () => void;
  onConfirmGraft: (varietyName: string, methodTitle: string) => void;
  onSuccessDone: () => void;
}

export function GraftingView({
  mode,
  onBack,
  onConfirmGraft,
  onSuccessDone,
}: GraftingViewProps) {
  const [varietyId, setVarietyId] = useState(GRAFTING_VARIETIES[0].id);
  const [methodId, setMethodId] = useState<GraftingMethodId>('kochat');
  const [question, setQuestion] = useState('');
  const [aiTip, setAiTip] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const selectedVariety =
    GRAFTING_VARIETIES.find((v) => v.id === varietyId) || GRAFTING_VARIETIES[0];
  const selectedMethod =
    GRAFTING_METHODS.find((m) => m.id === methodId) || GRAFTING_METHODS[0];

  const askGraftingAi = async () => {
    const q =
      question.trim() ||
      `${selectedVariety.name} uchun ${selectedMethod.title} usulida nimalarga e'tibor berish kerak?`;
    setAiLoading(true);
    setAiError(null);
    try {
      const resp = await fetch('/api/ask-agronomist', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          question: q,
          context: `Payvandlash: ${selectedVariety.name}, shox qalinligi ${selectedVariety.thickness}, mavsum ${selectedVariety.season}, usul: ${selectedMethod.title}.`,
        }),
      });
      const payload = await resp.json();
      if (!resp.ok || !payload.answer) {
        throw new Error(payload.error || 'Maslahat olib bo‘lmadi.');
      }
      setAiTip(payload.answer);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Xatolik yuz berdi.');
    } finally {
      setAiLoading(false);
    }
  };

  if (mode === 'success') {
    return (
      <div className="mx-auto flex min-h-[calc(100dvh-76px)] w-full max-w-2xl flex-col items-center justify-center px-5 py-10 text-center lg:min-h-[100dvh]">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#1DB954] text-white shadow-lg shadow-[#158D43]/25">
          <Check className="h-11 w-11" strokeWidth={3} />
        </div>

        <h1 className="mt-6 font-display text-3xl leading-tight font-bold tracking-tight text-[#0F2A1A]">
          Payvandlash muvaffaqiyatli!
        </h1>
        <p className="mt-2.5 max-w-sm text-[15px] leading-relaxed text-[#4F6B59]">
          Endi <strong className="font-semibold text-[#127036]">14 kun</strong> davomida payvand
          joyini kuzating. Eslatma avtomatik qo‘shildi.
        </p>

        <div className="mt-6 w-full max-w-sm overflow-hidden rounded-3xl border border-[#112418]/[0.08] bg-white p-2 shadow-sm">
          <SafeImage
            src={APP_IMAGES.graftingTape}
            alt="Payvandlangan shox"
            className="aspect-[4/3] w-full rounded-[20px] object-cover"
          />
          <p className="px-2 pt-3 pb-1 text-xs font-medium text-[#54705E]">
            {selectedVariety.name} · {selectedMethod.title}
          </p>
        </div>

        <div className="mt-7 w-full max-w-sm">
          <button
            type="button"
            onClick={onSuccessDone}
            className="flex h-13 w-full items-center justify-center rounded-2xl bg-[#158D43] px-6 text-base font-semibold text-white shadow-md shadow-[#158D43]/20 transition-all hover:bg-[#127036] active:scale-[0.99]"
          >
            Tushunarli
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-4 pb-8 sm:px-6 lg:px-8 lg:py-8">
      <header className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Orqaga"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#112418]/[0.08] bg-white text-[#0F2A1A] transition-colors hover:bg-[#EFFAF2]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-[#0F2A1A] sm:text-2xl">
            Payvandlash
          </h1>
          <p className="text-xs text-[#54705E]">Mos nav va usulni tanlang</p>
        </div>
      </header>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:mt-7 lg:grid-cols-12 lg:gap-7 lg:items-start">
        {/* Left: Variety & Method Selector */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          {/* Selected Variety Card matching screenshot */}
          <div className="rounded-3xl border border-[#112418]/[0.07] bg-white p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <SafeImage
                src={selectedVariety.imageUrl}
                alt={selectedVariety.name}
                className="h-16 w-16 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-bold text-[#0F2A1A]">
                  Mos nav: {selectedVariety.name}
                </p>
                <p className="mt-1 text-xs text-[#54705E] font-mono tabular-nums">
                  Shox qalinligi: {selectedVariety.thickness}
                </p>
                <p className="mt-0.5 text-xs text-[#54705E]">
                  Mavsum: <span className="font-semibold text-[#1E3B28]">{selectedVariety.season}</span>
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {GRAFTING_VARIETIES.map((v) => {
                const active = v.id === varietyId;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVarietyId(v.id)}
                    className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#158D43] text-white'
                        : 'bg-[#F4F8F4] text-[#2B4635] hover:bg-[#E4F4E8]'
                    }`}
                  >
                    {v.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Method Selection Radios */}
          <div className="rounded-3xl border border-[#112418]/[0.07] bg-white p-5 shadow-sm">
            <p className="font-display text-base font-bold text-[#0F2A1A]">Usulini tanlang:</p>
            <div className="mt-3 flex flex-col gap-2.5">
              {GRAFTING_METHODS.map((method) => {
                const active = method.id === methodId;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setMethodId(method.id)}
                    className={`flex min-h-[56px] w-full items-start gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition-colors ${
                      active
                        ? 'border-[#158D43] bg-[#EFFAF2]'
                        : 'border-[#112418]/[0.08] bg-[#F9FCFA] hover:bg-[#EFFAF2]/60'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        active
                          ? 'border-[#158D43] bg-[#158D43] text-white'
                          : 'border-[#A7C0AF] bg-white'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-[15px] font-bold text-[#0F2A1A]">
                          {method.title}
                        </span>
                        <span className="text-xs font-medium text-[#54705E] tabular-nums whitespace-nowrap">
                          {method.duration}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#54705E]">{method.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onConfirmGraft(selectedVariety.name, selectedMethod.title)}
            className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#158D43] px-6 text-base font-semibold text-white shadow-md shadow-[#158D43]/20 transition-all hover:bg-[#127036] active:scale-[0.99]"
          >
            <span>Davom etish</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>

        {/* Right: Step-by-step instructions & AI helper */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-[#112418]/[0.07] bg-white shadow-sm">
            <SafeImage
              src={APP_IMAGES.graftingTape}
              alt="Payvandlash ko‘rinishi"
              className="aspect-[16/9] w-full object-cover"
            />
            <div className="p-5">
              <div className="flex items-center gap-2 text-[#127036]">
                <Sprout className="h-5 w-5" />
                <h2 className="font-display text-lg font-bold text-[#0F2A1A]">
                  {selectedMethod.title} bosqichlari
                </h2>
              </div>
              <ol className="mt-3 flex flex-col gap-2.5 text-sm leading-relaxed text-[#2D4736]">
                {selectedMethod.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EFFAF2] text-xs font-bold text-[#127036] tabular-nums">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Ask AI Agronomist mini-panel */}
          <div className="rounded-3xl border border-[#112418]/[0.07] bg-white p-5 shadow-sm">
            <p className="font-display text-base font-bold text-[#0F2A1A]">
              Agronomdan so‘rash (AI)
            </p>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && askGraftingAi()}
                placeholder={`${selectedVariety.name} bo‘yicha savolingiz...`}
                className="h-11 min-w-0 flex-1 rounded-xl border border-[#112418]/12 bg-[#F7FBF8] px-3.5 text-sm text-[#0F2A1A] placeholder:text-[#7A9182] focus:border-[#158D43] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={askGraftingAi}
                disabled={aiLoading}
                aria-label="Savol yuborish"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#158D43] text-white transition-colors hover:bg-[#127036] disabled:opacity-60"
              >
                {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </div>

            {aiError && (
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#FEF2F2] px-3 py-2.5 text-xs text-[#991B1B]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{aiError}</span>
              </div>
            )}

            {aiTip && (
              <div className="mt-3 rounded-2xl bg-[#EFFAF2] px-4 py-3 text-sm leading-relaxed text-[#1A3B27] whitespace-pre-line">
                {aiTip}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
