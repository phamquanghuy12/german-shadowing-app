import { useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import {
  ChoiceButton,
  FeedbackPanel,
  GameFrame,
  RoundProgress,
  SentenceNote,
  buildChoices,
  normalizeGender,
  shuffle,
  splitSentence,
  useLatest,
} from './gameKit';

const SURVIVAL_MODES = ['gender', 'missing', 'meaning'];
const ARTICLE_HINTS = { der: 'giống đực', die: 'giống cái', das: 'giống trung' };

function buildQuestion(item, mode, allItems) {
  if (mode === 'gender') {
    return {
      mode,
      prompt: 'Chọn mạo từ đúng cho danh từ sau:',
      options: ['der', 'die', 'das'],
      correct: normalizeGender(item.gender),
    };
  }
  if (mode === 'missing') {
    const { before, after } = splitSentence(item.sentence, item.word);
    return {
      mode,
      prompt: 'Chọn từ đúng để điền vào chỗ trống:',
      before,
      after,
      options: buildChoices(item.word, allItems.map((entry) => entry.word)),
      correct: item.word,
    };
  }
  return {
    mode: 'meaning',
    prompt: 'Từ tiếng Đức sau có nghĩa là gì?',
    options: buildChoices(item.vi, allItems.map((entry) => entry.vi)),
    correct: item.vi,
  };
}

export default function SurvivalGame({ items, onAnswer, onFinish, onExit }) {
  const [questions] = useState(() => {
    const ordered = shuffle(items);
    const modes = shuffle(ordered.map((_, index) => SURVIVAL_MODES[index % SURVIVAL_MODES.length]));
    return ordered.map((item, index) => ({ item, ...buildQuestion(item, modes[index], items) }));
  });
  const [index, setIndex] = useState(0);
  const [lives, setLives] = useState(3);
  const [feedback, setFeedback] = useState(null);
  const correctRef = useRef(0);
  const answeredRef = useRef(false);
  const finishedRef = useRef(false);
  const onAnswerRef = useLatest(onAnswer);
  const onFinishRef = useLatest(onFinish);
  const current = questions[index];
  const total = questions.length;

  const submit = (choice) => {
    if (answeredRef.current || feedback || finishedRef.current) return;
    answeredRef.current = true;
    const ok = choice === current.correct;
    if (ok) correctRef.current += 1;
    const remainingLives = ok ? lives : Math.max(0, lives - 1);
    setLives(remainingLives);
    onAnswerRef.current?.(ok);
    setFeedback({
      correct: ok,
      selected: choice,
      gameOver: !ok && remainingLives === 0,
    });
  };

  const handleNext = () => {
    if (finishedRef.current) return;
    const isLast = index + 1 >= total;
    if (isLast || feedback?.gameOver) {
      finishedRef.current = true;
      onFinishRef.current?.({ correct: correctRef.current, total });
      return;
    }
    answeredRef.current = false;
    setFeedback(null);
    setIndex((value) => value + 1);
  };

  const wrongSkipped = feedback?.gameOver ? Math.max(0, total - index - 1) : 0;
  const answerLine =
    current.mode === 'gender'
      ? `${normalizeGender(current.item.gender)} ${current.item.word} — ${current.item.vi}`
      : current.mode === 'missing'
        ? `${current.item.word} — ${current.item.vi}`
        : `${current.item.word} = ${current.item.vi}`;

  const feedbackHeading = feedback
    ? feedback.correct
      ? 'Chính xác!'
      : feedback.gameOver
        ? 'Hết mạng!'
        : 'Chưa đúng.'
    : '';
  const feedbackDetail = feedback
    ? feedback.correct
      ? answerLine
      : `Đáp án đúng: ${answerLine}.${
          wrongSkipped > 0
            ? ` Còn ${wrongSkipped} câu chưa làm sẽ được tính là bỏ qua.`
            : ''
        }`
    : '';

  const renderOption = (option) => {
    if (current.mode === 'gender') {
      return (
        <span className="flex items-baseline gap-2">
          <span lang="de" className="text-base font-bold">
            {option}
          </span>
          <span className="text-xs font-normal text-muted">{ARTICLE_HINTS[option]}</span>
        </span>
      );
    }
    return <span lang={current.mode === 'missing' ? 'de' : undefined}>{option}</span>;
  };

  const hearts = (
    <div
      className="flex items-center gap-1.5 rounded-card border border-rule bg-paper-2 px-3 py-2"
      role="status"
      aria-live="polite"
      aria-label={`Còn ${lives} trên 3 mạng`}
    >
      {[0, 1, 2].map((heart) => (
        <Heart
          key={heart}
          size={16}
          aria-hidden="true"
          className={heart < lives ? 'fill-current text-error' : 'text-muted'}
        />
      ))}
      <span className="ml-1 text-xs font-semibold text-ink-2" aria-hidden="true">
        {lives}/3
      </span>
    </div>
  );

  return (
    <GameFrame
      title="Sinh tồn"
      subtitle="Vượt qua các câu hỏi tổng hợp. Sai 3 câu là kết thúc; câu chưa làm được tính là bỏ qua."
      onExit={onExit}
      right={hearts}
    >
      <RoundProgress current={index} total={total} label="Câu hỏi" />

      <div className="mb-5 rounded-card border border-rule bg-paper-2 p-4">
        <p className="text-sm text-ink-2">{current.prompt}</p>
        {current.mode === 'gender' && (
          <>
            <p lang="de" className="mt-2 text-2xl font-bold text-ink">
              {current.item.word}
            </p>
            <p className="mt-1 text-sm text-ink-2">{current.item.vi}</p>
          </>
        )}
        {current.mode === 'missing' && (
          <p lang="de" className="mt-2 text-lg leading-relaxed text-ink">
            {current.before}
            <span
              role="img"
              aria-label="chỗ trống cần điền"
              className="mx-1 inline-block min-w-20 border-b-2 border-accent px-1 text-center font-semibold text-accent"
            >
              _____
            </span>
            {current.after}
          </p>
        )}
        {current.mode === 'meaning' && (
          <p lang="de" className="mt-2 text-2xl font-bold text-ink">
            {current.item.word}
          </p>
        )}
      </div>

      <div className="grid gap-2.5" role="group" aria-label="Các đáp án">
        {current.options.map((option) => {
          let state = 'idle';
          if (feedback) {
            if (option === current.correct) state = 'correct';
            else if (option === feedback.selected) state = 'wrong';
            else state = 'dim';
          }
          return (
            <ChoiceButton
              key={option}
              state={state}
              disabled={Boolean(feedback)}
              onClick={() => submit(option)}
            >
              {renderOption(option)}
            </ChoiceButton>
          );
        })}
      </div>

      {feedback && (
        <FeedbackPanel
          correct={feedback.correct}
          heading={feedbackHeading}
          detail={feedbackDetail}
          actionLabel={index + 1 >= total || feedback.gameOver ? 'Xem kết quả' : 'Tiếp tục'}
          onNext={handleNext}
        >
          <SentenceNote item={current.item} />
        </FeedbackPanel>
      )}
    </GameFrame>
  );
}
