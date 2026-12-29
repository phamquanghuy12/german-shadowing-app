import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Square, Volume2 } from 'lucide-react';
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
  useSpeech,
} from './gameKit';

function getSpeechRecognition() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function normalizePhrase(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/[\s-]+/g, ' ')
    .trim();
}

function matchesPronunciation(transcript, word, gender) {
  const heard = normalizePhrase(transcript);
  const target = normalizePhrase(word);
  if (!heard || !target) return false;
  const article = normalizeGender(gender);
  const candidates = [target, normalizePhrase(`${article} ${word}`)].filter(Boolean);
  const padded = ` ${heard} `;
  return candidates.some(
    (candidate) => heard === candidate || padded.includes(` ${candidate} `),
  );
}

export default function PronunciationGame({ items, onAnswer, onFinish, onExit }) {
  const [roundItems] = useState(() => shuffle(items));
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [mode, setMode] = useState(() => (getSpeechRecognition() ? 'mic' : 'self'));
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState('');
  const correctRef = useRef(0);
  const answeredRef = useRef(false);
  const finishedRef = useRef(false);
  const recognitionRef = useRef(null);
  const sessionRef = useRef(0);
  const timeoutRef = useRef(null);
  const onAnswerRef = useLatest(onAnswer);
  const onFinishRef = useLatest(onFinish);
  const sampleSpeech = useSpeech();
  const current = roundItems[index];
  const total = roundItems.length;
  const article = normalizeGender(current.gender);

  const releaseRecognition = useCallback(() => {
    sessionRef.current += 1;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      rec.onstart = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.abort();
      } catch {
        /* ignore */
      }
    }
  }, []);

  useEffect(() => () => releaseRecognition(), [releaseRecognition]);

  const submit = useCallback(
    (correct, meta = {}) => {
      if (answeredRef.current || finishedRef.current) return;
      answeredRef.current = true;
      if (correct) correctRef.current += 1;
      onAnswerRef.current?.(Boolean(correct));
      setFeedback({ correct: Boolean(correct), ...meta });
      setListening(false);
      releaseRecognition();
      sampleSpeech.stop();
    },
    [onAnswerRef, releaseRecognition, sampleSpeech.stop],
  );

  const switchToSelf = () => {
    releaseRecognition();
    setListening(false);
    setMode('self');
    setNotice((value) => value || 'Đã chuyển sang chế độ tự đánh giá.');
  };

  const startListening = () => {
    if (answeredRef.current || finishedRef.current || feedback || listening) return;
    const Recognition = getSpeechRecognition();
    if (!Recognition) {
      setMode('self');
      setNotice('Trình duyệt không hỗ trợ nhận diện giọng nói. Đã chuyển sang chế độ tự đánh giá.');
      return;
    }
    sampleSpeech.stop();
    releaseRecognition();
    const session = sessionRef.current;
    let rec;
    try {
      rec = new Recognition();
    } catch {
      setMode('self');
      setNotice('Không khởi tạo được nhận diện giọng nói. Đã chuyển sang chế độ tự đánh giá.');
      return;
    }
    recognitionRef.current = rec;
    rec.lang = 'de-DE';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    rec.continuous = false;
    rec.onstart = () => {
      if (session === sessionRef.current) setListening(true);
    };
    rec.onresult = (event) => {
      if (session !== sessionRef.current || answeredRef.current) return;
      const result = event.results && event.results[0];
      const heardList = [];
      if (result) {
        for (let i = 0; i < result.length; i += 1) {
          const value = result[i] && result[i].transcript ? String(result[i].transcript).trim() : '';
          if (value) heardList.push(value);
        }
      }
      if (heardList.length === 0) {
        releaseRecognition();
        setListening(false);
        setNotice('Không nghe rõ. Hãy thử lại.');
        return;
      }
      const correct = heardList.some((phrase) => matchesPronunciation(phrase, current.word, article));
      submit(correct, { heard: heardList[0], source: 'mic' });
    };
    rec.onerror = (event) => {
      if (session !== sessionRef.current) return;
      const code = event && event.error ? event.error : '';
      releaseRecognition();
      setListening(false);
      if (code === 'aborted') return;
      if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') {
        setMode('self');
        setNotice('Không truy cập được micro. Đã chuyển sang chế độ tự đánh giá.');
        return;
      }
      setNotice('Không nhận diện được giọng nói. Hãy thử lại.');
    };
    rec.onend = () => {
      if (session !== sessionRef.current) return;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      recognitionRef.current = null;
      setListening(false);
      if (!answeredRef.current && !feedback) {
        setNotice('Không nghe thấy giọng nói. Hãy thử lại.');
      }
    };
    setNotice('');
    setListening(true);
    timeoutRef.current = setTimeout(() => {
      if (session === sessionRef.current && !answeredRef.current) {
        releaseRecognition();
        setListening(false);
        setNotice('Hết thời gian ghi âm. Hãy thử lại.');
      }
    }, 10000);
    try {
      rec.start();
    } catch {
      releaseRecognition();
      setListening(false);
      setNotice('Không thể bật micro. Hãy thử lại.');
    }
  };

  const toggleListening = () => {
    if (feedback || answeredRef.current) return;
    if (listening) {
      releaseRecognition();
      setListening(false);
      setNotice('Đã dừng ghi âm. Hãy bấm “Bắt đầu nói” để thử lại.');
      return;
    }
    startListening();
  };

  const playSample = () => {
    if (feedback) return;
    sampleSpeech.stop();
    sampleSpeech.speak(current.word, {
      rate: 0.8,
      onError: () => setNotice('Không phát được âm thanh mẫu.'),
    });
  };

  const handleNext = () => {
    if (finishedRef.current) return;
    if (index + 1 >= total) {
      finishedRef.current = true;
      releaseRecognition();
      sampleSpeech.stop();
      onFinishRef.current?.({ correct: correctRef.current, total });
      return;
    }
    releaseRecognition();
    sampleSpeech.stop();
    answeredRef.current = false;
    setFeedback(null);
    setListening(false);
    setNotice('');
    setIndex(index + 1);
  };

  let feedbackHeading = '';
  let feedbackDetail = '';
  if (feedback) {
    if (feedback.source === 'self') {
      feedbackHeading = feedback.correct
        ? 'Đã ghi nhận: phát âm đúng'
        : 'Đã ghi nhận: cần luyện thêm';
      feedbackDetail = `Tự đánh giá · ${article} ${current.word} — ${current.vi}.`;
    } else {
      feedbackHeading = feedback.correct ? 'Phát âm tốt!' : 'Chưa khớp.';
      feedbackDetail = feedback.correct
        ? `Nhận diện được: “${feedback.heard}”.`
        : `Nhận diện được: “${feedback.heard}”. Đáp án: ${article} ${current.word}.`;
    }
  }

  return (
    <GameFrame
      title="Thử thách phát âm"
      subtitle="Đọc to từ tiếng Đức. Hệ thống nhận diện de-DE sẽ chấm điểm; nếu không khả dụng, bạn sẽ tự đánh giá."
      onExit={onExit}
      right={
        <span className="inline-flex items-center gap-1.5 rounded-card border border-rule bg-paper-2 px-3 py-2 text-xs font-semibold text-ink-2">
          {mode === 'self' ? (
            <MicOff size={14} aria-hidden="true" />
          ) : (
            <Mic size={14} aria-hidden="true" />
          )}
          {mode === 'self' ? 'Tự đánh giá' : 'de-DE'}
        </span>
      }
    >
      <RoundProgress current={index} total={total} label="Câu hỏi" />

      <div className="mb-4 rounded-card border border-rule bg-paper-2 p-5 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Đọc to từ tiếng Đức</p>
        <p className="mt-2 text-3xl font-bold text-ink">
          <span lang="de" className="mr-2 text-lg font-semibold text-muted">
            {article}
          </span>
          <span lang="de">{current.word}</span>
        </p>
        <p className="mt-1 text-base text-ink-2">{current.vi}</p>
      </div>

      {mode === 'mic' ? (
        <div className="rounded-card border border-rule bg-paper-2 p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={toggleListening}
              disabled={Boolean(feedback)}
              aria-pressed={listening}
              className={listening ? secondaryButton : primaryButton}
            >
              {listening ? (
                <Square size={15} aria-hidden="true" />
              ) : (
                <Mic size={16} aria-hidden="true" />
              )}
              {listening ? 'Dừng ghi âm' : 'Bắt đầu nói'}
            </button>
            {sampleSpeech.supported && (
              <button
                type="button"
                onClick={playSample}
                disabled={Boolean(feedback) || listening}
                className={secondaryButton}
              >
                <Volume2 size={16} aria-hidden="true" />
                Nghe mẫu
              </button>
            )}
          </div>
          <div className="mt-3 flex items-start gap-2 text-sm text-ink-2" role="status" aria-live="polite">
            {listening && (
              <span
                className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-current text-error motion-safe:animate-pulse"
                aria-hidden="true"
              />
            )}
            <p>
              {listening
                ? 'Đang nghe... Hãy đọc to từ tiếng Đức.'
                : 'Bấm “Bắt đầu nói” rồi đọc to từ bên trên. Hệ thống nhận diện tiếng Đức (de-DE).'}
            </p>
          </div>
          {notice && (
            <p className="mt-2 text-sm font-medium text-error" role="status" aria-live="polite">
              {notice}
            </p>
          )}
          {notice && !listening && (
            <button
              type="button"
              onClick={switchToSelf}
              className="focus-ring mt-2 rounded-card px-1 text-sm font-medium text-accent underline-offset-2 hover:underline"
            >
              Chuyển sang tự đánh giá
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-card border border-rule bg-paper-2 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-card border border-rule bg-paper-hi px-2.5 py-1 text-xs font-semibold text-accent">
              <MicOff size={13} aria-hidden="true" />
              Chế độ tự đánh giá
            </span>
            <span className="text-xs text-muted">Không dùng nhận diện giọng nói</span>
          </div>
          <p className="mt-2 text-sm text-ink-2">
            Trình duyệt không hỗ trợ nhận diện giọng nói hoặc micro không khả dụng. Hãy nghe mẫu (nếu có), đọc to từ bên trên rồi tự đánh giá trung thực.
          </p>
          {notice && (
            <p className="mt-2 text-sm font-medium text-error" role="status" aria-live="polite">
              {notice}
            </p>
          )}
          {sampleSpeech.supported && !feedback && (
            <button type="button" onClick={playSample} className={`${secondaryButton} mt-3`}>
              <Volume2 size={16} aria-hidden="true" />
              Nghe mẫu
            </button>
          )}
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => submit(true, { source: 'self' })}
              disabled={Boolean(feedback)}
              className={primaryButton}
            >
              Tôi đã phát âm đúng
            </button>
            <button
              type="button"
              onClick={() => submit(false, { source: 'self' })}
              disabled={Boolean(feedback)}
              className={secondaryButton}
            >
              Tôi cần luyện thêm
            </button>
          </div>
        </div>
      )}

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
