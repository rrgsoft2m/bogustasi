import {useState} from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkPlus,
  Check,
  CheckCircle2,
  ChevronLeft,
  Info,
} from 'lucide-react';
import type {BranchMarker, BranchStatus, TreeAnalysis} from '../types';
import {SafeImage} from './BrandMark';

interface AnalysisResultViewProps {
  analysis: TreeAnalysis;
  onBack: () => void;
  onContinueToPruning: () => void;
  onSaveToOrchard: (analysis: TreeAnalysis) => void;
}

const STATUS_META: Record<
  BranchStatus,
  {label: string; dotClass: string; ringClass: string; bgSoft: string; textClass: string}
> = {
  keep: {
    label: 'Saqlash kerak',
    dotClass: 'bg-[#22C55E]',
    ringClass: 'ring-[#22C55E]/35',
    bgSoft: 'bg-[#EFFAF2] border-[#B4E6C4]',
    textClass: 'text-[#127036]',
  },
  check: {
    label: 'Tekshirish kerak',
    dotClass: 'bg-[#F59E0B]',
    ringClass: 'ring-[#F59E0B]/35',
    bgSoft: 'bg-[#FFFBEB] border-[#FDE68A]',
    textClass: 'text-[#92400E]',
  },
  prune: {
    label: 'Kesish tavsiya etiladi',
    dotClass: 'bg-[#EF4444]',
    ringClass: 'ring-[#EF4444]/35',
    bgSoft: 'bg-[#FFF7ED] border-[#FED7AA]',
    textClass: 'text-[#C2410C]',
  },
};

export function AnalysisResultView({
  analysis,
  onBack,
  onContinueToPruning,
  onSaveToOrchard,
}: AnalysisResultViewProps) {
  const defaultMarker =
    analysis.markers.find((m) => m.status === 'prune') || analysis.markers[0];
  const [selectedId, setSelectedId] = useState<string>(defaultMarker?.id || '');
  const [saved, setSaved] = useState(false);

  const selectedMarker: BranchMarker | undefined =
    analysis.markers.find((m) => m.id === selectedId) || defaultMarker;
  const activeStyle = STATUS_META[selectedMarker?.status || 'prune'];

  const handleSave = () => {
    if (saved) return;
    onSaveToOrchard(analysis);
    setSaved(true);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-4 pb-8 sm:px-6 lg:px-8 lg:py-8">
      {/* Header */}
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
              Tahlil natijasi
            </h1>
            <p className="text-xs text-[#54705E]">
              {analysis.species} · {analysis.estimatedAge} · {analysis.analyzedAt}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saved}
          className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            saved
              ? 'bg-[#EFFAF2] text-[#127036]'
              : 'border border-[#112418]/10 bg-white text-[#1E3B28] hover:bg-[#EFFAF2]'
          }`}
        >
          {saved ? <Check className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
          <span>{saved ? 'Saqlandi' : 'Bog‘ga saqlash'}</span>
        </button>
      </header>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:mt-7 lg:grid-cols-12 lg:gap-7 lg:items-start">
        {/* Annotated Tree Photo */}
        <div className="overflow-hidden rounded-3xl border border-[#112418]/[0.08] bg-white p-2 shadow-sm lg:col-span-7">
          <div className="relative aspect-[4/4] w-full overflow-hidden rounded-[20px] bg-[#EBF4EC] sm:aspect-[4/3] lg:aspect-[4/4]">
            <SafeImage
              src={analysis.imageUrl}
              alt={`${analysis.species} tahlil surati`}
              className="h-full w-full object-cover"
            />
            {analysis.markers.map((marker) => {
              const style = STATUS_META[marker.status];
              const isSelected = marker.id === selectedMarker?.id;
              return (
                <button
                  key={marker.id}
                  type="button"
                  onClick={() => setSelectedId(marker.id)}
                  aria-label={`${style.label}: ${marker.title}`}
                  style={{left: `${marker.x}%`, top: `${marker.y}%`}}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    isSelected ? 'z-20 scale-125' : 'z-10 hover:scale-110'
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-full border-2 border-white shadow-md ${style.dotClass} ${
                      isSelected ? `ring-4 ${style.ringClass}` : ''
                    }`}
                  />
                </button>
              );
            })}
          </div>
          <p className="px-2 pt-2.5 pb-1 text-center text-xs text-[#54705E]">
            Batafsil izoh uchun rasm ustidagi nuqtalardan birini bosing
          </p>
        </div>

        {/* Findings & Actions Column */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Summary */}
          {analysis.summary && (
            <div className="rounded-3xl border border-[#112418]/[0.07] bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold text-[#158D43]">{analysis.healthLabel}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#2D4736]">{analysis.summary}</p>
            </div>
          )}

          {/* Active Branch Callout Card */}
          <div className={`rounded-3xl border p-5 ${activeStyle.bgSoft}`}>
            <div className="flex items-start gap-3">
              {selectedMarker?.status === 'keep' ? (
                <CheckCircle2 className={`mt-0.5 h-5 w-5 shrink-0 ${activeStyle.textClass}`} />
              ) : selectedMarker?.status === 'check' ? (
                <Info className={`mt-0.5 h-5 w-5 shrink-0 ${activeStyle.textClass}`} />
              ) : (
                <AlertTriangle className={`mt-0.5 h-5 w-5 shrink-0 ${activeStyle.textClass}`} />
              )}
              <div className="min-w-0">
                <p className={`font-display text-base font-bold ${activeStyle.textClass}`}>
                  {selectedMarker?.title || analysis.primaryWarningTitle}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#3F4A42]">
                  {selectedMarker?.reason || analysis.primaryWarningText}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Legend List */}
          <div className="rounded-3xl border border-[#112418]/[0.07] bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold text-[#54705E]">Shox ko‘rsatkichlari</p>
            <div className="mt-3 flex flex-col gap-2.5">
              {(['keep', 'check', 'prune'] as BranchStatus[]).map((statusKey) => {
                const count = analysis.markers.filter((m) => m.status === statusKey).length;
                const firstOfStatus = analysis.markers.find((m) => m.status === statusKey);
                const meta = STATUS_META[statusKey];
                return (
                  <button
                    key={statusKey}
                    type="button"
                    disabled={!firstOfStatus}
                    onClick={() => firstOfStatus && setSelectedId(firstOfStatus.id)}
                    className={`flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                      selectedMarker?.status === statusKey
                        ? 'bg-[#F4F8F4] font-semibold text-[#0F2A1A]'
                        : 'text-[#314D3B] hover:bg-[#F7FBF8]'
                    } disabled:opacity-50`}
                  >
                    <span className="flex items-center gap-3">
                      <span className={`h-3.5 w-3.5 rounded-full ${meta.dotClass}`} />
                      <span>{meta.label}</span>
                    </span>
                    <span className="tabular-nums text-xs font-semibold text-[#678270]">
                      {count} ta
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onContinueToPruning}
            className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#158D43] px-6 text-base font-semibold text-white shadow-md shadow-[#158D43]/20 transition-all hover:bg-[#127036] active:scale-[0.99]"
          >
            <span>Davom etish</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
