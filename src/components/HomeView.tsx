import {useMemo} from 'react';
import {
  ArrowRight,
  Bell,
  Calendar,
  Camera,
  ChevronRight,
  Scissors,
  Sprout,
} from 'lucide-react';
import {APP_IMAGES, DAILY_TIPS} from '../data';
import type {OrchardTree, ReminderItem, ScreenId, UserProfile} from '../types';
import {SafeImage} from './BrandMark';

interface HomeViewProps {
  profile: UserProfile;
  trees: OrchardTree[];
  reminders: ReminderItem[];
  onNavigate: (screen: ScreenId) => void;
  onSelectTree: (tree: OrchardTree) => void;
}

export function HomeView({
  profile,
  trees,
  reminders,
  onNavigate,
  onSelectTree,
}: HomeViewProps) {
  const firstName = profile.name.trim().split(/\s+/)[0] || 'Bog‘bon';
  const dailyTip = useMemo(() => DAILY_TIPS[0], []);
  const pendingReminders = reminders.filter((r) => !r.completed);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-5 pb-8 sm:px-6 lg:px-8 lg:py-8">
      {/* Greeting Header */}
      <header className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-2xl leading-tight font-bold tracking-tight text-[#0F2A1A] sm:text-3xl">
            Assalomu alaykum, <span className="text-[#127036]">{firstName}!</span>
          </h1>
          <p className="mt-1 hidden text-sm text-[#54705E] lg:block">
            Bog‘ingizda {trees.length} ta daraxt kuzatuvda · {pendingReminders.length} ta faol eslatma
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('reminders')}
            aria-label="Eslatmalar"
            className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#112418]/[0.08] bg-white text-[#1E3B28] transition-colors hover:bg-[#EFFAF2]"
          >
            <Bell className="h-5 w-5" />
            {pendingReminders.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#158D43] px-1 text-[10px] font-bold text-white tabular-nums">
                {pendingReminders.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label="Profil"
            className="h-11 w-11 overflow-hidden rounded-full ring-2 ring-[#158D43]/25 transition-transform hover:scale-105"
          >
            <SafeImage
              src={APP_IMAGES.gardenerAvatar}
              alt={profile.name}
              className="h-full w-full object-cover"
            />
          </button>
        </div>
      </header>

      {/* Main Responsive Grid */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:mt-7 lg:grid-cols-12 lg:gap-6">
        {/* Left Primary Column */}
        <div className="flex flex-col gap-4 lg:col-span-7 lg:gap-5">
          {/* Bugungi maslahat green banner */}
          <button
            type="button"
            onClick={() => onNavigate('pruning')}
            className="group flex w-full items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#28B45E] to-[#158D43] p-5 text-left text-white shadow-md shadow-[#158D43]/15 transition-all hover:brightness-[1.03] active:scale-[0.99]"
          >
            <div className="min-w-0">
              <p className="font-display text-lg font-bold tracking-tight">Bugungi maslahat</p>
              <p className="mt-1 text-sm leading-snug text-white/95 sm:text-[15px]">
                {dailyTip.text}
              </p>
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/20 transition-transform group-hover:translate-x-0.5">
              <ArrowRight className="h-5 w-5" />
            </span>
          </button>

          {/* Primary Central CTA: Skaner qilish */}
          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            className="group flex w-full flex-col items-center justify-center rounded-3xl border border-[#112418]/[0.07] bg-white px-6 py-9 text-center shadow-sm transition-all hover:border-[#158D43]/30 hover:shadow-md active:scale-[0.99] lg:py-12"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EFFAF2] text-[#158D43] transition-transform duration-200 group-hover:scale-105">
              <Camera className="h-9 w-9" strokeWidth={2} />
            </span>
            <span className="mt-4 font-display text-2xl font-bold tracking-tight text-[#0F2A1A]">
              Skaner qilish
            </span>
            <span className="mt-1 text-sm text-[#54705E]">
              Daraxtingizni tahlil qiling
            </span>
          </button>

          {/* Secondary Quick Actions Row */}
          <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
            <button
              type="button"
              onClick={() => onNavigate('pruning')}
              className="group flex flex-col items-center justify-center rounded-3xl border border-[#112418]/[0.07] bg-white px-4 py-6 text-center shadow-sm transition-all hover:border-[#158D43]/30 hover:shadow-md active:scale-[0.98]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFFAF2] text-[#158D43] transition-transform group-hover:scale-105">
                <Scissors className="h-6 w-6" />
              </span>
              <span className="mt-3 font-display text-base leading-snug font-bold text-[#0F2A1A]">
                Butash maslahati
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('grafting')}
              className="group flex flex-col items-center justify-center rounded-3xl border border-[#112418]/[0.07] bg-white px-4 py-6 text-center shadow-sm transition-all hover:border-[#158D43]/30 hover:shadow-md active:scale-[0.98]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFFAF2] text-[#158D43] transition-transform group-hover:scale-105">
                <Sprout className="h-6 w-6" />
              </span>
              <span className="mt-3 font-display text-base leading-snug font-bold text-[#0F2A1A]">
                Payvandlash
              </span>
            </button>
          </div>
        </div>

        {/* Right Summary Column (cleanly stacked below on mobile, balanced beside on desktop) */}
        <div className="flex flex-col gap-4 lg:col-span-5 lg:gap-5">
          {/* My Orchard Quick Preview */}
          <section className="rounded-3xl border border-[#112418]/[0.07] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#0F2A1A]">Mening bog‘im</h2>
              <button
                type="button"
                onClick={() => onNavigate('orchard')}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#158D43] hover:bg-[#EFFAF2] whitespace-nowrap shrink-0"
              >
                <span>Barchasi</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 divide-y divide-[#112418]/[0.06]">
              {trees.slice(0, 3).map((tree) => (
                <button
                  key={tree.id}
                  type="button"
                  onClick={() => onSelectTree(tree)}
                  className="flex min-h-[64px] w-full items-center gap-3.5 py-2.5 text-left transition-colors hover:bg-[#F7FBF8] first:pt-1 last:pb-1 rounded-xl px-1.5 -mx-1.5"
                >
                  <SafeImage
                    src={tree.imageUrl}
                    alt={tree.name}
                    className="h-12 w-12 shrink-0 rounded-2xl object-cover"
                    fallbackLabel={tree.name}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-[15px] font-bold text-[#0F2A1A]">
                      {tree.name}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#54705E] tabular-nums">
                      {tree.ageYears} yosh · {tree.lastCheckedDate}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#86A08F]" />
                </button>
              ))}
            </div>
          </section>

          {/* Upcoming Reminders Preview */}
          <section className="rounded-3xl border border-[#112418]/[0.07] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#0F2A1A]">Eslatmalar</h2>
              <button
                type="button"
                onClick={() => onNavigate('reminders')}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#158D43] hover:bg-[#EFFAF2] whitespace-nowrap shrink-0"
              >
                <span>Ochish</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 divide-y divide-[#112418]/[0.06]">
              {reminders.slice(0, 3).map((rem) => (
                <button
                  key={rem.id}
                  type="button"
                  onClick={() => onNavigate('reminders')}
                  className="flex min-h-[56px] w-full items-center gap-3.5 py-2.5 text-left transition-colors hover:bg-[#F7FBF8] first:pt-1 last:pb-1 rounded-xl px-1.5 -mx-1.5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFFAF2] text-[#158D43]">
                    <Calendar className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm font-semibold ${
                        rem.completed ? 'text-[#7A9182] line-through' : 'text-[#0F2A1A]'
                      }`}
                    >
                      {rem.title}
                    </p>
                    <p className="truncate text-xs text-[#54705E]">{rem.dateLabel}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
