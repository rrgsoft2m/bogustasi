import {ArrowRight, CalendarCheck2, Camera, Scissors, Sprout} from 'lucide-react';
import {APP_IMAGES} from '../data';
import type {OnboardingStep} from '../types';
import {BrandMark, SafeImage} from './BrandMark';

interface OnboardingFlowProps {
  step: OnboardingStep;
  onChangeStep: (next: OnboardingStep) => void;
  onComplete: () => void;
}

const SLIDES: Record<
  Exclude<OnboardingStep, 'splash' | 'done'>,
  {
    index: number;
    image: string;
    title: string;
    description: string;
    cta: string;
    next: OnboardingStep;
    showBrackets?: boolean;
  }
> = {
  step1: {
    index: 0,
    image: APP_IMAGES.peachTree,
    title: 'Daraxtni tahlil qiling',
    description: 'Daraxtingizni suratga oling va AI yordamida tahlil oling',
    cta: 'Keyingi',
    next: 'step2',
    showBrackets: true,
  },
  step2: {
    index: 1,
    image: APP_IMAGES.pruningShears,
    title: 'To‘g‘ri butash',
    description: 'Qaysi shoxni kesish, qaysi birini saqlashni bilib oling',
    cta: 'Keyingi',
    next: 'step3',
  },
  step3: {
    index: 2,
    image: APP_IMAGES.graftingTape,
    title: 'Payvandlash',
    description: 'Mos nav va usulni tanlab, payvand qiling',
    cta: 'Boshlash',
    next: 'done',
  },
};

export function OnboardingFlow({step, onChangeStep, onComplete}: OnboardingFlowProps) {
  if (step === 'splash') {
    return (
      <div className="relative flex min-h-[100dvh] flex-col overflow-hidden bg-[#EBF5ED] lg:flex-row">
        {/* Background photo for mobile full-bleed / desktop left showcase */}
        <div className="relative flex min-h-[100dvh] w-full flex-col justify-between lg:min-h-[100dvh] lg:w-[54%]">
          <SafeImage
            src={APP_IMAGES.orchardHero}
            alt="Quyoshli tog‘li mevali bog‘"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/80 via-white/35 to-[#0D2B19]/65 lg:from-transparent lg:via-transparent lg:to-[#0D2B19]/55" />

          {/* Mobile-only centered hero lockup matching screenshot */}
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pt-16 pb-8 text-center lg:hidden">
            <BrandMark size="xl" />
            <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-[#0F2A1A]">
              Bog‘ Ustasi AI
            </h1>
            <p className="mt-3 max-w-[290px] text-[15px] leading-relaxed font-medium text-[#1A3825]">
              Mevali daraxtlarni butash va payvandlash bo‘yicha mobil yordamchi
            </p>
          </div>

          {/* Mobile bottom CTA */}
          <div className="relative z-10 px-6 pb-10 pt-4 pb-safe lg:hidden">
            <button
              type="button"
              onClick={() => onChangeStep('step1')}
              className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#158D43] px-6 text-base font-semibold text-white shadow-lg shadow-[#0B4A23]/25 transition-all hover:bg-[#127036] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#158D43]"
            >
              <span>Boshlash</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>

          {/* Desktop subtle bottom caption on photo */}
          <div className="relative z-10 mt-auto hidden p-10 lg:block">
            <p className="max-w-md font-display text-3xl leading-tight font-semibold text-white drop-shadow-sm [text-wrap:balance]">
              Sog‘lom daraxtlar — boy hosil garovi!
            </p>
          </div>
        </div>

        {/* Desktop right panel */}
        <div className="hidden flex-1 flex-col justify-between bg-white px-12 py-12 xl:px-20 lg:flex">
          <div className="flex items-center gap-3">
            <BrandMark size="md" />
            <span className="font-display text-xl font-bold tracking-tight text-[#112418]">
              Bog‘ Ustasi AI
            </span>
          </div>

          <div className="my-auto max-w-md py-10">
            <h1 className="font-display text-4xl leading-[1.12] font-bold tracking-tight text-[#0F2A1A] xl:text-5xl [text-wrap:balance]">
              Mevali daraxtlarni butash va payvandlash bo‘yicha aqlli yordamchi
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#46614F]">
              Daraxtingizni suratga oling, AI yordamida qaysi shoxni kesish yoki saqlashni aniqlang,
              payvandlash usulini tanlang va mavsumiy eslatmalarni kuzatib boring.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4 text-sm text-[#1E3B28]">
              <div className="flex items-center gap-3 rounded-2xl bg-[#F4F8F4] px-4 py-3.5">
                <Camera className="h-5 w-5 shrink-0 text-[#158D43]" />
                <span className="font-medium">AI tahlil</span>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-[#F4F8F4] px-4 py-3.5">
                <Scissors className="h-5 w-5 shrink-0 text-[#158D43]" />
                <span className="font-medium">Butash maslahati</span>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-[#F4F8F4] px-4 py-3.5">
                <Sprout className="h-5 w-5 shrink-0 text-[#158D43]" />
                <span className="font-medium">Payvandlash</span>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-[#F4F8F4] px-4 py-3.5">
                <CalendarCheck2 className="h-5 w-5 shrink-0 text-[#158D43]" />
                <span className="font-medium">Eslatmalar</span>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onChangeStep('step1')}
                className="inline-flex h-13 items-center justify-center gap-2 rounded-2xl bg-[#158D43] px-8 text-base font-semibold text-white shadow-md shadow-[#158D43]/20 transition-all hover:bg-[#127036] active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <span>Boshlash</span>
                <ArrowRight className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={onComplete}
                className="inline-flex h-13 items-center justify-center rounded-2xl px-6 text-sm font-semibold text-[#158D43] transition-colors hover:bg-[#EFFAF2] whitespace-nowrap shrink-0"
              >
                Darhol ilovaga kirish
              </button>
            </div>
          </div>

          <p className="text-xs text-[#647C6D]">
            Zamonaviy texnologiya bilan bog‘dorchilik yanada oson.
          </p>
        </div>
      </div>
    );
  }

  if (step === 'done') return null;

  const slide = SLIDES[step];

  return (
    <div className="flex min-h-[100dvh] flex-col bg-white lg:grid lg:grid-cols-2">
      {/* Top / Left visual */}
      <div className="relative h-[52dvh] w-full overflow-hidden bg-[#EBF4EC] sm:h-[54dvh] lg:h-[100dvh]">
        <SafeImage
          src={slide.image}
          alt={slide.title}
          className="h-full w-full object-cover"
        />
        {slide.showBrackets && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-10">
            <div className="relative h-64 w-64 max-h-[82%] max-w-[82%] sm:h-80 sm:w-80">
              <span className="absolute top-0 left-0 h-10 w-10 rounded-tl-2xl border-t-4 border-l-4 border-[#1DB954] shadow-sm" />
              <span className="absolute top-0 right-0 h-10 w-10 rounded-tr-2xl border-t-4 border-r-4 border-[#1DB954] shadow-sm" />
              <span className="absolute bottom-0 left-0 h-10 w-10 rounded-bl-2xl border-b-4 border-l-4 border-[#1DB954] shadow-sm" />
              <span className="absolute right-0 bottom-0 h-10 w-10 rounded-br-2xl border-r-4 border-b-4 border-[#1DB954] shadow-sm" />
            </div>
          </div>
        )}
        <div className="absolute top-4 right-4 z-10 lg:hidden">
          <button
            type="button"
            onClick={onComplete}
            className="min-h-[40px] rounded-xl bg-white/85 px-4 text-xs font-semibold text-[#1E3B28] backdrop-blur-md transition-colors hover:bg-white"
          >
            O‘tkazib yuborish
          </button>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white to-transparent lg:hidden" />
      </div>

      {/* Bottom / Right content */}
      <div className="flex flex-1 flex-col justify-between bg-white px-6 pt-4 pb-8 pb-safe lg:px-16 lg:py-12 xl:px-24">
        <div className="hidden items-center justify-between lg:flex">
          <div className="flex items-center gap-2.5">
            <BrandMark size="sm" />
            <span className="font-display text-lg font-bold text-[#112418]">Bog‘ Ustasi AI</span>
          </div>
          <button
            type="button"
            onClick={onComplete}
            className="min-h-[40px] rounded-xl px-4 text-sm font-medium text-[#526C5C] transition-colors hover:bg-[#F4F8F4] hover:text-[#112418]"
          >
            O‘tkazib yuborish
          </button>
        </div>

        <div className="mx-auto my-auto flex w-full max-w-md flex-col items-center text-center lg:items-start lg:text-left">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#0F2A1A] lg:text-4xl [text-wrap:balance]">
            {slide.title}
          </h2>
          <p className="mt-3 max-w-[320px] text-[15px] leading-relaxed text-[#4F6B59] lg:max-w-sm lg:text-base">
            {slide.description}
          </p>

          {/* Progress indicator dots */}
          <div className="mt-8 flex items-center gap-2" role="tablist" aria-label="Tanishuv bosqichlari">
            {(['step1', 'step2', 'step3'] as const).map((key, idx) => {
              const active = idx === slide.index;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`${idx + 1}-bosqich`}
                  onClick={() => onChangeStep(key)}
                  className={`h-2 rounded-full transition-all duration-200 ${
                    active ? 'w-7 bg-[#158D43]' : 'w-2 bg-[#CBE5D2] hover:bg-[#9FD0AE]'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <div className="mx-auto w-full max-w-md pt-6">
          <button
            type="button"
            onClick={() => (slide.next === 'done' ? onComplete() : onChangeStep(slide.next))}
            className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#158D43] px-6 text-base font-semibold text-white shadow-md shadow-[#158D43]/20 transition-all hover:bg-[#127036] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#158D43] focus-visible:ring-offset-2"
          >
            <span>{slide.cta}</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
