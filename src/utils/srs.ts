import { SrsCardState, UserProgress } from '../types/learning';

export type SrsRating = 'hard' | 'good' | 'easy';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function computeNextSrsState(
  prev: SrsCardState | undefined,
  rating: SrsRating,
  nowMs: number = Date.now()
): SrsCardState {
  const prevInterval = prev?.intervalDays ?? 0;
  const prevEase = prev?.easeFactor ?? 2.5;
  const prevReps = prev?.repetitions ?? 0;

  if (rating === 'hard') {
    // Review again soon (10 minutes)
    return {
      intervalDays: 0,
      easeFactor: Math.max(1.3, prevEase - 0.2),
      repetitions: 0,
      nextReviewAt: nowMs + 10 * 60 * 1000,
      lastRating: 'hard',
      mastered: false,
    };
  }

  if (rating === 'good') {
    const nextReps = prevReps + 1;
    const nextInterval =
      nextReps === 1 ? 1 : nextReps === 2 ? 3 : Math.max(3, Math.round(prevInterval * prevEase));
    return {
      intervalDays: nextInterval,
      easeFactor: prevEase,
      repetitions: nextReps,
      nextReviewAt: nowMs + nextInterval * 24 * 60 * 60 * 1000,
      lastRating: 'good',
      mastered: nextReps >= 2 || nextInterval >= 3,
    };
  }

  // rating === 'easy'
  const nextReps = prevReps + 1;
  const nextInterval =
    nextReps === 1 ? 4 : Math.max(5, Math.round((prevInterval || 2) * (prevEase + 0.25)));
  return {
    intervalDays: nextInterval,
    easeFactor: Math.min(3.0, prevEase + 0.15),
    repetitions: nextReps,
    nextReviewAt: nowMs + nextInterval * 24 * 60 * 60 * 1000,
    lastRating: 'easy',
    mastered: true,
  };
}

export function formatNextIntervalFi(rating: SrsRating, prev?: SrsCardState): string {
  const next = computeNextSrsState(prev, rating);
  if (next.intervalDays === 0) return '10 min';
  if (next.intervalDays === 1) return '1 pv';
  return `${next.intervalDays} pv`;
}

export function isCardDue(state: SrsCardState | undefined, nowMs: number = Date.now()): boolean {
  if (!state) return true;
  return state.nextReviewAt <= nowMs;
}

export function createInitialProgress(): UserProgress {
  const today = getTodayKey();
  return {
    streakDays: 1,
    lastActiveDate: null,
    dailyMinutesToday: 0,
    dailyGoalMinutes: 5,
    dailyDate: today,
    completedLessons: {},
    completedDialogues: {},
    alphabetQuizBest: 0,
    srs: {},
    favorites: ['fc-restoran', 'fc-puteshestviye', 'fc-semya'],
    customCards: [],
    settings: {
      darkMode: false,
      showPhonetics: true,
    },
    updatedAt: Date.now(),
  };
}

export function touchDailyActivity(progress: UserProgress, minutesEarned: number): UserProgress {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  let streakDays = progress.streakDays;
  if (progress.lastActiveDate === today) {
    // Already active today
    streakDays = Math.max(1, streakDays);
  } else if (progress.lastActiveDate === yesterday) {
    streakDays = progress.streakDays + 1;
  } else {
    streakDays = 1;
  }

  const baseMinutes = progress.dailyDate === today ? progress.dailyMinutesToday : 0;

  return {
    ...progress,
    streakDays,
    lastActiveDate: today,
    dailyDate: today,
    dailyMinutesToday: baseMinutes + minutesEarned,
    updatedAt: Date.now(),
  };
}
