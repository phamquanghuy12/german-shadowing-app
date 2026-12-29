import React, { useState, useEffect } from 'react';
import { X, Volume2, Bookmark, BookmarkCheck, ExternalLink, Loader2, Sparkles } from 'lucide-react';
import { lookupWordApi } from '../../services/api';
import { getGermanNounInfo, getGenderStyles } from '../../utils/germanGrammar';

export default function WordPopover({
  word,
  language = 'de',
  onClose,
  onSaveWord,
  isSaved = false,
  contextSentence = ''
}) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // German noun gender metadata
  const nounInfo = language === 'de' ? getGermanNounInfo(word) : null;
  const genderStyle = nounInfo ? getGenderStyles(nounInfo.gender) : null;

  useEffect(() => {
    if (!word) return;

    let isMounted = true;
    setIsLoading(true);
    setError(null);

    lookupWordApi(word, language)
      .then((res) => {
        if (isMounted) {
          setData(res);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [word, language]);

  // Audio pronunciation
  const handleSpeak = (textToSpeak) => {
    const text = textToSpeak || word;
    if (data?.audioUrl && text === word) {
      const audio = new Audio(data.audioUrl);
      audio.play();
    } else if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'de' ? 'de-DE' : 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim">
      <div className="studio-sheet relative w-full max-w-md p-5 sm:p-6 space-y-4 my-auto">

        {/* Header */}
        <div className="flex items-start justify-between border-b border-rule pb-3">
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-normal tracking-tight text-xl text-ink">{word}</h3>
                <button
                  type="button"
                  onClick={() => handleSpeak()}
                  className="focus-ring p-1.5 text-ink-2 hover:text-ink hover:bg-paper-2 rounded-card transition-colors cursor-pointer"
                  title="Phát âm từ này"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              {data?.phonetic && (
                <span className="font-body text-xs text-muted font-medium tabular-nums">{data.phonetic}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSaveWord({
                word,
                language,
                context: contextSentence,
                data,
                nounInfo
              })}
              className={`focus-ring p-2 rounded-card transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-success-bg text-success'
                  : 'bg-paper-2 text-ink-2 hover:bg-paper-3'
              }`}
              title={isSaved ? 'Đã lưu trong sổ từ' : 'Lưu vào sổ từ vựng'}
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="focus-ring p-2 text-muted hover:text-ink hover:bg-paper-2 rounded-card transition-colors cursor-pointer"
              title="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* German Noun Gender Card */}
        {nounInfo && genderStyle && (
          <div className={`p-4 rounded-card border ${genderStyle.bgClass} ${genderStyle.borderClass} space-y-2.5`}>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-medium text-ink flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-ink-2" />
                Giống danh từ tiếng Đức:
              </span>
              <span className={`px-2.5 py-0.5 text-xs font-medium border ${genderStyle.pillClass}`}>
                {genderStyle.article} ({genderStyle.label})
              </span>
            </div>

            <div className="flex items-center justify-between text-xs pt-0.5 gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-muted">Đi kèm mạo từ:</span>
                <strong className={`text-sm ${genderStyle.textClass}`}>
                  {genderStyle.article} {word}
                </strong>
                <button
                  type="button"
                  onClick={() => handleSpeak(`${genderStyle.article} ${word}`)}
                  className="focus-ring text-ink-2 hover:text-ink transition-colors cursor-pointer"
                  title="Nghe cả mạo từ và danh từ"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {nounInfo.plural && (
                <div className="text-muted text-xs">
                  Số nhiều: <strong className="text-ink font-medium tabular-nums">die {nounInfo.plural}</strong>
                </div>
              )}
            </div>

            {nounInfo.vi && (
              <p className="text-xs text-ink-2">
                Nghĩa tiếng Việt: <strong className="text-ink font-medium">{nounInfo.vi}</strong>
              </p>
            )}

            <p className="text-[11px] text-muted leading-relaxed">
              {nounInfo.reason}
            </p>
          </div>
        )}

        {/* Content body */}
        {isLoading ? (
          <div className="flex items-center justify-center py-8 text-muted text-xs gap-2">
            <Loader2 className="w-4 h-4 motion-safe:animate-spin text-ink-2" />
            <span>Đang tra cứu từ điển…</span>
          </div>
        ) : error && !nounInfo ? (
          <div className="py-4 text-xs text-error">
            Không tìm thấy nghĩa của từ này trong từ điển offline. Bạn có thể tra nhanh trên các từ điển bên dưới.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {data?.meanings?.map((m, idx) => (
              <div key={idx} className="p-3 bg-paper-2 rounded-card space-y-1.5">
                <span className="inline-block px-2 py-0.5 text-[10px] font-medium bg-paper-hi text-ink-2">
                  {m.partOfSpeech}
                </span>
                {m.definitions?.map((d, dIdx) => (
                  <div key={dIdx} className="text-xs text-ink leading-relaxed">
                    <p>• {d.definition}</p>
                    {d.example && (
                      <p className="text-[11px] text-muted italic mt-0.5">
                        Ví dụ: “{d.example}”
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* External Dictionary Links */}
        <div className="pt-3 border-t border-rule flex items-center justify-between gap-3 text-xs text-muted">
          <span>Tra trên từ điển ngoài:</span>
          <div className="flex items-center gap-2.5">
            {data?.dictionaryUrls?.leo && (
              <a
                href={data.dictionaryUrls.leo}
                target="_blank"
                rel="noreferrer"
                className="focus-ring hover:text-ink flex items-center gap-1 transition-colors font-medium whitespace-nowrap"
              >
                LEO <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {data?.dictionaryUrls?.duden && (
              <a
                href={data.dictionaryUrls.duden}
                target="_blank"
                rel="noreferrer"
                className="focus-ring hover:text-ink flex items-center gap-1 transition-colors font-medium whitespace-nowrap"
              >
                Duden <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {data?.dictionaryUrls?.cambridge && (
              <a
                href={data.dictionaryUrls.cambridge}
                target="_blank"
                rel="noreferrer"
                className="focus-ring hover:text-ink flex items-center gap-1 transition-colors font-medium whitespace-nowrap"
              >
                Cambridge <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
