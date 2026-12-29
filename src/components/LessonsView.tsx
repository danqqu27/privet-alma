import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { LESSONS } from '../data/lessons';
import { Lesson, LessonExercise, MatchExercise, TilesExercise } from '../types/learning';
import { AudioButtons } from './AudioButtons';
import { GenderBadge, GenderLegend } from './GenderBadge';

interface LessonsViewProps {
  completedLessons: Record<string, { score: number; total: number; completedAt: number }>;
  initialLessonId?: string | null;
  onClearInitialLesson?: () => void;
  showPhonetics: boolean;
  onCompleteLesson: (lessonId: string, score: number, total: number, durationMin: number) => void;
  onAudioFallback: (msg: string) => void;
}

function deterministicShuffle<T>(items: T[], seed: string): T[] {
  const arr = [...items];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) | 0;
    const j = Math.abs(hash) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const LessonsView: React.FC<LessonsViewProps> = ({
  completedLessons,
  initialLessonId,
  onClearInitialLesson,
  showPhonetics,
  onCompleteLesson,
  onAudioFallback,
}) => {
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [exIndex, setExIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Per-exercise state
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);

  // Tiles state
  const [pickedTileIndices, setPickedTileIndices] = useState<number[]>([]);

  // Match state
  const [selectedRuId, setSelectedRuId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPairFlash, setWrongPairFlash] = useState<string | null>(null);

  useEffect(() => {
    if (initialLessonId) {
      const found = LESSONS.find((l) => l.id === initialLessonId);
      if (found) {
        startLesson(found);
      }
      onClearInitialLesson?.();
    }
  }, [initialLessonId, onClearInitialLesson]);

  const resetExerciseState = () => {
    setAnswered(false);
    setIsCorrect(false);
    setSelectedChoice(null);
    setPickedTileIndices([]);
    setSelectedRuId(null);
    setMatchedIds([]);
    setWrongPairFlash(null);
  };

  const startLesson = (lesson: Lesson) => {
    setActiveLesson(lesson);
    setExIndex(0);
    setScore(0);
    setFinished(false);
    resetExerciseState();
  };

  const currentExercise: LessonExercise | null = activeLesson
    ? activeLesson.exercises[exIndex] ?? null
    : null;

  const shuffledTiles = useMemo(() => {
    if (!currentExercise || currentExercise.type !== 'tiles') return [];
    const ex = currentExercise as TilesExercise;
    const all = [...ex.correctTokens, ...(ex.distractorTokens ?? [])];
    return deterministicShuffle(all, ex.id);
  }, [currentExercise]);

  const shuffledMatchFi = useMemo(() => {
    if (!currentExercise || currentExercise.type !== 'match') return [];
    const ex = currentExercise as MatchExercise;
    return deterministicShuffle(ex.pairs, `${ex.id}-fi`);
  }, [currentExercise]);

  const handleMcqOrListenSelect = (idx: number, correctIndex: number) => {
    if (answered) return;
    setSelectedChoice(idx);
    const ok = idx === correctIndex;
    setIsCorrect(ok);
    setAnswered(true);
    if (ok) setScore((s) => s + 1);
  };

  const handleToggleTile = (poolIdx: number) => {
    if (answered) return;
    if (pickedTileIndices.includes(poolIdx)) {
      setPickedTileIndices((prev) => prev.filter((i) => i !== poolIdx));
    } else {
      setPickedTileIndices((prev) => [...prev, poolIdx]);
    }
  };

  const handleCheckTiles = (ex: TilesExercise) => {
    if (answered) return;
    const built = pickedTileIndices.map((idx) => shuffledTiles[idx]).join(' ');
    const target = ex.correctTokens.join(' ');
    const ok = built === target;
    setIsCorrect(ok);
    setAnswered(true);
    if (ok) setScore((s) => s + 1);
  };

  const handleMatchSelectFi = (fiPairId: string, ex: MatchExercise) => {
    if (answered || !selectedRuId || matchedIds.includes(fiPairId)) return;
    if (selectedRuId === fiPairId) {
      const nextMatched = [...matchedIds, fiPairId];
      setMatchedIds(nextMatched);
      setSelectedRuId(null);
      if (nextMatched.length === ex.pairs.length) {
        setIsCorrect(true);
        setAnswered(true);
        setScore((s) => s + 1);
      }
    } else {
      setWrongPairFlash(fiPairId);
      window.setTimeout(() => setWrongPairFlash(null), 500);
    }
  };

  const handleNext = () => {
    if (!activeLesson) return;
    if (exIndex + 1 < activeLesson.exercises.length) {
      setExIndex((i) => i + 1);
      resetExerciseState();
    } else {
      setFinished(true);
      onCompleteLesson(
        activeLesson.id,
        score,
        activeLesson.exercises.length,
        activeLesson.durationMin
      );
    }
  };

  // ================= LESSON LIST =================
  if (!activeLesson) {
    const completedCount = Object.keys(completedLessons).length;
    return (
      <div className="space-y-6 animate-fade-up">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B85D6E] dark:text-[#D67A8C]">
              Oppitunnit • {completedCount} / {LESSONS.length} suoritettu
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold">
              Lyhyet arjen oppitunnit
            </h1>
            <p className="mt-1 text-sm text-[#5E5A57] dark:text-[#C4BCB5]">
              Rakennettu juuri sinun kiinnostustesi mukaan: ravintolat, shoppailu, matkustaminen, perhe ja rento vapaa-aika.
            </p>
          </div>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          {LESSONS.map((lesson) => {
            const done = completedLessons[lesson.id];
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => startLesson(lesson)}
                className="group flex flex-col justify-between rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] p-5 text-left shadow-2xs transition-all hover:border-[#B85D6E] hover:shadow-sm cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3ECE4] dark:bg-[#2D2830] px-3 py-1 text-[11px] font-semibold text-[#5E5A57] dark:text-[#C4BCB5]">
                      <span>Tunti {lesson.number}</span>
                      <span>•</span>
                      <span>{lesson.themeTag}</span>
                    </span>
                    {done ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#5E8C6A]/15 px-2.5 py-1 text-[11px] font-semibold text-[#3C6A48] dark:text-[#8BC49B]">
                        <CheckCircle2 size={13} />
                        <span>
                          {done.score}/{done.total}
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-[#8A837D]">
                        <Clock size={13} />
                        <span>{lesson.durationMin} min</span>
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 font-display text-lg font-bold text-[#232326] dark:text-[#F4EFEA] group-hover:text-[#B85D6E] dark:group-hover:text-[#DF8395] transition-colors">
                    {lesson.titleFi}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#5E5A57] dark:text-[#C4BCB5]">
                    {lesson.subtitleFi}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#F1E9E0] dark:border-[#322C35] pt-3 text-xs font-semibold text-[#B85D6E] dark:text-[#DF8395]">
                  <span>{lesson.exercises.length} harjoitusta</span>
                  <span className="inline-flex items-center gap-1 transition-transform group-hover:translate-x-0.5">
                    <span>{done ? 'Kertaa' : 'Aloita'}</span>
                    <ArrowRight size={14} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ================= LESSON FINISHED =================
  if (finished) {
    const nextLesson = LESSONS.find((l) => l.number === activeLesson.number + 1);
    return (
      <section className="mx-auto max-w-xl rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] p-7 text-center shadow-xs animate-pop">
        <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-full bg-[#5E8C6A]/15 text-[#5E8C6A]">
          <Trophy size={34} />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#5E8C6A] dark:text-[#78AD86]">
          Oppitunti {activeLesson.number} valmis!
        </p>
        <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold">
          Upeaa työtä, Alma! ✨
        </h2>
        <p className="mt-2 text-sm text-[#5E5A57] dark:text-[#C4BCB5]">
          Suoritit oppitunnin <strong>{activeLesson.titleFi}</strong> tuloksella{' '}
          <strong className="text-[#232326] dark:text-[#F4EFEA]">
            {score} / {activeLesson.exercises.length}
          </strong>{' '}
          ja keräsit +{activeLesson.durationMin} min päivän tavoitteeseen.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {nextLesson && (
            <button
              type="button"
              onClick={() => startLesson(nextLesson)}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#B85D6E] hover:bg-[#A24C5D] px-5 py-3 text-sm font-semibold text-white cursor-pointer"
            >
              <span>Seuraava: {nextLesson.titleFi}</span>
              <ArrowRight size={16} />
            </button>
          )}
          <button
            type="button"
            onClick={() => startLesson(activeLesson)}
            className="inline-flex items-center gap-2 rounded-2xl border border-[#E7DFD5] dark:border-[#3E3742] px-4 py-3 text-sm font-semibold cursor-pointer"
          >
            <RotateCcw size={15} />
            <span>Tee uudelleen</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveLesson(null)}
            className="inline-flex items-center gap-2 rounded-2xl border border-[#E7DFD5] dark:border-[#3E3742] px-4 py-3 text-sm font-semibold cursor-pointer"
          >
            <span>Kaikki oppitunnit</span>
          </button>
        </div>
      </section>
    );
  }

  // ================= ACTIVE EXERCISE =================
  const progressPct = Math.round(
    ((exIndex + (answered ? 1 : 0)) / activeLesson.exercises.length) * 100
  );

  return (
    <div className="mx-auto max-w-2xl space-y-5 animate-fade-up">
      {/* Top Bar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setActiveLesson(null)}
          aria-label="Takaisin oppitunteihin"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] hover:border-[#B85D6E] cursor-pointer"
        >
          <ArrowLeft size={18} />
        </button>

        <div className="flex-1">
          <div className="flex items-center justify-between text-xs font-medium text-[#5E5A57] dark:text-[#C4BCB5]">
            <span className="truncate font-semibold">{activeLesson.titleFi}</span>
            <span className="shrink-0 ml-2">
              {exIndex + 1} / {activeLesson.exercises.length}
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#EFE7DE] dark:bg-[#2D2830]">
            <div
              className="h-full rounded-full bg-[#B85D6E] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Intro Suomi-Venäjä Bridge on First Exercise */}
      {exIndex === 0 && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#5E8C6A]/25 bg-[#5E8C6A]/10 px-4 py-3 text-xs sm:text-sm text-[#2F593B] dark:text-[#A5D6B2]">
          <Sparkles size={16} className="mt-0.5 shrink-0" />
          <p>{activeLesson.bridgeIntroFi}</p>
        </div>
      )}

      {/* Exercise Card */}
      {currentExercise && (
        <section className="rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] p-5 sm:p-7 shadow-xs space-y-5">
          {/* MCQ */}
          {currentExercise.type === 'mcq' && (
            <>
              <div className="space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B85D6E] dark:text-[#DF8395]">
                  Valitse paras vaihtoehto
                </span>
                <h2 className="font-display text-lg sm:text-xl font-bold leading-snug">
                  {currentExercise.promptFi}
                </h2>
              </div>

              {currentExercise.russianPrompt && (
                <div className="rounded-2xl bg-[#FAF7F2] dark:bg-[#2B272D] p-4 flex flex-wrap items-center justify-between gap-3 border border-[#EFE7DE] dark:border-[#38323B]">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="ru-text text-xl sm:text-2xl font-bold">
                        {currentExercise.russianPrompt}
                      </span>
                      {currentExercise.russianGender && (
                        <GenderBadge gender={currentExercise.russianGender} compact />
                      )}
                    </div>
                    {showPhonetics && currentExercise.russianPhonetic && (
                      <p className="text-xs font-medium text-[#B85D6E] dark:text-[#DF8395]">
                        [{currentExercise.russianPhonetic}]
                      </p>
                    )}
                  </div>
                  <AudioButtons
                    text={currentExercise.russianPrompt}
                    size="sm"
                    onFallback={onAudioFallback}
                  />
                </div>
              )}

              <div className="space-y-2.5">
                {currentExercise.options.map((opt, idx) => {
                  const chosen = selectedChoice === idx;
                  const right = idx === currentExercise.correctIndex;
                  let cls =
                    'border-[#E7DFD5] dark:border-[#3E3742] bg-[#FAF7F2]/50 dark:bg-[#27232A] hover:border-[#B85D6E]';
                  if (answered) {
                    if (right) {
                      cls = 'border-[#5E8C6A] bg-[#5E8C6A]/14 text-[#274F33] dark:text-[#A5D6B2]';
                    } else if (chosen) {
                      cls = 'border-[#B85D6E] bg-[#B85D6E]/14 text-[#8E3C4C] dark:text-[#E8A1AF]';
                    } else {
                      cls = 'border-[#E7DFD5] dark:border-[#38323B] opacity-55';
                    }
                  }
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={answered}
                      onClick={() => handleMcqOrListenSelect(idx, currentExercise.correctIndex)}
                      className={`w-full rounded-2xl border p-4 text-left transition-all cursor-pointer ${cls}`}
                    >
                      <p
                        className={`${
                          opt.isRussian ? 'ru-text text-base sm:text-lg' : 'text-sm sm:text-base'
                        } font-semibold`}
                      >
                        {opt.label}
                      </p>
                      {showPhonetics && opt.sublabel && (
                        <p className="mt-0.5 text-xs text-[#8A837D] dark:text-[#A69E97]">
                          [{opt.sublabel}]
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* LISTEN */}
          {currentExercise.type === 'listen' && (
            <>
              <div className="space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5E8C6A] dark:text-[#78AD86]">
                  Kuuntele & ymmärrä
                </span>
                <h2 className="font-display text-lg sm:text-xl font-bold leading-snug">
                  {currentExercise.promptFi}
                </h2>
              </div>

              <div className="rounded-3xl bg-[#FAF7F2] dark:bg-[#2B272D] p-5 text-center border border-[#EFE7DE] dark:border-[#38323B] space-y-3">
                <AudioButtons text={currentExercise.audioRu} onFallback={onAudioFallback} />
                {answered ? (
                  <div className="pt-2 border-t border-[#E7DFD5] dark:border-[#38323B] animate-fade-up">
                    <p className="ru-text text-lg font-bold">{currentExercise.transcriptRu}</p>
                    {showPhonetics && (
                      <p className="text-xs font-medium text-[#B85D6E] dark:text-[#DF8395]">
                        [{currentExercise.transcriptPhonetic}]
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-[#8A837D] dark:text-[#A69E97]">
                    Teksti paljastuu vastauksen jälkeen — voit kuunnella myös 0.7x-nopeudella!
                  </p>
                )}
              </div>

              <div className="space-y-2.5">
                {currentExercise.options.map((opt, idx) => {
                  const chosen = selectedChoice === idx;
                  const right = idx === currentExercise.correctIndex;
                  let cls =
                    'border-[#E7DFD5] dark:border-[#3E3742] bg-[#FAF7F2]/50 dark:bg-[#27232A] hover:border-[#B85D6E]';
                  if (answered) {
                    if (right) {
                      cls = 'border-[#5E8C6A] bg-[#5E8C6A]/14 text-[#274F33] dark:text-[#A5D6B2]';
                    } else if (chosen) {
                      cls = 'border-[#B85D6E] bg-[#B85D6E]/14 text-[#8E3C4C] dark:text-[#E8A1AF]';
                    } else {
                      cls = 'border-[#E7DFD5] dark:border-[#38323B] opacity-55';
                    }
                  }
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={answered}
                      onClick={() => handleMcqOrListenSelect(idx, currentExercise.correctIndex)}
                      className={`w-full rounded-2xl border p-4 text-left text-sm sm:text-base font-semibold transition-all cursor-pointer ${cls}`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* TILES */}
          {currentExercise.type === 'tiles' && (
            <>
              <div className="space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C68B3C] dark:text-[#E0A85C]">
                  Rakenna lause
                </span>
                <h2 className="font-display text-lg sm:text-xl font-bold leading-snug">
                  {currentExercise.promptFi}
                </h2>
                <p className="rounded-2xl bg-[#FAF7F2] dark:bg-[#2B272D] px-4 py-3 text-sm font-semibold text-[#5E5A57] dark:text-[#D5CDC6]">
                  “{currentExercise.finnishSentence}”
                </p>
              </div>

              {/* Drop zone */}
              <div className="min-h-[68px] rounded-2xl border-2 border-dashed border-[#DFD4C8] dark:border-[#423A46] bg-[#FAF7F2]/70 dark:bg-[#1E1B20] p-3 flex flex-wrap gap-2 items-center">
                {pickedTileIndices.length === 0 ? (
                  <span className="text-xs text-[#9A928B]">
                    Napauta sanapaloja alta oikeassa järjestyksessä…
                  </span>
                ) : (
                  pickedTileIndices.map((poolIdx) => (
                    <button
                      key={`picked-${poolIdx}`}
                      type="button"
                      disabled={answered}
                      onClick={() => handleToggleTile(poolIdx)}
                      className="ru-text rounded-xl bg-[#B85D6E] px-3.5 py-2 text-sm sm:text-base font-semibold text-white shadow-2xs cursor-pointer"
                    >
                      {shuffledTiles[poolIdx]}
                    </button>
                  ))
                )}
              </div>

              {/* Tile pool */}
              <div className="flex flex-wrap gap-2">
                {shuffledTiles.map((token, poolIdx) => {
                  const used = pickedTileIndices.includes(poolIdx);
                  return (
                    <button
                      key={`pool-${poolIdx}-${token}`}
                      type="button"
                      disabled={answered || used}
                      onClick={() => handleToggleTile(poolIdx)}
                      className={`ru-text rounded-xl border px-3.5 py-2 text-sm sm:text-base font-semibold transition-all cursor-pointer ${
                        used
                          ? 'border-transparent bg-[#EFE7DE] dark:bg-[#2B272D] text-transparent select-none'
                          : 'border-[#E2D8CC] dark:border-[#3E3742] bg-white dark:bg-[#29252C] text-[#232326] dark:text-[#F4EFEA] hover:border-[#B85D6E] shadow-2xs'
                      }`}
                    >
                      {token}
                    </button>
                  );
                })}
              </div>

              {!answered && (
                <button
                  type="button"
                  disabled={pickedTileIndices.length === 0}
                  onClick={() => handleCheckTiles(currentExercise)}
                  className="w-full rounded-2xl bg-[#B85D6E] hover:bg-[#A24C5D] disabled:opacity-45 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
                >
                  Tarkista lause
                </button>
              )}

              {answered && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF7F2] dark:bg-[#2B272D] px-4 py-3 border border-[#EFE7DE] dark:border-[#38323B]">
                  <div>
                    <p className="ru-text text-base font-bold">{currentExercise.fullRuWithStress}</p>
                    {showPhonetics && (
                      <p className="text-xs font-medium text-[#B85D6E] dark:text-[#DF8395]">
                        [{currentExercise.fullPhonetic}]
                      </p>
                    )}
                  </div>
                  <AudioButtons
                    text={currentExercise.fullRuWithStress}
                    size="sm"
                    onFallback={onAudioFallback}
                  />
                </div>
              )}
            </>
          )}

          {/* MATCH */}
          {currentExercise.type === 'match' && (
            <>
              <div className="space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5B84B1] dark:text-[#7FA7D4]">
                  Yhdistä parit
                </span>
                <h2 className="font-display text-lg sm:text-xl font-bold leading-snug">
                  {currentExercise.promptFi}
                </h2>
                <p className="text-xs text-[#8A837D]">
                  Valitse ensin venäjänkielinen sana vasemmalta ja sitten vastaava suomennos oikealta.
                </p>
              </div>

              {currentExercise.pairs.some((p) => p.gender) && <GenderLegend />}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2.5">
                  {currentExercise.pairs.map((pair) => {
                    const matched = matchedIds.includes(pair.id);
                    const selected = selectedRuId === pair.id;
                    return (
                      <button
                        key={`ru-${pair.id}`}
                        type="button"
                        disabled={matched}
                        onClick={() => setSelectedRuId(pair.id)}
                        className={`w-full rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                          matched
                            ? 'border-[#5E8C6A]/40 bg-[#5E8C6A]/12 opacity-75'
                            : selected
                            ? 'border-[#B85D6E] bg-[#B85D6E]/12 shadow-xs'
                            : 'border-[#E7DFD5] dark:border-[#3E3742] bg-[#FAF7F2]/60 dark:bg-[#27232A] hover:border-[#B85D6E]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="ru-text text-sm sm:text-base font-bold">{pair.ru}</span>
                          {pair.gender && <GenderBadge gender={pair.gender} compact />}
                        </div>
                        {showPhonetics && (
                          <p className="mt-0.5 text-[11px] text-[#8A837D] dark:text-[#A69E97]">
                            [{pair.phonetic}]
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2.5">
                  {shuffledMatchFi.map((pair) => {
                    const matched = matchedIds.includes(pair.id);
                    const wrong = wrongPairFlash === pair.id;
                    return (
                      <button
                        key={`fi-${pair.id}`}
                        type="button"
                        disabled={matched || !selectedRuId}
                        onClick={() => handleMatchSelectFi(pair.id, currentExercise)}
                        className={`flex min-h-[60px] w-full items-center rounded-2xl border p-3 text-left text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                          matched
                            ? 'border-[#5E8C6A]/40 bg-[#5E8C6A]/12 text-[#2F593B] dark:text-[#A5D6B2] opacity-75'
                            : wrong
                            ? 'border-[#B85D6E] bg-[#B85D6E]/20'
                            : selectedRuId
                            ? 'border-[#DFD4C8] dark:border-[#443C47] bg-white dark:bg-[#2A262D] hover:border-[#5E8C6A]'
                            : 'border-[#E7DFD5] dark:border-[#38323B] bg-[#FAF7F2]/40 dark:bg-[#242026] opacity-80'
                        }`}
                      >
                        {pair.fi}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Instant Feedback & Continue */}
          {answered && (
            <div className="space-y-3 pt-2 animate-fade-up">
              <div
                className={`rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                  isCorrect
                    ? 'bg-[#5E8C6A]/12 text-[#274F33] dark:text-[#A5D6B2]'
                    : 'bg-[#B85D6E]/12 text-[#7D3543] dark:text-[#E8A1AF]'
                }`}
              >
                <p className="font-bold">
                  {isCorrect ? 'Aivan oikein! ✨' : 'Hyvä yritys — katsotaan yhdessä:'}
                </p>
                <p className="mt-1">{currentExercise.explanationFi}</p>
                {currentExercise.bridgeTipFi && (
                  <p className="mt-2 border-t border-current/15 pt-2 font-medium">
                    💡 {currentExercise.bridgeTipFi}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="w-full rounded-2xl bg-[#232326] dark:bg-[#F4EFEA] text-white dark:text-[#171518] py-3.5 text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                {exIndex + 1 < activeLesson.exercises.length
                  ? 'Seuraava harjoitus →'
                  : 'Viimeistele oppitunti ✨'}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
