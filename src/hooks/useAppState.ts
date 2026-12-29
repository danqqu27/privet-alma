import { useCallback, useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { FlashcardItem, UserProgress } from '../types/learning';
import {
  computeNextSrsState,
  createInitialProgress,
  getTodayKey,
  SrsRating,
  touchDailyActivity,
} from '../utils/srs';
import {
  isFirebaseConfigured,
  loadCloudProgress,
  mergeProgress,
  saveCloudProgress,
  signInWithGoogle,
  signOutUser,
  subscribeToAuth,
} from '../services/firebase';

const STORAGE_KEY = 'privet_alma_progress_v1';

function loadLocalProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const initial = createInitialProgress();
    const today = getTodayKey();
    const sameDay = parsed.dailyDate === today;

    return {
      ...initial,
      ...parsed,
      dailyDate: today,
      dailyMinutesToday: sameDay ? parsed.dailyMinutesToday ?? 0 : 0,
      settings: {
        ...initial.settings,
        ...(parsed.settings ?? {}),
      },
      completedLessons: parsed.completedLessons ?? {},
      completedDialogues: parsed.completedDialogues ?? {},
      srs: parsed.srs ?? {},
      favorites: parsed.favorites ?? initial.favorites,
      customCards: parsed.customCards ?? [],
    };
  } catch {
    return createInitialProgress();
  }
}

export function useAppState() {
  const [progress, setProgress] = useState<UserProgress>(() => loadLocalProgress());
  const [user, setUser] = useState<User | null>(null);
  const [syncState, setSyncState] = useState<'local' | 'syncing' | 'synced' | 'error'>('local');
  const [authError, setAuthError] = useState<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (progress.settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [progress.settings.darkMode]);

  // Persist to localStorage immediately
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  // Subscribe to Firebase Auth & merge cloud data on login
  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setSyncState('local');
        return;
      }

      setSyncState('syncing');
      try {
        const cloud = await loadCloudProgress(firebaseUser.uid);
        if (cloud) {
          setProgress((current) => {
            const merged = mergeProgress(current, cloud);
            void saveCloudProgress(firebaseUser.uid, merged);
            return merged;
          });
        } else {
          await saveCloudProgress(firebaseUser.uid, loadLocalProgress());
        }
        setSyncState('synced');
      } catch {
        setSyncState('error');
      }
    });
    return unsubscribe;
  }, []);

  // Debounced Firestore sync when logged in
  useEffect(() => {
    if (!user || !isFirebaseConfigured) return;
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    setSyncState('syncing');
    saveTimerRef.current = window.setTimeout(async () => {
      try {
        await saveCloudProgress(user.uid, progress);
        setSyncState('synced');
      } catch {
        setSyncState('error');
      }
    }, 800);

    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [progress, user]);

  const toggleDarkMode = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, darkMode: !prev.settings.darkMode },
      updatedAt: Date.now(),
    }));
  }, []);

  const togglePhonetics = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, showPhonetics: !prev.settings.showPhonetics },
      updatedAt: Date.now(),
    }));
  }, []);

  const rateFlashcard = useCallback((cardId: string, rating: SrsRating) => {
    setProgress((prev) => {
      const nextState = computeNextSrsState(prev.srs[cardId], rating);
      const touched = touchDailyActivity(prev, 0.5);
      return {
        ...touched,
        srs: { ...prev.srs, [cardId]: nextState },
      };
    });
  }, []);

  const toggleFavorite = useCallback((cardId: string) => {
    setProgress((prev) => {
      const exists = prev.favorites.includes(cardId);
      const favorites = exists
        ? prev.favorites.filter((id) => id !== cardId)
        : [...prev.favorites, cardId];
      return { ...prev, favorites, updatedAt: Date.now() };
    });
  }, []);

  const addCustomCard = useCallback((card: Omit<FlashcardItem, 'id' | 'isCustom'>) => {
    const newCard: FlashcardItem = {
      ...card,
      id: `custom-${Date.now()}`,
      isCustom: true,
    };
    setProgress((prev) => ({
      ...prev,
      customCards: [newCard, ...prev.customCards],
      favorites: [newCard.id, ...prev.favorites],
      updatedAt: Date.now(),
    }));
    return newCard;
  }, []);

  const deleteCustomCard = useCallback((cardId: string) => {
    setProgress((prev) => ({
      ...prev,
      customCards: prev.customCards.filter((c) => c.id !== cardId),
      favorites: prev.favorites.filter((id) => id !== cardId),
      updatedAt: Date.now(),
    }));
  }, []);

  const completeLesson = useCallback((lessonId: string, score: number, total: number, durationMin: number) => {
    setProgress((prev) => {
      const touched = touchDailyActivity(prev, durationMin);
      const existing = prev.completedLessons[lessonId];
      const bestScore = existing ? Math.max(existing.score, score) : score;
      return {
        ...touched,
        completedLessons: {
          ...prev.completedLessons,
          [lessonId]: { score: bestScore, total, completedAt: Date.now() },
        },
      };
    });
  }, []);

  const completeDialogue = useCallback((dialogueId: string) => {
    setProgress((prev) => {
      const touched = touchDailyActivity(prev, 2);
      return {
        ...touched,
        completedDialogues: {
          ...prev.completedDialogues,
          [dialogueId]: Date.now(),
        },
      };
    });
  }, []);

  const recordAlphabetQuiz = useCallback((score: number) => {
    setProgress((prev) => {
      const touched = touchDailyActivity(prev, 2);
      return {
        ...touched,
        alphabetQuizBest: Math.max(prev.alphabetQuizBest, score),
      };
    });
  }, []);

  const handleGoogleSignIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Kirjautuminen ei onnistunut. Voit jatkaa vierastilassa.'
      );
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthError(null);
    await signOutUser();
  }, []);

  return {
    progress,
    user,
    syncState,
    authError,
    isFirebaseConfigured,
    toggleDarkMode,
    togglePhonetics,
    rateFlashcard,
    toggleFavorite,
    addCustomCard,
    deleteCustomCard,
    completeLesson,
    completeDialogue,
    recordAlphabetQuiz,
    handleGoogleSignIn,
    handleSignOut,
  };
}
