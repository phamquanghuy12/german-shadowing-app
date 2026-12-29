import { useRef, useState } from 'react';
import {
  FeedbackPanel,
  GameFrame,
  RoundProgress,
  SentenceNote,
  primaryButton,
  secondaryButton,
  shuffle,
  useLatest,
} from './gameKit';

function tokenize(sentence) {
  return String(sentence || '').trim().split(/\s+/).filter(Boolean);
}

function buildBank(sentence) {
  const tokens = tokenize(sentence);
  const bank = tokens.map((text, index) => ({ id: `${index}-${text}`, text }));
  if (bank.length < 2) return bank;
  let mixed = shuffle(bank);
  let guard = 0;
  while (mixed.every((token, index) => token.text === tokens[index]) && guard < 12) {
    mixed = shuffle(bank);
    guard += 1;
  }
  if (mixed.every((token, index) => token.text === tokens[index])) {
    mixed = [...mixed.slice(1), mixed[0]];
  }
  return mixed;
}

export default function PuzzleGame({ items, onAnswer, onFinish, onExit }) {
  const [roundItems] = useState(() => shuffle(items));
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [bank, setBank] = useState(() => buildBank(roundItems[0].sentence));
  const [picked, setPicked] = useState([]);
  const correctRef = useRef(0);
  const answeredRef = useRef(false);
  const finishedRef = useRef(false);
  const onAnswerRef = useLatest(onAnswer);
  const onFinishRef = useLatest(onFinish);
  const current = roundItems[index];
  const total = roundItems.length;
  const expectedTokens = tokenize(current.sentence);

  const pickToken = (token) => {
    if (feedback || answeredRef.current) return;
    setBank((previous) => previous.filter((item) => item.id !== token.id));
    setPicked((previous) => [...previous, token]);
  };

  const removeToken = (token) => {
    if (feedback || answeredRef.current) return;
    setPicked((previous) => previous.filter((item) => item.id !== token.id));
    setBank((previous) => [...previous, token]);
  };

  const resetOrder = () => {
    if (feedback || answeredRef.current) return;
    setBank((previous) => [...previous, ...picked]);
    setPicked([]);
  };

  const submit = () => {
    if (answeredRef.current || feedback || bank.length > 0) return;
    answeredRef.current = true;
    const attemptTokens = picked.map((token) => token.text);
    const ok =
      attemptTokens.length === expectedTokens.length &&
      attemptTokens.every((text, position) => text === expectedTokens[position]);
    if (ok) correctRef.current += 1;
    onAnswerRef.current?.(ok);
    setFeedback({ correct: ok, attempt: attemptTokens.join(' ') });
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
    setBank(buildBank(nextItem.sentence));
    setPicked([]);
    setIndex(index + 1);
  };

  return (
    <GameFrame title="Xếp câu" subtitle="Sắp xếp các từ thành câu tiếng Đức đúng." onExit={onExit}>
      <RoundProgress current={index} total={total} label="Câu hỏi" />

      <div className="mb-4 rounded-card border border-rule bg-paper-2 p-4">
        <p className="text-sm text-ink-2">
          <span className="font-medium text-ink">Nghĩa:</span> {current.translation}
        </p>
        <p className="mt-1 text-xs text-muted">Câu có {expectedTokens.length} từ.</p>
      </div>

      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Câu của bạn</p>
      <div className="mb-4 flex min-h-[4rem] flex-wrap items-center gap-2 rounded-card border-2 border-dashed border-rule bg-paper-2 p-3">
        {picked.length === 0 ? (
          <span className="text-sm text-muted">Nhấn các từ bên dưới theo đúng thứ tự.</span>
        ) : (
          picked.map((token) => (
            <button
              key={token.id}
              type="button"
              onClick={() => removeToken(token)}
              disabled={Boolean(feedback)}
              aria-label={`Bỏ từ ${token.text}`}
              className="focus-ring rounded-card border border-accent bg-accent-soft px-3 py-1.5 text-sm font-medium text-ink motion-safe:transition-colors disabled:cursor-not-allowed"
            >
              <span lang="de">{token.text}</span>
            </button>
          ))
        )}
      </div>

      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Các từ</p>
      <div className="flex flex-wrap gap-2">
        {bank.length === 0 ? (
          <span className="text-sm text-muted">Đã dùng hết các từ.</span>
        ) : (
          bank.map((token) => (
            <button
              key={token.id}
              type="button"
              onClick={() => pickToken(token)}
              disabled={Boolean(feedback)}
              aria-label={`Chọn từ ${token.text}`}
              className="focus-ring rounded-card border border-rule bg-paper-hi px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:bg-accent-soft motion-safe:transition-colors disabled:cursor-not-allowed"
            >
              <span lang="de">{token.text}</span>
            </button>
          ))
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={resetOrder}
          disabled={Boolean(feedback) || picked.length === 0}
          className={secondaryButton}
        >
          Xóa hết
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={Boolean(feedback) || bank.length > 0}
          className={primaryButton}
        >
          Kiểm tra
        </button>
      </div>

      {feedback && (
        <FeedbackPanel
          correct={feedback.correct}
          heading={feedback.correct ? 'Đúng thứ tự!' : 'Chưa đúng.'}
          detail={
            feedback.correct
              ? 'Bạn đã sắp xếp chính xác.'
              : `Bạn xếp: “${feedback.attempt || '—'}”. Đáp án đúng: “${current.sentence}”.`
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
