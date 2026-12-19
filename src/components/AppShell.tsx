import type {ReactNode} from 'react';
import {
  Bell,
  Camera,
  Home,
  Scissors,
  Sprout,
  Trees,
  User,
} from 'lucide-react';
import {APP_IMAGES} from '../data';
import type {ScreenId, UserProfile} from '../types';
import {BrandMark, SafeImage} from './BrandMark';

interface AppShellProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  profile: UserProfile;
  treeCount: number;
  pendingReminders: number;
  children: ReactNode;
}

const MOBILE_TABS: Array<{id: ScreenId; label: string; icon: typeof Home; match: ScreenId[]}> = [
  {id: 'home', label: 'Bosh sahifa', icon: Home, match: ['home', 'scanner', 'analysis', 'pruning', 'verify', 'grafting', 'grafting-success']},
  {id: 'orchard', label: 'Daraxtlar', icon: Trees, match: ['orchard']},
  {id: 'reminders', label: 'Eslatmalar', icon: Bell, match: ['reminders']},
  {id: 'profile', label: 'Profil', icon: User, match: ['profile']},
];

const SIDEBAR_ITEMS: Array<{id: ScreenId; label: string; icon: typeof Home; match: ScreenId[]}> = [
  {id: 'home', label: 'Bosh sahifa', icon: Home, match: ['home']},
  {id: 'scanner', label: 'AI Skaner', icon: Camera, match: ['scanner', 'analysis']},
  {id: 'pruning', label: 'Butash maslahati', icon: Scissors, match: ['pruning', 'verify']},
  {id: 'grafting', label: 'Payvandlash', icon: Sprout, match: ['grafting', 'grafting-success']},
  {id: 'orchard', label: 'Mening bog‘im', icon: Trees, match: ['orchard']},
  {id: 'reminders', label: 'Eslatmalar', icon: Bell, match: ['reminders']},
  {id: 'profile', label: 'Profil', icon: User, match: ['profile']},
];

export function AppShell({
  activeScreen,
  onNavigate,
  profile,
  treeCount,
  pendingReminders,
  children,
}: AppShellProps) {
  const hideBottomBar = activeScreen === 'scanner';

  return (
    <div className="flex min-h-[100dvh] bg-[#F4F8F4] text-[#112418]">
      {/* Desktop Left Sidebar */}
      <aside className="sticky top-0 hidden h-[100dvh] w-[264px] shrink-0 flex-col border-r border-[#112418]/[0.07] bg-white px-4 py-6 lg:flex">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-3 rounded-2xl px-2 py-1.5 text-left transition-colors hover:bg-[#F4F8F4]"
        >
          <BrandMark size="sm" />
          <span className="font-display text-lg font-bold tracking-tight text-[#0F2A1A] whitespace-nowrap">
            Bog‘ Ustasi AI
          </span>
        </button>

        <nav className="mt-8 flex flex-1 flex-col gap-1" aria-label="Asosiy menyu">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.match.includes(activeScreen);
            const metaCount =
              item.id === 'orchard'
                ? treeCount
                : item.id === 'reminders' && pendingReminders > 0
                  ? pendingReminders
                  : null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#EFFAF2] text-[#127036] font-semibold'
                    : 'text-[#3F5949] hover:bg-[#F4F8F4] hover:text-[#112418]'
                }`}
              >
                <span className="flex items-center gap-3 truncate">
                  <Icon
                    className={`h-[19px] w-[19px] shrink-0 ${
                      isActive ? 'text-[#158D43]' : 'text-[#678270]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {metaCount !== null && (
                  <span
                    className={`tabular-nums text-xs font-semibold ${
                      isActive ? 'text-[#127036]' : 'text-[#678270]'
                    }`}
                  >
                    {metaCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="mt-4 flex items-center gap-3 rounded-2xl border border-[#112418]/[0.07] bg-[#F7FBF8] p-3 text-left transition-colors hover:bg-[#EFFAF2]"
        >
          <SafeImage
            src={APP_IMAGES.gardenerAvatar}
            alt={profile.name}
            className="h-10 w-10 shrink-0 rounded-full object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#112418]">{profile.name}</p>
            <p className="truncate text-xs text-[#5A7463]">{profile.region}</p>
          </div>
        </button>
      </aside>

      {/* Main Content Area */}
      <main
        className={`flex min-w-0 flex-1 flex-col ${
          hideBottomBar ? '' : 'pb-[72px] lg:pb-0'
        }`}
      >
        {children}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      {!hideBottomBar && (
        <nav
          aria-label="Pastki navigatsiya"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-[#112418]/[0.08] bg-white/95 backdrop-blur-md pb-safe lg:hidden"
        >
          <div className="mx-auto grid h-16 max-w-lg grid-cols-4 items-center px-2">
            {MOBILE_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.match.includes(activeScreen);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onNavigate(tab.id)}
                  className={`relative flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
                    isActive
                      ? 'text-[#158D43]'
                      : 'text-[#678270] hover:text-[#112418]'
                  }`}
                >
                  <div className="relative">
                    <Icon
                      className="h-[22px] w-[22px]"
                      strokeWidth={isActive ? 2.3 : 1.9}
                    />
                    {tab.id === 'reminders' && pendingReminders > 0 && (
                      <span className="absolute -top-1 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#158D43] px-1 text-[10px] font-bold text-white tabular-nums">
                        {pendingReminders > 9 ? '9+' : pendingReminders}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[11px] leading-none tracking-tight whitespace-nowrap ${
                      isActive ? 'font-semibold' : 'font-medium'
                    }`}
                  >
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
