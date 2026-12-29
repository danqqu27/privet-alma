import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  MessageCircleHeart,
  RotateCcw,
} from 'lucide-react';
import { DIALOGUES } from '../data/dialogues';
import { DialogueOption, DialogueScenario } from '../types/learning';
import { AudioButtons } from './AudioButtons';
import { speakRussian } from '../utils/speech';

interface DialoguesViewProps {
  completedDialogues: Record<string, number>;
  showPhonetics: boolean;
  onCompleteDialogue: (dialogueId: string) => void;
  onAudioFallback: (msg: string) => void;
}

interface ChatEntry {
  id: string;
  sender: 'npc' | 'user';
  speaker: string;
  ru: string;
  phonetic: string;
  fi: string;
  feedbackFi?: string;
  isBest?: boolean;
}

export const DialoguesView: React.FC<DialoguesViewProps> = ({
  completedDialogues,
  showPhonetics,
  onCompleteDialogue,
  onAudioFallback,
}) => {
  const [activeScenario, setActiveScenario] = useState<DialogueScenario | null>(null);
  const [turnIndex, setTurnIndex] = useState(0);
  const [history, setHistory] = useState<ChatEntry[]>([]);
  const [showNpcTranslations, setShowNpcTranslations] = useState(false);
  const [showOptionHints, setShowOptionHints] = useState(false);
  const [completed, setCompleted] = useState(false);

  const startScenario = (scenario: DialogueScenario) => {
    const firstTurn = scenario.turns[0];
    setActiveScenario(scenario);
    setTurnIndex(0);
    setCompleted(false);
    setShowOptionHints(false);
    setHistory([
      {
        id: `npc-${firstTurn.id}`,
        sender: 'npc',
        speaker: firstTurn.speakerName,
        ru: firstTurn.npcRu,
        phonetic: firstTurn.npcPhonetic,
        fi: firstTurn.npcFi,
      },
    ]);
  };

  const handleChooseReply = (option: DialogueOption) => {
    if (!activeScenario || completed) return;

    speakRussian(option.ru, 1.0, { onFallback: onAudioFallback });

    const userEntry: ChatEntry = {
      id: `user-${option.id}-${Date.now()}`,
      sender: 'user',
      speaker: 'Alma',
      ru: option.ru,
      phonetic: option.phonetic,
      fi: option.fiHint,
      feedbackFi: option.feedbackFi,
      isBest: option.isBest,
    };

    const nextIdx = turnIndex + 1;
    if (nextIdx < activeScenario.turns.length) {
      const nextTurn = activeScenario.turns[nextIdx];
      setHistory((prev) => [
        ...prev,
        userEntry,
        {
          id: `npc-${nextTurn.id}`,
          sender: 'npc',
          speaker: nextTurn.speakerName,
          ru: nextTurn.npcRu,
          phonetic: nextTurn.npcPhonetic,
          fi: nextTurn.npcFi,
        },
      ]);
      setTurnIndex(nextIdx);
      setShowOptionHints(false);
    } else {
      setHistory((prev) => [
        ...prev,
        userEntry,
        {
          id: `npc-closing`,
          sender: 'npc',
          speaker: activeScenario.partnerName,
          ru: activeScenario.closingRu,
          phonetic: activeScenario.closingPhonetic,
          fi: activeScenario.closingFi,
        },
      ]);
      setCompleted(true);
      onCompleteDialogue(activeScenario.id);
    }
  };

  // ================= SCENARIO PICKER =================
  if (!activeScenario) {
    return (
      <div className="space-y-6 animate-fade-up">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B85D6E] dark:text-[#D67A8C]">
            Keskustelut • Mini-chatit
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold">
            Harjoittele oikeita tilanteita
          </h1>
          <p className="mt-1 text-sm text-[#5E5A57] dark:text-[#C4BCB5]">
            Valitse tilanne ja juttele rennosti venäjäksi. Saat halutessasi suomenkielisen vinkin ja lempeää palautetta jokaisesta repliikistä.
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          {DIALOGUES.map((dlg) => {
            const done = Boolean(completedDialogues[dlg.id]);
            return (
              <button
                key={dlg.id}
                type="button"
                onClick={() => startScenario(dlg)}
                className="group flex flex-col justify-between rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] p-5 text-left shadow-2xs transition-all hover:border-[#B85D6E] hover:shadow-sm cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#F3ECE4] dark:bg-[#2D2830] px-3 py-1 text-[11px] font-semibold text-[#5E5A57] dark:text-[#C4BCB5]">
                      {dlg.settingTag}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#5E8C6A]/15 px-2.5 py-1 text-[11px] font-semibold text-[#3C6A48] dark:text-[#8BC49B]">
                        <CheckCircle2 size={13} />
                        <span>Tehty</span>
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 font-display text-lg font-bold text-[#232326] dark:text-[#F4EFEA] group-hover:text-[#B85D6E] dark:group-hover:text-[#DF8395]">
                    {dlg.titleFi}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#5E5A57] dark:text-[#C4BCB5]">
                    {dlg.subtitleFi}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#F1E9E0] dark:border-[#322C35] pt-3 text-xs">
                  <span className="text-[#8A837D]">
                    Keskustelukumppani: <strong className="text-[#232326] dark:text-[#F4EFEA]">{dlg.partnerName}</strong> ({dlg.partnerRole})
                  </span>
                  <MessageCircleHeart size={16} className="text-[#B85D6E] dark:text-[#DF8395]" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ================= ACTIVE CHAT =================
  const currentTurn = activeScenario.turns[turnIndex];

  return (
    <div className="mx-auto max-w-2xl space-y-4 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setActiveScenario(null)}
            aria-label="Takaisin keskusteluihin"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E7DFD5] dark:border-[#3E3742] hover:border-[#B85D6E] cursor-pointer"
          >
            <ArrowLeft size={17} />
          </button>
          <div className="min-w-0">
            <h2 className="truncate font-display text-sm sm:text-base font-bold">
              {activeScenario.titleFi}
            </h2>
            <p className="text-[11px] text-[#8A837D]">
              {activeScenario.partnerName} • {activeScenario.partnerRole}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowNpcTranslations((s) => !s)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E7DFD5] dark:border-[#3E3742] px-3 py-1.5 text-xs font-semibold text-[#5E5A57] dark:text-[#C4BCB5] hover:border-[#B85D6E] cursor-pointer"
        >
          {showNpcTranslations ? <EyeOff size={14} /> : <Eye size={14} />}
          <span>{showNpcTranslations ? 'Piilota suomi' : 'Suomennos'}</span>
        </button>
      </div>

      {/* Intro */}
      <p className="px-1 text-xs text-[#5E5A57] dark:text-[#C4BCB5]">{activeScenario.introFi}</p>

      {/* Chat Thread */}
      <div className="space-y-3.5">
        {history.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col animate-fade-up ${
              msg.sender === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <span className="mb-1 px-2 text-[11px] font-medium text-[#8A837D]">{msg.speaker}</span>
            <div
              className={`max-w-[90%] rounded-3xl px-4 py-3.5 shadow-2xs space-y-2 ${
                msg.sender === 'user'
                  ? 'rounded-tr-lg bg-[#B85D6E] text-white'
                  : 'rounded-tl-lg border border-[#E7DFD5] dark:border-[#38323B] bg-white dark:bg-[#221F24] text-[#232326] dark:text-[#F4EFEA]'
              }`}
            >
              <p className="ru-text text-base font-semibold leading-snug">{msg.ru}</p>
              {showPhonetics && (
                <p
                  className={`text-xs ${
                    msg.sender === 'user'
                      ? 'text-white/85'
                      : 'text-[#B85D6E] dark:text-[#DF8395]'
                  }`}
                >
                  [{msg.phonetic}]
                </p>
              )}
              {(showNpcTranslations || msg.sender === 'user') && (
                <p
                  className={`text-xs ${
                    msg.sender === 'user'
                      ? 'text-white/90 border-t border-white/20 pt-1.5'
                      : 'text-[#5E5A57] dark:text-[#C4BCB5] border-t border-[#EFE7DE] dark:border-[#342E38] pt-1.5'
                  }`}
                >
                  {msg.fi}
                </p>
              )}
              <div className="pt-0.5">
                <AudioButtons text={msg.ru} size="sm" onFallback={onAudioFallback} />
              </div>
            </div>

            {msg.feedbackFi && (
              <div
                className={`mt-1.5 max-w-[88%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                  msg.isBest
                    ? 'bg-[#5E8C6A]/14 text-[#2F593B] dark:text-[#A5D6B2]'
                    : 'bg-[#C68B3C]/14 text-[#7D5317] dark:text-[#EBC184]'
                }`}
              >
                {msg.isBest ? '✨ ' : '💡 '}
                {msg.feedbackFi}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Reply Choices or Completion */}
      {completed ? (
        <div className="rounded-3xl border border-[#5E8C6A]/35 bg-[#5E8C6A]/10 p-5 text-center space-y-3 animate-pop">
          <p className="font-display text-lg font-bold text-[#2F593B] dark:text-[#A5D6B2]">
            Keskustelu suoritettu! Loistavaa, Alma! ✨
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => startScenario(activeScenario)}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-[#5E8C6A]/40 bg-white dark:bg-[#221F24] px-4 py-2.5 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw size={14} />
              <span>Kokeile toisia vastauksia</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveScenario(null)}
              className="rounded-2xl bg-[#B85D6E] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
            >
              Valitse uusi tilanne
            </button>
          </div>
        </div>
      ) : (
        currentTurn && (
          <div className="rounded-3xl border border-[#E7DFD5] dark:border-[#38323B] bg-[#F3ECE4]/75 dark:bg-[#1F1C22] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#5E5A57] dark:text-[#C4BCB5]">
                Valitse vastauksesi ({turnIndex + 1}/{activeScenario.turns.length}):
              </span>
              <button
                type="button"
                onClick={() => setShowOptionHints((h) => !h)}
                className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-[#2B272D] border border-[#E7DFD5] dark:border-[#3E3742] px-3 py-1 text-[11px] font-semibold text-[#B85D6E] dark:text-[#DF8395] cursor-pointer"
              >
                <HelpCircle size={13} />
                <span>{showOptionHints ? 'Piilota vinkit' : 'Vinkki suomeksi'}</span>
              </button>
            </div>

            <div className="space-y-2">
              {currentTurn.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleChooseReply(opt)}
                  className="w-full rounded-2xl border border-[#E2D8CC] dark:border-[#3E3742] bg-white dark:bg-[#262228] p-3.5 text-left hover:border-[#B85D6E] hover:shadow-2xs transition-all cursor-pointer"
                >
                  <p className="ru-text text-sm sm:text-base font-bold text-[#232326] dark:text-[#F4EFEA]">
                    {opt.ru}
                  </p>
                  {showPhonetics && (
                    <p className="mt-0.5 text-xs text-[#8A837D] dark:text-[#A69E97]">
                      [{opt.phonetic}]
                    </p>
                  )}
                  {showOptionHints && (
                    <p className="mt-1.5 text-xs font-medium text-[#B85D6E] dark:text-[#DF8395]">
                      → {opt.fiHint}
                    </p>
                  )}
                </button>
              ))}
            </div>
          </div>
        )
      )}
    </div>
  );
};
