import React, { useMemo, useState } from 'react';
import { Award, AlertTriangle, Sparkles, ChevronDown, ChevronUp, Mic } from 'lucide-react';
import { analyzeSpeechPhonetics } from '../../utils/speakingCoachEngine';

export default function ShadowingScoreCard({
  recognizedText,
  speechScore,
  targetSentence,
  language = 'de'
}) {
  const [showCoachDetails, setShowCoachDetails] = useState(false);
  const [selectedWord, setSelectedWord] = useState(null);

  const phoneticAnalysis = useMemo(() => {
    if (language === 'de' && targetSentence && recognizedText) {
      return analyzeSpeechPhonetics(targetSentence, recognizedText);
    }
    return null;
  }, [language, targetSentence, recognizedText]);

  if (!recognizedText && !speechScore) return null;

  return (
    <div className="flex flex-col gap-2.5 border-t border-rule pt-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Award className="h-4 w-4 text-muted" />
          <span className="font-body text-xs font-medium text-ink">Đánh giá độ khớp toàn câu:</span>
        </div>
        {speechScore && (
          <span className="rounded bg-paper-2 px-2.5 py-0.5 font-body text-xs font-medium tabular-nums text-ink">
            Độ khớp: {speechScore.score}%
          </span>
        )}
      </div>

      {recognizedText && (
        <div className="rounded bg-paper-2 p-2.5 text-xs text-ink-2">
          <span className="mb-0.5 block text-[11px] text-muted">Văn bản AI ghi nhận được từ giọng bạn:</span>
          <p className="font-body text-sm font-medium text-ink">„{recognizedText}“</p>
        </div>
      )}

      {speechScore?.tokens && speechScore.tokens.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {speechScore.tokens.map((token, tIdx) => (
            <span
              key={tIdx}
              className={`rounded px-2 py-0.5 text-xs font-medium ${
                token.status === 'correct'
                  ? 'bg-success-bg text-success'
                  : token.status === 'typo'
                  ? 'bg-warning-bg text-warning'
                  : 'bg-error-bg text-error'
              }`}
            >
              {token.word}
            </span>
          ))}
        </div>
      )}

      {/* Phonetic Diagnostic from Speaking Coach */}
      {phoneticAnalysis && (phoneticAnalysis.alerts.length > 0 || phoneticAnalysis.words.length > 0) && (
        <div className="flex flex-col gap-2 border-t border-rule pt-2">
          <button
            type="button"
            onClick={() => setShowCoachDetails(!showCoachDetails)}
            className="focus-ring flex items-center justify-between gap-2 rounded text-left text-xs font-medium text-ink-2 transition-colors hover:text-ink"
          >
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-muted" />
              <span>Chẩn đoán âm vị & khẩu hình AI (Speaking Coach)</span>
              {phoneticAnalysis.alerts.length > 0 && (
                <span className="rounded bg-warning-bg px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-warning">
                  {phoneticAnalysis.alerts.length} lưu ý
                </span>
              )}
            </div>
            {showCoachDetails ? <ChevronUp className="h-3.5 w-3.5 shrink-0" /> : <ChevronDown className="h-3.5 w-3.5 shrink-0" />}
          </button>

          {showCoachDetails && (
            <div className="flex flex-col gap-2.5 pt-1 text-xs">
              {/* Encouragement tip */}
              <p className="text-[11px] font-medium text-ink-2">
                {phoneticAnalysis.generalTip}
              </p>

              {/* Phonetic alerts */}
              {phoneticAnalysis.alerts.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  {phoneticAnalysis.alerts.map((alt, aIdx) => (
                    <div key={aIdx} className="flex items-start gap-1.5 rounded bg-warning-bg px-2 py-1.5 text-[11px] text-ink">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                      <span>{alt.message}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Clickable word evaluations for mouth tips */}
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-muted">
                  Mẹo khẩu hình từng từ (nhấn để xem):
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {phoneticAnalysis.words.map((w, wIdx) => (
                    <button
                      key={wIdx}
                      type="button"
                      onClick={() => setSelectedWord(selectedWord?.clean === w.clean ? null : w)}
                      className={`focus-ring rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                        w.status === 'correct'
                          ? 'bg-success-bg text-success'
                          : w.status === 'partial'
                          ? 'bg-warning-bg text-warning'
                          : 'bg-error-bg text-error'
                      }`}
                    >
                      {w.original}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Word Popover */}
              {selectedWord && (
                <div className="flex flex-col gap-1 rounded bg-paper-2 p-2.5 text-[11px]">
                  <div className="flex items-center justify-between gap-2 font-medium text-ink">
                    <span>Từ: „{selectedWord.original}“</span>
                    <span className="tabular-nums text-ink-2">{selectedWord.score}%</span>
                  </div>
                  <p className="text-ink-2">{selectedWord.feedback}</p>
                  {selectedWord.phoneticTip && (
                    <div className="mt-1 border-t border-rule pt-1 text-ink-2">
                      <span className="inline-flex items-center gap-1 font-medium text-ink">
                        <Mic className="h-3 w-3" />
                        Khẩu hình ({selectedWord.phoneticTip.label}):
                      </span>
                      <span> {selectedWord.phoneticTip.mouthTip}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
