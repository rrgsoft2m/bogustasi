import {useState} from 'react';
import {
  AlertCircle,
  Bell,
  ChevronLeft,
  ChevronRight,
  Crown,
  HelpCircle,
  Info,
  Loader2,
  LogOut,
  Send,
  Settings,
  Trees,
} from 'lucide-react';
import {APP_IMAGES} from '../data';
import type {ScreenId, UserProfile} from '../types';
import {BrandMark, SafeImage} from './BrandMark';

interface ProfileViewProps {
  profile: UserProfile;
  treeCount: number;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onNavigate: (screen: ScreenId) => void;
  onSignOut: () => void;
}

type ProfilePanel = 'menu' | 'settings' | 'notifications' | 'help' | 'about';

export function ProfileView({
  profile,
  treeCount,
  onUpdateProfile,
  onNavigate,
  onSignOut,
}: ProfileViewProps) {
  const [panel, setPanel] = useState<ProfilePanel>('menu');
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  // Settings form state
  const [editName, setEditName] = useState(profile.name);
  const [editRegion, setEditRegion] = useState(profile.region);
  const [savedNotice, setSavedNotice] = useState(false);

  // Help / AI Agronomist state
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const saveSettings = () => {
    onUpdateProfile({
      name: editName.trim() || profile.name,
      region: editRegion.trim() || profile.region,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const askSupportAi = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const resp = await fetch('/api/ask-agronomist', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          question: question.trim(),
          context: `Foydalanuvchi hududi: ${profile.region}. Bog‘da ${treeCount} ta daraxt bor.`,
        }),
      });
      const payload = await resp.json();
      if (!resp.ok || !payload.answer) {
        throw new Error(payload.error || 'Javob olib bo‘lmadi.');
      }
      setAnswer(payload.answer);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Xatolik yuz berdi.');
    } finally {
      setLoading(false);
    }
  };

  const menuRows = [
    {
      id: 'orchard' as const,
      label: 'Mening bog‘im',
      meta: `${treeCount} ta daraxt`,
      icon: Trees,
      action: () => onNavigate('orchard'),
    },
    {
      id: 'settings' as const,
      label: 'Sozlamalar',
      meta: profile.region,
      icon: Settings,
      action: () => setPanel('settings'),
    },
    {
      id: 'notifications' as const,
      label: 'Bildirishnomalar',
      meta: profile.notificationsEnabled ? 'Yoqilgan' : 'O‘chirilgan',
      icon: Bell,
      action: () => setPanel('notifications'),
    },
    {
      id: 'help' as const,
      label: 'Yordam va qo‘llab-quvvatlash',
      meta: 'AI agronom',
      icon: HelpCircle,
      action: () => setPanel('help'),
    },
    {
      id: 'about' as const,
      label: 'Ilova haqida',
      meta: 'Bog‘ Ustasi AI',
      icon: Info,
      action: () => setPanel('about'),
    },
  ];

  const renderPanelContent = () => {
    if (panel === 'settings') {
      return (
        <div className="rounded-3xl border border-[#112418]/[0.07] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPanel('menu')}
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#EFFAF2] lg:hidden"
              aria-label="Orqaga"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="font-display text-lg font-bold text-[#0F2A1A]">Sozlamalar</h2>
          </div>

          <div className="mt-4 flex flex-col gap-3.5">
            <label className="block">
              <span className="text-xs font-semibold text-[#54705E]">Ism va familiya</span>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-[#112418]/12 bg-[#F7FBF8] px-3.5 text-sm text-[#0F2A1A] focus:border-[#158D43] focus:bg-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#54705E]">Hudud / viloyat</span>
              <input
                type="text"
                value={editRegion}
                onChange={(e) => setEditRegion(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-[#112418]/12 bg-[#F7FBF8] px-3.5 text-sm text-[#0F2A1A] focus:border-[#158D43] focus:bg-white focus:outline-none"
              />
            </label>

            <button
              type="button"
              onClick={saveSettings}
              className="mt-1 flex h-11 w-full items-center justify-center rounded-xl bg-[#158D43] text-sm font-semibold text-white transition-colors hover:bg-[#127036]"
            >
              {savedNotice ? 'Saqlandi!' : 'O‘zgarishlarni saqlash'}
            </button>
          </div>
        </div>
      );
    }

    if (panel === 'notifications') {
      const toggles = [
        {
          key: 'notificationsEnabled' as const,
          title: 'Umumiy bildirishnomalar',
          desc: 'Muhim bog‘dorchilik xabarlari va eslatmalarni olish',
        },
        {
          key: 'seasonalAlerts' as const,
          title: 'Mavsumiy butash ogohlantirishlari',
          desc: 'Bahorgi va kuzgi butash muddatlari yaqinlashganda xabar berish',
        },
        {
          key: 'graftFollowUpAlerts' as const,
          title: 'Payvand nazorati (14 kun)',
          desc: 'Payvandlangan novdalarni tekshirish vaqtini eslatish',
        },
      ];

      return (
        <div className="rounded-3xl border border-[#112418]/[0.07] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPanel('menu')}
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#EFFAF2] lg:hidden"
              aria-label="Orqaga"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="font-display text-lg font-bold text-[#0F2A1A]">Bildirishnomalar</h2>
          </div>

          <div className="mt-4 divide-y divide-[#112418]/[0.06]">
            {toggles.map((t) => {
              const enabled = profile[t.key];
              return (
                <div key={t.key} className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1">
                  <div>
                    <p className="text-sm font-semibold text-[#0F2A1A]">{t.title}</p>
                    <p className="mt-0.5 text-xs text-[#54705E]">{t.desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => onUpdateProfile({[t.key]: !enabled})}
                    className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                      enabled ? 'bg-[#158D43]' : 'bg-[#CBD8CF]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (panel === 'help') {
      return (
        <div className="rounded-3xl border border-[#112418]/[0.07] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPanel('menu')}
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#EFFAF2] lg:hidden"
              aria-label="Orqaga"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="font-display text-lg font-bold text-[#0F2A1A]">
              Yordam va AI agronom
            </h2>
          </div>

          <p className="mt-2 text-sm text-[#54705E]">
            Daraxt parvarishi, butash yoki payvandlash bo‘yicha istalgan savolingizni yozing.
          </p>

          <div className="mt-4 flex gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && askSupportAi()}
              placeholder="Masalan: Shaftolini qachon butash kerak?"
              className="h-11 min-w-0 flex-1 rounded-xl border border-[#112418]/12 bg-[#F7FBF8] px-3.5 text-sm text-[#0F2A1A] focus:border-[#158D43] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={askSupportAi}
              disabled={loading || !question.trim()}
              aria-label="Yuborish"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#158D43] text-white hover:bg-[#127036] disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {[
              'Shaftolini qachon butash kerak?',
              'Olma payvandi uchun eng yaxshi oy?',
              'Kesim joyini qanday himoyalayman?',
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQuestion(q)}
                className="rounded-lg bg-[#F4F8F4] px-3 py-1.5 text-xs font-medium text-[#2D4736] hover:bg-[#EFFAF2]"
              >
                {q}
              </button>
            ))}
          </div>

          {errorMsg && (
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#FEF2F2] px-3.5 py-3 text-xs text-[#991B1B]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {answer && (
            <div className="mt-4 rounded-2xl bg-[#EFFAF2] p-4 text-sm leading-relaxed text-[#1B3A26] whitespace-pre-line">
              {answer}
            </div>
          )}
        </div>
      );
    }

    if (panel === 'about') {
      return (
        <div className="rounded-3xl border border-[#112418]/[0.07] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPanel('menu')}
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#EFFAF2] lg:hidden"
              aria-label="Orqaga"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h2 className="font-display text-lg font-bold text-[#0F2A1A]">Ilova haqida</h2>
          </div>

          <div className="mt-5 flex items-center gap-4">
            <BrandMark size="lg" />
            <div>
              <p className="font-display text-xl font-bold text-[#0F2A1A]">Bog‘ Ustasi AI</p>
              <p className="text-sm text-[#54705E]">Bog‘bonlar uchun aqlli yordamchi</p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#3F5949]">
            Zamonaviy texnologiya bilan bog‘dorchilik yanada oson. Mevali daraxtlarni suratga olib,
            AI yordamida qaysi shoxni kesish yoki saqlashni aniqlang, mos payvandlash usulini
            tanlang va bog‘ingiz parvarishini tartibli olib boring.
          </p>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-5 pb-8 sm:px-6 lg:px-8 lg:py-8">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-7 lg:items-start">
        {/* Left: Profile Card + Menu matching screenshot */}
        <div className={`flex flex-col gap-4 lg:col-span-5 ${panel !== 'menu' ? 'hidden lg:flex' : ''}`}>
          <div className="flex items-center gap-4 rounded-3xl border border-[#112418]/[0.07] bg-white p-5 shadow-sm">
            <SafeImage
              src={APP_IMAGES.gardenerAvatar}
              alt={profile.name}
              className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-[#158D43]/20"
            />
            <div className="min-w-0">
              <h1 className="truncate font-display text-xl font-bold text-[#0F2A1A]">
                {profile.name}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-[#54705E]">
                <Crown className="h-4 w-4 shrink-0 text-[#E6A700]" />
                <span className="truncate">{profile.membership}</span>
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-[#112418]/[0.07] bg-white shadow-sm">
            <div className="divide-y divide-[#112418]/[0.06]">
              {menuRows.map((row) => {
                const Icon = row.icon;
                const isActive = panel === row.id;
                return (
                  <button
                    key={row.id}
                    type="button"
                    onClick={row.action}
                    className={`flex min-h-[60px] w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors ${
                      isActive ? 'bg-[#EFFAF2]' : 'hover:bg-[#F7FBF8]'
                    }`}
                  >
                    <span className="flex items-center gap-3.5 min-w-0">
                      <Icon className="h-5 w-5 shrink-0 text-[#158D43]" />
                      <span className="truncate text-[15px] font-medium text-[#0F2A1A]">
                        {row.label}
                      </span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span className="hidden text-xs text-[#678270] sm:inline">{row.meta}</span>
                      <ChevronRight className="h-4 w-4 text-[#86A08F]" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {!confirmSignOut ? (
            <button
              type="button"
              onClick={() => setConfirmSignOut(true)}
              className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#158D43] px-6 text-base font-semibold text-white shadow-md shadow-[#158D43]/20 transition-all hover:bg-[#127036] active:scale-[0.99]"
            >
              <LogOut className="h-4 w-4" />
              <span>Chiqish</span>
            </button>
          ) : (
            <div className="rounded-2xl border border-[#112418]/[0.08] bg-white p-4 shadow-sm">
              <p className="text-center text-sm font-semibold text-[#0F2A1A]">
                Tanishuv sahifasiga qaytasizmi?
              </p>
              <div className="mt-3 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmSignOut(false)}
                  className="h-11 flex-1 rounded-xl border border-[#112418]/12 text-sm font-semibold text-[#3F5949]"
                >
                  Bekor qilish
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="h-11 flex-1 rounded-xl bg-[#158D43] text-sm font-semibold text-white hover:bg-[#127036]"
                >
                  Ha, chiqish
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Active Sub-panel */}
        <div className={`lg:col-span-7 ${panel === 'menu' ? 'hidden lg:block' : 'block'}`}>
          {panel === 'menu' ? (
            <div className="rounded-3xl border border-[#112418]/[0.07] bg-white p-6 shadow-sm">
              <h2 className="font-display text-xl font-bold text-[#0F2A1A]">
                Yordam va qo‘llab-quvvatlash
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#54705E]">
                Chapdagi menyudan bo‘limni tanlang yoki AI agronomdan darhol bog‘dorchilik bo‘yicha
                savol so‘rang.
              </p>
              <button
                type="button"
                onClick={() => setPanel('help')}
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-[#EFFAF2] px-5 text-sm font-semibold text-[#127036] hover:bg-[#DDF5E5]"
              >
                <HelpCircle className="h-4 w-4" />
                <span>AI agronomni ochish</span>
              </button>
            </div>
          ) : (
            renderPanelContent()
          )}
        </div>
      </div>
    </div>
  );
}
