import React, { useState, useEffect, useRef } from 'react';
import { Search, CheckCircle2, ListFilter, Eye, EyeOff, Sparkles, Palette, RotateCcw, BookOpen, Lock, Radio } from 'lucide-react';
import { formatTime } from '../../utils/timeFormat';
import { translateSentenceApi } from '../../services/api';
import { getGermanNounInfo, getGenderStyles } from '../../utils/germanGrammar';
import GrammarAnalysisModal from '../grammar/GrammarAnalysisModal';

export default function TranscriptList({
  sentences = [],
  activeSegmentId,
  onSelectSegment,
  onWordClick,
  completedSentenceIds = new Set(),
  language = 'de',
  onResetLesson,
  isBlurScript: propIsBlurScript,
  onToggleBlur,
  showGenderColors: propShowGenderColors,
  onToggleGenderColors
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [localBlurScript, setLocalBlurScript] = useState(true);
  const [localGenderColors, setLocalGenderColors] = useState(true);

  const isBlurScript = propIsBlurScript !== undefined ? propIsBlurScript : localBlurScript;
  const showGenderColors = propShowGenderColors !== undefined ? propShowGenderColors : localGenderColors;

  const handleToggleBlur = () => {
    if (onToggleBlur) {
      onToggleBlur(!isBlurScript);
    } else {
      setLocalBlurScript(!localBlurScript);
    }
  };

  const handleToggleGenderColors = () => {
    if (onToggleGenderColors) {
      onToggleGenderColors(!showGenderColors);
    } else {
      setLocalGenderColors(!localGenderColors);
    }
  };

  const [translations, setTranslations] = useState({});
  const [grammarSentenceModal, setGrammarSentenceModal] = useState(null);
  const activeItemRef = useRef(null);
  const inFlightTransRef = useRef(new Set());

  // Auto-scroll active sentence into view smoothly
  useEffect(() => {
    if (activeItemRef.current) {
      activeItemRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
      });
    }
  }, [activeSegmentId]);

  // When a sentence is completed, auto fetch Vietnamese translation if not already provided
  useEffect(() => {
    sentences.forEach((sentence) => {
      const isCompleted =
        completedSentenceIds.has(sentence.id) ||
        completedSentenceIds.has(String(sentence.id)) ||
        completedSentenceIds.has(Number(sentence.id));

      if (!isCompleted) return;
      const id = sentence.id;

      if (sentence.translationVi) {
        setTranslations((prev) => (prev[id] ? prev : { ...prev, [id]: sentence.translationVi }));
        return;
      }

      if (!inFlightTransRef.current.has(id)) {
        inFlightTransRef.current.add(id);
        translateSentenceApi(sentence.text, language)
          .then((translated) => {
            setTranslations((prev) => ({ ...prev, [id]: translated || '' }));
          })
          .catch(() => {
            setTranslations((prev) => ({ ...prev, [id]: '' }));
          });
      }
    });
  }, [completedSentenceIds, sentences, language]);

  const filteredSentences = sentences.filter((s) =>
    s.text.toLowerCase().includes(searchQuery.toLowerCase())
  );


  // Split sentence text into clickable words and punctuation
  const renderInteractiveWords = (sentenceText) => {
    const tokens = sentenceText.split(/([a-zA-ZäöüßÄÖÜ]+)/g);
    let prevWord = '';

    return tokens.map((part, index) => {
      const isWord = /^[a-zA-ZäöüßÄÖÜ]+$/.test(part);
      if (isWord) {
        const nounInfo = language === 'de' && showGenderColors ? getGermanNounInfo(part, prevWord) : null;
        prevWord = part;

        if (nounInfo) {
          const style = getGenderStyles(nounInfo.gender);
          return (
            <button
              key={index}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onWordClick(part);
              }}
              className={`focus-ring inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded-card text-xs font-medium transition-colors cursor-pointer border ${style.pillClass}`}
              title={`${style.label}: ${part} (${nounInfo.vi || nounInfo.reason}) - Click để tra từ`}
            >
              <span className="text-[10px] font-medium opacity-80 mr-1 font-body">
                {style.article}
              </span>
              <span>{part}</span>
            </button>
          );
        }

        return (
          <button
            key={index}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onWordClick(part);
            }}
            className="focus-ring hover:text-ink hover:underline hover:bg-paper-2 px-0.5 rounded-card transition-colors cursor-pointer inline-block"
            title={`Tra từ "${part}"`}
          >
            {part}
          </button>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className="flex flex-col h-full bg-paper-hi border border-rule overflow-hidden">
      {/* Header & Controls Toolbar */}
      <div className="p-4 sm:p-5 border-b border-rule flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="font-display font-normal tracking-tight text-sm sm:text-base text-ink">Toàn văn hội thoại theo phân đoạn</h2>
            <span className="px-2 py-0.5 rounded-card border border-rule bg-paper-2 text-ink-2 text-xs font-body tabular-nums">
              {sentences.length} phân đoạn
            </span>
          </div>

          {/* Reset Lesson Button */}
          {onResetLesson && (
            <button
              type="button"
              onClick={onResetLesson}
              className="studio-btn-ghost focus-ring text-xs hover:text-error"
              title="Làm lại bài học từ đầu (đặt lại tiến độ về câu 1)"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Làm lại từ đầu</span>
            </button>
          )}
        </div>

        {/* Visual Toggles & Search */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
          <div className="flex items-center gap-2">
            {/* Gender Colors Toggle */}
            <button
              type="button"
              onClick={handleToggleGenderColors}
              className={`studio-btn focus-ring text-xs ${
                showGenderColors ? 'border-accent bg-accent-soft text-ink' : ''
              }`}
              title="Tô màu danh từ theo giống: der (xanh) / die (hồng) / das (xanh lá)"
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Tô màu giống</span>
            </button>

            {/* Anti-spoiler Blur Toggle */}
            <button
              type="button"
              onClick={handleToggleBlur}
              className={`studio-btn focus-ring text-xs ${
                isBlurScript ? 'border-accent bg-accent-soft text-ink' : ''
              }`}
              title={isBlurScript ? 'Chế độ mờ: chỉ hiển thị câu đã hoàn thành 100%' : 'Hiện toàn bộ câu'}
            >
              {isBlurScript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{isBlurScript ? 'Làm mờ' : 'Hiện hết'}</span>
            </button>
          </div>

          {/* Quick Filter Search Input */}
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm câu thoại…"
              className="studio-input w-full pl-8 pr-3 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Sentence Rows Feed */}
      <div className="studio-set flex-1 overflow-y-auto max-h-[calc(100vh-320px)] min-h-[400px]">
        {filteredSentences.map((sentence, index) => {
          const isActive = sentence.id === activeSegmentId;
          const isCompleted =
            completedSentenceIds.has(sentence.id) ||
            completedSentenceIds.has(String(sentence.id)) ||
            completedSentenceIds.has(Number(sentence.id));
          const shouldBlur = isBlurScript && !isCompleted;
          const translationVi = translations[sentence.id] || sentence.translationVi;

          return (
            <div
              key={sentence.id}
              ref={isActive ? activeItemRef : null}
              onClick={() => onSelectSegment(sentence)}
              className={`p-4 cursor-pointer flex flex-col gap-2 relative border-l-2 transition-colors ${
                isActive
                  ? 'bg-paper-2 border-l-accent'
                  : 'bg-paper-hi border-l-transparent hover:bg-paper-2'
              }`}
            >
              {/* Row Header: Sentence Number & Time */}
              <div className="flex items-center justify-between text-xs text-muted font-medium">
                <div className="flex items-center gap-2">
                  {isCompleted ? (
                    <span className="flex items-center gap-1 text-success font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                      <span>Câu {String(index + 1).padStart(2, '0')}</span>
                    </span>
                  ) : isActive ? (
                    <span className="flex items-center gap-1 text-ink font-medium">
                      <Radio className="w-3.5 h-3.5 text-accent motion-safe:animate-pulse" />
                      <span>Câu {String(index + 1).padStart(2, '0')} (Đang làm)</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-muted">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Câu {String(index + 1).padStart(2, '0')}</span>
                    </span>
                  )}
                  <span className="tabular-nums">{formatTime(sentence.start)}</span>
                </div>

                <div className="flex items-center gap-2">
                  {isCompleted && (
                    <span className="px-2 py-0.5 rounded-card bg-success-bg border border-success-border text-success text-[10px] font-medium tabular-nums">
                      100% Khớp
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setGrammarSentenceModal(sentence.text);
                    }}
                    className="focus-ring p-1 rounded-card text-muted hover:text-ink hover:bg-paper-2 transition-colors cursor-pointer"
                    title="Xem phân tích ngữ pháp câu này"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* German Text with Gender Highlights */}
              <div className="relative">
                <p className={`font-body text-sm sm:text-base leading-relaxed transition-opacity duration-300 ${
                  shouldBlur
                    ? 'text-ink-2 filter blur-sm select-none'
                    : isActive
                    ? 'text-ink'
                    : isCompleted
                    ? 'text-ink'
                    : 'text-ink-2'
                }`}>
                  {renderInteractiveWords(sentence.text)}
                </p>

                {shouldBlur && (
                  <span className="absolute inset-0 flex items-center justify-center text-[11px] text-ink-2 font-medium pointer-events-none">
                    (Hoàn thành câu để mở khoá)
                  </span>
                )}
              </div>

              {/* Bilingual Vietnamese Translation Reveal */}
              {(isCompleted || !isBlurScript) && translationVi && (
                <p className="text-xs text-ink-2 pt-1.5 border-t border-rule leading-normal flex items-start gap-2">
                  <span className="shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded-card bg-paper-2 border border-rule text-muted">VI</span>
                  <span>{translationVi}</span>
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Grammar Analysis Modal */}
      {grammarSentenceModal && (
        <GrammarAnalysisModal
          sentenceText={grammarSentenceModal}
          language={language}
          onClose={() => setGrammarSentenceModal(null)}
        />
      )}
    </div>
  );
}
