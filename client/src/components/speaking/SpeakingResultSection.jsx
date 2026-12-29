import React from 'react';
import { AlertTriangle, RefreshCw, ChevronRight } from 'lucide-react';

export default function SpeakingResultSection({
  diagnosticResult,
  onSelectWord,
  onRetry,
  onNextSentence
}) {
  if (!diagnosticResult) return null;

  const { score, generalTip, words = [], alerts = [] } = diagnosticResult;

  const scoreBadgeStyle = score >= 90
    ? 'bg-success-bg text-success'
    : score >= 75
    ? 'bg-warning-bg text-warning'
    : 'bg-error-bg text-error';

  const scoreHeading = score >= 90
    ? 'Phát âm tuyệt vời!'
    : score >= 75
    ? 'Khá tốt!'
    : 'Cần chú ý khẩu hình';

  return (
    <div className="flex flex-col gap-4 rounded border border-rule bg-paper-hi p-4 sm:p-5">
      {/* Score banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-3">
        <div className="flex items-center gap-3">
          <div className={`flex h-12 w-12 items-center justify-center rounded-full font-display text-base tabular-nums ${scoreBadgeStyle}`}>
            {score}%
          </div>
          <div>
            <span className="block text-xs font-medium text-ink">
              {scoreHeading}
            </span>
            <span className="text-[11px] text-muted">
              {generalTip}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="studio-btn focus-ring"
          >
            <RefreshCw className="h-3.5 w-3.5 text-muted" />
            <span>Luyện lại</span>
          </button>
          <button
            type="button"
            onClick={onNextSentence}
            className="studio-btn focus-ring"
          >
            <span>Câu tiếp theo</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Word-by-word visual grading */}
      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-medium text-muted">
          Chấm điểm từng từ (Nhấn vào từ để xem hướng dẫn khẩu hình):
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {words.map((w, idx) => {
            const wordStyle = w.status === 'correct'
              ? 'bg-success-bg text-success'
              : w.status === 'partial'
              ? 'bg-warning-bg text-warning'
              : 'bg-error-bg text-error';

            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectWord(w)}
                className={`focus-ring inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-body text-xs font-medium transition-colors ${wordStyle}`}
                title={w.feedback}
              >
                <span>{w.original}</span>
                {w.status === 'partial' && <AlertTriangle className="h-3.5 w-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Phonetic Alerts */}
      {alerts.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-rule pt-3">
          <span className="flex items-center gap-1.5 text-xs font-medium text-warning">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>Lưu ý phát âm tiếng Đức phát hiện được:</span>
          </span>
          <div className="flex flex-col gap-1.5">
            {alerts.map((alt, aIdx) => (
              <div key={aIdx} className="rounded bg-warning-bg px-2.5 py-2 text-xs text-ink">
                {alt.message}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
