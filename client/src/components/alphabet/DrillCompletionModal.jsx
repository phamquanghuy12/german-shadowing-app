import React from 'react';
import { Trophy, Sparkles, Flame, RotateCcw } from 'lucide-react';

export default function DrillCompletionModal({
  drillTitle,
  correctCount,
  totalQuestions,
  rewardXp,
  onRestart,
  onClose
}) {
  const scorePercent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return (
    <div className="studio-sheet max-w-xl mx-auto my-6 p-6 md:p-8 text-center">
      <div className="w-16 h-16 rounded-card bg-paper-2 flex items-center justify-center mx-auto mb-4">
        <Trophy className="w-8 h-8 text-ink" />
      </div>

      <h3 className="font-display font-normal tracking-tight text-ink text-2xl mb-2">
        {drillTitle || 'Xuất sắc! Hoàn thành bài ôn hôm nay!'}
      </h3>
      <p className="text-sm text-ink-2 mb-6">
        Bạn vừa duy trì thói quen luyện tai và chuẩn hóa phát âm chữ cái tiếng Đức.
      </p>

      {/* Score & XP Stats */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-paper-2 rounded-card p-4">
          <span className="text-xs text-muted font-medium">Độ chính xác</span>
          <div className="font-body text-2xl font-medium text-ink mt-1 tabular-nums">
            {correctCount} / {totalQuestions} ({scorePercent}%)
          </div>
        </div>

        <div className="bg-paper-2 rounded-card p-4">
          <span className="text-xs text-muted font-medium">Thưởng kinh nghiệm</span>
          <div className="font-body text-2xl font-medium text-ink mt-1 flex items-center justify-center gap-1 tabular-nums">
            <Sparkles className="w-5 h-5 text-accent" />
            <span>+{rewardXp || 30} XP</span>
          </div>
        </div>
      </div>

      <div className="p-4 rounded-card bg-accent-soft mb-6 text-left">
        <div className="flex items-center gap-2 text-ink-2 font-medium text-xs mb-1">
          <Flame className="w-4 h-4" />
          <span>Mẹo ghi nhớ lâu dài:</span>
        </div>
        <p className="text-xs text-ink-2 leading-relaxed">
          Hãy duy trì 2 phút ôn tập mỗi ngày để các âm như <strong>Ö, Ü, V (đọc là F), W (đọc là V), Z (bật TS)</strong> in sâu vào phản xạ nghe - nói tự nhiên của bạn!
        </p>
      </div>

      <div className="flex items-center gap-2 justify-center">
        <button
          type="button"
          onClick={onRestart}
          className="studio-btn focus-ring"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Ôn lại phiên khác</span>
        </button>

        <button
          type="button"
          onClick={onClose}
          className="studio-btn-primary focus-ring"
        >
          Về Bảng chữ cái
        </button>
      </div>
    </div>
  );
}
