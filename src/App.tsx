import React, { useMemo, useState } from 'react';
import { NavTab } from './types/learning';
import { SEED_FLASHCARDS } from './data/flashcards';
import { useAppState } from './hooks/useAppState';
import { Layout } from './components/Layout';
import { HomeView } from './components/HomeView';
import { LessonsView } from './components/LessonsView';
import { FlashcardsView } from './components/FlashcardsView';
import { DialoguesView } from './components/DialoguesView';
import { AlphabetView } from './components/AlphabetView';
import { GrammarView } from './components/GrammarView';
import { AuthModal } from './components/AuthModal';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [pendingLessonId, setPendingLessonId] = useState<string | null>(null);
  const [pendingFavoritesFilter, setPendingFavoritesFilter] = useState(false);

  const {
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
  } = useAppState();

  const allCards = useMemo(
    () => [...progress.customCards, ...SEED_FLASHCARDS],
    [progress.customCards]
  );

  const handleNavigate = (
    tab: NavTab,
    options?: { filterFavorites?: boolean; lessonId?: string }
  ) => {
    if (options?.lessonId) {
      setPendingLessonId(options.lessonId);
    }
    if (options?.filterFavorites) {
      setPendingFavoritesFilter(true);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={(tab) => handleNavigate(tab)}
      darkMode={progress.settings.darkMode}
      onToggleDarkMode={toggleDarkMode}
      showPhonetics={progress.settings.showPhonetics}
      onTogglePhonetics={togglePhonetics}
      user={user}
      syncState={syncState}
      onOpenAuth={() => setAuthModalOpen(true)}
      audioNotice={audioNotice}
      onDismissAudioNotice={() => setAudioNotice(null)}
    >
      {activeTab === 'home' && (
        <HomeView
          progress={progress}
          allCards={allCards}
          showPhonetics={progress.settings.showPhonetics}
          onNavigate={handleNavigate}
          onAudioFallback={setAudioNotice}
        />
      )}

      {activeTab === 'lessons' && (
        <LessonsView
          completedLessons={progress.completedLessons}
          initialLessonId={pendingLessonId}
          onClearInitialLesson={() => setPendingLessonId(null)}
          showPhonetics={progress.settings.showPhonetics}
          onCompleteLesson={completeLesson}
          onAudioFallback={setAudioNotice}
        />
      )}

      {activeTab === 'flashcards' && (
        <FlashcardsView
          allCards={allCards}
          srs={progress.srs}
          favorites={progress.favorites}
          showPhonetics={progress.settings.showPhonetics}
          initialFilterFavorites={pendingFavoritesFilter}
          onClearInitialFilter={() => setPendingFavoritesFilter(false)}
          onRate={rateFlashcard}
          onToggleFavorite={toggleFavorite}
          onAddCustomCard={addCustomCard}
          onDeleteCustomCard={deleteCustomCard}
          onAudioFallback={setAudioNotice}
        />
      )}

      {activeTab === 'dialogues' && (
        <DialoguesView
          completedDialogues={progress.completedDialogues}
          showPhonetics={progress.settings.showPhonetics}
          onCompleteDialogue={completeDialogue}
          onAudioFallback={setAudioNotice}
        />
      )}

      {activeTab === 'alphabet' && (
        <AlphabetView
          showPhonetics={progress.settings.showPhonetics}
          quizBest={progress.alphabetQuizBest}
          onCompleteQuiz={recordAlphabetQuiz}
          onAudioFallback={setAudioNotice}
        />
      )}

      {activeTab === 'grammar' && (
        <GrammarView
          showPhonetics={progress.settings.showPhonetics}
          onAudioFallback={setAudioNotice}
        />
      )}

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        user={user}
        syncState={syncState}
        isFirebaseConfigured={isFirebaseConfigured}
        authError={authError}
        onSignIn={handleGoogleSignIn}
        onSignOut={handleSignOut}
      />
    </Layout>
  );
};

export default App;
