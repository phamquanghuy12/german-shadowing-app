import React from 'react';
import { CheckCircle2, RotateCcw, Trophy, Target } from 'lucide-react';

export default function Daily5Banner({
  today,
  daily5Progress = {},
  onRotateDaily5,
  onOpenDaily5Quiz
}) {
  const completedCount = daily5Progress.completedSoundIds?.length || 0;
  const isAllCompleted = completedCount === 5;
  const progressPercent = Math.min(100, (completedCount / 5) * 100);

  return (
    <div className="mb-6 p-5 sm:p-6 rounded-card bg-accent-soft border border-accent">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-paper-hi text-ink-2 text-xs font-medium">
              <Target className="w-3.5 h-3.5" />
              <span>Mục tiêu ngày {today}</span>
            </span>
            {isAllCompleted && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm bg-success-bg text-success text-xs font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Đã hoàn thành hôm nay (+25 XP)</span>
              </span>
            )}
          </div>
          <h3 className="font-display font-normal tracking-tight text-ink text-lg sm:text-xl">
            5 Âm Vị Tiêu Điểm Ngày Hôm Nay
          </h3>
          <p className="text-xs text-ink-2 mt-1 max-w-xl">
            Hệ thống tự động chọn cân bằng chữ cái cơ bản và cụm âm khó để bạn ôn sâu mỗi ngày. Bấm tick xanh trên từng thẻ hoặc làm bài trắc nghiệm nhanh để nhận XP!
          </p>

          {/* Progress Bar & Counter */}
          <div className="flex items-center gap-3 mt-3">
            <div className="w-48 sm:w-60 bg-paper-hi h-1.5 rounded-pill overflow-hidden">
              <div
                className="bg-accent h-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-xs font-medium text-ink-2 tabular-nums">
              Đã ôn: {completedCount} / 5 âm ({Math.round(progressPercent)}%)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={onRotateDaily5}
            className="studio-btn-ghost focus-ring"
            title="Đổi sang 5 âm khác để luyện tập thêm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Đổi 5 âm khác</span>
          </button>

          <button
            type="button"
            onClick={onOpenDaily5Quiz}
            className="studio-btn focus-ring"
          >
            <Trophy className="w-4 h-4" />
            <span>Luyện tập 5 câu (+25 XP)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
