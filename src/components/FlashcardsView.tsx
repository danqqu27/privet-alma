import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { FLASHCARD_CATEGORIES } from '../data/flashcards';
import { FlashcardCategory, FlashcardItem, Gender, SrsCardState } from '../types/learning';
import { formatNextIntervalFi, isCardDue, SrsRating } from '../utils/srs';
import { AudioButtons } from './AudioButtons';
import { GenderBadge, GenderLegend } from './GenderBadge';

interface FlashcardsViewProps {
  allCards: FlashcardItem[];
  srs: Record<string, SrsCardState>;
  favorites: string[];
  showPhonetics: boolean;
  initialFilterFavorites?: boolean;
  onClearInitialFilter?: () => void;
  onRate: (cardId: string, rating: SrsRating) => void;
  onToggleFavorite: (cardId: string) => void;
  onAddCustomCard: (card: Omit<FlashcardItem, 'id' | 'isCustom'>) => void;
  onDeleteCustomCard: (cardId: string) => void;
  onAudioFallback: (msg: string) => void;
}

type DeckFilter = 'due' | 'all' | 'favorites' | FlashcardCategory;

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  allCards,
  srs,
  favorites,
  showPhonetics,
  initialFilterFavorites,
  onClearInitialFilter,
  onRate,
  onToggleFavorite,
  onAddCustomCard,
  onDeleteCustomCard,
  onAudioFallback,
}) => {
  const [filter, setFilter] = useState<DeckFilter>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [ratedFeedback, setRatedFeedback] = useState<string | null>(null);

  // Add custom word form
  const [newRu, setNewRu] = useState('');
  const [newPhonetic, setNewPhonetic] = useState('');
  const [newFi, setNewFi] = useState('');
  const [newGender, setNewGender] = useState<Gender>('f');
  const [newExampleRu, setNewExampleRu] = useState('');
  const [newExampleFi, setNewExampleFi] = useState('');

  useEffect(() => {
    if (initialFilterFavorites) {
      setFilter('favorites');
      setCardIndex(0);
      setFlipped(false);
      onClearInitialFilter?.();
    }
  }, [initialFilterFavorites, onClearInitialFilter]);

  const deck = useMemo(() => {
    if (filter === 'all') return allCards;
    if (filter === 'favorites') return allCards.filter((c) => favorites.includes(c.id));
    if (filter === 'due') return allCards.filter((c) => isCardDue(srs[c.id]));
    return allCards.filter((c) => c.category === filter);
  }, [allCards, favorites, filter, srs]);

  const safeIndex = deck.length > 0 ? Math.min(cardIndex, deck.length - 1) : 0;
  const currentCard = deck[safeIndex] ?? null;

  const dueCount = useMemo(() => allCards.filter((c) => isCardDue(srs[c.id])).length, [allCards, srs]);
  const masteredCount = useMemo(
    () => Object.values(srs).filter((s) => s.mastered).length,
    [srs]
  );

  const handleFilterChange = (next: DeckFilter) => {
    setFilter(next);
    setCardIndex(0);
    setFlipped(false);
    setRatedFeedback(null);
  };

  const handleRate = (rating: SrsRating) => {
    if (!currentCard) return;
    const label =
      rating === 'hard'
        ? 'Kerrataan pian uudelleen (10 min)'
        : rating === 'good'
        ? 'Hienoa! Ajastettu kertaukseen'
        : 'Helppo! Merkitty hallituksi ✨';
    onRate(currentCard.id, rating);
    setRatedFeedback(label);
    setFlipped(false);
    window.setTimeout(() => {
      setCardIndex((prev) => (deck.length > 1 ? (prev + 1) % deck.length : 0));
      setRatedFeedback(null);
    }, 350);
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRu.trim() || !newFi.trim()) return;
    onAddCustomCard({
      ru: newRu.trim(),
      phonetic: newPhonetic.trim() || newRu.trim(),
      fi: newFi.trim(),
      gender: newGender,
      category: 'Omat sanat',
      exampleRu: newExampleRu.trim() || newRu.trim(),
      examplePhonetic: newPhonetic.trim() || '',
      exampleFi: newExampleFi.trim() || newFi.trim(),
      noteFi: 'Alman oma lisätty sana',
    });
    setNewRu('');
    setNewPhonetic('');
    setNewFi('');
    setNewExampleRu('');
    setNewExampleFi('');
    setShowAddModal(false);
    setFilter('Omat sanat');
    setCardIndex(0);
    setFlipped(false);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B85D6E] dark:text-[#D67A8C]">
            Sanakortit • {masteredCount} / {allCards.length} hallussa
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold">
            Kertaa sanastoa omaan tahtiin
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 rounded-2xl bg-[#B85D6E] hover:bg-[#A24C5D] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
        >
          <Plus size={16} />
          <span>Lisää oma sana</span>
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'all' as const, label: `Kaikki (${allCards.length})` },
          { id: 'due' as const, label: `Kerrattavat (${dueCount})` },
          { id: 'favorites' as const, label: `Suosikit (${favorites.length})` },
          ...FLASHCARD_CATEGORIES.map((cat) => ({
            id: cat,
            label: `${cat} (${allCards.filter((c) => c.category === cat).length})`,
          })),
        ].map((pill) => (
          <button
            key={pill.id}
            type="button"
            onClick={() => handleFilterChange(pill.id)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              filter === pill.id
                ? 'border-[#B85D6E] bg-[#B85D6E] text-white'
                : 'border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] text-[#5E5A57] dark:text-[#C4BCB5] hover:border-[#B85D6E]/60'
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* Gender Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E7DFD5] dark:border-[#38323B] bg-white/80 dark:bg-[#221F24] px-4 py-2.5">
        <GenderLegend />
        {deck.length > 0 && (
          <span className="text-xs font-semibold text-[#8A837D]">
            Kortti {safeIndex + 1} / {deck.length}
          </span>
        )}
      </div>

      {/* Card Stage */}
      {!currentCard ? (
        <div className="rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] p-8 text-center space-y-3">
          <Sparkles size={28} className="mx-auto text-[#5E8C6A]" />
          <h2 className="font-display text-xl font-bold">
            {filter === 'due'
              ? 'Kaikki tämän hetken kortit kerrattu! ✨'
              : filter === 'favorites'
              ? 'Ei vielä suosikkeja tässä pakassa'
              : 'Ei vielä omia sanoja'}
          </h2>
          <p className="text-sm text-[#5E5A57] dark:text-[#C4BCB5]">
            {filter === 'Omat sanat'
              ? 'Lisää ensimmäinen oma venäjän sanasi tai fraasisi napista "Lisää oma sana".'
              : 'Vaihda "Kaikki"-näkymään tai lisää uusia suosikkeja sydän-painikkeella.'}
          </p>
          <div className="flex justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => handleFilterChange('all')}
              className="rounded-2xl bg-[#232326] dark:bg-[#F4EFEA] text-white dark:text-[#171518] px-4 py-2.5 text-xs font-semibold cursor-pointer"
            >
              Näytä kaikki kortit
            </button>
            {filter === 'Omat sanat' && (
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="rounded-2xl bg-[#B85D6E] text-white px-4 py-2.5 text-xs font-semibold cursor-pointer"
              >
                Lisää oma sana
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-xl space-y-4">
          {/* 3D Flip Card */}
          <div className="perspective-1000">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              aria-label="Käännä sanakortti"
              className={`relative min-h-[340px] sm:min-h-[360px] w-full cursor-pointer transition-transform duration-500 transform-style-3d ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* FRONT */}
              <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] p-6 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#F3ECE4] dark:bg-[#2B272D] px-3 py-1 text-[11px] font-semibold text-[#5E5A57] dark:text-[#C4BCB5]">
                    {currentCard.category}
                  </span>
                  <div className="flex items-center gap-2">
                    <GenderBadge gender={currentCard.gender} />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(currentCard.id);
                      }}
                      aria-label="Lisää suosikkeihin"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E7DFD5] dark:border-[#3E3742] hover:border-[#B85D6E] cursor-pointer"
                    >
                      <Heart
                        size={17}
                        className={
                          favorites.includes(currentCard.id)
                            ? 'fill-[#B85D6E] text-[#B85D6E] dark:fill-[#DF8395] dark:text-[#DF8395]'
                            : 'text-[#8A837D]'
                        }
                      />
                    </button>
                  </div>
                </div>

                <div className="my-auto py-4 text-center space-y-2.5">
                  <p className="ru-text text-3xl sm:text-4xl font-extrabold text-[#232326] dark:text-[#F4EFEA]">
                    {currentCard.ru}
                  </p>
                  {showPhonetics && (
                    <p className="text-base font-semibold text-[#B85D6E] dark:text-[#DF8395]">
                      [{currentCard.phonetic}]
                    </p>
                  )}
                  <div className="pt-2 flex justify-center">
                    <AudioButtons text={currentCard.ru} onFallback={onAudioFallback} />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-[#8A837D]">
                  <span>Napauta korttia nähdäksesi suomennoksen</span>
                  <RotateCcw size={14} />
                </div>
              </div>

              {/* BACK */}
              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border border-[#B85D6E]/40 bg-gradient-to-b from-[#FFFFFF] to-[#FAF3F4] dark:from-[#252127] dark:to-[#2C2228] p-6 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#B85D6E] dark:text-[#DF8395]">
                    {currentCard.ru}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {currentCard.isCustom && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteCustomCard(currentCard.id);
                          setFlipped(false);
                        }}
                        aria-label="Poista oma sana"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E7DFD5] dark:border-[#3E3742] text-[#8A837D] hover:text-[#B85D6E] cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(currentCard.id);
                      }}
                      aria-label="Suosikki"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E7DFD5] dark:border-[#3E3742] cursor-pointer"
                    >
                      <Heart
                        size={16}
                        className={
                          favorites.includes(currentCard.id)
                            ? 'fill-[#B85D6E] text-[#B85D6E] dark:fill-[#DF8395] dark:text-[#DF8395]'
                            : 'text-[#8A837D]'
                        }
                      />
                    </button>
                  </div>
                </div>

                <div className="my-auto space-y-4 py-2">
                  <div className="text-center">
                    <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#232326] dark:text-[#F4EFEA]">
                      {currentCard.fi}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#EFE7DE] dark:border-[#3A323D] bg-white/90 dark:bg-[#221F24] p-4 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="ru-text text-sm sm:text-base font-bold text-[#232326] dark:text-[#F4EFEA]">
                          {currentCard.exampleRu}
                        </p>
                        {showPhonetics && currentCard.examplePhonetic && (
                          <p className="text-[11px] font-medium text-[#B85D6E] dark:text-[#DF8395]">
                            [{currentCard.examplePhonetic}]
                          </p>
                        )}
                      </div>
                      <AudioButtons
                        text={currentCard.exampleRu}
                        size="sm"
                        showSlow={false}
                        onFallback={onAudioFallback}
                      />
                    </div>
                    <p className="text-xs sm:text-sm text-[#5E5A57] dark:text-[#C4BCB5]">
                      {currentCard.exampleFi}
                    </p>
                  </div>

                  {currentCard.noteFi && (
                    <p className="rounded-xl bg-[#5E8C6A]/10 px-3.5 py-2 text-xs text-[#2F593B] dark:text-[#A5D6B2]">
                      💡 {currentCard.noteFi}
                    </p>
                  )}
                </div>

                <p className="text-center text-[11px] text-[#8A837D]">
                  Arvioi kuinka hyvin muistit sanan alta ↓
                </p>
              </div>
            </div>
          </div>

          {ratedFeedback && (
            <p className="text-center text-xs font-semibold text-[#5E8C6A] dark:text-[#8BC49B] animate-fade-up">
              {ratedFeedback}
            </p>
          )}

          {/* SRS Buttons */}
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                {
                  rating: 'hard' as const,
                  label: 'Vaikea',
                  style:
                    'border-[#B85D6E]/40 bg-[#B85D6E]/10 text-[#8E3C4C] dark:text-[#E8A1AF] hover:bg-[#B85D6E]/20',
                },
                {
                  rating: 'good' as const,
                  label: 'Hyvä',
                  style:
                    'border-[#C68B3C]/40 bg-[#C68B3C]/12 text-[#85581A] dark:text-[#EBC184] hover:bg-[#C68B3C]/22',
                },
                {
                  rating: 'easy' as const,
                  label: 'Helppo',
                  style:
                    'border-[#5E8C6A]/45 bg-[#5E8C6A]/14 text-[#2F593B] dark:text-[#A5D6B2] hover:bg-[#5E8C6A]/24',
                },
              ] as const
            ).map((btn) => (
              <button
                key={btn.rating}
                type="button"
                onClick={() => handleRate(btn.rating)}
                className={`rounded-2xl border px-3 py-3 text-center transition-all active:scale-97 cursor-pointer ${btn.style}`}
              >
                <span className="block text-sm font-bold">{btn.label}</span>
                <span className="block text-[11px] opacity-80">
                  {formatNextIntervalFi(btn.rating, srs[currentCard.id])}
                </span>
              </button>
            ))}
          </div>

          {/* Prev / Next Controls */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex((prev) => (prev - 1 + deck.length) % deck.length);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] px-4 py-2 text-xs font-semibold hover:border-[#B85D6E] cursor-pointer"
            >
              <ChevronLeft size={15} />
              <span>Edellinen</span>
            </button>

            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="rounded-full px-3 py-2 text-xs font-semibold text-[#5E5A57] dark:text-[#C4BCB5] hover:text-[#B85D6E] cursor-pointer"
            >
              {flipped ? 'Näytä etupuoli' : 'Käännä kortti'}
            </button>

            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setCardIndex((prev) => (prev + 1) % deck.length);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] px-4 py-2 text-xs font-semibold hover:border-[#B85D6E] cursor-pointer"
            >
              <span>Seuraava</span>
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* ADD CUSTOM WORD MODAL */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-up"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-[#FAF7F2] dark:bg-[#221F24] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#B85D6E] dark:text-[#DF8395]">
                  Oma sanapakka
                </p>
                <h2 className="mt-0.5 font-display text-xl font-bold">Lisää oma sana</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Sulje"
                className="rounded-full p-2 text-[#5E5A57] hover:bg-[#F3ECE4] dark:hover:bg-[#2B272D] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateCustom} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#5E5A57] dark:text-[#C4BCB5]">
                  Sana tai fraasi venäjäksi *
                </label>
                <input
                  type="text"
                  required
                  value={newRu}
                  onChange={(e) => setNewRu(e.target.value)}
                  placeholder="esim. клубни́ка tai до за́втра"
                  className="ru-text mt-1 w-full rounded-2xl border border-[#DFD4C8] dark:border-[#3E3742] bg-white dark:bg-[#2B272D] px-3.5 py-2.5 text-sm outline-none focus:border-[#B85D6E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5E5A57] dark:text-[#C4BCB5]">
                    Suomennos *
                  </label>
                  <input
                    type="text"
                    required
                    value={newFi}
                    onChange={(e) => setNewFi(e.target.value)}
                    placeholder="esim. mansikka"
                    className="mt-1 w-full rounded-2xl border border-[#DFD4C8] dark:border-[#3E3742] bg-white dark:bg-[#2B272D] px-3.5 py-2.5 text-sm outline-none focus:border-[#B85D6E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5E5A57] dark:text-[#C4BCB5]">
                    Ääntämisohje
                  </label>
                  <input
                    type="text"
                    value={newPhonetic}
                    onChange={(e) => setNewPhonetic(e.target.value)}
                    placeholder="esim. klubníka"
                    className="mt-1 w-full rounded-2xl border border-[#DFD4C8] dark:border-[#3E3742] bg-white dark:bg-[#2B272D] px-3.5 py-2.5 text-sm outline-none focus:border-[#B85D6E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5E5A57] dark:text-[#C4BCB5]">
                  Suku / tyyppi
                </label>
                <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'm', label: 'Maskuliini' },
                      { id: 'f', label: 'Feminiini' },
                      { id: 'n', label: 'Neutri' },
                      { id: 'p', label: 'Fraasi' },
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setNewGender(g.id)}
                      className={`rounded-xl border py-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                        newGender === g.id
                          ? 'border-[#B85D6E] bg-[#B85D6E] text-white'
                          : 'border-[#DFD4C8] dark:border-[#3E3742] bg-white dark:bg-[#2B272D] text-[#5E5A57] dark:text-[#C4BCB5]'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5E5A57] dark:text-[#C4BCB5]">
                  Esimerkkilause venäjäksi (valinnainen)
                </label>
                <input
                  type="text"
                  value={newExampleRu}
                  onChange={(e) => setNewExampleRu(e.target.value)}
                  placeholder="esim. Я люблю́ све́жую клубни́ку."
                  className="ru-text mt-1 w-full rounded-2xl border border-[#DFD4C8] dark:border-[#3E3742] bg-white dark:bg-[#2B272D] px-3.5 py-2.5 text-sm outline-none focus:border-[#B85D6E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5E5A57] dark:text-[#C4BCB5]">
                  Esimerkkilause suomeksi (valinnainen)
                </label>
                <input
                  type="text"
                  value={newExampleFi}
                  onChange={(e) => setNewExampleFi(e.target.value)}
                  placeholder="esim. Pidän tuoreista mansikoista."
                  className="mt-1 w-full rounded-2xl border border-[#DFD4C8] dark:border-[#3E3742] bg-white dark:bg-[#2B272D] px-3.5 py-2.5 text-sm outline-none focus:border-[#B85D6E]"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-2xl bg-[#B85D6E] hover:bg-[#A24C5D] py-3 text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
              >
                Tallenna omaan pakkaan
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
