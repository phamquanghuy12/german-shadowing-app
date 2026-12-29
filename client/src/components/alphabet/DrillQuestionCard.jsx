import React from 'react';
import {
  Volume2,
  Mic,
  MicOff,
  CheckCircle2,
  XCircle,
  Lightbulb,
  ArrowRight
} from 'lucide-react';

export default function DrillQuestionCard({
  currentQ,
  playCurrentAudio,
  handleToggleVoice,
  isRecording = false,
  voiceResultText = '',
  voiceStatus = null,
  isAnswered = false,
  handleSelfValidateVoice,
  handleSkipVoice,
  selectedOptionId = null,
  handleSelectOption,
  handleNext,
  currentIndex = 0,
  totalQuestions = 0
}) {
  return (
    <>
      {/* Voice Challenge UI */}
      {currentQ?.type === 'voice_challenge' && (
        <div className="my-6 p-5 rounded-card bg-paper-2 text-center">
          <div className="font-display font-normal tracking-tight text-3xl text-ink mb-1">
            “{currentQ.targetWord}”
          </div>
          <div className="text-xs text-muted mb-4">
            Chữ “{currentQ.targetLetter}”
          </div>

          <div className="flex items-center justify-center gap-2 mb-4 flex-wrap">
            <button
              type="button"
              onClick={() => playCurrentAudio && playCurrentAudio(0.85)}
              className="studio-btn focus-ring"
            >
              <Volume2 className="w-4 h-4" />
              <span>Nghe mẫu</span>
            </button>

            <button
              type="button"
              onClick={handleToggleVoice}
              className={`studio-btn focus-ring ${
                isRecording
                  ? 'border-error-border bg-error-bg text-error'
                  : ''
              }`}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{isRecording ? 'Đang ghi âm (bấm dừng)' : 'Nhấn để đọc thử'}</span>
            </button>
          </div>

          {voiceResultText && (
            <div className={`p-3 rounded-sm text-xs font-medium mb-3 ${
              voiceStatus === 'matched'
                ? 'bg-success-bg text-success'
                : voiceStatus === 'unmatched'
                  ? 'bg-error-bg text-error'
                  : 'bg-paper-3 text-ink-2'
            }`}>
              {voiceResultText}
              {voiceStatus === 'matched' && ' — Phát âm rất chuẩn!'}
            </div>
          )}

          {!isAnswered && (
            <div className="flex items-center justify-center gap-3 mt-2 flex-wrap">
              <button
                type="button"
                onClick={handleSelfValidateVoice}
                className="studio-btn focus-ring"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Tôi đã tự đọc to chuẩn (+Điểm)</span>
              </button>
              <button
                type="button"
                onClick={handleSkipVoice}
                className="focus-ring text-xs text-muted hover:text-ink underline whitespace-nowrap cursor-pointer"
              >
                Bỏ qua câu này
              </button>
            </div>
          )}
        </div>
      )}

      {/* Multiple Choice Options Grid */}
      {currentQ?.type !== 'voice_challenge' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {currentQ?.options?.map((option) => {
            const isSelected = selectedOptionId === option.id;
            let btnClass = 'bg-paper-2 hover:bg-paper-3 text-ink';

            if (isAnswered) {
              if (option.isCorrect) {
                btnClass = 'bg-success-bg text-success';
              } else if (isSelected && !option.isCorrect) {
                btnClass = 'bg-error-bg text-error';
              } else {
                btnClass = 'opacity-50 bg-paper-2 text-muted';
              }
            }

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSelectOption && handleSelectOption(option)}
                disabled={isAnswered}
                className={`focus-ring p-3.5 rounded-card text-left transition-colors flex items-start justify-between gap-3 cursor-pointer ${btnClass}`}
              >
                <div>
                  <div className="text-sm font-medium">{option.text}</div>
                  {option.subtext && (
                    <div className="text-xs text-muted mt-0.5">{option.subtext}</div>
                  )}
                </div>

                {isAnswered && option.isCorrect && (
                  <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
                )}
                {isAnswered && isSelected && !option.isCorrect && (
                  <XCircle className="w-5 h-5 text-error shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Explanation Box when Answered */}
      {isAnswered && (
        <div className="p-4 rounded-card bg-paper-2 mb-6 text-left">
          <div className="flex items-center gap-2 text-ink-2 font-medium text-xs mb-1.5">
            <Lightbulb className="w-4 h-4 text-ink-2" />
            <span>Giải thích phát âm & Mẹo khẩu hình:</span>
          </div>
          <p className="text-xs text-ink-2 leading-relaxed">
            {currentQ?.explanation}
          </p>
        </div>
      )}

      {/* Bottom Action: Next Button */}
      {isAnswered && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleNext}
            className="studio-btn-primary focus-ring"
          >
            <span>{currentIndex + 1 < totalQuestions ? 'Câu tiếp theo' : 'Xem kết quả'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </>
  );
}
