import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, RotateCcw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { getMistakes, gradeMistake, resolveMistake } from '../../utils/mistakes';

function DiffTokens({ expected, answer }) {
  const { result } = gradeMistake(expected, answer);
  const tokens = Array.isArray(result?.tokens) ? result.tokens : [];
  if (tokens.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {tokens.map((token, i) => {
        const status = token.status;
        const cls =
          status === 'correct'
            ? 'bg-success-bg text-success border-success-border'
            : status === 'typo'
              ? 'bg-warning-bg text-warning border-warning-border'
              : 'bg-error-bg text-error border-error-border';
        const shown =
          status === 'extra'
            ? token.userInput
            : status === 'missing'
              ? token.word
              : status === 'correct'
                ? token.userInput || token.word
                : `${token.userInput || '∅'} → ${token.word}`;
        return (
          <span
            key={`${i}-${token.word}-${token.userInput}`}
            title={token.label || ''}
            className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-xs font-medium ${cls} ${
              status === 'extra' ? 'line-through' : ''
            } ${status === 'missing' ? 'underline decoration-dotted' : ''}`}
          >
            {shown}
          </span>
        );
      })}
    </div>
  );
}

function groupMistakes(items) {
  const map = new Map();
  for (const item of items) {
    const key = item.videoId ? `lesson|${item.videoId}|${item.language}` : 'speaking';
    if (!map.has(key)) {
      map.set(key, {
        key,
        videoId: item.videoId || null,
        language: item.language,
        title: item.videoId ? item.title || 'Bài học' : item.title || 'Luyện nói',
        items: []
      });
    }
    const group = map.get(key);
    if (!group.title || group.title === 'Bài học' || group.title === 'Luyện nói') {
      if (item.title) group.title = item.title;
    }
    group.items.push(item);
  }
  return Array.from(map.values());
}

export default function Mistakes({ award, username, onBack, onResume }) {
  const [items, setItems] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [feedback, setFeedback] = useState({});

  const reload = useCallback(() => {
    setItems(getMistakes(username));
  }, [username]);

  useEffect(() => {
    reload();
    setDrafts({});
    setFeedback({});
  }, [reload]);

  const groups = useMemo(() => groupMistakes(items), [items]);

  const handleCheck = (item) => {
    const draft = drafts[item.id] || '';
    const graded = gradeMistake(item.expected, draft);
    award?.({ type: 'answer', correct: graded.isCorrect });
    if (graded.isCorrect) {
      resolveMistake(username, item.id);
      setFeedback((prev) => ({ ...prev, [item.id]: { ok: true, score: 100 } }));
      reload();
      return;
    }
    setFeedback((prev) => ({ ...prev, [item.id]: { ok: false, score: graded.score } }));
  };

  const handleResolve = (item) => {
    resolveMistake(username, item.id);
    reload();
  };

  const handleResume = (item) => {
    if (!item.videoId || typeof onResume !== 'function') return;
    onResume({ videoId: item.videoId, language: item.language, position: item.position });
  };

  return (
    <div className="min-h-full w-full bg-paper px-4 py-5 sm:px-6 sm:py-8 text-ink">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {typeof onBack === 'function' && (
              <button
                type="button"
                onClick={onBack}
                className="studio-btn focus-ring inline-flex items-center gap-1.5 border border-rule bg-paper-2 px-3 py-2 text-sm text-ink-2 hover:text-ink"
                aria-label="Quay lại"
              >
                <ArrowLeft className="h-4 w-4" />
                Quay lại
              </button>
            )}
            <div>
              <h1 className="text-xl font-semibold text-ink sm:text-2xl">Sổ lỗi sai</h1>
              <p className="text-sm text-muted">
                {items.length > 0
                  ? `${items.length} câu cần ôn lại`
                  : 'Chưa có lỗi sai nào cần ôn tập'}
              </p>
            </div>
          </div>
          {items.length > 0 && (
            <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
              {items.length} lỗi chưa nhớ
            </span>
          )}
        </header>

        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-rule bg-paper-hi px-6 py-10 text-center">
            <CheckCircle2 className="h-9 w-9 text-success" />
            <p className="text-base font-medium text-ink">Tuyệt vời, không có lỗi sai nào!</p>
            <p className="text-sm text-muted">
              Các lỗi bạn nhập sai trong bài học sẽ được ghi lại ở đây để luyện lại.
            </p>
          </div>
        ) : (
          groups.map((group) => (
            <section
              key={group.key}
              className="overflow-hidden rounded-xl border border-rule bg-paper-hi"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule bg-paper-2 px-4 py-3">
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold text-ink sm:text-base">
                    {group.title}
                  </h2>
                  <p className="text-xs text-muted">
                    {group.videoId
                      ? `Bài học · ${group.items.length} lỗi`
                      : `Luyện nói · ${group.items.length} lỗi`}
                  </p>
                </div>
                {group.videoId && typeof onResume === 'function' && (
                  <button
                    type="button"
                    onClick={() => handleResume(group.items[0])}
                    className="studio-btn studio-btn-primary focus-ring inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Làm lại bài
                  </button>
                )}
              </div>

              <ul className="divide-y divide-rule">
                {group.items.map((item) => {
                  const fb = feedback[item.id];
                  const draft = drafts[item.id] || '';
                  return (
                    <li key={item.id} className="flex flex-col gap-3 px-4 py-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <p className="text-xs font-medium uppercase tracking-wide text-muted">
                            Câu đúng
                          </p>
                          <p className="break-words text-sm font-medium text-ink sm:text-base">
                            {item.expected}
                          </p>
                          <p className="text-xs font-medium uppercase tracking-wide text-muted">
                            Bạn đã nhập
                          </p>
                          <p className="break-words text-sm text-ink-2">
                            {item.answer || <span className="italic text-muted">(bỏ trống)</span>}
                          </p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-full bg-error-bg px-2.5 py-0.5 text-xs font-semibold text-error">
                            <AlertCircle className="h-3 w-3" />
                            Sai {item.wrongCount || 1} lần
                          </span>
                          <span className="text-xs text-muted">{item.score ?? 0}%</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs font-medium uppercase tracking-wide text-muted">
                          So sánh
                        </p>
                        <DiffTokens expected={item.expected} answer={item.answer} />
                      </div>

                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <input
                          type="text"
                          value={draft}
                          onChange={(e) => {
                            const value = e.target.value;
                            setDrafts((prev) => ({ ...prev, [item.id]: value }));
                            if (feedback[item.id]) {
                              setFeedback((prev) => {
                                const next = { ...prev };
                                delete next[item.id];
                                return next;
                              });
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleCheck(item);
                            }
                          }}
                          placeholder="Nhập lại câu đúng..."
                          aria-label={`Luyện lại câu: ${item.expected}`}
                          className="focus-ring min-w-0 flex-1 rounded-lg border border-rule bg-paper px-3 py-2 text-sm text-ink placeholder:text-muted"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCheck(item)}
                            disabled={!draft.trim()}
                            className="studio-btn studio-btn-primary focus-ring inline-flex items-center gap-1.5 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Check className="h-4 w-4" />
                            Kiểm tra
                          </button>
                          <button
                            type="button"
                            onClick={() => handleResolve(item)}
                            className="studio-btn focus-ring inline-flex items-center gap-1.5 border border-rule bg-paper-2 px-3 py-2 text-sm text-ink-2 hover:text-ink"
                            title="Đánh dấu đã nhớ"
                          >
                            Đã nhớ
                          </button>
                        </div>
                      </div>

                      {fb && !fb.ok && (
                        <p className="rounded-lg border border-error-border bg-error-bg px-3 py-2 text-xs text-error">
                          Chưa đúng ({fb.score}%). Hãy xem lại phần so sánh và thử lại nhé.
                        </p>
                      )}

                      {item.videoId && typeof onResume === 'function' && (
                        <div>
                          <button
                            type="button"
                            onClick={() => handleResume(item)}
                            className="focus-ring inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-xs font-medium text-accent underline-offset-2 hover:underline"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Quay lại câu này trong bài
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
