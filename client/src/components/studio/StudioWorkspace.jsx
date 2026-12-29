import { useAdaptive } from '../coach/Adaptive';
import React from 'react';
import { Target } from 'lucide-react';
import StudioLessonHeader from './StudioLessonHeader';
import StudioStarterView from './StudioStarterView';
import YouTubePlayer from '../player/YouTubePlayer';
import DictationWorkspace from '../dictation/DictationWorkspace';
import ShadowingWorkspace from '../shadowing/ShadowingWorkspace';
import TranscriptList from '../transcript/TranscriptList';

export default function StudioWorkspace(props) {
  const adaptive = useAdaptive(props);
  const {
  currentVideo,
  currentLanguage,
  activeSegmentIndex,
  completedSentenceIds,
  studyMode,
  onChangeMode,
  onResetLesson,
  onSelectEpisode,
  onOpenPlaylistView,
  playerRef,
  activeSegment,
  isLooping,
  playbackSpeed,
  setPlaybackSpeed,
  handleNextSegment,
  handlePrevSegment,
  handleReplaySegment,
  handleReplaySlow,
  setIsLooping,
  resetTrigger,
  userSettings,
  handleToggleStrictGerman,
  handleToggleLiveCheck,
  handleCompleteSentence,
  username,
  isLoading,
  studyHistory,
  onOpenLessons,
  handleLoadVideo,
  onOpenHistory,
  handleSelectSegment,
  setSelectedWord,
  handleToggleBlur,
  handleToggleGenderColors,
  isFocusMode = false,
  onToggleFocusMode,
  onCompleteLesson
} = props;
  if (!currentVideo) {
    return (
      <StudioStarterView
        isLoading={isLoading}
        hasHistory={studyHistory.length > 0}
        historyCount={studyHistory.length}
        onOpenLessons={onOpenLessons}
        onLoadVideo={handleLoadVideo}
        onOpenHistory={onOpenHistory}
      />
    );
  }

  return (
    <>
      <StudioLessonHeader
        currentVideo={currentVideo}
        currentLanguage={currentLanguage}
        activeSegmentIndex={activeSegmentIndex}
        completedSentenceCount={completedSentenceIds.size}
        studyMode={studyMode}
        onChangeMode={onChangeMode}
        onResetLesson={onResetLesson}
        onSelectEpisode={onSelectEpisode}
        onOpenPlaylistView={onOpenPlaylistView}
        completedSentenceIds={completedSentenceIds}
        onSelectSegmentIndex={(idx) => {
          if (currentVideo?.sentences?.[idx]) {
            handleSelectSegment(currentVideo.sentences[idx]);
          }
        }}
        isFocusMode={isFocusMode}
        onToggleFocusMode={onToggleFocusMode}
      />

      <div className={`grid grid-cols-1 ${isFocusMode ? 'max-w-4xl mx-auto' : 'lg:grid-cols-12'} gap-6`}>
        <div className={`${isFocusMode ? 'w-full' : 'lg:col-span-7'} space-y-4`}>
          <YouTubePlayer
            ref={playerRef}
            videoId={currentVideo.videoId}
            activeSegment={activeSegment}
            isLooping={isLooping}
            playbackSpeed={playbackSpeed}
            onChangeSpeed={setPlaybackSpeed}
            autoPauseAtSegmentEnd={!isLooping}
            onNextSegment={handleNextSegment}
            onPrevSegment={handlePrevSegment}
            language={currentLanguage}
          />

          {adaptive.controls}
          {studyMode === 'dictation' ? (
            <DictationWorkspace
              key={`dict-${currentVideo?.videoId || 'vid'}-${activeSegment?.id || activeSegmentIndex}-${resetTrigger}`}
              activeSegment={activeSegment}
              segmentIndex={activeSegmentIndex}
              totalSegments={currentVideo.sentences?.length || 0}
              onNextSegment={handleNextSegment}
              onPrevSegment={handlePrevSegment}
              onReplaySegment={handleReplaySegment}
              onReplaySlow={handleReplaySlow}
              isLooping={isLooping}
              onToggleLoop={() => setIsLooping(!isLooping)}
              language={currentLanguage}
              onAttempt={adaptive.submit}
              onCompleteSentence={handleCompleteSentence}
              strictGerman={userSettings.strictNounCapitalization !== undefined ? userSettings.strictNounCapitalization : true}
              onToggleStrictGerman={handleToggleStrictGerman}
              isLiveCheck={userSettings.isLiveCheck !== undefined ? userSettings.isLiveCheck : true}
              onToggleLiveCheck={handleToggleLiveCheck}
              soundEffectsEnabled={userSettings?.soundEffectsEnabled !== false}
              onCompleteLesson={onCompleteLesson}
            />
          ) : (
            <ShadowingWorkspace username={username} videoId={currentVideo.videoId}
              key={`shad-${currentVideo?.videoId || 'vid'}-${activeSegment?.id || activeSegmentIndex}-${resetTrigger}`}
              activeSegment={activeSegment}
              segmentIndex={activeSegmentIndex}
              totalSegments={currentVideo.sentences?.length || 0}
              onNextSegment={handleNextSegment}
              onPrevSegment={handlePrevSegment}
              onReplaySegment={handleReplaySegment}
              language={currentLanguage}
              onAttempt={adaptive.submit}
              onCompleteSentence={handleCompleteSentence}
              onCompleteLesson={onCompleteLesson}
            />
          )}
        </div>

        {isFocusMode ? (
          <div className="w-full text-center py-2">
            <button
              type="button"
              onClick={onToggleFocusMode}
              className="studio-btn focus-ring"
            >
              <Target className="w-3.5 h-3.5 text-muted" />
              <span>Đang bật Chế độ Tập trung (Focus Mode). Nhấn để mở lại danh sách phụ đề</span>
            </button>
          </div>
        ) : (
          <div className="lg:col-span-5">
            <TranscriptList
              sentences={currentVideo?.sentences || []}
              activeSegmentId={activeSegment?.id}
              onSelectSegment={handleSelectSegment}
              onWordClick={(word) => setSelectedWord({ word, context: activeSegment?.text || '' })}
              completedSentenceIds={completedSentenceIds}
              language={currentLanguage}
              onResetLesson={onResetLesson}
              isBlurScript={userSettings.isBlurScript}
              onToggleBlur={handleToggleBlur}
              showGenderColors={userSettings.showGenderColors}
              onToggleGenderColors={handleToggleGenderColors}
            />
          </div>
        )}
      </div>
    </>
  );
}
