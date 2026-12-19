import {useState} from 'react';
import {Check, CheckCircle2, ChevronLeft, Eye} from 'lucide-react';
import {APP_IMAGES} from '../data';
import type {TreeAnalysis} from '../types';
import {SafeImage} from './BrandMark';

interface PruningAdviceViewProps {
  analysis: TreeAnalysis;
  onBack: () => void;
  onVerify: () => void;
  onDone: () => void;
}

export function PruningAdviceView({
  analysis,
  onBack,
  onVerify,
  onDone,
}: PruningAdviceViewProps) {
  const steps =
    analysis.pruningSteps && analysis.pruningSteps.length > 0
      ? analysis.pruningSteps
      : ['Asosiy shoxlarni saqlang', 'Ichki shoxlarni tozalang', 'Kesishni kuzatib boring'];

  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({
    0: true,
    1: false,
    2: false,
  });

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) => ({...prev, [idx]: !prev[idx]}));
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-4 pb-8 sm:px-6 lg:px-8 lg:py-8">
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
            Butash bo‘yicha maslahat
          </h1>
          <p className="text-xs text-[#54705E]">
            {analysis.species} · Tavsiya etilgan mavsum: {analysis.recommendedSeason}
          </p>
        </div>
      </header>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:mt-7 lg:grid-cols-12 lg:gap-7 lg:items-start">
        <div className="overflow-hidden rounded-3xl border border-[#112418]/[0.07] bg-white shadow-sm lg:col-span-6">
          <SafeImage
            src={APP_IMAGES.pruningShears}
            alt="Daraxt shoxini butash jarayoni"
            className="aspect-[4/3] w-full object-cover"
          />
          <div className="p-5">
            <h2 className="font-display text-base font-bold text-[#0F2A1A]">
              Kesish qoidasi (45° burchak)
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4E6A58]">
              O‘tkir va toza bog‘ qaychisi bilan kurtakdan 5–8 mm yuqorida, tashqariga qaragan qiya
              kesim bajaring. Shunda yomg‘ir suvi kurtakka oqmaydi va yara tez bitadi.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-6">
          <div className="rounded-3xl border border-[#112418]/[0.07] bg-white p-5 shadow-sm">
            <h2 className="font-display text-lg font-bold text-[#0F2A1A]">Amaliy qadamlar</h2>
            <div className="mt-4 flex flex-col gap-2.5">
              {steps.map((step, idx) => {
                const isDone = !!checkedSteps[idx];
                return (
                  <button
                    key={`${step}-${idx}`}
                    type="button"
                    onClick={() => toggleStep(idx)}
                    className={`flex min-h-[54px] w-full items-center gap-3.5 rounded-2xl border px-4 py-3 text-left transition-colors ${
                      isDone
                        ? 'border-[#B4E6C4] bg-[#EFFAF2] text-[#0F2A1A]'
                        : 'border-[#112418]/[0.07] bg-[#F9FCFA] text-[#1E3B28] hover:bg-[#EFFAF2]/60'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors ${
                        isDone ? 'bg-[#158D43] text-white' : 'bg-[#D6E8DA] text-[#158D43]'
                      }`}
                    >
                      {isDone ? <Check className="h-4 w-4" strokeWidth={2.8} /> : <CheckCircle2 className="h-4 w-4" />}
                    </span>
                    <span className="text-[15px] font-semibold leading-snug">{step}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onVerify}
              className="flex h-13 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#158D43] px-6 text-base font-semibold text-white shadow-md shadow-[#158D43]/20 transition-all hover:bg-[#127036] active:scale-[0.99]"
            >
              <Eye className="h-5 w-5" />
              <span>Natijani tekshirish</span>
            </button>
            <button
              type="button"
              onClick={onDone}
              className="flex h-13 items-center justify-center rounded-2xl border border-[#112418]/12 bg-white px-6 text-sm font-semibold text-[#1E3B28] transition-colors hover:bg-[#EFFAF2] sm:min-w-[140px]"
            >
              Tushunarli
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
