import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Mic, Square, Volume2 } from 'lucide-react';
import { useSpeech } from './gameKit';

const EVALS = [
  { label: 'Chưa rõ', ok: false, tone: 'text-error' },
  { label: 'Tạm được', ok: true, tone: 'text-ink-2' },
  { label: 'Tốt', ok: true, tone: 'text-success' },
];

export default function ShadowStage({ item, done, index, target, paused, onRate }) {
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [showTranslation, setShowTranslation] = useState(false);
  const [ttsFailed, setTtsFailed] = useState(false);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const urlRef = useRef('');
  const audioRef = useRef(null);
  const rateLock = useRef(false);
  const pending = useRef(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const { supported: ttsReady, speak: speakGerman, stop: stopSpeaking } = useSpeech();
  const canRecord = typeof navigator !== 'undefined'
    && !!navigator.mediaDevices?.getUserMedia
    && typeof window !== 'undefined'
    && typeof window.MediaRecorder !== 'undefined';

  const stopTracks = () => {
    try {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    } catch {
      // ignore stopped stream
    }
    streamRef.current = null;
  };

  const abortRecording = () => {
    const rec = recorderRef.current;
    recorderRef.current = null;
    if (rec && rec.state !== 'inactive') {
      try {
        rec.stop();
      } catch {
        // ignore recorder stop errors
      }
    }
    stopTracks();
  };

  useEffect(() => {
    pausedRef.current = false;
    abortRecording();
    if (urlRef.current) {
      try {
        URL.revokeObjectURL(urlRef.current);
      } catch {
        // ignore object URL errors
      }
      urlRef.current = '';
    }
    setUrl('');
    setRecording(false);
    setError('');
    setShowTranslation(false);
    setTtsFailed(false);
    rateLock.current = false;
    stopSpeaking();
    return () => {
      pausedRef.current = true;
      abortRecording();
      if (urlRef.current) {
        try {
          URL.revokeObjectURL(urlRef.current);
        } catch {
          // ignore object URL errors
        }
        urlRef.current = '';
      }
      stopSpeaking();
    };
  }, [item?.id]);

  useEffect(() => {
    if (!paused) return;
    stopSpeaking();
    audioRef.current?.pause();
    const rec = recorderRef.current;
    if (rec && rec.state === 'recording') {
      try {
        rec.stop();
      } catch {
        setRecording(false);
      }
      stopTracks();
    }
  }, [paused]);

  const startRecording = async () => {
    if (!canRecord || recording || pending.current) return;
    pending.current = true;
    stopSpeaking();
    audioRef.current?.pause();
    if (urlRef.current) {
      try {
        URL.revokeObjectURL(urlRef.current);
      } catch {
        // ignore object URL errors
      }
      urlRef.current = '';
    }
    setUrl('');
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (pausedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      const rec = new window.MediaRecorder(stream);
      recorderRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) chunksRef.current.push(event.data);
      };
      rec.onstop = () => {
        stopTracks();
        if (recorderRef.current !== rec) return;
        recorderRef.current = null;
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        chunksRef.current = [];
        if (urlRef.current) {
          try {
            URL.revokeObjectURL(urlRef.current);
          } catch {
            // ignore object URL errors
          }
        }
        const nextUrl = URL.createObjectURL(blob);
        urlRef.current = nextUrl;
        setUrl(nextUrl);
        setRecording(false);
      };
      rec.start();
      setRecording(true);
    } catch {
      stopTracks();
      recorderRef.current = null;
      setRecording(false);
      setError('Không truy cập được micro. Bạn vẫn có thể nhại theo và tự đánh giá.');
    } finally {
      pending.current = false;
    }
  };

  const stopRecording = () => {
    const rec = recorderRef.current;
    if (!rec || rec.state === 'inactive') {
      setRecording(false);
      stopTracks();
      return;
    }
    try {
      rec.stop();
    } catch {
      setRecording(false);
      stopTracks();
    }
  };

  const playModel = () => {
    const ok = speakGerman(item.sentence, { onError: () => setTtsFailed(true) });
    setTtsFailed(!ok);
  };

  const rate = (ok) => {
    if (rateLock.current || done || !item) return;
    rateLock.current = true;
    stopSpeaking();
    audioRef.current?.pause();
    onRate(ok);
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted">
        <span>Câu {Math.min(index + 1, target)}/{target}</span>
        <span>Nhại theo mẫu</span>
      </div>
      <div className="rounded-card border border-rule bg-paper-2 p-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-base font-semibold leading-snug text-ink">{item.sentence}</p>
            <button
              type="button"
              onClick={() => setShowTranslation((value) => !value)}
              className="focus-ring mt-1 inline-flex items-center gap-1 text-xs font-medium text-accent"
            >
              {showTranslation ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showTranslation ? 'Ẩn nghĩa' : 'Xem nghĩa'}
            </button>
            {showTranslation && <p className="mt-1 text-sm text-ink-2">{item.translation}</p>}
          </div>
          <button
            type="button"
            onClick={playModel}
            disabled={!ttsReady}
            className="studio-btn-primary focus-ring rounded-card disabled:opacity-40"
          >
            <Volume2 className="h-4 w-4" />
            Nghe mẫu
          </button>
        </div>
        {(!ttsReady || ttsFailed) && (
          <p className="mt-2 rounded-card bg-paper-hi p-2 text-xs text-ink-2">
            Không có âm thanh mẫu. Hãy đọc câu trên rồi nhại theo.
          </p>
        )}
      </div>

      <div className="mt-3 rounded-card border border-rule bg-paper-hi p-3">
        <div className="flex flex-wrap items-center gap-2">
          {canRecord ? (
            recording ? (
              <button
                type="button"
                onClick={stopRecording}
                className="studio-btn focus-ring rounded-card border border-error bg-paper-hi text-error"
              >
                <Square className="h-4 w-4" />
                Dừng ghi
              </button>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                className="studio-btn focus-ring rounded-card border border-rule bg-paper-2 text-ink"
              >
                <Mic className="h-4 w-4" />
                Ghi âm nhại
              </button>
            )
          ) : (
            <span className="rounded-card bg-paper-2 px-2 py-1 text-xs text-muted">Thiết bị không hỗ trợ ghi âm.</span>
          )}
          {recording && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-error">
              <span className="h-2 w-2 rounded-full bg-error motion-safe:animate-pulse" />
              Đang ghi…
            </span>
          )}
        </div>
        {error && <p className="mt-2 text-xs text-error">{error}</p>}
        {url && (
          <div className="mt-2">
            <p className="mb-1 text-xs text-ink-2">Nghe lại bản ghi của bạn</p>
            <audio ref={audioRef} controls src={url} className="w-full" />
          </div>
        )}
      </div>

      <div className="mt-3">
        <p className="text-xs font-semibold text-ink-2">Tự đánh giá trung thực sau khi nghe lại</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {EVALS.map((option) => (
            <button
              key={option.label}
              type="button"
              disabled={recording}
              onClick={() => rate(option.ok)}
              className={`focus-ring rounded-card border border-rule bg-paper-hi px-2 py-2 text-xs font-semibold hover:bg-paper-2 disabled:opacity-40 ${option.tone}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
