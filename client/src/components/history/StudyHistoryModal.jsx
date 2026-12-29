import React from 'react';
import { X, History, PlayCircle, Trash2, BookOpen, RotateCcw } from 'lucide-react';

export default function StudyHistoryModal({
  isOpen,
  onClose,
  history = [],
  onSelectLesson,
  onResetLesson,
  onRemoveLesson,
  onClearHistory
}) {
  if (!isOpen) return null;

  const totalCompletedSentences = history.reduce((acc, h) => acc + (h.completedCount || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-scrim overflow-y-auto font-body">
      <div className="studio-sheet relative my-auto flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-rule p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <History className="w-5 h-5 text-ink-2 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="font-display font-normal tracking-tight text-ink text-xl">
                Lịch sử bài học của tôi ({history.length})
              </h2>
              <p className="text-xs text-muted">Theo dõi tiến độ các video đã học và luyện tập lại</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded text-muted transition-colors hover:bg-paper-2 hover:text-ink focus-ring cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Overview Stats Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-paper-2 px-5 py-3 text-xs text-ink-2 sm:px-6">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <span className="text-muted">Đã học: </span>
              <strong className="font-medium text-ink tabular-nums">{history.length} video</strong>
            </div>
            <div>
              <span className="text-muted">Tổng số câu hoàn thành: </span>
              <strong className="font-medium text-ink tabular-nums">{totalCompletedSentences} câu</strong>
            </div>
          </div>

          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="studio-btn-ghost focus-ring text-xs text-muted hover:text-error"
            >
              Xóa tất cả
            </button>
          )}
        </div>

        {/* List of studied lessons */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6">
          {history.length === 0 ? (
            <div className="space-y-2 py-12 text-center text-xs text-muted">
              <BookOpen className="w-8 h-8 mx-auto text-muted" aria-hidden="true" />
              <p className="text-sm font-medium text-ink">Bạn chưa có lịch sử bài học nào</p>
              <p className="text-xs">Khi bạn chọn bài hoặc dán link YouTube để học, bài học sẽ tự động được lưu lại tại đây.</p>
            </div>
          ) : (
            <div className="divide-y divide-rule">
              {history.map((lesson) => {
                const progressPct = lesson.totalSentences > 0
                  ? Math.round(((lesson.completedCount || 0) / lesson.totalSentences) * 100)
                  : 0;

                return (
                  <div
                    key={lesson.videoId}
                    className="flex items-center gap-3.5 py-4"
                  >
                    {/* Thumbnail */}
                    <button
                      type="button"
                      onClick={() => {
                        onSelectLesson(lesson);
                        onClose();
                      }}
                      className="relative w-28 aspect-video rounded overflow-hidden shrink-0 bg-paper-2 cursor-pointer group focus-ring"
                      aria-label={lesson.title}
                    >
                      <img
                        src={lesson.thumbnail}
                        alt={lesson.title}
                        className="w-full h-full object-cover"
                        decoding="async"
                      />
                      <div className="absolute inset-0 bg-scrim flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <PlayCircle className="w-6 h-6 text-paper-hi" aria-hidden="true" />
                      </div>
                    </button>

                    {/* Info & Progress */}
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-paper-2 px-2 py-0.5 text-[11px] font-medium text-ink-2">
                          {lesson.language === 'de' ? 'DE Tiếng Đức' : 'EN Tiếng Anh'}
                        </span>
                        <span className="text-xs text-muted truncate">
                          Kênh: {lesson.author}
                        </span>
                      </div>

                      <h4
                        onClick={() => {
                          onSelectLesson(lesson);
                          onClose();
                        }}
                        className="cursor-pointer truncate font-display font-normal tracking-tight text-ink text-base hover:text-focus transition-colors"
                        title={lesson.title}
                      >
                        {lesson.title}
                      </h4>

                      {/* Progress Bar */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-muted">
                          <span className="tabular-nums">Tiến độ: {lesson.completedCount || 0} / {lesson.totalSentences} câu ({progressPct}%)</span>
                          {lesson.lastStudiedAt && (
                            <span className="text-[11px] text-muted tabular-nums">
                              {new Date(lesson.lastStudiedAt).toLocaleDateString('vi-VN')}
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

                    {/* Right Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectLesson(lesson);
                          onClose();
                        }}
                        className="studio-btn focus-ring whitespace-nowrap"
                      >
                        Học tiếp
                      </button>
                      {onResetLesson && (lesson.completedCount > 0) && (
                        <button
                          type="button"
                          onClick={() => {
                            onResetLesson(lesson);
                            onClose();
                          }}
                          className="studio-btn-ghost focus-ring whitespace-nowrap"
                          title="Làm lại bài này từ câu đầu tiên"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-error" aria-hidden="true" />
                          <span className="hidden sm:inline">Làm lại</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onRemoveLesson(lesson.videoId)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded text-muted transition-colors hover:bg-paper-2 hover:text-error focus-ring cursor-pointer"
                        title="Xóa bài này khỏi lịch sử"
                        aria-label="Xóa bài này khỏi lịch sử"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
