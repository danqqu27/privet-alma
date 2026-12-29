import React from 'react';
import { Gender } from '../types/learning';

export const GENDER_META: Record<
  Gender,
  { labelFi: string; shortFi: string; dotClass: string; pillClass: string }
> = {
  m: {
    labelFi: 'Maskuliini',
    shortFi: 'M',
    dotClass: 'bg-[#5B84B1] dark:bg-[#7FA7D4]',
    pillClass:
      'bg-[#5B84B1]/12 text-[#3E648F] dark:bg-[#7FA7D4]/15 dark:text-[#9FC0E4] border-[#5B84B1]/25',
  },
  f: {
    labelFi: 'Feminiini',
    shortFi: 'F',
    dotClass: 'bg-[#B85D6E] dark:bg-[#DF8395]',
    pillClass:
      'bg-[#B85D6E]/12 text-[#984454] dark:bg-[#DF8395]/15 dark:text-[#E8A1AF] border-[#B85D6E]/25',
  },
  n: {
    labelFi: 'Neutri',
    shortFi: 'N',
    dotClass: 'bg-[#C68B3C] dark:bg-[#E0A85C]',
    pillClass:
      'bg-[#C68B3C]/14 text-[#946421] dark:bg-[#E0A85C]/15 dark:text-[#EBC184] border-[#C68B3C]/25',
  },
  p: {
    labelFi: 'Fraasi / monikko',
    shortFi: '•',
    dotClass: 'bg-[#8A837D] dark:bg-[#A69E97]',
    pillClass:
      'bg-[#8A837D]/12 text-[#5E5A57] dark:bg-[#A69E97]/15 dark:text-[#C4BCB5] border-[#8A837D]/25',
  },
};

export const GenderBadge: React.FC<{ gender: Gender; compact?: boolean }> = ({
  gender,
  compact = false,
}) => {
  const meta = GENDER_META[gender];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${meta.pillClass}`}
      title={meta.labelFi}
    >
      <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
      <span>{compact ? meta.shortFi : meta.labelFi}</span>
    </span>
  );
};

export const GenderLegend: React.FC<{ className?: string }> = ({ className = '' }) => {
  const items: Gender[] = ['m', 'f', 'n'];
  return (
    <div
      className={`flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#5E5A57] dark:text-[#C4BCB5] ${className}`}
    >
      <span className="font-medium text-[#232326] dark:text-[#F4EFEA]">Sukuvärit:</span>
      {items.map((g) => (
        <span key={g} className="inline-flex items-center gap-1.5">
          <span className={`h-2.5 w-2.5 rounded-full ${GENDER_META[g].dotClass}`} />
          <span>{GENDER_META[g].labelFi}</span>
        </span>
      ))}
    </div>
  );
};
