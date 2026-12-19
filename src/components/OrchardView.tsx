import {useMemo, useState} from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {APP_IMAGES, formatUzDate} from '../data';
import type {OrchardTree} from '../types';
import {SafeImage} from './BrandMark';

interface OrchardViewProps {
  trees: OrchardTree[];
  selectedTree: OrchardTree | null;
  onSelectTree: (tree: OrchardTree | null) => void;
  onAddTree: (tree: OrchardTree) => void;
  onDeleteTree: (id: string) => void;
  onBack: () => void;
  onScanTree: () => void;
}

const IMAGE_CHOICES = [
  {label: 'Shaftoli', url: APP_IMAGES.peachTree},
  {label: 'Olma', url: APP_IMAGES.prunedTree},
  {label: 'Nok / Bog‘', url: APP_IMAGES.orchardHero},
];

export function OrchardView({
  trees,
  selectedTree,
  onSelectTree,
  onAddTree,
  onDeleteTree,
  onBack,
  onScanTree,
}: OrchardViewProps) {
  const [query, setQuery] = useState('');
  const [healthFilter, setHealthFilter] = useState<'all' | OrchardTree['healthStatus']>('all');
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newVariety, setNewVariety] = useState('');
  const [newAge, setNewAge] = useState('3');
  const [newHealth, setNewHealth] = useState<OrchardTree['healthStatus']>('Sog‘lom');
  const [newNotes, setNewNotes] = useState('');
  const [newImage, setNewImage] = useState<string>(APP_IMAGES.peachTree);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trees.filter((tree) => {
      const matchesFilter = healthFilter === 'all' || tree.healthStatus === healthFilter;
      const matchesQuery =
        !q ||
        tree.name.toLowerCase().includes(q) ||
        tree.variety.toLowerCase().includes(q) ||
        tree.notes.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [trees, query, healthFilter]);

  const handleCreate = () => {
    if (!newName.trim()) return;
    const today = formatUzDate();
    const created: OrchardTree = {
      id: `tree-${Date.now()}`,
      name: newName.trim(),
      variety: newVariety.trim() || 'Mahalliy nav',
      ageYears: Math.max(1, Number(newAge) || 1),
      lastCheckedDate: today,
      healthStatus: newHealth,
      imageUrl: newImage,
      notes: newNotes.trim() || 'Parvarish rejasi tuzildi.',
      history: [`${today} — Bog‘ga qo‘shildi`],
    };
    onAddTree(created);
    setAddModalOpen(false);
    setNewName('');
    setNewVariety('');
    setNewAge('3');
    setNewNotes('');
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
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight text-[#0F2A1A] sm:text-2xl">
              Mening bog‘im
            </h1>
            <p className="text-xs text-[#54705E] tabular-nums">{trees.length} ta daraxt</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="hidden h-11 items-center gap-2 rounded-xl bg-[#158D43] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#127036] whitespace-nowrap shrink-0 sm:inline-flex"
        >
          <Plus className="h-4 w-4" />
          <span>Yangi daraxt</span>
        </button>
      </header>

      {/* Search & Filter */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#678270]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Daraxt qidirish..."
            className="h-12 w-full rounded-2xl border border-[#112418]/[0.08] bg-white pr-4 pl-11 text-sm text-[#0F2A1A] placeholder:text-[#7A9182] shadow-sm focus:border-[#158D43] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-white p-1 border border-[#112418]/[0.07]">
          {(['all', 'Sog‘lom', 'E’tibor kerak'] as const).map((status) => {
            const active = healthFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setHealthFilter(status)}
                className={`min-h-[36px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#EFFAF2] text-[#127036]'
                    : 'text-[#54705E] hover:text-[#0F2A1A]'
                }`}
              >
                {status === 'all' ? 'Barchasi' : status}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tree Cards Grid */}
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-[#112418]/[0.07] bg-white px-6 py-12 text-center shadow-sm">
          <p className="font-display text-lg font-bold text-[#0F2A1A]">Daraxt topilmadi</p>
          <p className="mt-1 text-sm text-[#54705E]">
            Qidiruv so‘zini o‘zgartiring yoki yangi daraxt qo‘shing.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {filtered.map((tree) => (
            <button
              key={tree.id}
              type="button"
              onClick={() => onSelectTree(tree)}
              className="group flex min-h-[86px] w-full items-center gap-4 rounded-3xl border border-[#112418]/[0.07] bg-white p-3.5 text-left shadow-sm transition-all hover:border-[#158D43]/30 hover:shadow-md md:flex-col md:items-stretch md:p-0 md:overflow-hidden"
            >
              <SafeImage
                src={tree.imageUrl}
                alt={tree.name}
                className="h-16 w-16 shrink-0 rounded-2xl object-cover md:h-40 md:w-full md:rounded-none"
                fallbackLabel={tree.name}
              />
              <div className="flex min-w-0 flex-1 items-center justify-between gap-2 md:p-4">
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-bold text-[#0F2A1A]">
                    {tree.name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#54705E] tabular-nums">
                    {tree.ageYears} yosh | {tree.lastCheckedDate}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#158D43]">
                    {tree.healthStatus}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-[#86A08F] transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Mobile full-width + Yangi daraxt button matching screenshot */}
      <div className="mt-5 sm:hidden">
        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#158D43] px-6 text-base font-semibold text-white shadow-md shadow-[#158D43]/20 transition-all hover:bg-[#127036] active:scale-[0.99]"
        >
          <Plus className="h-5 w-5" />
          <span>Yangi daraxt</span>
        </button>
      </div>

      {/* Tree Detail Sheet / Modal */}
      {selectedTree && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => onSelectTree(null)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 w-full overflow-hidden bg-[#EBF4EC]">
              <SafeImage
                src={selectedTree.imageUrl}
                alt={selectedTree.name}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onSelectTree(null)}
                aria-label="Yopish"
                className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md hover:bg-black/65"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#0F2A1A]">
                    {selectedTree.name}
                  </h2>
                  <p className="mt-1 text-sm text-[#54705E] tabular-nums">
                    {selectedTree.variety} · {selectedTree.ageYears} yosh · {selectedTree.lastCheckedDate}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#158D43] whitespace-nowrap">
                  {selectedTree.healthStatus}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#2D4736]">{selectedTree.notes}</p>

              <div className="mt-5 border-t border-[#112418]/[0.07] pt-4">
                <p className="text-xs font-semibold text-[#54705E]">Parvarish tarixi</p>
                <ul className="mt-2.5 flex flex-col gap-2 text-sm text-[#1E3B28]">
                  {selectedTree.history.map((entry, idx) => (
                    <li key={idx} className="tabular-nums">
                      {entry}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onSelectTree(null);
                    onScanTree();
                  }}
                  className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#158D43] px-4 text-sm font-semibold text-white hover:bg-[#127036]"
                >
                  <Camera className="h-4 w-4" />
                  <span>Qayta skanerlash</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteTree(selectedTree.id);
                    onSelectTree(null);
                  }}
                  aria-label="Daraxtni o‘chirish"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#DC2626]/20 bg-[#FEF2F2] text-[#DC2626] hover:bg-[#FEE2E2]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Tree Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setAddModalOpen(false)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#0F2A1A]">
                Yangi daraxt qo‘shish
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Yopish"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#54705E] hover:bg-[#F4F8F4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-3.5">
              <label className="block">
                <span className="text-xs font-semibold text-[#3F5949]">Daraxt nomi</span>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Masalan: O‘rik, Gilos, Anor"
                  className="mt-1 h-11 w-full rounded-xl border border-[#112418]/12 bg-[#F7FBF8] px-3.5 text-sm text-[#0F2A1A] focus:border-[#158D43] focus:bg-white focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-[#3F5949]">Navi</span>
                  <input
                    type="text"
                    value={newVariety}
                    onChange={(e) => setNewVariety(e.target.value)}
                    placeholder="Masalan: Subhoni"
                    className="mt-1 h-11 w-full rounded-xl border border-[#112418]/12 bg-[#F7FBF8] px-3.5 text-sm text-[#0F2A1A] focus:border-[#158D43] focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#3F5949]">Yoshi (yil)</span>
                  <input
                    type="number"
                    min="1"
                    max="80"
                    value={newAge}
                    onChange={(e) => setNewAge(e.target.value)}
                    className="mt-1 h-11 w-full rounded-xl border border-[#112418]/12 bg-[#F7FBF8] px-3.5 text-sm text-[#0F2A1A] tabular-nums focus:border-[#158D43] focus:bg-white focus:outline-none"
                  />
                </label>
              </div>

              <div>
                <span className="text-xs font-semibold text-[#3F5949]">Holati</span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(['Sog‘lom', 'E’tibor kerak'] as const).map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setNewHealth(h)}
                      className={`h-10 rounded-xl border text-xs font-semibold transition-colors ${
                        newHealth === h
                          ? 'border-[#158D43] bg-[#EFFAF2] text-[#127036]'
                          : 'border-[#112418]/10 bg-white text-[#54705E]'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-[#3F5949]">Surat tanlang</span>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {IMAGE_CHOICES.map((ch) => (
                    <button
                      key={ch.label}
                      type="button"
                      onClick={() => setNewImage(ch.url)}
                      className={`overflow-hidden rounded-xl border-2 transition-all ${
                        newImage === ch.url ? 'border-[#158D43]' : 'border-transparent'
                      }`}
                    >
                      <SafeImage src={ch.url} alt={ch.label} className="h-14 w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-[#3F5949]">Izoh</span>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Qo‘shimcha eslatmalar..."
                  className="mt-1 w-full rounded-xl border border-[#112418]/12 bg-[#F7FBF8] px-3.5 py-2.5 text-sm text-[#0F2A1A] focus:border-[#158D43] focus:bg-white focus:outline-none"
                />
              </label>

              <button
                type="button"
                onClick={handleCreate}
                disabled={!newName.trim()}
                className="mt-1 flex h-12 w-full items-center justify-center rounded-2xl bg-[#158D43] text-sm font-semibold text-white transition-colors hover:bg-[#127036] disabled:opacity-50"
              >
                Saqlash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
