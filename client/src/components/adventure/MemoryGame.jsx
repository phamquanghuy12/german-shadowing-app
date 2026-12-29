import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import {
  FeedbackPanel,
  GameFrame,
  shuffle,
  useLatest,
} from './gameKit';

export default function MemoryGame({ items, onAnswer, onFinish, onExit }) {
  const [pairs] = useState(() => shuffle(items).slice(0, 4));
  const [cards] = useState(() =>
    shuffle(
      pairs.flatMap((item, pairId) => [
        { uid: `de-${pairId}`, pairId, type: 'de', text: item.word, lang: 'de' },
        { uid: `vi-${pairId}`, pairId, type: 'vi', text: item.vi, lang: 'vi' },
      ]),
    ),
  );
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const correctRef = useRef(0);
  const mistakesRef = useRef(new Set());
  const gradedRef = useRef(new Set());
  const lockRef = useRef(false);
  const timerRef = useRef(null);
  const finishedRef = useRef(false);
  const onAnswerRef = useLatest(onAnswer);
  const onFinishRef = useLatest(onFinish);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const handleFlip = (cardIndex) => {
    if (lockRef.current || feedback || finishedRef.current) return;
    const card = cards[cardIndex];
    if (!card || flipped.includes(cardIndex) || matched.includes(card.pairId)) return;

    if (flipped.length === 0) {
      setFlipped([cardIndex]);
      return;
    }

    const firstIndex = flipped[0];
    const firstCard = cards[firstIndex];
    if (!firstCard) {
      setFlipped([cardIndex]);
      return;
    }

    setFlipped([firstIndex, cardIndex]);
    lockRef.current = true;

    if (firstCard.pairId === card.pairId) {
      const pairId = firstCard.pairId;
      const isCorrect = !mistakesRef.current.has(pairId);
      const newMatched = matched.includes(pairId) ? matched : [...matched, pairId];
      setMatched(newMatched);
      if (!gradedRef.current.has(pairId)) {
        gradedRef.current.add(pairId);
        if (isCorrect) correctRef.current += 1;
        onAnswerRef.current?.(isCorrect);
      }
      const pairItem = pairs[pairId];
      setFeedback({
        correct: isCorrect,
        title: `${pairItem.word} = ${pairItem.vi}`,
        detail: isCorrect
          ? 'Bạn ghép đúng ngay lần đầu.'
          : 'Cặp này đã bị chọn nhầm ở lượt trước.',
        final: newMatched.length >= pairs.length,
      });
      return;
    }

    const nextMistakes = new Set(mistakesRef.current);
    nextMistakes.add(firstCard.pairId);
    nextMistakes.add(card.pairId);
    mistakesRef.current = nextMistakes;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setFlipped([]);
      lockRef.current = false;
    }, 750);
  };

  const handleContinue = () => {
    if (!feedback || finishedRef.current) return;
    if (feedback.final) {
      finishedRef.current = true;
      onFinishRef.current?.({ correct: correctRef.current, total: pairs.length });
      return;
    }
    setFeedback(null);
    setFlipped([]);
    lockRef.current = false;
  };

  const progress = pairs.length > 0 ? (matched.length / pairs.length) * 100 : 0;

  return (
    <GameFrame
      title="Ghép cặp"
      subtitle="Lật hai thẻ để ghép từ tiếng Đức với nghĩa tiếng Việt. Tối đa 4 cặp; ghép đúng ngay lần đầu mới tính là đúng."
      onExit={onExit}
      right={
        <span
          className="rounded-card border border-rule bg-paper-2 px-3 py-2 text-xs font-semibold text-ink-2"
          aria-live="polite"
        >
          Đã ghép {matched.length}/{pairs.length}
        </span>
      }
    >
      <div className="mb-4">
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-muted">
          <span>Tiến độ ghép cặp</span>
          <span>
            {matched.length}/{pairs.length} cặp
          </span>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-paper-2"
          role="progressbar"
          aria-label="Số cặp đã ghép"
          aria-valuemin={0}
          aria-valuemax={pairs.length}
          aria-valuenow={matched.length}
        >
          <div
            className="h-full rounded-full bg-accent motion-safe:transition-[width]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {cards.map((card, cardIndex) => {
          const isMatched = matched.includes(card.pairId);
          const isFlipped = flipped.includes(cardIndex) || isMatched;
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleFlip(cardIndex)}
              disabled={Boolean(feedback) || isMatched}
              aria-label={
                isFlipped
                  ? `${card.type === 'de' ? 'Tiếng Đức' : 'Tiếng Việt'}: ${card.text}`
                  : 'Thẻ chưa lật'
              }
              className={`focus-ring flex min-h-24 flex-col items-center justify-center rounded-card border p-3 text-center motion-safe:transition-colors disabled:cursor-default ${
                isMatched
                  ? 'border-accent bg-accent-soft text-ink'
                  : isFlipped
                    ? 'border-accent bg-paper-hi text-ink'
                    : 'border-rule bg-paper-2 text-muted hover:border-accent hover:bg-accent-soft'
              }`}
            >
              {isFlipped ? (
                <>
                  <span className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
                    {card.type === 'de' ? 'DE' : 'VI'}
                  </span>
                  <span lang={card.lang} className="break-words text-sm font-semibold leading-snug">
                    {card.text}
                  </span>
                  {isMatched && <Check size={14} className="mt-1.5 text-success" aria-hidden="true" />}
                </>
              ) : (
                <span aria-hidden="true" className="text-2xl font-bold">
                  ?
                </span>
              )}
            </button>
          );
        })}
      </div>

      {feedback && (
        <FeedbackPanel
          correct={feedback.correct}
          heading={feedback.correct ? 'Ghép đúng!' : 'Cặp này chưa hoàn hảo'}
          detail={`${feedback.title}. ${feedback.detail}`}
          actionLabel={feedback.final ? 'Xem kết quả' : 'Tiếp tục'}
          onNext={handleContinue}
        />
      )}
    </GameFrame>
  );
}
