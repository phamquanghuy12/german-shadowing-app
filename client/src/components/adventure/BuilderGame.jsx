import { useRef, useState } from 'react';
import {
  FeedbackPanel,
  GameFrame,
  RoundProgress,
  SentenceNote,
  normalizeGender,
  primaryButton,
  secondaryButton,
  shuffle,
  useLatest,
} from './gameKit';

function scrambleLetters(word) {
  const tiles = Array.from(String(word || '')).map((char, index) => ({ id: index, char }));
  if (tiles.length < 2) return tiles;
  let mixed = shuffle(tiles);
  let guard = 0;
  while (mixed.map((tile) => tile.char).join('') === word && guard < 12) {
    mixed = shuffle(tiles);
    guard += 1;
  }
  if (mixed.map((tile) => tile.char).join('') === word) {
    mixed = [...mixed.slice(1), mixed[0]];
  }
  return mixed;
}

function displayChar(char) {
  return char === ' ' ? '␣' : char;
}

export default function BuilderGame({ items, onAnswer, onFinish, onExit }) {
  const [roundItems] = useState(() => shuffle(items));
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [pool, setPool] = useState(() => scrambleLetters(roundItems[0].word));
  const [built, setBuilt] = useState([]);
  const correctRef = useRef(0);
  const answeredRef = useRef(false);
  const finishedRef = useRef(false);
  const onAnswerRef = useLatest(onAnswer);
  const onFinishRef = useLatest(onFinish);
  const current = roundItems[index];
  const total = roundItems.length;
  const correctLabel = `${normalizeGender(current.gender)} ${current.word}`;
  const letterCount = Array.from(String(current.word || '')).length;

  const pickLetter = (tile) => {
    if (feedback || answeredRef.current) return;
    setPool((previous) => previous.filter((item) => item.id !== tile.id));
    setBuilt((previous) => [...previous, tile]);
  };

  const removeLetter = (tile) => {
    if (feedback || answeredRef.current) return;
    setBuilt((previous) => previous.filter((item) => item.id !== tile.id));
    setPool((previous) => [...previous, tile]);
  };

  const resetLetters = () => {
    if (feedback || answeredRef.current) return;
    setPool((previous) => [...previous, ...built]);
    setBuilt([]);
  };

  const submit = () => {
    if (answeredRef.current || feedback || pool.length > 0) return;
    answeredRef.current = true;
    const attempt = built.map((tile) => tile.char).join('');
    const ok = attempt === current.word;
    if (ok) correctRef.current += 1;
    onAnswerRef.current?.(ok);
    setFeedback({ correct: ok, attempt });
  };

  const handleNext = () => {
    if (finishedRef.current) return;
    if (index + 1 >= total) {
      finishedRef.current = true;
      onFinishRef.current?.({ correct: correctRef.current, total });
      return;
    }
    const nextItem = roundItems[index + 1];
    answeredRef.current = false;
    setFeedback(null);
    setPool(scrambleLetters(nextItem.word));
    setBuilt([]);
    setIndex(index + 1);
  };

  return (
    <GameFrame
      title="Ghép chữ"
      subtitle="Xếp các chữ cái thành từ tiếng Đức đúng."
      onExit={onExit}
    >
      <RoundProgress current={index} total={total} label="Câu hỏi" />

      <div className="mb-4 rounded-card border border-rule bg-paper-2 p-4 text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Nghĩa tiếng Việt</p>
        <p className="mt-1 text-lg font-semibold text-ink">{current.vi}</p>
        <p className="mt-1 text-xs text-muted">Số ký tự: {letterCount}</p>
      </div>

      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Từ của bạn</p>
      <div className="mb-4 flex min-h-[4rem] flex-wrap items-center gap-2 rounded-card border-2 border-dashed border-rule bg-paper-2 p-3">
        {built.length === 0 ? (
          <span className="text-sm text-muted">Nhấn các chữ cái bên dưới để ghép từ.</span>
        ) : (
          built.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={() => removeLetter(tile)}
              disabled={Boolean(feedback)}
              aria-label={tile.char === ' ' ? 'Bỏ khoảng trắng' : `Bỏ chữ ${tile.char}`}
              className="focus-ring flex h-11 min-w-11 items-center justify-center rounded-card border border-accent bg-accent-soft px-2 text-lg font-bold text-ink motion-safe:transition-colors disabled:cursor-not-allowed"
            >
              {displayChar(tile.char)}
            </button>
          ))
        )}
      </div>

      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Các chữ cái</p>
      <div className="flex flex-wrap gap-2">
        {pool.length === 0 ? (
          <span className="text-sm text-muted">Đã dùng hết chữ cái.</span>
        ) : (
          pool.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={() => pickLetter(tile)}
              disabled={Boolean(feedback)}
              aria-label={tile.char === ' ' ? 'Chọn khoảng trắng' : `Chọn chữ ${tile.char}`}
              className="focus-ring flex h-11 min-w-11 items-center justify-center rounded-card border border-rule bg-paper-hi px-2 text-lg font-bold text-ink hover:border-accent hover:bg-accent-soft motion-safe:transition-colors disabled:cursor-not-allowed"
            >
              {displayChar(tile.char)}
            </button>
          ))
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={resetLetters}
          disabled={Boolean(feedback) || built.length === 0}
          className={secondaryButton}
        >
          Xóa hết
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={Boolean(feedback) || pool.length > 0}
          className={primaryButton}
        >
          Kiểm tra
        </button>
      </div>

      {feedback && (
        <FeedbackPanel
          correct={feedback.correct}
          heading={feedback.correct ? 'Chính xác!' : 'Chưa đúng.'}
          detail={
            feedback.correct
              ? `Đáp án: ${correctLabel} — ${current.vi}.`
              : `Bạn ghép: “${feedback.attempt || '—'}”. Đáp án đúng: ${correctLabel} (${current.vi}).`
          }
          actionLabel={index + 1 >= total ? 'Xem kết quả' : 'Tiếp tục'}
          onNext={handleNext}
        >
          <SentenceNote item={current} />
        </FeedbackPanel>
      )}
    </GameFrame>
  );
}
