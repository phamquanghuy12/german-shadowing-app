import React, { useState } from 'react';
import { X, Sparkles, BookOpen, Volume2, Info, CheckCircle2, SplitSquareVertical } from 'lucide-react';
import { analyzeSentenceGrammar } from '../../utils/sentenceAnalyzer';
import { getGenderStyles } from '../../utils/germanGrammar';

export default function GrammarAnalysisModal({
  sentenceText = '',
  language = 'de',
  onClose,
  onWordClick
}) {
  const [selectedTokenIndex, setSelectedTokenIndex] = useState(null);

  if (!sentenceText) return null;

  const analysis = analyzeSentenceGrammar(sentenceText, language);

  const handleSpeak = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'de' ? 'de-DE' : 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const selectedToken = selectedTokenIndex !== null && analysis?.tokens?.[selectedTokenIndex]
    ? analysis.tokens[selectedTokenIndex]
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-scrim overflow-y-auto">
      <div className="studio-sheet relative w-full max-w-3xl flex flex-col max-h-[90vh] overflow-hidden my-auto">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-rule">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-card bg-paper-2 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-ink-2" />
            </div>
            <div>
              <h3 className="font-display font-normal tracking-tight text-ink text-base sm:text-lg flex items-center gap-2 flex-wrap">
                <span>Phân tích Ngữ pháp & Cấu trúc Câu</span>
                <span className="font-body text-[10px] font-medium px-2.5 py-0.5 rounded-card bg-paper-2 text-ink-2">
                  {language === 'de' ? 'Tiếng Đức' : 'Tiếng Anh'}
                </span>
              </h3>
              <p className="text-xs text-muted">
                Khám phá trật tự từ (Satzbau), vị trí động từ V2 và giống danh từ (der/die/das)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="focus-ring w-9 h-9 rounded-card bg-paper-2 hover:bg-paper-3 text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title="Đóng bảng ngữ pháp"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">

          {/* Sentence Interactive Display */}
          <div className="p-4 rounded-card bg-paper-2 space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="text-[11px] font-medium text-ink-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-ink-2" />
                Câu đang phân tích (bấm từng từ để xem vai trò cú pháp):
              </span>
              <button
                type="button"
                onClick={() => handleSpeak(sentenceText)}
                className="focus-ring flex items-center gap-1 text-xs text-ink-2 hover:text-ink whitespace-nowrap px-2 py-1 transition-colors cursor-pointer"
                title="Nghe đọc câu này"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Nghe câu</span>
              </button>
            </div>

            {/* Token Badges */}
            <div className="flex flex-wrap gap-2 pt-1 items-center">
              {analysis?.tokens?.map((token, idx) => {
                const isSelected = selectedTokenIndex === idx;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedTokenIndex(isSelected ? null : idx)}
                    className={`focus-ring inline-flex flex-col items-start px-3 py-1.5 rounded-sm text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-ink text-paper-hi'
                        : 'bg-paper-hi text-ink hover:bg-paper-3'
                    }`}
                  >
                    <span className="font-display font-normal text-sm">{token.text}</span>
                    <span className={`text-[10px] font-body ${isSelected ? 'text-paper-3' : 'text-muted'}`}>
                      {token.role.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Token Inspector */}
            {selectedToken && (
              <div className="mt-3 pt-3 border-t border-rule text-xs flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-normal text-sm text-ink">
                    {selectedToken.text}
                  </span>
                  <span className="px-2 py-0.5 bg-paper-hi text-ink-2 text-[10px] font-medium">
                    {selectedToken.role}
                  </span>
                </div>
                <p className="text-ink-2 text-[11px] leading-relaxed mt-0.5">
                  {selectedToken.desc}
                </p>
              </div>
            )}
          </div>

          {/* Satzbau (Word Order) Rule Breakdown */}
          {analysis?.satzbauExplanation && (
            <div className="p-4 rounded-card bg-paper-2 space-y-2">
              <div className="flex items-center gap-2 text-ink-2 font-medium text-xs">
                <Info className="w-4 h-4 shrink-0 text-ink-2" />
                <span>{analysis.satzbauExplanation.title}</span>
              </div>
              <p className="text-xs text-ink-2 leading-relaxed">
                {analysis.satzbauExplanation.rule}
              </p>
            </div>
          )}

          {/* Trennbare Verben Note */}
          {analysis?.trennbarNote && (
            <div className="p-4 rounded-card bg-warning-bg space-y-2">
              <div className="flex items-center gap-2 text-warning font-medium text-xs">
                <SplitSquareVertical className="w-4 h-4 shrink-0 text-warning" />
                <span>Động từ tách: {analysis.trennbarNote.infinitive}</span>
              </div>
              <p className="text-xs text-ink-2 leading-relaxed">
                {analysis.trennbarNote.explanation}
              </p>
            </div>
          )}

          {/* German Noun Table */}
          {language === 'de' && (
            <div className="p-4 rounded-card bg-paper-2 space-y-3">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="font-display font-normal text-sm text-ink">
                  Bảng danh từ & giống trong câu:
                </span>
                <div className="flex items-center gap-3 text-[11px] font-medium">
                  <span className="text-gender-der">der (Đực)</span>
                  <span className="text-gender-die">die (Cái)</span>
                  <span className="text-gender-das">das (Trung)</span>
                </div>
              </div>

              {analysis?.nounsInSentence?.length === 0 ? (
                <div className="p-4 bg-paper-hi text-center text-xs text-muted">
                  Câu này không chứa danh từ độc lập hoặc là câu ngắn gồm đại từ và động từ.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="text-muted font-medium border-b border-rule">
                        <th className="py-2.5 pr-2.5 font-medium">Danh từ</th>
                        <th className="p-2.5 font-medium">Giống & Mạo từ</th>
                        <th className="p-2.5 font-medium">Dạng số nhiều</th>
                        <th className="p-2.5 font-medium">Nghĩa tiếng Việt</th>
                        <th className="p-2.5 font-medium">Quy tắc gợi ý</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analysis?.nounsInSentence?.map((noun, idx) => {
                        const style = getGenderStyles(noun.gender);
                        return (
                          <tr key={idx} className="border-b border-rule last:border-b-0 hover:bg-paper-hi transition-colors">
                            <td className="py-2.5 pr-2.5 font-medium text-ink">
                              <span className="flex items-center gap-1.5">
                                <span>{noun.word}</span>
                                <button
                                  type="button"
                                  onClick={() => handleSpeak(`${noun.article} ${noun.word}`)}
                                  className="focus-ring text-ink-2 hover:text-ink transition-colors cursor-pointer"
                                  title={`Nghe “${noun.article} ${noun.word}”`}
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                </button>
                              </span>
                            </td>
                            <td className="p-2.5">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-sm text-[10px] font-medium border ${style.pillClass}`}>
                                {style.article} ({noun.gender})
                              </span>
                            </td>
                            <td className="p-2.5 font-body tabular-nums text-ink-2">
                              {noun.plural || '-'}
                            </td>
                            <td className="p-2.5 text-ink font-medium">
                              {noun.vi || '-'}
                            </td>
                            <td className="p-2.5 text-[11px] text-muted">
                              {noun.reason || 'Từ vựng thông dụng'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-3.5 border-t border-rule">
          <button
            type="button"
            onClick={onClose}
            className="studio-btn-primary focus-ring"
          >
            Đóng bảng
          </button>
        </div>

      </div>
    </div>
  );
}
