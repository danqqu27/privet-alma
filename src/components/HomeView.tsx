import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Flame,
  GraduationCap,
  Heart,
  Languages,
  Layers,
  MessageCircleHeart,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { FlashcardItem, NavTab, UserProgress } from '../types/learning';
import { LESSONS } from '../data/lessons';
import { DIALOGUES } from '../data/dialogues';
import { isCardDue } from '../utils/srs';
import { AudioButtons } from './AudioButtons';
import { GenderBadge } from './GenderBadge';

interface HomeViewProps {
  progress: UserProgress;
  allCards: FlashcardItem[];
  showPhonetics: boolean;
  onNavigate: (tab: NavTab, options?: { filterFavorites?: boolean; lessonId?: string }) => void;
  onAudioFallback: (msg: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  allCards,
  showPhonetics,
  onNavigate,
  onAudioFallback,
}) => {
  // Deterministic daily word based on date
  const dailyWord = useMemo(() => {
    const now = new Date();
    const dayIndex = now.getFullYear() * 366 + now.getMonth() * 31 + now.getDate();
    return allCards[dayIndex % allCards.length];
  }, [allCards]);

  const masteredCount = useMemo(
    () => Object.values(progress.srs).filter((s) => s.mastered).length,
    [progress.srs]
  );

  const dueCount = useMemo(
    () => allCards.filter((c) => isCardDue(progress.srs[c.id])).length,
    [allCards, progress.srs]
  );

  const completedLessonCount = Object.keys(progress.completedLessons).length;
  const nextLesson =
    LESSONS.find((l) => !progress.completedLessons[l.id]) || LESSONS[0];

  const goalPct = Math.min(
    100,
    Math.round((progress.dailyMinutesToday / Math.max(1, progress.dailyGoalMinutes)) * 100)
  );

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Warm Personal Hero Card */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-gradient-to-br from-[#FFFFFF] via-[#FAF4EE] to-[#F5E7E9] dark:from-[#242026] dark:via-[#221E24] dark:to-[#2E2228] p-6 sm:p-8 shadow-xs">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#B85D6E]/25 bg-white/75 dark:bg-[#2B272D]/80 px-3 py-1 text-xs font-medium text-[#984454] dark:text-[#E8A1AF]">
            <Sparkles size={13} />
            <span>Duolingo-pohjasta sujuvaan arjen venäjään</span>
          </div>

          <h1 className="mt-3.5 font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#232326] dark:text-[#F4EFEA]">
            Hei Alma! Valmiina opiskelemaan?
          </h1>
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#5E5A57] dark:text-[#C4BCB5]">
            Osaat jo kirjaimet ja perussanat upean Duolingo-putkesi ansiosta — nyt viedään venäjäsi oikeisiin ravintoloihin, matkoille, butiikkeihin ja lämpimiin keskusteluihin.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('lessons', { lessonId: nextLesson.id })}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#B85D6E] hover:bg-[#A24C5D] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all cursor-pointer"
            >
              <span>Jatka oppituntiin {nextLesson.number}</span>
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dialogues')}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#DFD4C8] dark:border-[#3E3742] bg-white/85 dark:bg-[#2B272D] hover:border-[#B85D6E] px-4 py-3 text-sm font-semibold text-[#232326] dark:text-[#F4EFEA] transition-all cursor-pointer"
            >
              <MessageCircleHeart size={16} className="text-[#B85D6E] dark:text-[#D67A8C]" />
              <span>Harjoittele keskustelua</span>
            </button>
          </div>
        </div>
      </section>

      {/* Progress Strip: Daily Goal + Streak + Mastered + Favorites */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-[#5E5A57] dark:text-[#C4BCB5]">
            <span>Päivän tavoite</span>
            <span className="font-bold text-[#5E8C6A] dark:text-[#78AD86]">{goalPct}%</span>
          </div>
          <p className="mt-2 font-display text-xl font-bold">
            {Math.round(progress.dailyMinutesToday * 10) / 10} / {progress.dailyGoalMinutes} min
          </p>
          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#F3ECE4] dark:bg-[#2E2931]">
            <div
              className="h-full rounded-full bg-[#5E8C6A] dark:bg-[#78AD86] transition-all duration-500"
              style={{ width: `${goalPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-[#5E5A57] dark:text-[#C4BCB5]">
            <span>Putki</span>
            <Flame size={16} className="text-[#C68B3C]" />
          </div>
          <p className="mt-2 font-display text-xl font-bold">{progress.streakDays} pv</p>
          <p className="mt-1 text-[11px] text-[#8A837D] dark:text-[#9E9690]">Pieni hetki päivässä riittää</p>
        </div>

        <div className="rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-medium text-[#5E5A57] dark:text-[#C4BCB5]">
            <span>Hallussa</span>
            <Trophy size={16} className="text-[#5E8C6A]" />
          </div>
          <p className="mt-2 font-display text-xl font-bold">
            {masteredCount} <span className="text-sm font-normal text-[#8A837D]">/ {allCards.length}</span>
          </p>
          <p className="mt-1 text-[11px] text-[#8A837D] dark:text-[#9E9690]">
            {completedLessonCount}/{LESSONS.length} tuntia tehty
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('flashcards', { filterFavorites: true })}
          className="rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-[#F8EFEF] dark:bg-[#2C2227] p-4 text-left shadow-2xs hover:border-[#B85D6E] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#984454] dark:text-[#E8A1AF]">
            <span>Suosikit</span>
            <Heart size={16} className="fill-[#B85D6E] text-[#B85D6E] dark:fill-[#D67A8C] dark:text-[#D67A8C]" />
          </div>
          <p className="mt-2 font-display text-xl font-bold">{progress.favorites.length} sanaa</p>
          <p className="mt-1 text-[11px] text-[#984454]/80 dark:text-[#E8A1AF]/80">Avaa oma pakka →</p>
        </button>
      </section>

      {/* Daily Word of the Day */}
      {dailyWord && (
        <section className="rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] p-5 sm:p-6 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#B85D6E] dark:text-[#D67A8C]">
              Päivän sana • {dailyWord.category}
            </span>
            <GenderBadge gender={dailyWord.gender} />
          </div>

          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="ru-text text-2xl sm:text-3xl font-bold text-[#232326] dark:text-[#F4EFEA]">
                {dailyWord.ru}
              </p>
              {showPhonetics && (
                <p className="mt-0.5 text-sm font-medium text-[#B85D6E] dark:text-[#DF8395]">
                  [{dailyWord.phonetic}]
                </p>
              )}
              <p className="mt-1.5 text-base font-medium text-[#5E5A57] dark:text-[#C4BCB5]">
                {dailyWord.fi}
              </p>
            </div>

            <AudioButtons text={dailyWord.ru} onFallback={onAudioFallback} />
          </div>

          <div className="mt-4 rounded-2xl bg-[#FAF7F2] dark:bg-[#2B272D] px-4 py-3 border border-[#EFE7DE] dark:border-[#38323B]">
            <p className="ru-text text-sm sm:text-base font-medium text-[#232326] dark:text-[#F4EFEA]">
              “{dailyWord.exampleRu}”
            </p>
            {showPhonetics && (
              <p className="mt-0.5 text-xs text-[#8A837D] dark:text-[#A69E97]">
                {dailyWord.examplePhonetic}
              </p>
            )}
            <p className="mt-1 text-xs sm:text-sm text-[#5E5A57] dark:text-[#C4BCB5]">
              {dailyWord.exampleFi}
            </p>
          </div>
        </section>
      )}

      {/* Quick Navigation Cards */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#232326] dark:text-[#F4EFEA]">
          Mistä aloitetaan tänään?
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onNavigate('lessons', { lessonId: nextLesson.id })}
            className="group flex items-start gap-4 rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] p-5 text-left transition-all hover:border-[#B85D6E] hover:shadow-sm cursor-pointer"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#B85D6E]/12 text-[#B85D6E] dark:text-[#DF8395]">
              <GraduationCap size={23} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#B85D6E] dark:text-[#DF8395]">
                  Seuraava oppitunti
                </span>
                <span className="text-[11px] text-[#8A837D]">{nextLesson.durationMin} min</span>
              </div>
              <h3 className="mt-1 font-display font-bold text-[#232326] dark:text-[#F4EFEA] group-hover:text-[#B85D6E] dark:group-hover:text-[#DF8395]">
                {nextLesson.titleFi}
              </h3>
              <p className="mt-1 text-xs text-[#5E5A57] dark:text-[#C4BCB5] line-clamp-2">
                {nextLesson.subtitleFi}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('flashcards')}
            className="group flex items-start gap-4 rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] p-5 text-left transition-all hover:border-[#5E8C6A] hover:shadow-sm cursor-pointer"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#5E8C6A]/14 text-[#5E8C6A] dark:text-[#78AD86]">
              <Layers size={23} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#5E8C6A] dark:text-[#78AD86]">
                  Sanakortit (SRS)
                </span>
                <span className="rounded-full bg-[#5E8C6A]/14 px-2 py-0.5 text-[11px] font-semibold text-[#467052] dark:text-[#86BD95]">
                  {dueCount} kerrattavaa
                </span>
              </div>
              <h3 className="mt-1 font-display font-bold text-[#232326] dark:text-[#F4EFEA]">
                Ravintolat, matkat, tyyli & perhe
              </h3>
              <p className="mt-1 text-xs text-[#5E5A57] dark:text-[#C4BCB5]">
                {allCards.length} korttia ääntämisellä, sukuväreillä ja omien sanojen lisäyksellä.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('dialogues')}
            className="group flex items-start gap-4 rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] p-5 text-left transition-all hover:border-[#B85D6E] hover:shadow-sm cursor-pointer"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#C68B3C]/14 text-[#C68B3C] dark:text-[#E0A85C]">
              <MessageCircleHeart size={23} />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-semibold text-[#A46F27] dark:text-[#E0A85C]">
                {DIALOGUES.length} tosielämän chat-tilannetta
              </span>
              <h3 className="mt-1 font-display font-bold text-[#232326] dark:text-[#F4EFEA]">
                Ravintola, butiikki, hotelli & kaverichat
              </h3>
              <p className="mt-1 text-xs text-[#5E5A57] dark:text-[#C4BCB5]">
                Valitse vastaukset, kuuntele luonteva puhe ja saa lempeää palautetta suomeksi.
              </p>
            </div>
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('alphabet')}
              className="flex flex-col justify-between rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-[#F3ECE4]/70 dark:bg-[#262228] p-4 text-left hover:border-[#B85D6E] transition-colors cursor-pointer"
            >
              <Languages size={21} className="text-[#5B84B1] dark:text-[#7FA7D4]" />
              <div className="mt-3">
                <h3 className="font-display text-sm font-bold">Aakkoset & näppäimistö</h3>
                <p className="mt-0.5 text-[11px] text-[#5E5A57] dark:text-[#C4BCB5]">
                  33 kirjainta + kirjoitusharjoitus
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('grammar')}
              className="flex flex-col justify-between rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-[#F3ECE4]/70 dark:bg-[#262228] p-4 text-left hover:border-[#B85D6E] transition-colors cursor-pointer"
            >
              <BookOpen size={21} className="text-[#B85D6E] dark:text-[#DF8395]" />
              <div className="mt-3">
                <h3 className="font-display text-sm font-bold">Kielioppinurkka</h3>
                <p className="mt-0.5 text-[11px] text-[#5E5A57] dark:text-[#C4BCB5]">
                  Akanje, suvut & 6 sijamuotoa
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
