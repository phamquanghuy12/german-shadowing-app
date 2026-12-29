import React from 'react';

export default function ModalVoiceTester({
  voiceFeedback,
  setVoiceFeedback
}) {
  if (!voiceFeedback) return null;

  const toneClass = voiceFeedback.status === 'correct'
    ? 'bg-success-bg text-success'
    : voiceFeedback.status === 'listening'
      ? 'bg-accent-soft text-ink-2'
      : 'bg-error-bg text-error';

  return (
    <div className={`p-3.5 rounded-card text-xs font-medium mb-3 ${toneClass}`}>
      <div>{voiceFeedback.message}</div>
      {voiceFeedback.status !== 'correct' && voiceFeedback.status !== 'listening' && (
        <div className="mt-2.5 pt-2 border-t border-rule flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] text-muted">Trình duyệt khó nhận diện giọng nói?</span>
          <button
            type="button"
            onClick={() => setVoiceFeedback({ status: 'correct', message: `Tuyệt vời! Bạn đã tự luyện đọc to chuẩn từ "${voiceFeedback.targetWord || ''}". Hãy duy trì luyện tập!` })}
            className="studio-btn focus-ring"
          >
            Tôi đã tự đọc to chuẩn từ này
          </button>
        </div>
      )}
    </div>
  );
}
