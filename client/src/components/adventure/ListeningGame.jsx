import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Ear, RotateCcw, Volume2 } from 'lucide-react';
import {
  ChoiceButton,
  FeedbackPanel,
  GameFrame,
  RoundProgress,
  SentenceNote,
  buildChoices,
  secondaryButton,
  shuffle,
  useLatest,
  useSpeech,
} from './gameKit';

const LISTEN_SECONDS = 5;

export default function ListeningGame({ items, onAnswer, onFinish, onExit }) {
  const [roundItems] = useState(() => shuffle(items));
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [stage, setStage] = useState('speaking');
  const [timeLeft, setTimeLeft] = useState(LISTEN_SECONDS);
  const [attempt, setAttempt] = useState(0);
  const correctRef = useRef(0);
  const answeredRef = useRef(false);
  const finishedRef = useRef(false);
  const onAnswerRef = useLatest(onAnswer);
  const onFinishRef = useLatest(onFinish);
  const speech = useSpeech();
  const current = roundItems[index];
  const total = roundItems.length;
  const choices = useMemo(
    () => buildChoices(current.word, roundItems.map((item) => item.word)),
    [current.word, roundItems],
  );

  const submit = useCallback(
    (choice, timedOut = false) => {
      if (answeredRef.current || finishedRef.current) return;
      answeredRef.current = true;
      const ok = !timedOut && choice === current.word;
      if (ok) correctRef.current += 1;
      onAnswerRef.current?.(ok);
      speech.stop();
      setFeedback({ correct: ok, timedOut, selected: timedOut ? null : choice });
    },
    [current.word, onAnswerRef, speech.stop],
  );

  useEffect(() => {
    if (feedback) return undefined;
    if (!speech.supported) {
      setStage('fallback');
      setTimeLeft(LISTEN_SECONDS);
      return undefined;
    }
    let cancelled = false;
    let began = false;
    let safetyId = null;
    setStage('speaking');
    setTimeLeft(LISTEN_SECONDS);

    const beginAnswer = () => {
      if (cancelled || began) return;
      began = true;
      if (safetyId) {
        clearTimeout(safetyId);
        safetyId = null;
      }
      speech.stop();
      setStage('answering');
    };

    const useFallback = () => {
      if (cancelled || began) return;
      began = true;
      if (safetyId) {
        clearTimeout(safetyId);
        safetyId = null;
      }
      speech.stop();
      setStage('fallback');
      setTimeLeft(LISTEN_SECONDS);
    };

    const started = speech.speak(current.word, {
      rate: 0.85,
      onEnd: beginAnswer,
      onError: useFallback,
    });
    if (!started) {
      useFallback();
    } else if (!began) {
      safetyId = setTimeout(beginAnswer, 4000);
    }

    return () => {
      cancelled = true;
      if (safetyId) clearTimeout(safetyId);
      speech.stop();
    };
  }, [attempt, current.word, feedback, index, speech.speak, speech.stop, speech.supported]);

  useEffect(() => {
    if (feedback || stage !== 'answering') return undefined;
    setTimeLeft(LISTEN_SECONDS);
    const startedAt = Date.now();
    const id = setInterval(() => {
      const remaining = Math.max(
        0,
        LISTEN_SECONDS - Math.floor((Date.now() - startedAt) / 1000),
      );
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(id);
        submit(null, true);
      }
    }, 200);
    return () => clearInterval(id);
  }, [attempt, feedback, index, stage, submit]);

  const choose = (choice) => {
    if (answeredRef.current || finishedRef.current || feedback) return;
    if (stage !== 'answering' && stage !== 'fallback') return;
    submit(choice, false);
  };

  const replay = () => {
    if (feedback || !speech.supported) return;
    setTimeLeft(LISTEN_SECONDS);
    setStage('speaking');
    setAttempt((value) => value + 1);
  };

  const handleNext = () => {
    if (finishedRef.current) return;
    if (index + 1 >= total) {
      finishedRef.current = true;
      speech.stop();
      onFinishRef.current?.({ correct: correctRef.current, total });
      return;
    }
    answeredRef.current = false;
    setFeedback(null);
    setTimeLeft(LISTEN_SECONDS);
    setStage(speech.supported ? 'speaking' : 'fallback');
    setIndex(index + 1);
  };

  const optionState = (choice) => {
    if (feedback) {
      if (choice === current.word) return 'correct';
      if (!feedback.timedOut && choice === feedback.selected) return 'wrong';
      return 'dim';
    }
    return stage === 'speaking' ? 'dim' : 'idle';
  };

  const feedbackHeading = feedback
    ? feedback.correct
      ? 'Chính xác!'
      : feedback.timedOut
        ? 'Hết giờ!'
        : 'Chưa đúng.'
    : '';
  const feedbackDetail = feedback
    ? feedback.correct
      ? `Bạn đã chọn đúng “${current.word}” (${current.vi}).`
      : feedback.timedOut
        ? `Hết ${LISTEN_SECONDS} giây. Đáp án đúng: “${current.word}” (${current.vi}).`
        : `Bạn chọn “${feedback.selected}”. Đáp án đúng: “${current.word}” (${current.vi}).`
    : '';

  return (
    <GameFrame
      title="Nghe nhanh"
      subtitle="Nghe từ tiếng Đức, sau đó chọn đúng từ bạn vừa nghe trong 5 giây."
      onExit={onExit}
      right={
        <span className="inline-flex items-center gap-1.5 rounded-card border border-rule bg-paper-2 px-3 py-2 text-xs font-semibold text-ink-2">
          <Ear size={15} aria-hidden="true" />
          {stage === 'fallback' ? 'Dự phòng' : 'de-DE'}
        </span>
      }
    >
      <RoundProgress current={index} total={total} label="Câu hỏi" />

      <div className="mb-4 rounded-card border border-rule bg-paper-2 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-ink">Nghe và chọn từ tiếng Đức vừa được phát.</p>
            <p className="mt-1 text-xs text-muted">Từ được phát một lần, sau đó bạn có 5 giây để chọn.</p>
          </div>
          {speech.supported && !feedback && (
            <button
              type="button"
              onClick={replay}
              disabled={stage === 'speaking'}
              className={secondaryButton}
              aria-label="Nghe lại từ tiếng Đức"
            >
              <RotateCcw size={15} aria-hidden="true" />
              Nghe lại
            </button>
          )}
        </div>

        {!feedback && stage === 'speaking' && (
          <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-accent" role="status" aria-live="polite">
            <Volume2 size={18} className="motion-safe:animate-pulse" aria-hidden="true" />
            Đang phát âm...
          </p>
        )}

        {!feedback && stage === 'answering' && (
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-muted">
              <span>Thời gian chọn đáp án</span>
              <span
                className={`font-semibold ${timeLeft <= 2 ? 'text-error' : 'text-ink'}`}
                role="timer"
                aria-label={`Còn ${timeLeft} giây`}
              >
                {timeLeft} giây
              </span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-paper-hi"
              role="progressbar"
              aria-label="Thời gian chọn đáp án"
              aria-valuemin={0}
              aria-valuemax={LISTEN_SECONDS}
              aria-valuenow={timeLeft}
              aria-valuetext={`${timeLeft} giây`}
            >
              <div
                className={`h-full rounded-full motion-safe:transition-[width] ${
                  timeLeft <= 2 ? 'bg-current text-error' : 'bg-accent'
                }`}
                style={{ width: `${(timeLeft / LISTEN_SECONDS) * 100}%` }}
              />
            </div>
          </div>
        )}

        {!feedback && stage === 'fallback' && (
          <div className="mt-3 rounded-card border border-rule bg-paper-hi p-3" role="status" aria-live="polite">
            <p className="text-sm font-semibold text-ink">Chế độ dự phòng (không hỗ trợ TTS)</p>
            <p className="mt-1 text-sm text-ink-2">
              Trình duyệt không thể đọc tiếng Đức. Hãy chọn từ tiếng Đức khớp với nghĩa: “{current.vi}”.
            </p>
          </div>
        )}

        {feedback && <p className="mt-3 text-sm text-ink-2">Phiên nghe đã kết thúc.</p>}
      </div>

      <div className="grid gap-2.5" role="group" aria-label="Chọn từ đúng">
        {choices.map((choice) => (
          <ChoiceButton
            key={choice}
            state={optionState(choice)}
            disabled={Boolean(feedback) || stage === 'speaking'}
            onClick={() => choose(choice)}
          >
            <span lang="de">{choice}</span>
          </ChoiceButton>
        ))}
      </div>

      {feedback && (
        <FeedbackPanel
          correct={feedback.correct}
          heading={feedbackHeading}
          detail={feedbackDetail}
          actionLabel={index + 1 >= total ? 'Xem kết quả' : 'Tiếp tục'}
          onNext={handleNext}
        >
          <SentenceNote item={current} />
        </FeedbackPanel>
      )}
    </GameFrame>
  );
}
