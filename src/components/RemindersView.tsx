import {useState} from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  Plus,
  Scissors,
  Sprout,
  Trash2,
} from 'lucide-react';
import {APP_IMAGES} from '../data';
import type {ReminderCategory, ReminderItem} from '../types';
import {SafeImage} from './BrandMark';

interface RemindersViewProps {
  reminders: ReminderItem[];
  onToggleReminder: (id: string) => void;
  onAddReminder: (title: string, dateLabel: string, description: string, category: ReminderCategory) => void;
  onDeleteReminder: (id: string) => void;
  onBack: () => void;
}

function CategoryIcon({category}: {category: ReminderCategory}) {
  if (category === 'pruning') return <Scissors className="h-5 w-5" />;
  if (category === 'grafting') return <Sprout className="h-5 w-5" />;
  return <Calendar className="h-5 w-5" />;
}

export function RemindersView({
  reminders,
  onToggleReminder,
  onAddReminder,
  onDeleteReminder,
  onBack,
}: RemindersViewProps) {
  const [title, setTitle] = useState('');
  const [dateLabel, setDateLabel] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ReminderCategory>('custom');
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = () => {
    if (!title.trim() || !dateLabel.trim()) return;
    onAddReminder(title.trim(), dateLabel.trim(), description.trim(), category);
    setTitle('');
    setDateLabel('');
    setDescription('');
    setCategory('custom');
    setShowForm(false);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-4 pb-8 sm:px-6 lg:px-8 lg:py-8">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Orqaga"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#112418]/[0.08] bg-white text-[#0F2A1A] transition-colors hover:bg-[#EFFAF2]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight text-[#0F2A1A] sm:text-2xl">
              Eslatmalar
            </h1>
            <p className="text-xs text-[#54705E]">
              {reminders.filter((r) => !r.completed).length} ta bajarilmagan
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#158D43] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#127036] whitespace-nowrap shrink-0 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Qo‘shish</span>
        </button>
      </header>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:mt-7 lg:grid-cols-12 lg:gap-7 lg:items-start">
        <div className="flex flex-col gap-4 lg:col-span-7">
          {showForm && (
            <div className="rounded-3xl border border-[#B4E6C4] bg-white p-5 shadow-sm">
              <p className="font-display text-base font-bold text-[#0F2A1A]">
                Yangi eslatma qo‘shish
              </p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Nomi (masalan: Sug‘orish)"
                  className="h-11 rounded-xl border border-[#112418]/12 bg-[#F7FBF8] px-3.5 text-sm text-[#0F2A1A] focus:border-[#158D43] focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  value={dateLabel}
                  onChange={(e) => setDateLabel(e.target.value)}
                  placeholder="Sana (masalan: 15–20 May)"
                  className="h-11 rounded-xl border border-[#112418]/12 bg-[#F7FBF8] px-3.5 text-sm text-[#0F2A1A] focus:border-[#158D43] focus:bg-white focus:outline-none"
                />
              </div>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Qisqa izoh (ixtiyoriy)"
                className="mt-3 h-11 w-full rounded-xl border border-[#112418]/12 bg-[#F7FBF8] px-3.5 text-sm text-[#0F2A1A] focus:border-[#158D43] focus:bg-white focus:outline-none"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5">
                  {([
                    {id: 'pruning', label: 'Butash'},
                    {id: 'grafting', label: 'Payvand'},
                    {id: 'custom', label: 'Umumiy'},
                  ] as const).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={`h-9 rounded-lg px-3 text-xs font-semibold transition-colors ${
                        category === c.id
                          ? 'bg-[#EFFAF2] text-[#127036]'
                          : 'bg-[#F4F8F4] text-[#54705E]'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!title.trim() || !dateLabel.trim()}
                  className="h-10 rounded-xl bg-[#158D43] px-5 text-xs font-semibold text-white hover:bg-[#127036] disabled:opacity-50"
                >
                  Saqlash
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3">
            {reminders.map((rem) => (
              <div
                key={rem.id}
                className={`flex items-start gap-3.5 rounded-3xl border bg-white p-4 shadow-sm transition-colors ${
                  rem.completed ? 'border-[#112418]/[0.05] opacity-75' : 'border-[#112418]/[0.07]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleReminder(rem.id)}
                  aria-label={rem.completed ? 'Bajarilmagan deb belgilash' : 'Bajarildi deb belgilash'}
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-colors ${
                    rem.completed
                      ? 'bg-[#158D43] text-white'
                      : 'bg-[#EFFAF2] text-[#158D43] hover:bg-[#DDF5E5]'
                  }`}
                >
                  {rem.completed ? (
                    <Check className="h-5 w-5" strokeWidth={2.8} />
                  ) : (
                    <CategoryIcon category={rem.category} />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <p
                    className={`font-display text-base font-bold ${
                      rem.completed ? 'text-[#678270] line-through' : 'text-[#0F2A1A]'
                    }`}
                  >
                    {rem.title}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-[#158D43] tabular-nums">
                    {rem.dateLabel}
                  </p>
                  {rem.description && (
                    <p className="mt-1 text-xs leading-relaxed text-[#54705E]">
                      {rem.description}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteReminder(rem.id)}
                  aria-label="Eslatmani o‘chirish"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#8AA092] transition-colors hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Lush Sunlit Orchard Banner matching screenshot bottom */}
        <div className="overflow-hidden rounded-3xl border border-[#112418]/[0.07] bg-white shadow-sm lg:col-span-5">
          <div className="relative aspect-[16/10] w-full overflow-hidden lg:aspect-[4/4]">
            <SafeImage
              src={APP_IMAGES.orchardHero}
              alt="Yashil quyoshli mevali bog‘"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B2A16]/80 via-[#0B2A16]/35 to-transparent p-5">
              <p className="font-display text-lg font-bold text-white">
                Sog‘lom daraxtlar — boy hosil garovi!
              </p>
              <p className="mt-1 text-xs text-white/90">
                Mavsumiy ishlarni o‘z vaqtida bajarish hosildorlikni oshiradi.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
