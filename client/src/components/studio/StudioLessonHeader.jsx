import React from 'react';
import { PenTool, Mic, RotateCcw, Maximize2, Minimize2 } from 'lucide-react';
import EpisodeNavBar from '../playlist/EpisodeNavBar';
import { ALL_EPISODES_MAP } from '../../data/curriculumRegistry';

export default function StudioLessonHeader({
  currentVideo,
  currentLanguage,
  activeSegmentIndex,
  completedSentenceCount,
  completedSentenceIds = new Set(),
  onSelectSegmentIndex,
  studyMode,
  onChangeMode,
  onResetLesson,
  onSelectEpisode,
  onOpenPlaylistView,
  isFocusMode = false,
  onToggleFocusMode
}) {
  if (!currentVideo) return null;

  const totalSentences = currentVideo.sentences?.length || 0;
  const effectiveCompletedCount = currentVideo.sentences?.length
    ? currentVideo.sentences.filter((s) =>
        completedSentenceIds.has(s.id) ||
        completedSentenceIds.has(String(s.id)) ||
        completedSentenceIds.has(Number(s.id))
      ).length
    : completedSentenceCount;
  const progressPercent = totalSentences > 0
    ? Math.round((effectiveCompletedCount / totalSentences) * 100)
    : 0;

  return (
    <>
      {/* Episode Navigation Bar if video belongs to pre-indexed curriculum */}
      {ALL_EPISODES_MAP[currentVideo.videoId] && (
        <EpisodeNavBar
          currentVideoId={currentVideo.videoId}
          onSelectEpisode={onSelectEpisode}
          onOpenPlaylistView={onOpenPlaylistView}
        />
      )}

      {/* Video Lesson Bar */}
      <div className="mb-5 w-full rounded-card bg-paper-hi border border-rule shadow-card px-5 py-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-paper-2 text-ink-2 inline-flex items-center gap-1">
                <span className="font-medium">{currentLanguage === 'de' ? 'DE' : 'EN'}</span>
                <span>{currentLanguage === 'de' ? 'Deutsch' : 'English'}</span>
              </span>
              <span className="text-xs text-muted font-medium truncate">
                {currentVideo.author}
              </span>
            </div>
            <h1 className="font-display font-normal tracking-tight text-sm sm:text-base text-ink truncate" title={currentVideo.title}>
              {currentVideo.title}
            </h1>
            <div className="flex items-center flex-wrap gap-3 text-xs text-muted mt-1 font-medium">
              <span>Câu <strong className="text-ink tabular-nums">{activeSegmentIndex + 1}</strong> / {totalSentences}</span>
              <span>Đã học: <strong className="text-success tabular-nums">{effectiveCompletedCount}</strong></span>
              {totalSentences > 0 && (
                <span className="text-[11px] text-muted tabular-nums">
                  ({progressPercent}%)
                </span>
              )}
            </div>
          </div>

          {/* Actions: Focus Mode, Reset button & Mode Switcher */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {/* Toggle Focus Mode */}
            {onToggleFocusMode && (
              <button
                type="button"
                onClick={onToggleFocusMode}
                className={`studio-btn focus-ring text-xs ${
                  isFocusMode ? 'border-accent bg-accent-soft text-ink' : ''
                }`}
                title={isFocusMode ? "Thoát chế độ tập trung" : "Bật chế độ tập trung (thu gọn video, ưu tiên khung học)"}
              >
                {isFocusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{isFocusMode ? 'Mở rộng' : 'Tập trung'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onResetLesson}
              className="studio-btn-ghost focus-ring text-xs hover:text-error"
              title="Làm lại bài học này từ đầu"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Làm lại bài</span>
            </button>

            {/* Segmented Mode Switcher */}
            <div className="flex items-center p-1 bg-paper-2 rounded-full">
              <button
                type="button"
                onClick={() => onChangeMode('dictation')}
                className={`focus-ring flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  studyMode === 'dictation'
                    ? 'bg-accent-soft text-ink font-semibold'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>Nghe chép</span>
              </button>

              <button
                type="button"
                onClick={() => onChangeMode('shadowing')}
                className={`focus-ring flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  studyMode === 'shadowing'
                    ? 'bg-accent-soft text-ink font-semibold'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>Nói đuổi</span>
              </button>
            </div>
          </div>
        </div>

        {/* Visual Segmented Progress Tracker (Click to scrub to segment) */}
        {totalSentences > 0 && (
          <div
            className="w-full flex items-center gap-1 pt-2 border-t border-rule overflow-x-auto"
            title="Thanh tiến độ câu học (Click mẩu vạch để chuyển nhanh đến câu tương ứng)"
          >
            {currentVideo.sentences?.map((s, idx) => {
              const isCompleted =
                completedSentenceIds.has(s.id) ||
                completedSentenceIds.has(String(s.id)) ||
                completedSentenceIds.has(Number(s.id));
              const isActive = idx === activeSegmentIndex;
              return (
                <button
                  key={s.id || idx}
                  type="button"
                  onClick={() => onSelectSegmentIndex && onSelectSegmentIndex(idx)}
                  className={`h-2 flex-1 min-w-[5px] max-w-[28px] rounded-card transition-colors cursor-pointer focus-ring ${
                    isActive
                      ? 'bg-accent'
                      : isCompleted
                      ? 'bg-success'
                      : 'bg-paper-3 hover:bg-ink-2'
                  }`}
                  aria-label={`Câu ${idx + 1}`}
                  title={`Câu ${idx + 1}: ${s.text || ''}`}
                />
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
