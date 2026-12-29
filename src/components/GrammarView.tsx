import React, { useState } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { GRAMMAR_SECTIONS } from '../data/grammar';
import { AudioButtons } from './AudioButtons';
import { GenderBadge, GenderLegend } from './GenderBadge';

interface GrammarViewProps {
  showPhonetics: boolean;
  onAudioFallback: (msg: string) => void;
}

export const GrammarView: React.FC<GrammarViewProps> = ({ showPhonetics, onAudioFallback }) => {
  const [openIds, setOpenIds] = useState<string[]>([GRAMMAR_SECTIONS[0].id, GRAMMAR_SECTIONS[1].id]);

  const toggleSection = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B85D6E] dark:text-[#D67A8C]">
          Kielioppinurkka • Suomi–Venäjä-silta
        </p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold">
          Pikaoppaat ilman oppikirjajargonia
        </h1>
        <p className="mt-1 text-sm text-[#5E5A57] dark:text-[#C4BCB5]">
          Kaikki olennaiset A1-oivallukset selkeinä kortteina suomen kielen kautta selitettynä.
        </p>
      </div>

      <div className="rounded-2xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] px-4 py-3">
        <GenderLegend />
      </div>

      <div className="space-y-3.5">
        {GRAMMAR_SECTIONS.map((section) => {
          const isOpen = openIds.includes(section.id);
          return (
            <article
              key={section.id}
              className="overflow-hidden rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] shadow-2xs transition-colors"
            >
              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                className="flex w-full items-start justify-between gap-4 p-5 text-left cursor-pointer hover:bg-[#FAF7F2]/60 dark:hover:bg-[#28242B]/60 transition-colors"
              >
                <div className="space-y-1">
                  <span className="inline-block rounded-full bg-[#B85D6E]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#984454] dark:text-[#E8A1AF]">
                    {section.badgeFi}
                  </span>
                  <h2 className="font-display text-lg font-bold text-[#232326] dark:text-[#F4EFEA]">
                    {section.titleFi}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5E5A57] dark:text-[#C4BCB5]">
                    {section.summaryFi}
                  </p>
                </div>
                <ChevronDown
                  size={20}
                  className={`mt-1 shrink-0 text-[#8A837D] transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#B85D6E]' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="border-t border-[#EFE7DE] dark:border-[#322C35] px-5 pb-6 pt-4 space-y-5 animate-fade-up">
                  {/* Suomi-Venäjä-silta */}
                  <div className="flex items-start gap-2.5 rounded-2xl border border-[#5E8C6A]/25 bg-[#5E8C6A]/10 px-4 py-3 text-xs sm:text-sm text-[#2F593B] dark:text-[#A5D6B2]">
                    <Sparkles size={16} className="mt-0.5 shrink-0" />
                    <p>{section.bridgeFi}</p>
                  </div>

                  {/* Key Points */}
                  <div className="space-y-4">
                    {section.keyPoints.map((kp) => (
                      <div key={kp.heading} className="space-y-2">
                        <h3 className="font-display text-sm sm:text-base font-bold text-[#232326] dark:text-[#F4EFEA]">
                          {kp.heading}
                        </h3>
                        <p className="text-xs sm:text-sm leading-relaxed text-[#5E5A57] dark:text-[#C4BCB5]">
                          {kp.bodyFi}
                        </p>

                        {kp.examples && (
                          <div className="grid gap-2 sm:grid-cols-2 pt-1">
                            {kp.examples.map((ex) => (
                              <div
                                key={ex.ru}
                                className="flex items-center justify-between gap-3 rounded-2xl border border-[#EFE7DE] dark:border-[#38323B] bg-[#FAF7F2] dark:bg-[#2B272D] px-3.5 py-2.5"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="ru-text text-sm sm:text-base font-bold text-[#232326] dark:text-[#F4EFEA]">
                                      {ex.ru}
                                    </span>
                                    {ex.gender && <GenderBadge gender={ex.gender} compact />}
                                  </div>
                                  {showPhonetics && (
                                    <p className="text-[11px] font-medium text-[#B85D6E] dark:text-[#DF8395]">
                                      [{ex.phonetic}]
                                    </p>
                                  )}
                                  <p className="text-xs text-[#5E5A57] dark:text-[#C4BCB5]">{ex.fi}</p>
                                </div>
                                <AudioButtons
                                  text={ex.ru}
                                  size="sm"
                                  showSlow={false}
                                  onFallback={onAudioFallback}
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Optional Comparison Table */}
                  {section.table && (
                    <div className="overflow-x-auto rounded-2xl border border-[#E7DFD5] dark:border-[#38323B]">
                      <table className="w-full text-left text-xs sm:text-sm">
                        <thead className="bg-[#F3ECE4] dark:bg-[#2B272D] text-[#232326] dark:text-[#F4EFEA]">
                          <tr>
                            {section.table.headers.map((h) => (
                              <th key={h} className="px-3.5 py-2.5 font-semibold whitespace-nowrap">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFE7DE] dark:divide-[#322C35]">
                          {section.table.rows.map((row, idx) => (
                            <tr key={idx} className="bg-white dark:bg-[#221F24]">
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-3.5 py-2.5 ${
                                    cIdx === 0
                                      ? 'font-semibold text-[#232326] dark:text-[#F4EFEA]'
                                      : 'text-[#5E5A57] dark:text-[#C4BCB5]'
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
