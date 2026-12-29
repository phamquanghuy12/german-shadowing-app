import React from 'react';
import {
  AlertTriangle,
  ListFilter,
  Volume2,
  Volume1,
  Mic,
  Check,
  Lightbulb,
  ArrowRight
} from 'lucide-react';
import { getWordPronunciationGuide, speakWord } from '../../utils/pronunciationGuide';

export default function WordPronunciationDrawer({
  wordsToDisplay = [],
  language = 'de',
  practiceResults = {},
  isPracticingMic = false,
  practicingWord = null,
  startPracticeWord,
  showAllWordsGuide = false,
  setShowAllWordsGuide,
  allSentenceWords = [],
  mispronouncedTokens = []
}) {
  if (mispronouncedTokens.length === 0 && !showAllWordsGuide) {
    return null;
  }

  return (
    <div className="flex flex-col gap-4 border-t border-rule pt-4">
      {/* Header of Pronunciation Correction Section */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-muted" />
          <div>
            <h4 className="font-display text-base text-ink">
              {showAllWordsGuide
                ? `Hướng dẫn cách đọc toàn bộ ${allSentenceWords.length} từ trong câu`
                : `Sửa phát âm chi tiết (${mispronouncedTokens.length} từ phát âm chưa chuẩn)`}
            </h4>
            <p className="text-[11px] text-muted">
              Xem phiên âm Việt hóa, phiên âm quốc tế IPA, quy tắc khẩu hình và bấm mic luyện lại từng từ
            </p>
          </div>
        </div>

        {/* Toggle show all words vs only wrong words */}
        <button
          type="button"
          onClick={() => setShowAllWordsGuide(!showAllWordsGuide)}
          className="studio-btn-ghost focus-ring"
        >
          <ListFilter className="h-3.5 w-3.5" />
          <span>{showAllWordsGuide ? 'Chỉ xem từ sai' : 'Xem cách đọc tất cả các từ trong câu'}</span>
        </button>
      </div>

      {/* Cards for each word */}
      <div className="flex flex-col">
        {wordsToDisplay.map((token, idx) => {
          const guide = getWordPronunciationGuide(token.word, language);
          const result = practiceResults[token.word];
          const isPracticingThis = isPracticingMic && practicingWord === token.word;

          return (
            <div
              key={idx}
              className="flex flex-col gap-3 border-b border-rule py-3 first:pt-0 last:border-b-0 last:pb-0"
            >
              {/* Row 1: Word + Spoken comparison + Pronunciation approximation tags */}
              <div className="flex flex-wrap items-start justify-between gap-3 sm:items-center">

                {/* Word and status badge */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-display text-lg text-ink">
                    „{token.word}“
                  </span>

                  {/* Prominent Vietnamese Phonetic Approximation Tag */}
                  {guide?.vietnamesePhonetic && (
                    <div className="flex items-center gap-1 rounded bg-accent-soft px-2.5 py-1 text-xs text-ink">
                      <span className="text-[11px] font-medium text-muted">Đọc là:</span>
                      <span className="font-body font-medium tabular-nums">[{guide.vietnamesePhonetic}]</span>
                    </div>
                  )}

                  {/* IPA Tag */}
                  {guide?.ipa && (
                    <span className="rounded bg-paper-2 px-2 py-0.5 font-body text-xs text-muted">
                      {guide.ipa}
                    </span>
                  )}

                  {/* Syllable breakdown */}
                  {guide?.syllables && (
                    <span className="hidden text-[11px] text-muted md:inline">
                      (Âm tiết: <strong className="font-medium text-ink-2">{guide.syllables}</strong>)
                    </span>
                  )}
                </div>

                {/* Pronunciation audio and single-word mic practice buttons */}
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => speakWord(token.word, language, 0.85)}
                    className="studio-btn focus-ring"
                    title="Nghe người bản ngữ phát âm từ này"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-muted" />
                    <span>Nghe chuẩn</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => speakWord(token.word, language, 0.6)}
                    className="studio-btn focus-ring"
                    title="Nghe phát âm chậm 0.6x để bắt rõ khẩu hình"
                  >
                    <Volume1 className="h-3.5 w-3.5 text-muted" />
                    <span>0.6x</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => startPracticeWord && startPracticeWord(token.word)}
                    disabled={isPracticingMic}
                    className={`studio-btn focus-ring ${isPracticingThis ? 'text-error' : ''}`}
                    title="Bấm và nói riêng từ này vào micro"
                  >
                    {isPracticingThis ? (
                      <span className="h-2 w-2 rounded-full bg-error motion-safe:animate-pulse" />
                    ) : (
                      <Mic className="h-3.5 w-3.5 text-muted" />
                    )}
                    <span>{isPracticingThis ? 'Đang nghe từ…' : 'Luyện nói từ này'}</span>
                  </button>
                </div>
              </div>

              {/* Comparison Note */}
              {token.status === 'typo' && token.userInput && (
                <div className="flex items-center gap-2 rounded bg-warning-bg px-2.5 py-2 text-xs text-warning">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    <span className="font-medium">Độ lệch âm:</span>{' '}
                    Bạn đã nói là <strong className="font-medium line-through">“{token.userInput}”</strong> → Cần phát âm là <strong className="font-medium">“{token.word}”</strong>.
                  </span>
                </div>
              )}

              {token.status === 'missing' && (
                <div className="flex items-center gap-2 rounded bg-error-bg px-2.5 py-2 text-xs text-error">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    <span className="font-medium">Bị bỏ sót:</span>{' '}
                    Bạn đã quên không phát âm từ <strong className="font-medium">“{token.word}”</strong> này trong câu. Hãy nghe mẫu và luyện đọc lại.
                  </span>
                </div>
              )}

              {/* Concrete Phonetic Guidance & Tips */}
              <div className="space-y-1.5 rounded bg-paper-2 p-3 text-xs">
                {guide?.customTip && (
                  <p className="flex items-start gap-1.5 leading-relaxed text-ink-2">
                    <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" />
                    <span>
                      <strong className="font-medium text-ink">Mẹo chuẩn từ điển: </strong>
                      {guide.customTip}
                    </span>
                  </p>
                )}

                {guide?.matchedRules && guide.matchedRules.length > 0 ? (
                  guide.matchedRules.map((rule, rIdx) => (
                    <div key={rIdx} className="flex items-start gap-1.5 leading-relaxed text-muted">
                      <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-muted" />
                      <div>
                        <span className="font-medium text-ink-2">{rule.pattern} ({rule.sound}): </span>
                        <span>{rule.tip}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="flex items-start gap-1.5 text-muted">
                    <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>Chú ý phát âm tròn môi và dứt khoát các phụ âm cuối.</span>
                  </p>
                )}
              </div>

              {/* Single Word Practice Feedback Banner */}
              {result && (
                <div className="pt-0.5">
                  {result.success ? (
                    <div className="flex items-center gap-2 rounded bg-success-bg px-3 py-2 text-xs font-medium text-success">
                      <Check className="h-4 w-4 shrink-0" />
                      <span>Xuất sắc! AI đã ghi nhận bạn phát âm chuẩn xác từ „{token.word}“!</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 rounded bg-warning-bg px-3 py-2 text-xs text-warning">
                      <div className="flex items-center gap-1.5">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span>
                          Chưa khớp: AI nghe là <strong className="font-medium">“{result.recognized}”</strong>. Hãy bấm nút <strong className="font-medium">Nghe chậm 0.6x</strong> và bấm mic thử lại nhé!
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => startPracticeWord && startPracticeWord(token.word)}
                        className="studio-btn focus-ring shrink-0"
                      >
                        Nói lại
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
