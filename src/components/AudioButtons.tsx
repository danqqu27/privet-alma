import React, { useState } from 'react';
import { Volume2, Snail } from 'lucide-react';
import { speakRussian } from '../utils/speech';

interface AudioButtonsProps {
  text: string;
  size?: 'sm' | 'md';
  showSlow?: boolean;
  onFallback?: (msg: string) => void;
  className?: string;
}

export const AudioButtons: React.FC<AudioButtonsProps> = ({
  text,
  size = 'md',
  showSlow = true,
  onFallback,
  className = '',
}) => {
  const [speakingMode, setSpeakingMode] = useState<'normal' | 'slow' | null>(null);

  const handleSpeak = (e: React.MouseEvent, mode: 'normal' | 'slow') => {
    e.stopPropagation();
    setSpeakingMode(mode);
    speakRussian(text, mode === 'normal' ? 1.0 : 0.7, {
      onStart: () => setSpeakingMode(mode),
      onEnd: () => setSpeakingMode(null),
      onFallback: (msg) => {
        onFallback?.(msg);
        setSpeakingMode(null);
      },
    });
  };

  const btnPadding = size === 'sm' ? 'px-2.5 py-1.5 text-xs gap-1' : 'px-3 py-2 text-xs sm:text-sm gap-1.5';
  const iconSize = size === 'sm' ? 14 : 16;

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <button
        type="button"
        onClick={(e) => handleSpeak(e, 'normal')}
        aria-label={`Kuuntele venäjäksi: ${text}`}
        className={`inline-flex items-center justify-center rounded-full font-medium transition-all cursor-pointer border
          ${btnPadding}
          ${
            speakingMode === 'normal'
              ? 'bg-[#B85D6E] text-white border-[#B85D6E] animate-speaking shadow-sm'
              : 'bg-[#FAF7F2] dark:bg-[#2B272D] text-[#232326] dark:text-[#F4EFEA] border-[#E7DFD5] dark:border-[#3E3742] hover:border-[#B85D6E] hover:text-[#B85D6E] dark:hover:text-[#D67A8C]'
          }`}
      >
        <Volume2 size={iconSize} />
        <span>Kuuntele</span>
      </button>

      {showSlow && (
        <button
          type="button"
          onClick={(e) => handleSpeak(e, 'slow')}
          aria-label={`Kuuntele hitaasti: ${text}`}
          title="Hidas ääntäminen (0.7x)"
          className={`inline-flex items-center justify-center rounded-full font-medium transition-all cursor-pointer border
            ${btnPadding}
            ${
              speakingMode === 'slow'
                ? 'bg-[#5E8C6A] text-white border-[#5E8C6A] animate-speaking shadow-sm'
                : 'bg-[#FAF7F2] dark:bg-[#2B272D] text-[#5E5A57] dark:text-[#C4BCB5] border-[#E7DFD5] dark:border-[#3E3742] hover:border-[#5E8C6A] hover:text-[#5E8C6A] dark:hover:text-[#78AD86]'
            }`}
        >
          <Snail size={iconSize} />
          <span>0.7x</span>
        </button>
      )}
    </div>
  );
};
