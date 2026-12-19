import {useRef, useState} from 'react';
import type {ChangeEvent, PointerEvent as ReactPointerEvent} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronsLeftRight,
  ImagePlus,
  Loader2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {APP_IMAGES, formatUzDate, urlToBase64} from '../data';
import type {PruningVerification, TreeAnalysis} from '../types';
import {SafeImage} from './BrandMark';

interface VerifyResultViewProps {
  analysis: TreeAnalysis;
  onBack: () => void;
  onScanAgain: () => void;
}

export function VerifyResultView({analysis, onBack, onScanAgain}: VerifyResultViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [sliderPos, setSliderPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [afterUrl, setAfterUrl] = useState<string>(APP_IMAGES.prunedTree);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verification, setVerification] = useState<PruningVerification>({
    passed: true,
    verdictTitle: 'Butash muvaffaqiyatli!',
    verdictSummary:
      'Markazdagi soyalovchi shoxlar ochilgan va asosiy skelet shoxlar muvozanatli saqlab qolingan.',
    improvements: [
      'Quyosh nuri daraxt ichkarisiga teng tushmoqda',
      'Asosiy mevali shoxlar butun qoldirilgan',
      '14 kundan keyin kesim joylarini tekshiring',
    ],
    nextCheckDays: 14,
    verifiedAt: formatUzDate(),
    isAiGenerated: false,
  });

  const updateSliderFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const pct = Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100));
    setSliderPos(pct);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSliderFromClientX(e.clientX);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateSliderFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleAfterUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setAfterUrl(String(reader.result || ''));
      setErrorMsg(null);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const runAiCompare = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const before = await urlToBase64(analysis.imageUrl);
      const after = await urlToBase64(afterUrl);
      const resp = await fetch('/api/verify-pruning', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          beforeBase64: before.base64,
          beforeMimeType: before.mimeType,
          afterBase64: after.base64,
          afterMimeType: after.mimeType,
          species: analysis.species,
        }),
      });
      const payload = await resp.json();
      if (!resp.ok || !payload.verification) {
        throw new Error(payload.error || 'Solishtirishda xatolik yuz berdi.');
      }
      setVerification({
        ...payload.verification,
        verifiedAt: formatUzDate(),
        isAiGenerated: true,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Xatolik yuz berdi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-4 pb-8 sm:px-6 lg:px-8 lg:py-8">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleAfterUpload}
        className="hidden"
      />

      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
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
              Natijani tekshirish
            </h1>
            <p className="text-xs text-[#54705E]">Oldin va keyin suratlarni solishtiring</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#112418]/10 bg-white px-3.5 text-xs font-semibold text-[#1E3B28] transition-colors hover:bg-[#EFFAF2] whitespace-nowrap shrink-0"
        >
          <ImagePlus className="h-4 w-4" />
          <span>Keyingi rasm</span>
        </button>
      </header>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:mt-7 lg:grid-cols-12 lg:gap-7 lg:items-start">
        {/* Interactive Before / After Slider */}
        <div className="rounded-3xl border border-[#112418]/[0.07] bg-white p-2 shadow-sm lg:col-span-7">
          <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            role="slider"
            tabIndex={0}
            aria-label="Oldin va keyin solishtirish slayderi"
            aria-valuemin={4}
            aria-valuemax={96}
            aria-valuenow={Math.round(sliderPos)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') setSliderPos((p) => Math.max(4, p - 4));
              if (e.key === 'ArrowRight') setSliderPos((p) => Math.min(96, p + 4));
            }}
            className="relative aspect-[4/4] w-full cursor-ew-resize select-none overflow-hidden rounded-[20px] bg-[#EBF4EC] touch-none sm:aspect-[4/3] lg:aspect-[4/4]"
          >
            {/* Right Layer: Keyin (After) */}
            <SafeImage
              src={afterUrl}
              alt="Butashdan keyin"
              className="pointer-events-none h-full w-full object-cover"
            />

            {/* Left Layer: Oldin (Before), clipped */}
            <div
              className="pointer-events-none absolute inset-0 overflow-hidden"
              style={{clipPath: `inset(0 ${100 - sliderPos}% 0 0)`}}
            >
              <SafeImage
                src={analysis.imageUrl}
                alt="Butashdan oldin"
                className="h-full w-full object-cover"
              />
            </div>

            {/* Labels */}
            <span className="pointer-events-none absolute bottom-4 left-4 rounded-xl bg-black/65 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
              Oldin
            </span>
            <span className="pointer-events-none absolute right-4 bottom-4 rounded-xl bg-[#158D43]/90 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
              Keyin
            </span>

            {/* Vertical Divider & Handle */}
            <div
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
              style={{left: `${sliderPos}%`}}
            >
              <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#158D43] bg-white text-[#158D43] shadow-lg">
                <ChevronsLeftRight className="h-5 w-5" />
              </div>
            </div>
          </div>
        </div>

        {/* Verdict & Controls */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="rounded-3xl border border-[#B4E6C4] bg-[#EFFAF2] p-5">
            <div className="flex items-center gap-2.5 text-[#127036]">
              <CheckCircle2 className="h-6 w-6 shrink-0" />
              <h2 className="font-display text-lg font-bold">{verification.verdictTitle}</h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#224430]">
              {verification.verdictSummary}
            </p>
          </div>

          <div className="rounded-3xl border border-[#112418]/[0.07] bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold text-[#54705E]">Asosiy natijalar</p>
            <ul className="mt-3 flex flex-col gap-2.5">
              {verification.improvements.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-[#1E3B28]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#158D43]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-[#54705E] tabular-nums">
              Keyingi tekshiruv: {verification.nextCheckDays} kundan so‘ng
            </p>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-2xl bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{errorMsg}</p>
            </div>
          )}

          <button
            type="button"
            onClick={runAiCompare}
            disabled={loading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#158D43]/25 bg-[#EFFAF2] px-5 text-sm font-semibold text-[#127036] transition-colors hover:bg-[#DDF5E5] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>AI solishtirmoqda...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>AI bilan solishtirish</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onScanAgain}
            className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#158D43] px-6 text-base font-semibold text-white shadow-md shadow-[#158D43]/20 transition-all hover:bg-[#127036] active:scale-[0.99]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Yana tekshirish</span>
          </button>
        </div>
      </div>
    </div>
  );
}
