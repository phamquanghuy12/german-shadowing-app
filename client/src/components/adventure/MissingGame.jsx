import { useMemo, useRef, useState } from 'react';
import {
  ChoiceButton,
  FeedbackPanel,
  GameFrame,
  RoundProgress,
  SentenceNote,
  buildChoices,
  primaryButton,
  shuffle,
  splitSentence,
  useLatest,
} from './gameKit';

export default function MissingGame({ items, onAnswer, onFinish, onExit }) {
  const [roundItems] = useState(() => shuffle(items));
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const correctRef = useRef(0);
  const answeredRef = useRef(false);
  const finishedRef = useRef(false);
  const onAnswerRef = useLatest(onAnswer);
  const onFinishRef = useLatest(onFinish);
  const current = roundItems[index];
  const total = roundItems.length;
  const { before, after } = splitSentence(current.sentence, current.word);
  const choices = useMemo(
    () => buildChoices(current.word, roundItems.map((item) => item.word)),
    [current.word, roundItems],
  );

  const submit = (choice) => {
    if (answeredRef.current || feedback || finishedRef.current) return;
    answeredRef.current = true;
    const ok = choice === current.word;
    if (ok) correctRef.current += 1;
    onAnswerRef.current?.(ok);
    setFeedback({ correct: ok, selected: choice });
  };

  const handleNext = () => {
    if (finishedRef.current) return;
    if (index + 1 >= total) {
      finishedRef.current = true;
      onFinishRef.current?.({ correct: correctRef.current, total });
      return;
    }
    answeredRef.current = false;
    setFeedback(null);
    setIndex(index + 1);
  };

  return (
    <GameFrame title="Điền từ" subtitle="Chọn danh từ đúng để điền vào chỗ trống." onExit={onExit}>
      <RoundProgress current={index} total={total} label="Câu hỏi" />

      <div className="mb-5 rounded-card border border-rule bg-paper-2 p-4">
        <p lang="de" className="text-lg leading-relaxed text-ink sm:text-xl">
          {before}
          {feedback ? (
            <span
              lang="de"
              className={`mx-1 inline-block min-w-20 border-b-2 px-1 text-center font-semibold ${
                feedback.correct ? 'border-current text-success' : 'border-current text-error'
              }`}
            >
              {current.word}
            </span>
          ) : (
            <span
              role="img"
              aria-label="chỗ trống cần điền"
              className="mx-1 inline-block min-w-20 border-b-2 border-accent px-1 text-center font-semibold text-accent"
            >
              _____
            </span>
          )}
          {after}
        </p>
        <p className="mt-3 text-sm text-ink-2">
          <span className="font-medium text-ink">Nghĩa:</span> {current.translation}
        </p>
      </div>

      <div className="grid gap-2.5" role="group" aria-label="Chọn từ để điền">
        {choices.map((choice) => {
          let state = 'idle';
          if (feedback) {
            if (choice === current.word) state = 'correct';
            else if (choice === feedback.selected) state = 'wrong';
            else state = 'dim';
          }
          return (
            <ChoiceButton
              key={choice}
              state={state}
              disabled={Boolean(feedback)}
              onClick={() => submit(choice)}
            >
              <span lang="de">{choice}</span>
            </ChoiceButton>
          );
        })}
      </div>

      {feedback && (
        <FeedbackPanel
          correct={feedback.correct}
          heading={feedback.correct ? 'Chính xác!' : 'Chưa đúng.'}
          detail={
            feedback.correct
              ? `Đã điền “${current.word}” (${current.vi}).`
              : `Bạn chọn “${feedback.selected}”. Đáp án đúng: “${current.word}” (${current.vi}).`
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
