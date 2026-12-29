import React from 'react';
import { PlayCircle, RotateCcw, Trash2 } from 'lucide-react';

export default function HistoryItemCard({
  lesson,
  onSelectLesson,
  onResetLesson,
  onRemoveLesson
}) {
  const progressPct = lesson.totalSentences > 0
    ? Math.round(((lesson.completedCount || 0) / lesson.totalSentences) * 100)
    : 0;

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded border border-rule bg-paper-hi p-4 transition-colors hover:border-ink sm:p-5">
      {/* Thumbnail & Info */}
      <div className="flex items-center gap-3.5 min-w-0 flex-1 w-full sm:w-auto">
        <button
          type="button"
          onClick={() => onSelectLesson && onSelectLesson(lesson)}
          className="relative w-28 sm:w-32 aspect-video rounded overflow-hidden shrink-0 bg-paper-2 cursor-pointer group focus-ring"
          aria-label={lesson.title}
        >
          <img
            src={lesson.thumbnail}
            alt={lesson.title}
            className="w-full h-full object-cover"
            decoding="async"
          />
          <div className="absolute inset-0 bg-scrim flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <PlayCircle className="w-7 h-7 text-paper-hi" aria-hidden="true" />
          </div>
        </button>

        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="rounded bg-paper-2 px-2 py-0.5 text-[11px] font-medium text-ink-2">
              {lesson.language === 'de' ? 'DE Tiếng Đức' : 'EN Tiếng Anh'}
            </span>
            {lesson.practiceCount > 0 && (
              <span className="rounded bg-success-bg px-2 py-0.5 text-[11px] font-medium text-success">
                {lesson.practiceCount > 1 ? `Đã học (${lesson.practiceCount} lần)` : 'Đã học'}
              </span>
            )}
            <span className="text-xs text-muted truncate">
              {lesson.author}
            </span>
          </div>

          <h3
            onClick={() => onSelectLesson && onSelectLesson(lesson)}
            className="cursor-pointer truncate font-display font-normal tracking-tight text-ink text-base hover:text-focus transition-colors"
            title={lesson.title}
          >
            {lesson.title}
          </h3>

          {/* Progress Bar */}
          <div className="space-y-1 pt-1 max-w-md">
            <div className="flex items-center justify-between text-[11px] text-muted">
              <span className="tabular-nums">
                Tiến độ: <strong className="font-medium text-ink">{lesson.completedCount || 0}</strong> / {lesson.totalSentences} câu ({progressPct}%)
              </span>
              {lesson.lastStudiedAt && (
                <span className="text-[11px] text-muted hidden sm:inline tabular-nums">
                  Học gần nhất: {new Date(lesson.lastStudiedAt).toLocaleDateString('vi-VN')}
                </span>
              )}
            </div>
            <div className="w-full h-1.5 bg-paper-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center w-full sm:w-auto justify-end">
        <button
          type="button"
          onClick={() => onSelectLesson && onSelectLesson(lesson)}
          className="studio-btn focus-ring whitespace-nowrap"
        >
          Học tiếp
        </button>

        {onResetLesson && (lesson.completedCount > 0) && (
          <button
            type="button"
            onClick={() => onResetLesson(lesson)}
            className="studio-btn-ghost focus-ring whitespace-nowrap"
            title="Làm lại bài này từ câu đầu tiên"
          >
            <RotateCcw className="w-3.5 h-3.5 text-error" aria-hidden="true" />
            <span className="hidden sm:inline">Làm lại</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onRemoveLesson && onRemoveLesson(lesson.videoId)}
          className="inline-flex h-9 w-9 items-center justify-center rounded text-muted transition-colors hover:bg-paper-2 hover:text-error focus-ring cursor-pointer"
          title="Xóa bài này khỏi lịch sử"
          aria-label="Xóa bài này khỏi lịch sử"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
