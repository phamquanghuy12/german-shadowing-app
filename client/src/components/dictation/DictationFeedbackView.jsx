import React from 'react';
import {
  Zap,
  Check,
  X,
  BookOpen,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';

export default function DictationFeedbackView({
  isLiveCheck,
  liveStream,
  diffResult,
  onOpenGrammar,
  onAdvance,
  segmentIndex,
  totalSegments,
  isStandardMet
}) {
  return (
    <>
      {/* Live Word-by-Word Validation Stream */}
      {isLiveCheck && liveStream && liveStream.tokens.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-rule pt-3">
          <div className="flex items-center justify-between text-xs text-muted">
            <span className="flex items-center gap-1.5 font-medium text-ink-2">
              <Zap className="h-3.5 w-3.5 text-muted" />
              <span>Kiểm tra tức thì:</span>
            </span>
            <div className="flex items-center gap-2 font-body text-[11px] tabular-nums">
              <span className={liveStream.matchedCount === liveStream.totalCount ? 'font-medium text-success' : 'text-ink-2'}>
                {liveStream.matchedCount} / {liveStream.totalCount} từ đúng
              </span>
              <span className="font-medium text-ink">{liveStream.score}%</span>
            </div>
          </div>

          {/* Live Token Badges */}
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {liveStream.tokens.map((token, idx) => {
              if (token.status === 'correct') {
                return (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded bg-success-bg px-2.5 py-1 text-xs font-medium text-success"
                    title="Đúng"
                  >
                    <Check className="h-3 w-3 shrink-0" />
                    <span>{token.typedWord}</span>
                  </span>
                );
              }

              if (token.status === 'typing') {
                return (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded bg-paper-3 px-2.5 py-1 text-xs font-medium text-ink-2"
                    title="Đang gõ…"
                  >
                    <span>{token.typedWord}</span>
                    <span className="text-[10px] text-muted">…</span>
                  </span>
                );
              }

              if (token.status === 'typo' || token.status === 'wrong') {
                return (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded bg-error-bg px-2.5 py-1 text-xs font-medium text-error"
                    title="Sai"
                  >
                    <X className="h-3 w-3 shrink-0" />
                    <span>{token.typedWord}</span>
                  </span>
                );
              }

              if (token.status === 'extra') {
                return (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded bg-error-bg px-2.5 py-1 text-xs font-medium text-error line-through"
                    title="Từ thừa"
                  >
                    <X className="h-3 w-3 shrink-0" />
                    <span>{token.typedWord} (thừa)</span>
                  </span>
                );
              }

              // pending token
              return (
                <span
                  key={idx}
                  className="inline-flex min-w-[32px] items-center justify-center rounded bg-paper-2 px-2 py-1 text-xs text-muted select-none"
                  title="Từ tiếp theo"
                >
                  …
                </span>
              );
            })}
          </div>

          {/* Quick mini-progress bar */}
          <div className="mt-1 h-1 w-full overflow-hidden rounded bg-paper-2">
            <div
              className={`h-full ${liveStream.isComplete ? 'bg-success' : 'bg-ink-2'}`}
              style={{ width: `${Math.min(100, liveStream.score)}%` }}
            />
          </div>
        </div>
      )}

      {/* Diff Result Breakdown */}
      {diffResult && (
        <div className="flex flex-col gap-3 border-t border-rule pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-full font-display text-xs tabular-nums ${
                diffResult.score >= 90
                  ? 'bg-success-bg text-success'
                  : diffResult.score >= 70
                  ? 'bg-warning-bg text-warning'
                  : 'bg-error-bg text-error'
              }`}>
                {diffResult.score}%
              </div>
              <div>
                <h4 className="font-display text-sm text-ink">
                  {diffResult.isPerfect ? 'Hoàn hảo 100%!' : diffResult.score >= 80 ? 'Xuất sắc! Gần đúng tuyệt đối.' : 'Cần chú ý một số từ bên dưới!'}
                </h4>
                <p className="flex flex-wrap items-center gap-x-2 text-[11px] tabular-nums text-muted">
                  {diffResult.score >= 80 ? (
                    <>
                      <span>Đúng {diffResult.correctCount} / {diffResult.totalCount} từ</span>
                      <span>Đạt điểm chuẩn</span>
                    </>
                  ) : diffResult.typoCount > 0 ? (
                    <>
                      <span>{diffResult.correctCount} / {diffResult.totalCount} từ đúng hoàn chỉnh</span>
                      <span>{diffResult.typoCount} từ cần sửa chính tả</span>
                    </>
                  ) : (
                    <>
                      <span>Đúng {diffResult.correctCount} / {diffResult.totalCount} từ</span>
                      <span>Hãy nghe lại và thử lại</span>
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenGrammar}
                className="studio-btn focus-ring"
                title="Xem phân tích ngữ pháp câu này"
              >
                <BookOpen className="h-3.5 w-3.5 text-muted" />
                <span>Ngữ pháp</span>
              </button>

              {segmentIndex < totalSegments - 1 && (
                <button
                  type="button"
                  onClick={onAdvance}
                  className="studio-btn focus-ring"
                  title="Nhấn phím Enter hoặc click để sang câu kế"
                >
                  <span>Câu kế</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                  {isStandardMet && (
                    <kbd className="rounded border border-rule bg-paper-2 px-1 font-body text-[10px] text-ink-2">Enter</kbd>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Token-by-Token Match Visualizer */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-rule pt-3 font-body text-xs sm:text-sm">
            {diffResult.tokens.map((token, idx) => {
              if (token.status === 'correct') {
                return (
                  <span
                    key={idx}
                    className="rounded bg-success-bg px-2 py-0.5 font-medium text-success"
                    title="Chính xác"
                  >
                    {token.word}
                  </span>
                );
              }
              if (token.status === 'typo') {
                return (
                  <span
                    key={idx}
                    className="group/tooltip relative flex cursor-help items-center gap-1 rounded bg-warning-bg px-2 py-0.5 font-medium text-warning"
                  >
                    <span className="line-through opacity-70">{token.userInput}</span>
                    <span>→ {token.word}</span>
                    <AlertTriangle className="h-3 w-3" />
                    <span className="absolute inset-x-0 bottom-full z-20 mx-auto mb-1 hidden w-max whitespace-nowrap rounded bg-ink px-2 py-1 text-[11px] text-paper-hi group-hover/tooltip:block">
                      {token.note || 'Lưu ý chính tả hoặc quy tắc viết hoa danh từ!'}
                    </span>
                  </span>
                );
              }
              if (token.status === 'missing') {
                return (
                  <span
                    key={idx}
                    className="rounded bg-error-bg px-2 py-0.5 font-medium text-error"
                    title="Từ bị bỏ sót"
                  >
                    [{token.word}]
                  </span>
                );
              }
              if (token.status === 'extra') {
                return (
                  <span
                    key={idx}
                    className="rounded bg-paper-2 px-2 py-0.5 text-muted line-through"
                    title="Từ gõ thừa"
                  >
                    {token.userInput}
                  </span>
                );
              }
              return null;
            })}
          </div>
        </div>
      )}
    </>
  );
}
