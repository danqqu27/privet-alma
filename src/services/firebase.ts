import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
  Auth,
} from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, Firestore } from 'firebase/firestore';
import { UserProgress } from '../types/learning';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  if (!auth) {
    callback(null);
    return () => undefined;
  }
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User | null> {
  if (!auth) {
    throw new Error('Firebase-kirjautumista ei ole vielä yhdistetty tähän ympäristöön.');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  if (!auth) return;
  await firebaseSignOut(auth);
}

export async function loadCloudProgress(uid: string): Promise<UserProgress | null> {
  if (!db) return null;
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data() as UserProgress;
}

export async function saveCloudProgress(uid: string, progress: UserProgress): Promise<void> {
  if (!db) return;
  const ref = doc(db, 'users', uid);
  await setDoc(ref, progress, { merge: true });
}

export function mergeProgress(local: UserProgress, cloud: UserProgress): UserProgress {
  const customMap = new Map(local.customCards.map((c) => [c.id, c]));
  for (const card of cloud.customCards || []) {
    customMap.set(card.id, card);
  }

  const favorites = Array.from(new Set([...(local.favorites || []), ...(cloud.favorites || [])]));

  const completedLessons = { ...cloud.completedLessons, ...local.completedLessons };
  for (const [id, cVal] of Object.entries(cloud.completedLessons || {})) {
    const lVal = local.completedLessons[id];
    if (!lVal || cVal.score > lVal.score) {
      completedLessons[id] = cVal;
    }
  }

  const completedDialogues = { ...cloud.completedDialogues, ...local.completedDialogues };
  const srs = { ...cloud.srs, ...local.srs };
  for (const [id, cState] of Object.entries(cloud.srs || {})) {
    const lState = local.srs[id];
    if (!lState || cState.nextReviewAt > lState.nextReviewAt) {
      srs[id] = cState;
    }
  }

  const newer = cloud.updatedAt > local.updatedAt ? cloud : local;

  return {
    ...newer,
    streakDays: Math.max(local.streakDays, cloud.streakDays),
    dailyMinutesToday:
      local.dailyDate === cloud.dailyDate
        ? Math.max(local.dailyMinutesToday, cloud.dailyMinutesToday)
        : newer.dailyMinutesToday,
    alphabetQuizBest: Math.max(local.alphabetQuizBest || 0, cloud.alphabetQuizBest || 0),
    completedLessons,
    completedDialogues,
    srs,
    favorites,
    customCards: Array.from(customMap.values()),
    updatedAt: Date.now(),
  };
}
