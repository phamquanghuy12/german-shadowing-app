import React, { useEffect } from 'react';
import { Trophy, Sparkles, ArrowRight, RotateCcw, BookOpen, CheckCircle2, X } from 'lucide-react';

export default function LessonCompletionModal({
  isOpen,
  onClose,
  lessonData,
  onNextLesson,
  onReplayLesson,
  onOpenLessons
}) {
  const video = lessonData?.video;
  const nextEpisode = lessonData?.nextEpisode;
  const sentenceCount = video?.sentences?.length || 0;

  // Global keydown: Enter to advance to next episode
  useEffect(() => {
    if (!isOpen || !lessonData) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (nextEpisode && onNextLesson) {
          onNextLesson();
        } else if (onClose) {
          onClose();
        }
      } else if (e.key === 'Escape') {
        if (onClose) onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, lessonData, nextEpisode, onNextLesson, onClose]);

  if (!isOpen || !lessonData) return null;

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim font-body overflow-y-auto">
      <div onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" className="relative w-full max-w-lg studio-sheet p-6 sm:p-7 space-y-5 my-auto text-center">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="focus-ring absolute top-4 right-4 w-8 h-8 rounded-card border border-rule bg-paper-hi hover:bg-paper-2 text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
          title="Đóng"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Completion Mark */}
        <div className="relative mx-auto w-16 h-16 rounded-card bg-accent-soft border border-rule flex items-center justify-center">
          <Trophy className="w-8 h-8 text-ink" />
          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-accent text-accent-ink border border-ink flex items-center justify-center">
            <Sparkles className="w-3 h-3" />
          </div>
        </div>

        {/* Title and Congratulations */}
        <div>
          <span className="px-3 py-1 rounded-card text-xs font-medium bg-success-bg text-success border border-success-border inline-flex items-center gap-1.5 mb-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-success" />
            <span>Hoàn thành 100% bài học</span>
          </span>
          <h2 className="font-display font-normal tracking-tight text-xl sm:text-2xl text-ink mx-auto">
            Xuất sắc! Bạn đã chinh phục bài học!
          </h2>
          <p className="text-xs text-muted mt-1 line-clamp-2 max-w-sm mx-auto">
            {video?.title || 'Bài học tiếng Đức'}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto text-left">
          <div className="p-3 rounded-card bg-paper-2 border border-rule">
            <span className="text-[11px] text-muted block">Tiến độ câu</span>
            <span className="text-base font-display text-ink tabular-nums">
              {sentenceCount} / {sentenceCount} câu
            </span>
          </div>

          <div className="p-3 rounded-card bg-paper-2 border border-rule">
            <span className="text-[11px] text-muted block">Phần thưởng XP</span>
            <span className="text-base font-display text-ink tabular-nums flex items-center gap-1">
              <span>{typeof lessonData?.stats?.xpGained === 'number' ? `+${lessonData.stats.xpGained} XP` : '+25 XP'}</span>
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2.5 pt-2 max-w-sm mx-auto">
          {nextEpisode ? (
            <button
              type="button"
              onClick={onNextLesson}
              className="studio-btn-primary w-full focus-ring"
            >
              <span>Tập tiếp theo: {nextEpisode.title}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
              <kbd className="hidden sm:inline px-1.5 py-0.5 rounded-card bg-paper-hi border border-rule text-[10px] text-ink-2">Enter</kbd>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLessons}
              className="studio-btn-primary w-full focus-ring"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Mở Kho bài học</span>
            </button>
          )}

          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={onReplayLesson}
              className="studio-btn focus-ring"
            >
              <RotateCcw className="w-3.5 h-3.5 text-muted" />
              <span>Học lại bài này</span>
            </button>

            <button
              type="button"
              onClick={onOpenLessons}
              className="studio-btn-ghost focus-ring"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Kho bài học</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
