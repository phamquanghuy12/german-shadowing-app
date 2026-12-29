import { useCallback, useEffect, useRef, useState } from 'react';
import { Timer } from 'lucide-react';
import {
  ChoiceButton,
  FeedbackPanel,
  GameFrame,
  RoundProgress,
  SentenceNote,
  normalizeGender,
  useLatest,
} from './gameKit';

const ROUND_SECONDS = 10;
const ARTICLES = [
  { value: 'der', hint: 'giống đực' },
  { value: 'die', hint: 'giống cái' },
  { value: 'das', hint: 'giống trung' },
];

export default function GenderGame({ items, onAnswer, onFinish, onExit }) {
  const roundItems = items;
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const correctRef = useRef(0);
  const answeredRef = useRef(false);
  const finishedRef = useRef(false);
  const onAnswerRef = useLatest(onAnswer);
  const onFinishRef = useLatest(onFinish);
  const current = roundItems[index];
  const total = roundItems.length;
  const answer = normalizeGender(current.gender);

  const submit = useCallback(
    (choice, timedOut = false) => {
      if (answeredRef.current || finishedRef.current) return;
      answeredRef.current = true;
      const ok = !timedOut && choice === answer;
      if (ok) correctRef.current += 1;
      onAnswerRef.current?.(ok);
      setFeedback({ correct: ok, timedOut, selected: timedOut ? null : choice });
    },
    [answer, onAnswerRef],
  );

  useEffect(() => {
    if (feedback) return undefined;
    const id = setInterval(() => {
      setTimeLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [feedback, index]);

  useEffect(() => {
    if (timeLeft > 0 || feedback) return;
    submit(null, true);
  }, [timeLeft, feedback, submit]);

  const handleNext = () => {
    if (finishedRef.current) return;
    if (index + 1 >= total) {
      finishedRef.current = true;
      onFinishRef.current?.({ correct: correctRef.current, total });
      return;
    }
    answeredRef.current = false;
    setFeedback(null);
    setTimeLeft(ROUND_SECONDS);
    setIndex((value) => value + 1);
  };

  const timerChip = (
    <div
      className={`flex items-center gap-1.5 rounded-card border px-3 py-2 text-sm font-semibold ${
        !feedback && timeLeft <= 3 ? 'border-current text-error' : 'border-rule bg-paper-2 text-ink-2'
      }`}
      role={!feedback ? 'timer' : undefined}
      aria-label={!feedback ? `Còn ${timeLeft} giây` : undefined}
    >
      <Timer size={16} aria-hidden="true" />
      {feedback ? 'Đã trả lời' : `${timeLeft}s`}
    </div>
  );

  return (
    <GameFrame
      title="Der Die Das Rush"
      subtitle="Chọn mạo từ đúng trước khi hết giờ."
      onExit={onExit}
      right={timerChip}
    >
      <RoundProgress current={index} total={total} label="Câu hỏi" />
      <div
        className="mb-4 h-2 overflow-hidden rounded-full bg-paper-2"
        role="progressbar"
        aria-label="Thời gian còn lại"
        aria-valuemin={0}
        aria-valuemax={ROUND_SECONDS}
        aria-valuenow={timeLeft}
        aria-valuetext={`${timeLeft} giây`}
      >
        <div
          className={`h-full rounded-full motion-safe:transition-[width] ${
            timeLeft <= 3 ? 'bg-current text-error' : 'bg-accent'
          }`}
          style={{ width: `${(timeLeft / ROUND_SECONDS) * 100}%` }}
        />
      </div>

      <div className="mb-5 rounded-card border border-rule bg-paper-2 p-4 text-center">
        <p className="text-sm text-ink-2">Danh từ nào đi với mạo từ nào?</p>
        <p lang="de" className="mt-2 text-2xl font-bold text-ink">
          {current.word}
        </p>
        <p className="mt-1 text-sm text-ink-2">{current.vi}</p>
      </div>

      <div className="grid gap-2.5" role="group" aria-label="Chọn mạo từ">
        {ARTICLES.map((article) => {
          let state = 'idle';
          if (feedback) {
            if (article.value === answer) state = 'correct';
            else if (!feedback.timedOut && article.value === feedback.selected) state = 'wrong';
            else state = 'dim';
          }
          return (
            <ChoiceButton
              key={article.value}
              state={state}
              disabled={Boolean(feedback)}
              onClick={() => submit(article.value)}
            >
              <span className="flex items-baseline gap-2">
                <span lang="de" className="text-base font-bold">
                  {article.value}
                </span>
                <span className="text-xs font-normal text-muted">{article.hint}</span>
              </span>
            </ChoiceButton>
          );
        })}
      </div>

      {feedback && (
        <FeedbackPanel
          correct={feedback.correct}
          heading={feedback.correct ? 'Chính xác!' : feedback.timedOut ? 'Hết giờ!' : 'Chưa đúng.'}
          detail={
            feedback.correct
              ? `${answer} ${current.word} — ${current.vi}`
              : `Đáp án đúng là “${answer} ${current.word}” (${current.vi}).`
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
