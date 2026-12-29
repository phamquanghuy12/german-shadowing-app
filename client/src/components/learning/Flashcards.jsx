import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Layers,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import {
  formatInterval,
  getCardState,
  getDueCards,
  getNextDueTime,
  getNextIntervals,
  reviewCard,
} from '../../utils/flashcards';

const RATING_META = [
  {
    key: 'again',
    vi: 'Lại',
    en: 'Again',
    className: 'border-error bg-error-bg text-error',
  },
  {
    key: 'hard',
    vi: 'Khó',
    en: 'Hard',
    className: 'border-warning bg-warning-bg text-warning',
  },
  {
    key: 'good',
    vi: 'Tốt',
    en: 'Good',
    className: 'border-success bg-success-bg text-success',
  },
  {
    key: 'easy',
    vi: 'Dễ',
    en: 'Easy',
    className: 'border-accent bg-accent-soft text-accent',
  },
];

const EMPTY_WORDS = [];

function getDisplayWord(item) {
  if (!item) return '';
  const word = typeof item.word === 'string' ? item.word : '';
  const info = item.nounInfo || {};
  const article = info.article || (['der', 'die', 'das'].includes(info.gender) ? info.gender : '');
  return article ? `${article} ${word}` : word;
}

function getLanguageLabel(language) {
  if (language === 'de') return 'Tiếng Đức';
  if (language === 'en') return 'Tiếng Anh';
  return language ? String(language).toUpperCase() : 'Từ vựng';
}

function getSpeechLang(language) {
  if (language === 'de') return 'de-DE';
  if (language === 'en') return 'en-US';
  return language || 'en-US';
}

function speakWord(item) {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (typeof window.SpeechSynthesisUtterance === 'undefined') return;
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(getDisplayWord(item));
    utterance.lang = getSpeechLang(item.language);
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Speech synthesis can be unavailable or blocked by the browser.
  }
}

function formatDueDate(timestamp) {
  if (!timestamp) return '';
  try {
    return new Date(timestamp).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return new Date(timestamp).toLocaleString();
  }
}

export default function Flashcards({ award, username, savedWords, onBack }) {
  const safeWords = useMemo(
    () => (Array.isArray(savedWords) ? savedWords : EMPTY_WORDS),
    [savedWords]
  );
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [nextDue, setNextDue] = useState(null);
  const [sessionCounts, setSessionCounts] = useState({ again: 0, hard: 0, good: 0, easy: 0 });

  useEffect(() => {
    const due = getDueCards(username, safeWords);
    setQueue(due);
    setCurrentIndex(0);
    setFlipped(false);
    setNextDue(getNextDueTime(username, safeWords));
    setSessionCounts({ again: 0, hard: 0, good: 0, easy: 0 });
  }, [username, safeWords]);

  const total = queue.length;
  const currentCard = currentIndex < total ? queue[currentIndex] : null;
  const completed = total > 0 && currentIndex >= total;
  const progress = total > 0 ? Math.round((Math.min(currentIndex, total) / total) * 100) : 0;
  const reviewedCount = currentIndex;

  const intervals = useMemo(() => {
    if (!currentCard) return null;
    return getNextIntervals(getCardState(username, currentCard));
  }, [username, currentCard, currentIndex, flipped]);

  const handleGrade = (rating) => {
    if (!currentCard) return;
    reviewCard(username, currentCard, rating);
    award?.({ type: 'answer', correct: rating !== 'again' });
    setSessionCounts((prev) => ({ ...prev, [rating]: (prev[rating] || 0) + 1 }));
    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);
    setFlipped(false);
    if (nextIndex >= total) setNextDue(getNextDueTime(username, safeWords));
  };

  const handleRefreshQueue = () => {
    const due = getDueCards(username, safeWords);
    setQueue(due);
    setCurrentIndex(0);
    setFlipped(false);
    setNextDue(getNextDueTime(username, safeWords));
    setSessionCounts({ again: 0, hard: 0, good: 0, easy: 0 });
  };

  return (
    <div className="min-h-screen bg-paper text-ink p-3 sm:p-6">
      <div className="mx-auto w-full max-w-3xl space-y-4">
        <header className="rounded-card border border-rule bg-paper-hi p-4 sm:p-5 shadow-card">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              {typeof onBack === 'function' && (
                <button
                  type="button"
                  onClick={onBack}
                  className="focus-ring w-10 h-10 rounded-control border border-rule bg-paper-2 hover:bg-paper-3 text-ink-2 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  aria-label="Quay lại"
                  title="Quay lại"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              <div>
                <div className="text-[11px] font-medium text-muted mb-0.5">Lặp lại ngắt quãng</div>
                <h1 className="font-display font-semibold tracking-tight text-ink text-lg sm:text-xl">
                  Thẻ ghi nhớ từ vựng
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-ink-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-pill border border-rule bg-paper-2 font-medium">
                <Layers className="w-3.5 h-3.5 text-muted" />
                {total} thẻ đến hạn
              </span>
              {total > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-pill border border-rule bg-paper-2 font-medium tabular-nums">
                  {reviewedCount}/{total} đã ôn
                </span>
              )}
            </div>
          </div>
          {total > 0 && (
            <div className="mt-4">
              <div className="flex items-center justify-between text-[11px] text-muted mb-1.5">
                <span>Tiến độ phiên ôn tập</span>
                <span className="tabular-nums font-medium text-ink-2">{progress}%</span>
              </div>
              <div className="h-2 w-full rounded-pill bg-paper-2 border border-rule overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
                <div className="h-full bg-accent rounded-pill transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </header>

        {total === 0 && (
          <section className="rounded-card border border-rule bg-paper-hi p-6 sm:p-10 shadow-card text-center space-y-4">
            <div className="mx-auto w-14 h-14 rounded-card bg-paper-2 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7 text-success" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display font-semibold text-ink text-base sm:text-lg">
                Không có thẻ nào đến hạn
              </h2>
              <p className="text-sm text-ink-2 max-w-md mx-auto">
                {safeWords.length === 0
                  ? 'Hãy lưu từ vựng trong lúc học để bắt đầu ôn tập bằng thẻ ghi nhớ.'
                  : 'Tất cả từ vựng đã lưu đều đang trong lịch ôn tập. Hãy quay lại sau nhé!'}
              </p>
            </div>
            {nextDue && (
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-control border border-rule bg-paper-2 text-xs text-ink-2">
                <Clock className="w-4 h-4 text-muted" />
                <span>Thẻ tiếp theo đến hạn: <strong className="text-ink font-medium">{formatDueDate(nextDue)}</strong></span>
              </div>
            )}
            <div className="flex items-center justify-center gap-2 flex-wrap pt-1">
              {safeWords.length > 0 && (
                <button type="button" onClick={handleRefreshQueue} className="studio-btn focus-ring">
                  <RotateCcw className="w-4 h-4 text-ink-2" />
                  Kiểm tra lại
                </button>
              )}
              {typeof onBack === 'function' && (
                <button type="button" onClick={onBack} className="studio-btn-primary focus-ring">
                  Quay lại
                </button>
              )}
            </div>
          </section>
        )}

        {completed && (
          <section className="rounded-card border border-rule bg-paper-hi p-6 sm:p-10 shadow-card text-center space-y-4">
            <div className="mx-auto w-14 h-14 rounded-card bg-success-bg border border-success-border flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7 text-success" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display font-semibold text-ink text-base sm:text-lg">
                Hoàn thành phiên ôn tập!
              </h2>
              <p className="text-sm text-ink-2">
                Bạn đã ôn xong {total} thẻ đến hạn.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 flex-wrap text-xs">
              {RATING_META.map((meta) => (
                <span key={meta.key} className={`px-2.5 py-1 rounded-pill border font-medium ${meta.className}`}>
                  {meta.vi} ({meta.en}): {sessionCounts[meta.key] || 0}
                </span>
              ))}
            </div>
            {nextDue && (
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-control border border-rule bg-paper-2 text-xs text-ink-2">
                <Clock className="w-4 h-4 text-muted" />
                <span>Thẻ tiếp theo đến hạn: <strong className="text-ink font-medium">{formatDueDate(nextDue)}</strong></span>
              </div>
            )}
            <div className="flex items-center justify-center gap-2 flex-wrap pt-1">
              <button type="button" onClick={handleRefreshQueue} className="studio-btn focus-ring">
                <RotateCcw className="w-4 h-4 text-ink-2" />
                Ôn lại thẻ đến hạn
              </button>
              {typeof onBack === 'function' && (
                <button type="button" onClick={onBack} className="studio-btn-primary focus-ring">
                  Quay lại
                </button>
              )}
            </div>
          </section>
        )}

        {currentCard && (
          <section className="rounded-card border border-rule bg-paper-hi shadow-card overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-rule bg-paper-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-pill border border-rule bg-paper-hi text-ink-2">
                  {getLanguageLabel(currentCard.language)}
                </span>
                <span className="text-[11px] text-muted tabular-nums">
                  Thẻ {currentIndex + 1} / {total}
                </span>
              </div>
              <button
                type="button"
                onClick={() => speakWord(currentCard)}
                className="focus-ring inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-control border border-rule bg-paper-hi hover:bg-paper-3 text-ink-2 text-xs font-medium transition-colors cursor-pointer"
                aria-label="Phát âm"
                title="Nghe phát âm"
              >
                <Volume2 className="w-4 h-4" />
                <span>Phát âm</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setFlipped((prev) => !prev)}
              className="focus-ring w-full text-left p-5 sm:p-8 min-h-[230px] flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-paper-2/50 transition-colors"
              aria-label={flipped ? 'Xem mặt trước của thẻ' : 'Lật thẻ để xem đáp án'}
            >
              {!flipped ? (
                <>
                  <div className="text-[11px] font-medium uppercase tracking-wide text-muted">
                    Mặt trước · Nhấn để lật thẻ
                  </div>
                  <div className="font-display font-semibold text-ink text-2xl sm:text-4xl text-center break-words">
                    {getDisplayWord(currentCard)}
                  </div>
                  {currentCard.nounInfo?.gender && (
                    <span className="text-xs text-muted">
                      Danh từ tiếng Đức ({currentCard.nounInfo.gender})
                    </span>
                  )}
                  <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted">
                    <RotateCcw className="w-3.5 h-3.5" />
                    Lật thẻ để xem ngữ cảnh và nghĩa
                  </div>
                </>
              ) : (
                <>
                  <div className="text-[11px] font-medium uppercase tracking-wide text-muted">
                    Mặt sau · Đáp án
                  </div>
                  <div className="font-display font-semibold text-ink text-xl sm:text-3xl text-center break-words">
                    {getDisplayWord(currentCard)}
                  </div>
                  <div className="w-full max-w-xl space-y-3">
                    <div className="rounded-card border border-rule bg-paper-2 p-3.5 text-center">
                      <div className="text-[11px] font-medium text-muted mb-1">Nghĩa / Ngữ cảnh</div>
                      {(currentCard.nounInfo?.vi || currentCard.definition) && (
                        <div className="text-sm font-medium text-ink mb-1">
                          {currentCard.nounInfo?.vi || currentCard.definition}
                        </div>
                      )}
                      {currentCard.context ? (
                        <p className="text-sm text-ink-2 break-words">{currentCard.context}</p>
                      ) : (
                        !(currentCard.nounInfo?.vi || currentCard.definition) && (
                          <p className="text-sm text-muted">Chưa có ngữ cảnh cho từ này.</p>
                        )
                      )}
                    </div>
                    {currentCard.nounInfo?.plural && (
                      <div className="rounded-card border border-rule bg-paper-2 p-3 text-xs text-ink-2 text-center">
                        Số nhiều: <strong className="text-ink font-medium">die {currentCard.nounInfo.plural}</strong>
                      </div>
                    )}
                  </div>
                </>
              )}
            </button>

            <div className="p-4 sm:p-5 border-t border-rule bg-paper-hi">
              {!flipped ? (
                <button
                  type="button"
                  onClick={() => setFlipped(true)}
                  className="studio-btn-primary focus-ring w-full sm:w-auto sm:mx-auto flex"
                >
                  <RotateCcw className="w-4 h-4" />
                  Lật thẻ
                </button>
              ) : (
                <div className="space-y-2.5">
                  <div className="text-[11px] text-muted text-center sm:text-left">
                    Bạn nhớ thẻ này ở mức nào?
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {RATING_META.map((meta) => {
                      const label = intervals ? formatInterval(intervals[meta.key]) : '';
                      return (
                        <button
                          key={meta.key}
                          type="button"
                          onClick={() => handleGrade(meta.key)}
                          className={`studio-btn focus-ring flex-col py-2.5 h-auto ${meta.className}`}
                          aria-label={`${meta.vi} (${meta.en}) - lần ôn tới sau ${label}`}
                        >
                          <span className="text-sm font-semibold">{meta.vi}</span>
                          <span className="text-[11px] font-normal opacity-80">
                            {meta.en} · {label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
