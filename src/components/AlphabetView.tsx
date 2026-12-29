import React, { useState } from 'react';
import { CheckCircle2, Delete, Keyboard, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import {
  ALPHABET_QUIZ_ITEMS,
  CYRILLIC_LETTERS,
  KEYBOARD_PROMPTS,
  LETTER_GROUPS,
  RUSSIAN_KEYBOARD_ROWS,
  transliterateRuToFi,
} from '../data/alphabet';
import { LetterGroupId } from '../types/learning';
import { AudioButtons } from './AudioButtons';
import { GenderBadge } from './GenderBadge';
import { speakRussian } from '../utils/speech';

interface AlphabetViewProps {
  showPhonetics: boolean;
  quizBest: number;
  onCompleteQuiz: (score: number) => void;
  onAudioFallback: (msg: string) => void;
}

type AlphabetSubTab = 'letters' | 'quiz' | 'keyboard';

export const AlphabetView: React.FC<AlphabetViewProps> = ({
  showPhonetics,
  quizBest,
  onCompleteQuiz,
  onAudioFallback,
}) => {
  const [subTab, setSubTab] = useState<AlphabetSubTab>('letters');
  const [activeGroup, setActiveGroup] = useState<LetterGroupId | 'all'>('all');

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  // Keyboard studio state
  const [promptIndex, setPromptIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [freeMode, setFreeMode] = useState(false);

  const visibleGroups =
    activeGroup === 'all'
      ? LETTER_GROUPS
      : LETTER_GROUPS.filter((g) => g.id === activeGroup);

  const currentQuiz = ALPHABET_QUIZ_ITEMS[quizIndex];
  const currentPrompt = KEYBOARD_PROMPTS[promptIndex];
  const isPromptMatched =
    !freeMode && typedText.trim().toLowerCase() === currentPrompt.targetRu.toLowerCase();

  const handleSelectQuizOption = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    if (idx === currentQuiz.correctIndex) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuiz = () => {
    if (quizIndex + 1 < ALPHABET_QUIZ_ITEMS.length) {
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setQuizDone(true);
      onCompleteQuiz(quizScore);
    }
  };

  const handleRestartQuiz = () => {
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizScore(0);
    setQuizDone(false);
  };

  const handleKeyPress = (char: string) => {
    setTypedText((prev) => prev + char);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B85D6E] dark:text-[#D67A8C]">
            Kyrilliset aakkoset • 33 kirjainta
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold">
            Aakkoset, ääntäminen & näppäimistö
          </h1>
          <p className="mt-1 text-sm text-[#5E5A57] dark:text-[#C4BCB5]">
            Loistava kertaus Duolingon päälle: hio akanje-ääntäminen ja harjoittele venäjän kirjoittamista ilman puhelimen näppäimistöasetuksia.
          </p>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="inline-flex w-full sm:w-auto rounded-2xl border border-[#E7DFD5] dark:border-[#38323B] bg-[#F3ECE4]/80 dark:bg-[#221F24] p-1">
        {[
          { id: 'letters' as const, label: '33 kirjainta' },
          { id: 'quiz' as const, label: `Lukutesti (${quizBest}/${ALPHABET_QUIZ_ITEMS.length})` },
          { id: 'keyboard' as const, label: 'Näppäimistö' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`flex-1 sm:flex-none rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              subTab === tab.id
                ? 'bg-white dark:bg-[#312C35] text-[#232326] dark:text-[#F4EFEA] shadow-2xs'
                : 'text-[#5E5A57] dark:text-[#C4BCB5] hover:text-[#232326] dark:hover:text-[#F4EFEA]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: LETTERS */}
      {subTab === 'letters' && (
        <div className="space-y-6">
          {/* Akanje highlight banner */}
          <div className="rounded-3xl border border-[#B85D6E]/25 bg-[#F8EFEF] dark:bg-[#2D2127] p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <Sparkles size={18} className="mt-0.5 shrink-0 text-[#B85D6E] dark:text-[#DF8395]" />
              <div className="text-xs sm:text-sm leading-relaxed text-[#4E363C] dark:text-[#E8CFD5]">
                <strong className="font-semibold text-[#232326] dark:text-[#F4EFEA]">
                  Suomalaisen kultainen muistisääntö (Akanje):
                </strong>{' '}
                Suomessa lausumme jokaisen o:n o:na, mutta venäjässä <em>painoton о</em> ääntyy pehmeänä <strong>a</strong>:na — esim.{' '}
                <span className="ru-text font-semibold">молоко́</span> → <em>malakó</em>,{' '}
                <span className="ru-text font-semibold">оте́ль</span> → <em>atél</em>!
              </div>
            </div>
          </div>

          {/* Group Filter Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveGroup('all')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                activeGroup === 'all'
                  ? 'bg-[#232326] dark:bg-[#F4EFEA] text-white dark:text-[#171518] border-transparent'
                  : 'bg-white dark:bg-[#221F24] text-[#5E5A57] dark:text-[#C4BCB5] border-[#E7DFD5] dark:border-[#38323B]'
              }`}
            >
              Kaikki (33)
            </button>
            {LETTER_GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGroup(g.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  activeGroup === g.id
                    ? 'bg-[#B85D6E] text-white border-[#B85D6E]'
                    : 'bg-white dark:bg-[#221F24] text-[#5E5A57] dark:text-[#C4BCB5] border-[#E7DFD5] dark:border-[#38323B]'
                }`}
              >
                {g.titleFi}
              </button>
            ))}
          </div>

          {visibleGroups.map((group) => {
            const letters = CYRILLIC_LETTERS.filter((l) => l.group === group.id);
            return (
              <section key={group.id} className="space-y-3">
                <div className="rounded-2xl bg-[#F3ECE4]/70 dark:bg-[#221F24] px-4 py-3 border border-[#E7DFD5] dark:border-[#38323B]">
                  <h2 className="font-display text-base sm:text-lg font-bold">
                    {group.titleFi}{' '}
                    <span className="text-xs font-medium text-[#8A837D]">({letters.length})</span>
                  </h2>
                  <p className="text-xs text-[#5E5A57] dark:text-[#C4BCB5] mt-0.5">{group.tipFi}</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {letters.map((letter) => (
                    <div
                      key={letter.id}
                      className="flex flex-col justify-between rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] p-4 shadow-2xs hover:border-[#B85D6E]/60 transition-colors"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-baseline gap-2">
                            <span className="ru-text text-3xl font-extrabold text-[#B85D6E] dark:text-[#DF8395]">
                              {letter.upper} {letter.lower}
                            </span>
                          </div>
                          <span className="rounded-full bg-[#FAF7F2] dark:bg-[#2B272D] border border-[#E7DFD5] dark:border-[#3E3742] px-2.5 py-0.5 text-xs font-semibold text-[#232326] dark:text-[#F4EFEA]">
                            {letter.phoneticFi}
                          </span>
                        </div>
                        <p className="mt-2.5 text-xs leading-relaxed text-[#5E5A57] dark:text-[#C4BCB5]">
                          {letter.tipFi}
                        </p>
                      </div>

                      <div className="mt-4 rounded-2xl bg-[#FAF7F2] dark:bg-[#2B272D] p-3 border border-[#EFE7DE] dark:border-[#38323B]">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="ru-text text-base font-bold text-[#232326] dark:text-[#F4EFEA]">
                              {letter.exampleRu}
                            </p>
                            {showPhonetics && (
                              <p className="text-[11px] font-medium text-[#B85D6E] dark:text-[#DF8395]">
                                [{letter.examplePhonetic}]
                              </p>
                            )}
                            <p className="text-xs text-[#5E5A57] dark:text-[#C4BCB5]">
                              {letter.exampleFi}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-1.5">
                            <GenderBadge gender={letter.exampleGender} compact />
                            <button
                              type="button"
                              onClick={() =>
                                speakRussian(letter.exampleRu, 1.0, { onFallback: onAudioFallback })
                              }
                              aria-label={`Kuuntele ${letter.exampleRu}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white dark:bg-[#221F24] border border-[#E7DFD5] dark:border-[#3E3742] text-[#232326] dark:text-[#F4EFEA] hover:border-[#B85D6E] hover:text-[#B85D6E] cursor-pointer"
                            >
                              <Volume2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* TAB 2: MINI-QUIZ */}
      {subTab === 'quiz' && (
        <section className="mx-auto max-w-xl rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] p-6 shadow-xs">
          {quizDone ? (
            <div className="text-center py-4 space-y-4 animate-pop">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#5E8C6A]/15 text-[#5E8C6A]">
                <CheckCircle2 size={34} />
              </div>
              <h2 className="font-display text-2xl font-extrabold">
                Hienoa työtä, Alma!
              </h2>
              <p className="text-sm text-[#5E5A57] dark:text-[#C4BCB5]">
                Sait <strong className="text-[#232326] dark:text-[#F4EFEA]">{quizScore} / {ALPHABET_QUIZ_ITEMS.length}</strong> oikein kyrillisen lukutestissä.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#B85D6E] hover:bg-[#A24C5D] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                >
                  <RotateCcw size={16} />
                  <span>Tee uudelleen</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSubTab('keyboard')}
                  className="inline-flex items-center gap-2 rounded-2xl border border-[#E7DFD5] dark:border-[#3E3742] px-4 py-2.5 text-sm font-semibold cursor-pointer"
                >
                  <Keyboard size={16} />
                  <span>Kokeile näppäimistöä</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#8A837D]">
                <span>
                  Kysymys {quizIndex + 1} / {ALPHABET_QUIZ_ITEMS.length}
                </span>
                <span>Pisteet: {quizScore}</span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-[#F3ECE4] dark:bg-[#2E2931]">
                <div
                  className="h-full rounded-full bg-[#B85D6E] transition-all duration-300"
                  style={{ width: `${((quizIndex + (selectedOption !== null ? 1 : 0)) / ALPHABET_QUIZ_ITEMS.length) * 100}%` }}
                />
              </div>

              <div className="rounded-3xl bg-[#FAF7F2] dark:bg-[#2B272D] p-6 text-center border border-[#EFE7DE] dark:border-[#38323B]">
                <p className="text-xs font-medium text-[#5E5A57] dark:text-[#C4BCB5]">
                  {currentQuiz.promptLabel}
                </p>
                <p className="ru-text mt-3 text-3xl sm:text-4xl font-extrabold text-[#232326] dark:text-[#F4EFEA]">
                  {currentQuiz.promptRu}
                </p>
                <div className="mt-4 flex justify-center">
                  <AudioButtons text={currentQuiz.promptRu} size="sm" onFallback={onAudioFallback} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {currentQuiz.options.map((opt, idx) => {
                  const chosen = selectedOption === idx;
                  const isCorrect = idx === currentQuiz.correctIndex;
                  let style =
                    'border-[#E7DFD5] dark:border-[#3E3742] bg-white dark:bg-[#262228] hover:border-[#B85D6E]';
                  if (selectedOption !== null) {
                    if (isCorrect) {
                      style =
                        'border-[#5E8C6A] bg-[#5E8C6A]/14 text-[#2F593B] dark:text-[#9FD1AC]';
                    } else if (chosen) {
                      style =
                        'border-[#B85D6E] bg-[#B85D6E]/14 text-[#8E3C4C] dark:text-[#E8A1AF]';
                    } else {
                      style = 'border-[#E7DFD5] dark:border-[#38323B] opacity-55';
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={selectedOption !== null}
                      onClick={() => handleSelectQuizOption(idx)}
                      className={`rounded-2xl border px-4 py-3.5 text-sm sm:text-base font-semibold transition-all cursor-pointer ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="space-y-3 animate-fade-up">
                  <div
                    className={`rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                      selectedOption === currentQuiz.correctIndex
                        ? 'bg-[#5E8C6A]/12 text-[#2F593B] dark:text-[#A5D6B2]'
                        : 'bg-[#B85D6E]/12 text-[#7D3543] dark:text-[#E8A1AF]'
                    }`}
                  >
                    <p className="font-semibold">
                      {selectedOption === currentQuiz.correctIndex
                        ? 'Oikein! ✨'
                        : 'Melkein! Kurkataan ääntäminen:'}
                    </p>
                    <p className="mt-1">{currentQuiz.explanationFi}</p>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextQuiz}
                    className="w-full rounded-2xl bg-[#232326] dark:bg-[#F4EFEA] text-white dark:text-[#171518] py-3 text-sm font-semibold cursor-pointer hover:opacity-90"
                  >
                    {quizIndex + 1 < ALPHABET_QUIZ_ITEMS.length ? 'Seuraava sana →' : 'Katso tulokset'}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: BUILT-IN RUSSIAN KEYBOARD STUDIO */}
      {subTab === 'keyboard' && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold">Venäjän harjoitusnäppäimistö (ЙЦУКЕН)</h2>
              <p className="text-xs text-[#5E5A57] dark:text-[#C4BCB5]">
                Naputtele venäjää ruudulla ilman puhelimen näppäimistöasetuksia.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFreeMode((m) => !m);
                setTypedText('');
              }}
              className="rounded-full border border-[#E7DFD5] dark:border-[#3E3742] bg-white dark:bg-[#221F24] px-3.5 py-1.5 text-xs font-semibold hover:border-[#B85D6E] cursor-pointer"
            >
              {freeMode ? 'Sanahaasteet' : 'Vapaakirjoitus'}
            </button>
          </div>

          {!freeMode && (
            <div className="rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#B85D6E] dark:text-[#DF8395]">
                  Haaste {promptIndex + 1} / {KEYBOARD_PROMPTS.length} • {currentPrompt.meaningFi}
                </p>
                <p className="ru-text mt-0.5 text-xl sm:text-2xl font-extrabold">
                  {currentPrompt.displayRu}{' '}
                  {showPhonetics && (
                    <span className="text-sm font-medium text-[#8A837D]">[{currentPrompt.phonetic}]</span>
                  )}
                </p>
                <p className="mt-0.5 text-xs text-[#5E5A57] dark:text-[#C4BCB5]">{currentPrompt.hintFi}</p>
              </div>
              <div className="flex items-center gap-2">
                <AudioButtons text={currentPrompt.displayRu} size="sm" onFallback={onAudioFallback} />
                <button
                  type="button"
                  onClick={() => {
                    setPromptIndex((i) => (i + 1) % KEYBOARD_PROMPTS.length);
                    setTypedText('');
                  }}
                  className="rounded-full border border-[#E7DFD5] dark:border-[#3E3742] px-3 py-1.5 text-xs font-semibold hover:border-[#B85D6E] cursor-pointer"
                >
                  Vaihda
                </button>
              </div>
            </div>
          )}

          {/* Output Display */}
          <div
            className={`rounded-3xl border p-4 transition-colors ${
              isPromptMatched
                ? 'border-[#5E8C6A] bg-[#5E8C6A]/10'
                : 'border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24]'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-h-[2.25rem] flex-1">
                <p className="ru-text text-2xl sm:text-3xl font-bold tracking-wide text-[#232326] dark:text-[#F4EFEA]">
                  {typedText || (
                    <span className="text-base font-normal text-[#A8A098]">
                      Napauta kirjaimia alta…
                    </span>
                  )}
                </p>
                {typedText && (
                  <p className="mt-1 text-xs text-[#8A837D] dark:text-[#A69E97]">
                    Suomalaisittain: <span className="font-medium">{transliterateRuToFi(typedText)}</span>
                  </p>
                )}
              </div>

              {typedText && (
                <div className="flex items-center gap-1.5">
                  <AudioButtons text={typedText} size="sm" showSlow={false} onFallback={onAudioFallback} />
                  <button
                    type="button"
                    onClick={() => setTypedText('')}
                    className="rounded-full border border-[#E7DFD5] dark:border-[#3E3742] px-2.5 py-1.5 text-xs font-medium text-[#5E5A57] hover:text-[#B85D6E] cursor-pointer"
                  >
                    Tyhjennä
                  </button>
                </div>
              )}
            </div>

            {isPromptMatched && (
              <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#5E8C6A]/15 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#2F593B] dark:text-[#A5D6B2] animate-pop">
                <span>Täydellinen osuma! ✨</span>
                <button
                  type="button"
                  onClick={() => {
                    setPromptIndex((i) => (i + 1) % KEYBOARD_PROMPTS.length);
                    setTypedText('');
                  }}
                  className="rounded-xl bg-[#5E8C6A] px-3 py-1 text-xs text-white cursor-pointer"
                >
                  Seuraava sana →
                </button>
              </div>
            )}
          </div>

          {/* Clickable Russian Keyboard */}
          <div className="rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-[#F3ECE4]/80 dark:bg-[#1E1B20] p-2.5 sm:p-4 space-y-2">
            {RUSSIAN_KEYBOARD_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5">
                {row.map((keyChar) => (
                  <button
                    key={keyChar}
                    type="button"
                    onClick={() => handleKeyPress(keyChar)}
                    className="ru-text flex h-11 min-w-[26px] flex-1 max-w-[48px] items-center justify-center rounded-xl border border-[#E2D8CC] dark:border-[#3A343E] bg-white dark:bg-[#2A262D] text-base sm:text-lg font-semibold text-[#232326] dark:text-[#F4EFEA] shadow-2xs active:scale-95 hover:border-[#B85D6E] transition-all cursor-pointer"
                  >
                    {keyChar}
                  </button>
                ))}
              </div>
            ))}

            <div className="flex justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleKeyPress(' ')}
                className="flex h-10 flex-1 max-w-xs items-center justify-center rounded-xl border border-[#E2D8CC] dark:border-[#3A343E] bg-white dark:bg-[#2A262D] text-xs font-semibold text-[#5E5A57] dark:text-[#C4BCB5] active:scale-98 cursor-pointer"
              >
                Välilyönti
              </button>
              <button
                type="button"
                onClick={() => setTypedText((prev) => prev.slice(0, -1))}
                aria-label="Poista viimeinen kirjain"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#E2D8CC] dark:border-[#3A343E] bg-white dark:bg-[#2A262D] px-4 text-xs font-semibold text-[#232326] dark:text-[#F4EFEA] active:scale-95 cursor-pointer"
              >
                <Delete size={15} />
                <span>Pyyhi</span>
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
