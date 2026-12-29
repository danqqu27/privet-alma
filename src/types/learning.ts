export type Gender = 'm' | 'f' | 'n' | 'p';

export type NavTab = 'home' | 'lessons' | 'flashcards' | 'dialogues' | 'alphabet' | 'grammar';

export type LetterGroupId = 'familiar' | 'false_friends' | 'new_letters' | 'special';

export interface CyrillicLetter {
  id: string;
  upper: string;
  lower: string;
  nameRu: string;
  phoneticFi: string;
  group: LetterGroupId;
  tipFi: string;
  exampleRu: string;
  examplePhonetic: string;
  exampleFi: string;
  exampleGender: Gender;
}

export interface AlphabetQuizItem {
  id: string;
  promptRu: string;
  promptLabel: string;
  options: string[];
  correctIndex: number;
  explanationFi: string;
}

export interface KeyboardPrompt {
  id: string;
  targetRu: string;
  displayRu: string;
  phonetic: string;
  meaningFi: string;
  hintFi: string;
}

export type ExerciseType = 'mcq' | 'listen' | 'tiles' | 'match';

export interface McqExercise {
  id: string;
  type: 'mcq';
  promptFi: string;
  russianPrompt?: string;
  russianPhonetic?: string;
  russianGender?: Gender;
  options: {
    label: string;
    sublabel?: string;
    isRussian?: boolean;
  }[];
  correctIndex: number;
  explanationFi: string;
  bridgeTipFi?: string;
}

export interface ListenExercise {
  id: string;
  type: 'listen';
  promptFi: string;
  audioRu: string;
  transcriptRu: string;
  transcriptPhonetic: string;
  options: {
    label: string;
    sublabel?: string;
  }[];
  correctIndex: number;
  explanationFi: string;
  bridgeTipFi?: string;
}

export interface TilesExercise {
  id: string;
  type: 'tiles';
  promptFi: string;
  finnishSentence: string;
  correctTokens: string[];
  distractorTokens?: string[];
  fullRuWithStress: string;
  fullPhonetic: string;
  explanationFi: string;
  bridgeTipFi?: string;
}

export interface MatchExercise {
  id: string;
  type: 'match';
  promptFi: string;
  pairs: {
    id: string;
    ru: string;
    phonetic: string;
    fi: string;
    gender?: Gender;
  }[];
  explanationFi: string;
  bridgeTipFi?: string;
}

export type LessonExercise = McqExercise | ListenExercise | TilesExercise | MatchExercise;

export interface Lesson {
  id: string;
  number: number;
  titleFi: string;
  subtitleFi: string;
  themeTag: string;
  durationMin: number;
  levelNoteFi: string;
  bridgeIntroFi: string;
  exercises: LessonExercise[];
}

export type FlashcardCategory =
  | 'Ravintola & kahvila'
  | 'Matkustaminen & luksus'
  | 'Shoppailu & muoti'
  | 'Perhe & ystävät'
  | 'Vapaa-aika & fiilikset'
  | 'Lainasanat & arki'
  | 'Omat sanat';

export interface FlashcardItem {
  id: string;
  ru: string;
  phonetic: string;
  fi: string;
  gender: Gender;
  category: FlashcardCategory;
  exampleRu: string;
  examplePhonetic: string;
  exampleFi: string;
  noteFi?: string;
  isCustom?: boolean;
}

export interface SrsCardState {
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  nextReviewAt: number; // epoch ms
  lastRating: 'hard' | 'good' | 'easy';
  mastered: boolean;
}

export interface DialogueOption {
  id: string;
  ru: string;
  phonetic: string;
  fiHint: string;
  isBest: boolean;
  feedbackFi: string;
}

export interface DialogueTurn {
  id: string;
  speakerName: string;
  speakerRole: string;
  npcRu: string;
  npcPhonetic: string;
  npcFi: string;
  options: DialogueOption[];
}

export interface DialogueScenario {
  id: string;
  titleFi: string;
  subtitleFi: string;
  settingTag: string;
  partnerName: string;
  partnerRole: string;
  introFi: string;
  closingRu: string;
  closingPhonetic: string;
  closingFi: string;
  turns: DialogueTurn[];
}

export interface GrammarSection {
  id: string;
  titleFi: string;
  badgeFi: string;
  summaryFi: string;
  bridgeFi: string;
  keyPoints: {
    heading: string;
    bodyFi: string;
    examples?: {
      ru: string;
      phonetic: string;
      fi: string;
      gender?: Gender;
    }[];
  }[];
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface UserProgress {
  streakDays: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  dailyMinutesToday: number;
  dailyGoalMinutes: number;
  dailyDate: string; // YYYY-MM-DD
  completedLessons: Record<string, { score: number; total: number; completedAt: number }>;
  completedDialogues: Record<string, number>;
  alphabetQuizBest: number;
  srs: Record<string, SrsCardState>;
  favorites: string[];
  customCards: FlashcardItem[];
  settings: {
    darkMode: boolean;
    showPhonetics: boolean;
  };
  updatedAt: number;
}
