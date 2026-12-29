import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, ChevronDown, ChevronUp, Loader2, Lightbulb, Bot, BookOpen, Key, Check } from 'lucide-react';
import { translateWithAiApi } from '../../services/api';
import { getCurrentUser, getUserGeminiKey, saveUserSettings } from '../../utils/userStorage';

// In-memory session cache for instant translation switching
const translationCache = new Map();

export default function DictationTranslationCard({
  sentenceText,
  initialTranslation = '',
  language = 'de',
  isStandardMet = false,
  customApiKey = ''
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [translationData, setTranslationData] = useState(() => {
    if (initialTranslation) {
      return { translation: initialTranslation, literal: '', terms: [], grammarTip: '', provider: 'preindexed' };
    }
    return null;
  });
  const [errorMessage, setErrorMessage] = useState(null);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [keyInputVal, setKeyInputVal] = useState('');
  const [keySavedNotice, setKeySavedNotice] = useState(false);
  const autoOpenedRef = useRef(false);

  const cacheKey = `${language}:${sentenceText || ''}`;

  // Reset when sentence changes
  useEffect(() => {
    autoOpenedRef.current = false;
    setErrorMessage(null);
    if (translationCache.has(cacheKey)) {
      setTranslationData(translationCache.get(cacheKey));
    } else if (initialTranslation) {
      setTranslationData({ translation: initialTranslation, literal: '', terms: [], grammarTip: '', provider: 'preindexed' });
    } else {
      setTranslationData(null);
    }
    setIsOpen(false);
  }, [cacheKey, initialTranslation]);

  // Fetch translation data
  const handleFetchTranslation = async (shouldOpen = true) => {
    if (!sentenceText || !sentenceText.trim()) return;

    if (translationCache.has(cacheKey)) {
      setTranslationData(translationCache.get(cacheKey));
      if (shouldOpen) setIsOpen(true);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const activeKey = customApiKey || getUserGeminiKey(getCurrentUser()?.username);
      const result = await translateWithAiApi(sentenceText, language, activeKey);
      translationCache.set(cacheKey, result);
      setTranslationData(result);
      if (shouldOpen) setIsOpen(true);
    } catch (err) {
      setErrorMessage(err.message || 'Không thể tải bản dịch');
    } finally {
      setIsLoading(false);
    }
  };

  // Auto reveal when user completes or meets standard (>= 80%)
  useEffect(() => {
    if (isStandardMet && !autoOpenedRef.current && sentenceText) {
      autoOpenedRef.current = true;
      handleFetchTranslation(true);
    }
  }, [isStandardMet, sentenceText]);

  if (!sentenceText) return null;

  return (
    <div className="w-full overflow-hidden border-t border-rule bg-paper-2 text-xs">
      {/* Header bar / Toggle Button */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-muted" />
          <div className="flex items-center gap-1.5 font-display text-sm text-ink">
            <span className="whitespace-nowrap">Dịch nghĩa AI</span>
            {translationData?.provider === 'gemini' && (
              <span className="rounded bg-paper-hi px-1.5 py-0.5 font-body text-[10px] text-muted">Gemini</span>
            )}
            {translationData?.provider === 'fallback' && (
              <span className="rounded bg-paper-hi px-1.5 py-0.5 font-body text-[10px] text-muted">Dịch tự động</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              const user = getCurrentUser();
              if (!showKeyInput) {
                setKeyInputVal(getUserGeminiKey(user?.username) || '');
              }
              setShowKeyInput(!showKeyInput);
            }}
            className="studio-btn-ghost focus-ring px-2"
            title="Cài đặt Gemini API Key"
            aria-label="Cài đặt Gemini API Key"
          >
            <Key className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isOpen && !translationData) {
                handleFetchTranslation(true);
              } else {
                setIsOpen(!isOpen);
              }
            }}
            disabled={isLoading}
            className="studio-btn focus-ring"
            title={isOpen ? 'Thu gọn bản dịch' : 'Bấm để dịch câu này bằng AI'}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 motion-safe:animate-spin" />
                <span>Đang dịch…</span>
              </>
            ) : isOpen ? (
              <>
                <span>Thu gọn</span>
                <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                <span>Xem bản dịch</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Inline Key Configuration Bar */}
      {showKeyInput && (
        <div className="flex items-center gap-2 border-b border-rule bg-paper-hi p-3">
          <input
            type="password"
            value={keyInputVal}
            onChange={(e) => setKeyInputVal(e.target.value)}
            placeholder="Dán Gemini API Key (AIzaSy…)"
            className="studio-input min-w-0 flex-1 text-xs"
          />
          <button
            type="button"
            onClick={() => {
              const user = getCurrentUser();
              if (user?.username) {
                saveUserSettings(user.username, { geminiApiKey: keyInputVal.trim() });
                translationCache.delete(cacheKey);
                setKeySavedNotice(true);
                setTimeout(() => setKeySavedNotice(false), 2000);
                handleFetchTranslation(true);
              }
            }}
            className="studio-btn focus-ring shrink-0"
          >
            {keySavedNotice ? <Check className="h-3.5 w-3.5 text-success" /> : null}
            <span>{keySavedNotice ? 'Đã lưu!' : 'Lưu Key'}</span>
          </button>
        </div>
      )}

      {/* Expanded Content View */}
      {isOpen && (
        <div className="space-y-3 p-3.5 sm:p-4">
          {isLoading && !translationData ? (
            <div className="flex items-center justify-center gap-2 py-4 text-muted">
              <Loader2 className="h-4 w-4 motion-safe:animate-spin" />
              <span>Đang phân tích và dịch câu với Gemini AI…</span>
            </div>
          ) : errorMessage ? (
            <div className="rounded bg-error-bg p-2.5 text-xs text-error">
              {errorMessage}
            </div>
          ) : translationData ? (
            <>
              {/* Natural Vietnamese Translation */}
              <div className="space-y-1">
                <span className="text-[11px] font-medium text-muted">
                  Bản dịch tiếng Việt tự nhiên:
                </span>
                <div className="rounded bg-paper-hi p-2.5 font-body text-sm leading-relaxed text-ink">
                  {translationData.translation ? (
                    translationData.translation
                  ) : (
                    <div className="flex items-center justify-between gap-2 text-xs text-muted">
                      <span>Chưa có bản dịch cho câu này.</span>
                      <button
                        type="button"
                        onClick={() => handleFetchTranslation(true)}
                        className="studio-btn focus-ring"
                      >
                        Thử dịch lại
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Literal Translation if present */}
              {translationData.literal && (
                <div className="flex items-start gap-1.5 text-xs text-muted">
                  <span className="shrink-0 font-medium text-ink-2">Nghĩa đen:</span>
                  <span className="italic text-ink-2">{translationData.literal}</span>
                </div>
              )}

              {/* Key Vocabulary Terms */}
              {Array.isArray(translationData.terms) && translationData.terms.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <span className="flex items-center gap-1 text-[11px] font-medium text-muted">
                    <BookOpen className="h-3 w-3" />
                    <span>Từ vựng cốt lõi:</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {translationData.terms.map((item, idx) => (
                      <div
                        key={idx}
                        className="inline-flex items-center gap-1.5 rounded bg-paper-hi px-2.5 py-1 text-xs"
                      >
                        <span className="font-display text-ink">{item.term}</span>
                        <span className="text-muted">→</span>
                        <span className="text-ink-2">{item.meaning}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Grammar Tip Callout */}
              {translationData.grammarTip && (
                <div className="flex items-start gap-2 rounded bg-warning-bg p-2.5 text-xs">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                  <div>
                    <span className="mr-1 font-medium text-warning">Mẹo ngữ pháp:</span>
                    <span className="leading-relaxed text-ink-2">
                      {translationData.grammarTip}
                    </span>
                  </div>
                </div>
              )}

              {/* Future-Ready Footer Action */}
              <div className="flex items-center justify-between gap-2 border-t border-rule pt-2 text-[11px] text-muted">
                <span className="italic">
                  Học từ vựng và cấu trúc câu qua bản dịch ngữ cảnh
                </span>
                <button
                  type="button"
                  disabled
                  className="studio-btn-ghost focus-ring cursor-not-allowed select-none"
                  title="Tính năng Hỏi đáp ngữ pháp AI tương tác sâu sẽ sẵn sàng ở bản cập nhật tiếp theo"
                >
                  <Bot className="h-3 w-3 opacity-60" />
                  <span>Hỏi đáp AI (Sắp ra mắt)</span>
                </button>
              </div>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
