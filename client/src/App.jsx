import React, { useState, useEffect, lazy, Suspense } from 'react';
import Dashboard from './components/learning/Dashboard';
import { getDueCards } from './utils/flashcards';
import { getMistakes, recordAttempt } from './utils/mistakes';
import Header from './components/common/Header';
import AppSidebar from './components/navigation/AppSidebar';
import StudioWorkspace from './components/studio/StudioWorkspace';
import AppModals from './components/common/AppModals';
import { useLessonProgress, useUserSession } from './hooks/useUserSession';
import { useGamificationSession } from './hooks/useGamificationSession';
import { useVideoSession } from './hooks/useVideoSession';
import {
  setCurrentUser as persistCurrentUser, getUserSettings, saveUserSettings,
  getUserSavedVocab, getUserStudyHistory, getUserCompletedSentences,
  saveUserCompletedSentences, deleteUserCompletedSentences, getUserHardLetters,
  getUserAlphabetReviewProgress, migrateLegacyDataIfApplicable
} from './utils/userStorage';
import { AlertCircle } from 'lucide-react';
import { readDeepLinkParams, syncActiveVideoToHub } from './utils/hubBridge';
const Lab = lazy(()=>import('./components/lab/Lab'));
const Daily = lazy(() => import('./components/adventure/Daily'));
const Coach = lazy(() => import('./components/coach/Coach'));
const Journey = lazy(() => import('./components/adventure/Journey'));
const Flashcards = lazy(() => import('./components/learning/Flashcards'));
const Mistakes = lazy(() => import('./components/learning/Mistakes'));
const Roadmap = lazy(() => import('./components/learning/Roadmap'));
const StudyHistoryTab = lazy(() => import('./components/history/StudyHistoryTab'));
const LessonsTab = lazy(() => import('./components/lessons/LessonsTab'));
const AlphabetTab = lazy(() => import('./components/alphabet/AlphabetTab'));
const SpeakingCoachTab = lazy(() => import('./components/speaking/SpeakingCoachTab'));
const TabLoadingFallback = () => (
  <div className="flex flex-col items-center justify-center py-24 gap-3 text-muted">
    <div className="w-8 h-8 border-2 border-rule border-t-accent rounded-full motion-safe:animate-spin" />
    <span className="text-xs font-medium">Đang tải dữ liệu…</span>
  </div>
);
export default function App() {
  const [mainTab, setMainTab] = useState('home');
  const [activeCurriculum, setActiveCurriculum] = useState('nicos_weg');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => localStorage.getItem('polyglot_sidebar_collapsed') === 'true');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const handleToggleSidebarCollapse = () => setIsSidebarCollapsed(prev => {
    const next = !prev;
    try { localStorage.setItem('polyglot_sidebar_collapsed', String(next)); } catch (e) {}
    return next;
  });
  const handleNavigate = (tabId, modeOrCurriculum) => {
    setMainTab(tabId);
    if (modeOrCurriculum === 'shadowing' || modeOrCurriculum === 'dictation') setStudyMode(modeOrCurriculum);
    else if (modeOrCurriculum === 'nicos_weg' || modeOrCurriculum === 'easy_german') setActiveCurriculum(modeOrCurriculum);
  };
  const {
    currentUser, setCurrentUser, isUserModalOpen, setIsUserModalOpen,
    userSettings, setUserSettings, savedWords, setSavedWords,
    completedSentenceIds, setCompletedSentenceIds, studyHistory, setStudyHistory,
    hardLetters, setHardLetters, alphabetReviewProgress, setAlphabetReviewProgress,
    updateStudyHistory, recordLessonCompletion, handleToggleBlur, handleToggleGenderColors,
    handleToggleStrictGerman, handleToggleLiveCheck, handleToggleSoundEffects,
    handleToggleFocusMode, handleToggleHardLetter, handleSaveWord, handleRemoveWord
  } = useUserSession();

  const {
    isGamificationOpen, setIsGamificationOpen, activeReward, setActiveReward,
    gamificationData, setGamificationData, reloadGamification, profile, award, day,
    handleCompleteSentenceReward, handleCompleteDailyReview,
    handleCompleteDaily5Checkoff, handleSaveWordReward,
    handleCompleteSpeakingCoachPractice
  } = useGamificationSession(currentUser);

  const {
    currentVideo, setCurrentVideo, cancelLoad, activeSegmentIndex, setActiveSegmentIndex, studyMode, setStudyMode,
    currentLanguage, setCurrentLanguage, playbackSpeed, setPlaybackSpeed,
    isLooping, setIsLooping, isLoading, errorMessage, setErrorMessage,
    resetTrigger, playerRef, activeSegment, handleSelectEpisode,
    handleLoadVideo, handleApplyCustomLesson, handleResetLesson,
    handleNextSegment, handlePrevSegment, handleSelectSegment,
    handleReplaySegment, handleReplaySlow,
    completedLessonData, setCompletedLessonData, handleCompleteLesson,
    handleNextLessonFromCompletion, handleReplayLessonFromCompletion
  } = useVideoSession(userSettings);

  const [selectedWord, setSelectedWord] = useState(null);
  const [isVocabOpen, setIsVocabOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isCustomTranscriptOpen, setIsCustomTranscriptOpen] = useState(false);

  const { completedVideoIds, practiceCounts } = useLessonProgress(studyHistory, currentVideo, completedSentenceIds);
  const username = currentUser?.username;
  const goHome = () => setMainTab('home');
  const resume = (item) => {
    const saved = studyHistory.find(h => h.videoId === item.videoId);
    if (item.mode || saved?.mode) setStudyMode(item.mode || saved.mode);
    const sync = (video) => syncProgressOnLoad(video, false, item.position ?? saved?.position);
    if (saved?.customLesson) handleApplyCustomLesson(saved.customLesson, sync);
    else handleLoadVideo(item.videoId, item.language, false, sync);
    setMainTab('studio');
  };

  useEffect(() => {
    if (!currentVideo || mainTab !== 'studio' || !username) return;
    setStudyHistory(prev => prev.map(h => h.videoId === currentVideo.videoId
      ? { ...h, position: activeSegmentIndex, mode: studyMode } : h));
  }, [activeSegmentIndex, currentVideo, mainTab, studyMode, username]);

  const onCompleteLesson = (stats) => {
    if (currentVideo) recordLessonCompletion(currentVideo);
    handleCompleteLesson(stats);
  };

  useEffect(() => {
    if (currentUser?.username && currentVideo?.videoId) {
      saveUserCompletedSentences(currentUser.username, currentVideo.videoId, completedSentenceIds);
    }
  }, [completedSentenceIds, currentVideo?.videoId, currentUser?.username]);

  const syncProgressOnLoad = (videoData, resetProgress, position) => {
    if (resetProgress) {
      setCompletedSentenceIds(new Set());
      if (currentUser?.username) deleteUserCompletedSentences(currentUser.username, videoData.videoId);
      updateStudyHistory(videoData, 0);
    } else {
      const userCompleted = currentUser?.username ? getUserCompletedSentences(currentUser.username, videoData.videoId) : new Set();
      const firstPending = videoData.sentences.findIndex(s => !userCompleted.has(s.id) && !userCompleted.has(String(s.id)));
      const index = Number.isInteger(position) ? position : firstPending;
      setActiveSegmentIndex(Math.max(0, Math.min(index, videoData.sentences.length - 1)));
      setCompletedSentenceIds(userCompleted);
      updateStudyHistory(videoData, userCompleted.size);
    }
  };

  const handleResetLessonProgress = (video) => {
    setCompletedSentenceIds(new Set());
    if (currentUser?.username) deleteUserCompletedSentences(currentUser.username, video.videoId);
    updateStudyHistory(video, 0);
  };

  useEffect(() => {
    const { videoId, mode } = readDeepLinkParams();
    if (mode) setStudyMode(mode);
    if (mode && !videoId) setMainTab('studio');
    if (videoId) resume({ videoId, language: userSettings.selectedLang || 'de', mode });
  }, []);
  useEffect(() => { syncActiveVideoToHub(currentVideo, studyMode, completedSentenceIds.size, gamificationData?.streak?.currentStreak); }, [currentVideo?.videoId, currentVideo?.title, currentVideo?.sentences?.length, studyMode, completedSentenceIds.size, gamificationData?.streak?.currentStreak]);

  const handleSelectUser = (user) => {
    if (!user || !user.username) return;
    persistCurrentUser(user);
    setCurrentUser(user);
    migrateLegacyDataIfApplicable(user.username);

    const loadedSettings = getUserSettings(user.username);
    setUserSettings(loadedSettings);
    setCurrentLanguage(loadedSettings.selectedLang || 'de');
    setStudyMode(loadedSettings.activeMode || 'dictation');

    setSavedWords(getUserSavedVocab(user.username));
    const userHistory = getUserStudyHistory(user.username);
    setStudyHistory(userHistory);

    if (username && username !== user.username) {
      cancelLoad();
      setCurrentVideo(null);
      setCompletedSentenceIds(new Set());
      goHome();
    }
    reloadGamification(user.username);
    setHardLetters(getUserHardLetters(user.username));
    setAlphabetReviewProgress(getUserAlphabetReviewProgress(user.username));
    setIsUserModalOpen(false);
    setActiveReward({
      icon: user.avatar || '',
      title: `Xin chào, ${user.username}!`,
      message: `Đã khôi phục cài đặt riêng và tiến độ học của bạn.`,
      xpGained: 0
    });
  };

  const handleChangeMode = (mode) => {
    setStudyMode(mode);
    setUserSettings(prev => ({ ...prev, activeMode: mode }));
    if (username) saveUserSettings(username, { activeMode: mode });
  };

  const submitAttempt = (answer, score) => {
    award({ type: 'answer', correct: score >= 80 });
    recordAttempt(username, {
      videoId: currentVideo.videoId, language: currentLanguage, title: currentVideo.title,
      position: activeSegmentIndex, expected: activeSegment.text, answer, score
    });
  };

  const handleCompleteSentence = (sentenceId, score, mode = studyMode) => {
    if (completedSentenceIds.has(sentenceId) || completedSentenceIds.has(String(sentenceId))) return;
    const next = new Set([...completedSentenceIds, sentenceId]);
    setCompletedSentenceIds(next);
    if (currentVideo) updateStudyHistory(currentVideo, next.size);
    handleCompleteSentenceReward(score, mode);
  };

  const handleResetLessonFromHistory = (lesson) => {
    if (currentVideo?.videoId === lesson.videoId) {
      handleResetLesson(true, handleResetLessonProgress);
    } else {
      if (currentUser?.username) deleteUserCompletedSentences(currentUser.username, lesson.videoId);
      setStudyHistory((prev) =>
        prev.map((h) => {
          if (h.videoId !== lesson.videoId) return h;
          const prevCount = typeof h.practiceCount === 'number' && h.practiceCount > 0
            ? h.practiceCount
            : ((h.totalSentences || h.sentenceCount || 0) > 0 && (h.completedCount || 0) >= (h.totalSentences || h.sentenceCount || 1) ? 1 : 0);
          return { ...h, completedCount: 0, practiceCount: prevCount };
        })
      );
      handleLoadVideo(lesson.videoId, lesson.language, true, syncProgressOnLoad);
    }
    setMainTab('studio');
  };

  return (
    <div className="min-h-screen bg-paper text-ink font-body flex flex-col relative overflow-x-clip">
      <AppSidebar
        activeTab={mainTab} studyMode={currentVideo && mainTab !== 'home' ? studyMode : null} activeCurriculum={activeCurriculum} onChangeTab={handleNavigate}
        savedVocabCount={savedWords.length} historyCount={studyHistory.length}
        isCollapsed={isSidebarCollapsed} onToggleCollapse={handleToggleSidebarCollapse}
        isMobileOpen={isMobileSidebarOpen} onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onOpenVocab={() => setIsVocabOpen(true)} onOpenGamification={() => setIsGamificationOpen(true)}
        onOpenUserProfile={() => setIsUserModalOpen(true)} currentUser={currentUser}
      />

      <div className={`flex-1 flex flex-col min-w-0 transition-[padding] duration-300 ${
        isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
      }`}>
        <Header
          isMobileMenuOpen={isMobileSidebarOpen} onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          onLoadVideo={(urlOrId, lang) => { handleLoadVideo(urlOrId, lang, false, syncProgressOnLoad); setMainTab('studio'); }}
          isLoading={isLoading} currentLanguage={currentLanguage}
          onChangeLanguage={(lang) => {
            setCurrentLanguage(lang);
            if (currentUser?.username) saveUserSettings(currentUser.username, { selectedLang: lang });
            if (currentVideo) handleLoadVideo(currentVideo.videoId, lang, false, syncProgressOnLoad);
          }}
          onOpenVocab={() => setIsVocabOpen(true)} savedVocabCount={savedWords.length}
          onOpenShortcuts={() => setIsShortcutsOpen(true)} gamificationData={gamificationData}
          onOpenGamification={() => setIsGamificationOpen(true)} currentUser={currentUser}
          onOpenUserProfile={() => setIsUserModalOpen(true)}
        />

        <main className="studio-main flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 relative z-10">
        {errorMessage && (
          <div className="mb-4 p-3.5 rounded-card bg-error-bg border border-error-border flex flex-wrap items-center justify-between gap-3 text-error text-xs">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <AlertCircle className="w-4 h-4 text-error shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsCustomTranscriptOpen(true)}
                className="studio-btn text-xs focus-ring"
              >
                Nhập phụ đề thủ công
              </button>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="studio-btn-ghost text-xs focus-ring"
              >
                Đóng
              </button>
            </div>
          </div>
        )}

        {(mainTab === 'overview') && (
          <Dashboard profile={profile} award={award} navigate={setMainTab} username={username} history={studyHistory} savedWords={savedWords} streak={gamificationData?.streak?.currentStreak || 0}
            dueCount={getDueCards(username, savedWords).length} errorCount={getMistakes(username).length}
            onResume={resume} onReview={() => setMainTab('review')} onErrors={() => setMainTab('errors')}
            onRoadmap={() => setMainTab('roadmap')} onHistory={() => setMainTab('history')} />
        )}
        <Suspense fallback={<TabLoadingFallback />}>
          <Lab key={username+day} {...{username,day,award,savedWords,studyHistory}} tab={mainTab} go={setMainTab} />
          {mainTab === 'daily' && <Daily key={username + day} username={username} savedWords={savedWords} profile={profile} award={award} onBack={goHome} />}
          {mainTab === 'coach' && <Coach key={username} username={username} award={award} resume={resume} navigate={setMainTab} />}
          {mainTab === 'journey' && <Journey key={username} profile={profile} award={award} onBack={goHome} />}
          {mainTab === 'review' && <Flashcards award={award} key={username} username={username} savedWords={savedWords} onBack={goHome} />}
          {mainTab === 'errors' && <Mistakes award={award} key={username} username={username} onResume={resume} onBack={goHome} />}
          {mainTab === 'roadmap' && <Roadmap award={award} key={username} username={username} history={studyHistory} onResume={resume} onBack={goHome} />}
          {mainTab === 'history' && (
            <StudyHistoryTab
              history={studyHistory}
              onSelectLesson={resume}
              onSelectEpisode={(ep, reset) => reset ? handleResetLessonFromHistory(ep) : resume(ep)}
              onResetLesson={handleResetLessonFromHistory}
              onRemoveLesson={(id) => setStudyHistory((prev) => prev.filter((h) => h.videoId !== id))}
              onClearHistory={() => setStudyHistory([])}
              onBackToStudio={() => setMainTab('studio')}
              hasActiveVideo={Boolean(currentVideo)}
            />
          )}

          {(mainTab === 'lessons' || mainTab === 'playlist') && (
            <LessonsTab
              activeCurriculum={activeCurriculum}
              onChangeCurriculum={setActiveCurriculum}
              onSelectEpisode={(ep, reset) => { handleSelectEpisode(ep, reset, syncProgressOnLoad); setMainTab('studio'); }}
              onSelectLesson={(lesson) => { handleLoadVideo(lesson.videoId, lesson.language, false, syncProgressOnLoad); setMainTab('studio'); }}
              completedVideoIds={completedVideoIds}
              practiceCounts={practiceCounts}
              currentVideoId={currentVideo?.videoId}
              onBackToStudio={() => setMainTab('studio')}
              onOpenAlphabet={() => setMainTab('alphabet')}
            />
          )}

          {mainTab === 'alphabet' && (
            <AlphabetTab
              hardLetters={hardLetters}
              onToggleHardLetter={handleToggleHardLetter}
              alphabetReviewProgress={alphabetReviewProgress}
              onCompleteDailyReview={(data) => handleCompleteDailyReview(data, setAlphabetReviewProgress)}
              onCompleteDaily5Checkoff={handleCompleteDaily5Checkoff}
              currentUser={currentUser}
            />
          )}

          {mainTab === 'speaking_coach' && (
            <SpeakingCoachTab
              currentVideo={currentVideo}
              currentUser={currentUser}
              onBackToStudio={() => setMainTab('studio')}
              onRecordSpeakingReward={handleCompleteSpeakingCoachPractice}
            />
          )}
        </Suspense>

        {(mainTab === 'studio') && (
          <StudioWorkspace key={username} username={username}
            currentVideo={currentVideo}
            onAttempt={submitAttempt}
            currentLanguage={currentLanguage}
            activeSegmentIndex={activeSegmentIndex}
            completedSentenceIds={completedSentenceIds}
            studyMode={studyMode}
            onChangeMode={handleChangeMode}
            onResetLesson={() => handleResetLesson(false, handleResetLessonProgress)}
            onSelectEpisode={(ep, reset) => handleSelectEpisode(ep, reset, syncProgressOnLoad)}
            onOpenPlaylistView={(currId) => { if (currId) setActiveCurriculum(currId); setMainTab('playlist'); }}
            playerRef={playerRef}
            activeSegment={activeSegment}
            isLooping={isLooping}
            playbackSpeed={playbackSpeed}
            setPlaybackSpeed={setPlaybackSpeed}
            handleNextSegment={handleNextSegment}
            handlePrevSegment={handlePrevSegment}
            handleReplaySegment={handleReplaySegment}
            handleReplaySlow={handleReplaySlow}
            setIsLooping={setIsLooping}
            resetTrigger={resetTrigger}
            userSettings={userSettings}
            handleToggleStrictGerman={handleToggleStrictGerman}
            handleToggleLiveCheck={handleToggleLiveCheck}
            handleCompleteSentence={handleCompleteSentence}
            isLoading={isLoading}
            studyHistory={studyHistory}
            onOpenLessons={() => setMainTab('lessons')}
            handleLoadVideo={(videoId, language) => resume({ videoId, language })}
            onOpenHistory={() => setMainTab('history')}
            handleSelectSegment={handleSelectSegment}
            setSelectedWord={setSelectedWord}
            handleToggleBlur={handleToggleBlur}
            handleToggleGenderColors={handleToggleGenderColors}
            isFocusMode={Boolean(userSettings?.isFocusMode)}
            onToggleFocusMode={() => handleToggleFocusMode(!userSettings?.isFocusMode)}
            onCompleteLesson={onCompleteLesson}
          />
        )}
      </main>
      </div>

      <AppModals
        currentUser={currentUser} isUserModalOpen={isUserModalOpen} onCloseUserModal={() => setIsUserModalOpen(false)}
        onSelectUser={handleSelectUser} selectedWord={selectedWord} onCloseWordPopover={() => setSelectedWord(null)}
        onSaveWord={(args) => handleSaveWord(args, handleSaveWordReward)} savedWords={savedWords} currentLanguage={currentLanguage}
        isVocabOpen={isVocabOpen} onCloseVocab={() => setIsVocabOpen(false)} onRemoveWord={handleRemoveWord}
        isShortcutsOpen={isShortcutsOpen} onCloseShortcuts={() => setIsShortcutsOpen(false)}
        isCustomTranscriptOpen={isCustomTranscriptOpen} onCloseCustomTranscript={() => setIsCustomTranscriptOpen(false)}
        onApplyCustomLesson={(data) => handleApplyCustomLesson(data, syncProgressOnLoad)}
        isGamificationOpen={isGamificationOpen} onCloseGamification={() => setIsGamificationOpen(false)}
        gamificationData={gamificationData} onUpdateGamificationData={(updated) => setGamificationData(updated)}
        activeReward={activeReward} onDismissReward={() => setActiveReward(null)}
        completedLessonData={completedLessonData} onCloseLessonCompletion={() => setCompletedLessonData(null)}
        onNextLessonFromCompletion={() => handleNextLessonFromCompletion(syncProgressOnLoad)}
        onReplayLessonFromCompletion={() => handleReplayLessonFromCompletion(handleResetLessonProgress)}
        onOpenLessonsFromCompletion={() => { setCompletedLessonData(null); setMainTab('lessons'); }}
      />
    </div>
  );
}
