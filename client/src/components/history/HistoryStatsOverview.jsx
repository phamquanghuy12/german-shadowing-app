import React from 'react';

export default function HistoryStatsOverview({
  historyCount = 0,
  totalCompletedSentences = 0,
  avgCompletion = 0
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-rule border-y border-rule">
      <div className="py-4 sm:py-5 sm:pr-6">
        <span className="block text-xs font-medium text-muted">Tổng số bài học</span>
        <p className="mt-1 font-display font-normal tracking-tight text-ink text-2xl sm:text-3xl tabular-nums">
          {historyCount} <span className="text-base text-muted">video</span>
        </p>
      </div>

      <div className="py-4 sm:py-5 sm:px-6">
        <span className="block text-xs font-medium text-muted">Số câu đã hoàn thành</span>
        <p className="mt-1 font-display font-normal tracking-tight text-ink text-2xl sm:text-3xl tabular-nums">
          {totalCompletedSentences} <span className="text-base text-muted">câu</span>
        </p>
      </div>

      <div className="py-4 sm:py-5 sm:pl-6">
        <span className="block text-xs font-medium text-muted">Tiến độ trung bình</span>
        <p className="mt-1 font-display font-normal tracking-tight text-ink text-2xl sm:text-3xl tabular-nums">
          {avgCompletion}%
        </p>
      </div>
    </div>
  );
}
