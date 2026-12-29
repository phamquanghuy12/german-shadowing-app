import React from 'react';
import { Volume2, Volume1, X, Sparkles, AlertTriangle, CheckCircle, Info, Mic } from 'lucide-react';
import { speakWord } from '../../utils/pronunciationGuide';

export default function SpeakingWordModal({ wordEval, onClose }) {
  if (!wordEval) return null;

  const { original, clean, status, score, feedback, phoneticTip } = wordEval;

  const handleSpeak = (speed = 0.85) => {
    speakWord(clean || original, 'de', speed);
  };

  const getStatusBadge = () => {
    switch (status) {
      case 'correct':
        return {
          icon: CheckCircle,
          label: 'Phát âm chuẩn xác (100%)',
          color: 'text-success bg-success-bg'
        };
      case 'partial':
        return {
          icon: AlertTriangle,
          label: `Gần đúng (${score}%)`,
          color: 'text-warning bg-warning-bg'
        };
      default:
        return {
          icon: Info,
          label: 'Cần luyện thêm (0%)',
          color: 'text-error bg-error-bg'
        };
    }
  };

  const badge = getStatusBadge();
  const BadgeIcon = badge.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-4">
      <div
        className="studio-sheet flex w-full max-w-md flex-col gap-4 p-5 text-ink"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-rule pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-muted" />
            <span className="font-body text-xs font-medium text-muted">
              Chi tiết âm vị từng từ
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="studio-btn-ghost focus-ring px-2"
            aria-label="Đóng cửa sổ"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Word Display & Audio */}
        <div className="flex items-center justify-between gap-3 rounded bg-paper-2 p-3.5">
          <div>
            <div className="font-display text-2xl tracking-tight text-ink">
              {original}
            </div>
            {phoneticTip?.sound && (
              <span className="mt-0.5 block font-body text-xs text-muted">
                IPA: {phoneticTip.sound}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleSpeak(0.85)}
              className="studio-btn-primary focus-ring"
              title="Nghe từ này"
            >
              <Volume2 className="h-4 w-4" />
              <span>Nghe</span>
            </button>
            <button
              type="button"
              onClick={() => handleSpeak(0.65)}
              className="studio-btn focus-ring"
              title="Nghe tốc độ chậm"
            >
              <Volume1 className="h-4 w-4 text-muted" />
            </button>
          </div>
        </div>

        {/* Status & Feedback */}
        <div className="flex flex-col gap-2">
          <div className={`inline-flex w-fit items-center gap-2 rounded px-2.5 py-1 text-xs font-medium ${badge.color}`}>
            <BadgeIcon className="h-3.5 w-3.5 shrink-0" />
            <span>{badge.label}</span>
          </div>
          <p className="text-xs leading-relaxed text-ink-2">
            {feedback}
          </p>
        </div>

        {/* Mouth Posture & Phonetic Tip */}
        {phoneticTip && (
          <div className="flex flex-col gap-2 rounded bg-accent-soft p-3.5">
            <div className="flex items-center gap-2 text-xs font-medium text-ink">
              <Mic className="h-3.5 w-3.5 shrink-0" />
              <span>Hướng dẫn khẩu hình & vị trí lưỡi ({phoneticTip.label})</span>
            </div>
            <p className="text-xs font-medium leading-relaxed text-ink-2">
              {phoneticTip.mouthTip}
            </p>
          </div>
        )}

        {/* Footer Button */}
        <button
          type="button"
          onClick={onClose}
          className="studio-btn w-full focus-ring"
        >
          Đã hiểu, quay lại
        </button>
      </div>
    </div>
  );
}
