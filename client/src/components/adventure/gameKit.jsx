import { useCallback, useEffect, useRef } from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';

export const primaryButton =
  'studio-btn-primary focus-ring inline-flex items-center justify-center gap-2 rounded-card px-4 py-2 text-sm font-semibold motion-safe:transition-colors disabled:cursor-not-allowed disabled:opacity-50';

export const secondaryButton =
  'studio-btn focus-ring inline-flex items-center justify-center gap-2 rounded-card border border-rule bg-paper-2 px-4 py-2 text-sm font-medium text-ink-2 hover:bg-accent-soft hover:text-ink motion-safe:transition-colors disabled:cursor-not-allowed disabled:opacity-50';

export function useLatest(value) {
  const ref = useRef(value);
  ref.current = value;
  return ref;
}

export function shuffle(list) {
  const result = Array.isArray(list) ? [...list] : [];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function buildChoices(correct, pool, count = 4) {
  const seen = new Set([String(correct)]);
  const distractors = [];
  for (const option of shuffle(pool)) {
    const key = String(option);
    if (!seen.has(key)) {
      seen.add(key);
      distractors.push(option);
    }
    if (distractors.length >= count - 1) break;
  }
  return shuffle([correct, ...distractors]);
}

export function normalizeGender(value) {
  const raw = String(value || '').trim().toLowerCase();
  if (raw === 'der' || raw === 'die' || raw === 'das') return raw;
  if (raw === 'm' || raw === 'maskulin') return 'der';
  if (raw === 'f' || raw === 'feminin') return 'die';
  if (raw === 'n' || raw === 'neutrum') return 'das';
  return 'der';
}

export function splitSentence(sentence, word) {
  const text = String(sentence || '');
  const target = String(word || '');
  const index = target ? text.indexOf(target) : -1;
  if (index === -1) return { before: text, after: '' };
  return {
    before: text.slice(0, index),
    after: text.slice(index + target.length),
  };
}

export function useSpeech() {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';
  const utteranceRef = useRef(null);

  const stop = useCallback(() => {
    const current = utteranceRef.current;
    utteranceRef.current = null;
    if (current) {
      current.onend = null;
      current.onerror = null;
    }
    if (supported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* ignore */
      }
    }
  }, [supported]);

  const speak = useCallback(
    (text, options = {}) => {
      if (!supported) return false;
      try {
        const previous = utteranceRef.current;
        if (previous) {
          previous.onend = null;
          previous.onerror = null;
        }
        window.speechSynthesis.cancel();
        const utterance = new window.SpeechSynthesisUtterance(text);
        utterance.lang = options.lang || 'de-DE';
        utterance.rate = options.rate || 0.9;
        utterance.onend = () => {
          if (utteranceRef.current === utterance) utteranceRef.current = null;
          options.onEnd?.();
        };
        utterance.onerror = () => {
          if (utteranceRef.current === utterance) utteranceRef.current = null;
          options.onError?.();
        };
        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
        return true;
      } catch {
        utteranceRef.current = null;
        return false;
      }
    },
    [supported],
  );

  useEffect(() => () => stop(), [stop]);

  return { supported, speak, stop };
}

export function GameFrame({ title, subtitle, onExit, right, children }) {
  return (
    <section className="rounded-card border border-rule bg-paper-hi p-4 text-ink sm:p-6" aria-label={title}>
      <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Luyện tập</p>
          <h2 className="mt-0.5 text-xl font-bold text-ink sm:text-2xl">{title}</h2>
          {subtitle && <p className="mt-1 max-w-prose text-sm text-ink-2">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {right}
          {onExit && (
            <button
              type="button"
              onClick={onExit}
              className="studio-btn focus-ring inline-flex items-center gap-1.5 rounded-card border border-rule bg-paper-2 px-3 py-2 text-sm font-medium text-ink-2 hover:text-ink"
              aria-label="Thoát trò chơi"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Thoát
            </button>
          )}
        </div>
      </header>
      {children}
    </section>
  );
}

export function RoundProgress({ current, total, label = 'Tiến độ' }) {
  const safeTotal = Math.max(1, total);
  return (
    <div className="mb-4">
      <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-muted">
        <span>{label}</span>
        <span>
          {Math.min(current + 1, total)}/{total}
        </span>
      </div>
      <div
        className="flex gap-1.5"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={Math.min(current + 1, total)}
      >
        {Array.from({ length: safeTotal }, (_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= current ? 'bg-accent' : 'bg-paper-2'}`} />
        ))}
      </div>
    </div>
  );
}

const CHOICE_STYLES = {
  idle: 'border-rule bg-paper-hi text-ink hover:border-accent hover:bg-accent-soft',
  correct: 'border-current bg-accent-soft text-success',
  wrong: 'border-current bg-paper-2 text-error',
  dim: 'border-rule bg-paper-2 text-muted',
};

export function ChoiceButton({ state = 'idle', onClick, disabled = false, children, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`focus-ring flex w-full items-center justify-between gap-3 rounded-card border px-4 py-3 text-left text-sm font-medium motion-safe:transition-colors disabled:cursor-not-allowed ${
        CHOICE_STYLES[state] || CHOICE_STYLES.idle
      } ${className}`}
    >
      <span className="min-w-0">{children}</span>
      {state === 'correct' && <Check size={17} className="shrink-0 text-success" aria-hidden="true" />}
      {state === 'wrong' && <X size={17} className="shrink-0 text-error" aria-hidden="true" />}
    </button>
  );
}

export function FeedbackPanel({ correct, heading, detail, actionLabel = 'Tiếp tục', onNext, children }) {
  const Icon = correct ? Check : X;
  return (
    <div
      role="status"
      aria-live="polite"
      className={`mt-5 rounded-card border bg-paper-2 p-4 ${
        correct ? 'border-current text-success' : 'border-current text-error'
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current ${
            correct ? 'text-success' : 'text-error'
          }`}
        >
          <Icon size={16} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className={`font-semibold ${correct ? 'text-success' : 'text-error'}`}>
            {heading || (correct ? 'Chính xác!' : 'Chưa đúng')}
          </p>
          {detail && <p className="mt-1 text-sm text-ink-2">{detail}</p>}
          {children}
        </div>
      </div>
      {onNext && (
        <div className="mt-4 flex justify-end">
          <button type="button" onClick={onNext} className={primaryButton}>
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}

export function SentenceNote({ item }) {
  if (!item || (!item.sentence && !item.translation)) return null;
  return (
    <div className="mt-3 space-y-1 rounded-card border border-rule bg-paper-hi px-3 py-2">
      {item.sentence && (
        <p lang="de" className="text-sm font-medium text-ink">
          {item.sentence}
        </p>
      )}
      {item.translation && <p className="text-sm text-ink-2">{item.translation}</p>}
    </div>
  );
}
