import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Play, RotateCcw, CheckCircle2, ChevronRight, HelpCircle, Eye, Sparkles, Lightbulb, BookOpen } from 'lucide-react';
import { insertCharToInput } from '../../utils/germanUtils';
import { compareSentence, computeLiveStream } from '../../utils/textDiff';
import { extractProperNouns } from '../../utils/properNouns';
import { playSuccessSound, playPerfectSound } from '../../utils/soundEffects';
import GrammarAnalysisModal from '../grammar/GrammarAnalysisModal';
import SpecialCharToolbar from './SpecialCharToolbar';
import DictationFeedbackView from './DictationFeedbackView';
import DictationTranslationCard from './DictationTranslationCard';

export default function DictationWorkspace({
  activeSegment, segmentIndex, totalSegments,
  onNextSegment, onPrevSegment, onReplaySegment, onReplaySlow,
  isLooping, onToggleLoop, language = 'de', onCompleteSentence,
  strictGerman: propStrictGerman, onToggleStrictGerman,
  isLiveCheck: propIsLiveCheck, onToggleLiveCheck,
  soundEffectsEnabled = true, onCompleteLesson
}) {
  const [userInput, setUserInput] = useState('');
  const [diffResult, setDiffResult] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [localStrictGerman, setLocalStrictGerman] = useState(true);
  const strictGerman = propStrictGerman !== undefined ? propStrictGerman : localStrictGerman;
  const [showGrammarModal, setShowGrammarModal] = useState(false);
  const [localLiveCheck, setLocalLiveCheck] = useState(true);
  const isLiveCheck = propIsLiveCheck !== undefined ? propIsLiveCheck : localLiveCheck;
  const inputRef = useRef(null);
  const hasPlayedSoundRef = useRef(false);

  const handleToggleStrict = (val) => onToggleStrictGerman ? onToggleStrictGerman(val) : setLocalStrictGerman(val);
  const handleToggleLiveCheck = (val) => onToggleLiveCheck ? onToggleLiveCheck(val) : setLocalLiveCheck(val);

  // Reset states when moving to a new sentence
  useEffect(() => {
    setUserInput('');
    setDiffResult(null);
    setShowHint(false);
    setShowSolution(false);
    hasPlayedSoundRef.current = false;
    if (inputRef.current) inputRef.current.focus();
  }, [segmentIndex, activeSegment]);

  // Extract proper nouns for helper chips
  const properNouns = useMemo(() => {
    return (!activeSegment || !activeSegment.text) ? [] : extractProperNouns(activeSegment.text);
  }, [activeSegment]);

  // Real-time live check stream
  const liveStream = useMemo(() => {
    if (!isLiveCheck || !activeSegment || !activeSegment.text) return null;
    return computeLiveStream(userInput, activeSegment.text, { strictGerman });
  }, [isLiveCheck, userInput, activeSegment, strictGerman]);

  // Target sentence identifier: prefer activeSegment.id, fallback to segmentIndex + 1
  const currentSentenceId = activeSegment?.id !== undefined ? activeSegment.id : (segmentIndex + 1);

  // Trigger earcon sound effect and complete sentence once when live check reaches standard
  useEffect(() => {
    if (!hasPlayedSoundRef.current && isLiveCheck && liveStream?.isComplete) {
      if (liveStream.score >= 80 && onCompleteSentence) {
        onCompleteSentence(currentSentenceId, liveStream.score);
      }
      if (liveStream.score === 100) {
        playPerfectSound(soundEffectsEnabled);
        hasPlayedSoundRef.current = true;
      } else if (liveStream.score >= 80) {
        playSuccessSound(soundEffectsEnabled);
        hasPlayedSoundRef.current = true;
      }
    }
  }, [isLiveCheck, liveStream, soundEffectsEnabled, currentSentenceId, onCompleteSentence]);

  const handleInsertChar = (char) => {
    if (!inputRef.current) return;
    const { newText, newCursorPos } = insertCharToInput(
      userInput,
      inputRef.current.selectionStart,
      inputRef.current.selectionEnd,
      char
    );
    setUserInput(newText);
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        inputRef.current.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 0);
  };

  const handleInsertProperNoun = (name) => {
    if (!inputRef.current) return;
    const current = userInput.trimEnd();
    const newText = current ? `${current} ${name} ` : `${name} `;
    setUserInput(newText);
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        inputRef.current.setSelectionRange(newText.length, newText.length);
      }
    }, 0);
  };

  const handleCheckAnswer = () => {
    if (!activeSegment || !userInput.trim()) return;

    const result = compareSentence(userInput, activeSegment.text, {
      language,
      strictGerman,
      caseSensitive: strictGerman
    });

    setDiffResult(result);

    if (result.score >= 80) {
      if (onCompleteSentence) {
        onCompleteSentence(currentSentenceId, result.score);
      }
      if (!hasPlayedSoundRef.current) {
        if (result.score === 100 || result.isPerfect) {
          playPerfectSound(soundEffectsEnabled);
        } else {
          playSuccessSound(soundEffectsEnabled);
        }
        hasPlayedSoundRef.current = true;
      }
    }
  };

  const handleAdvance = () => {
    const finalScore = diffResult?.score || liveStream?.score || 100;
    if (onCompleteSentence) {
      onCompleteSentence(currentSentenceId, finalScore);
    }
    if (segmentIndex < totalSegments - 1) {
      onNextSegment();
    } else if (onCompleteLesson) {
      onCompleteLesson({ score: finalScore });
    }
  };

  const isStandardMet = useMemo(() => {
    if (diffResult && diffResult.score >= 80) return true;
    if (isLiveCheck && liveStream && liveStream.isComplete && liveStream.score >= 80) return true;
    return false;
  }, [diffResult, isLiveCheck, liveStream]);

  // Global Hotkeys: Tab (replay), Shift+Tab (0.75x slow), Ctrl/Cmd + Left/Right (nav)
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if (e.key === 'Tab' && !e.shiftKey) {
        e.preventDefault();
        if (onReplaySegment) onReplaySegment();
      } else if (e.key === 'Tab' && e.shiftKey) {
        e.preventDefault();
        if (onReplaySlow) onReplaySlow();
      } else if ((e.ctrlKey || e.metaKey || e.altKey) && e.key === 'ArrowRight') {
        e.preventDefault();
        if (onNextSegment) onNextSegment();
      } else if ((e.ctrlKey || e.metaKey || e.altKey) && e.key === 'ArrowLeft') {
        e.preventDefault();
        if (onPrevSegment) onPrevSegment();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [onReplaySegment, onReplaySlow, onNextSegment, onPrevSegment]);

  // Handle Enter key inside textarea
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (isStandardMet) {
        handleAdvance();
      } else {
        handleCheckAnswer();
      }
    }
  };

  if (!activeSegment) {
    return (
      <div className="studio-proof flex flex-col items-center justify-center gap-2 rounded border border-rule p-10 text-center">
        <Sparkles className="mb-1 h-8 w-8 text-muted" />
        <h3 className="font-display text-lg text-ink">Chưa chọn câu học</h3>
        <p className="text-sm text-muted">Chọn một câu từ danh sách phụ đề hoặc phát video để bắt đầu nghe chép chính tả.</p>
      </div>
    );
  }

  const getHintText = () => {
    return activeSegment.text
      .split(' ')
      .map((word) => {
        if (word.length <= 1) return word;
        return word[0] + '_'.repeat(word.length - 1);
      })
      .join(' ');
  };

  return (
    <div className="flex flex-col gap-4 rounded border border-rule bg-paper-hi p-4 sm:p-5">
      {/* Top Header: Progress & Audio Replay Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-rule pb-3">
        <div className="flex items-center gap-2">
          <span className="rounded bg-paper-2 px-2.5 py-1 font-body text-xs font-medium text-ink">
            Câu {segmentIndex + 1} / {totalSegments}
          </span>
          <span className="font-body text-xs tabular-nums text-muted">
            {activeSegment.start.toFixed(1)}s - {activeSegment.end.toFixed(1)}s
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onReplaySegment}
            className="studio-btn focus-ring"
            title="Nhấn phím Tab hoặc click để nghe lại câu"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Nghe lại</span>
            <kbd className="rounded border border-rule bg-paper-2 px-1 font-body text-[10px] text-ink-2">Tab</kbd>
          </button>

          <button
            type="button"
            onClick={onReplaySlow}
            className="studio-btn focus-ring"
            title="Nghe chậm 0.75x (Phím Shift + Tab)"
          >
            <RotateCcw className="h-3.5 w-3.5 text-muted" />
            <span>0.75x</span>
            <kbd className="hidden rounded border border-rule bg-paper-2 px-1 font-body text-[10px] text-ink-2 sm:inline">Shift+Tab</kbd>
          </button>

          <button
            type="button"
            onClick={() => setShowHint(!showHint)}
            className="studio-btn-ghost focus-ring"
            title="Gợi ý chữ cái đầu"
          >
            <HelpCircle className="h-3.5 w-3.5 text-muted" />
            <span>{showHint ? 'Ẩn gợi ý' : 'Gợi ý'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSolution(!showSolution)}
            className="studio-btn-ghost focus-ring"
            title="Xem đáp án câu gốc"
          >
            <Eye className="h-3.5 w-3.5 text-muted" />
            <span>{showSolution ? 'Ẩn đáp án' : 'Đáp án'}</span>
          </button>
        </div>
      </div>

      {/* Hint Banner if toggled */}
      {showHint && (
        <div className="flex items-start gap-2 rounded bg-warning-bg px-3 py-2 text-xs text-warning">
          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>Gợi ý chữ cái đầu: {getHintText()}</span>
        </div>
      )}

      {/* Solution Banner if toggled */}
      {showSolution && (
        <div className="flex items-start gap-2 rounded bg-paper-2 px-3 py-2 text-xs text-ink-2">
          <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted" />
          <span>Đáp án gốc: <strong className="font-medium text-ink">{activeSegment.text}</strong></span>
        </div>
      )}

      {/* German Special Characters Virtual Keyboard & Toggles */}
      <SpecialCharToolbar
        language={language}
        properNouns={properNouns}
        onInsertChar={handleInsertChar}
        onInsertProperNoun={handleInsertProperNoun}
        isLiveCheck={isLiveCheck}
        onToggleLiveCheck={handleToggleLiveCheck}
        strictGerman={strictGerman}
        onToggleStrict={handleToggleStrict}
      />

      {/* Transcription Textarea */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between text-xs text-muted">
          <span className="font-medium text-ink-2">
            Khung chép chính tả (Nghe và gõ tiếng {language === 'de' ? 'Đức' : 'Anh'})
          </span>
          <span className="font-body tabular-nums">{userInput.length} ký tự</span>
        </div>

        <textarea
          ref={inputRef}
          rows={3}
          value={userInput}
          onChange={(e) => {
            setUserInput(e.target.value);
            if (diffResult) setDiffResult(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder={
            language === 'de'
              ? 'Nghe và gõ lại câu bạn nghe được… (Tab: nghe lại, Shift+Tab: nghe chậm, Enter: nộp bài)'
              : 'Type the exact English sentence you heard… (Tab: replay, Shift+Tab: slow, Enter: submit)'
          }
          className="studio-input w-full min-h-[110px] resize-none py-3 font-body text-base leading-relaxed"
        />

        {/* Input Bar Control Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="text-xs">
            {isStandardMet ? (
              <span className="flex items-center gap-1.5 font-medium text-success">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  {liveStream?.isComplete || diffResult?.score === 100 || diffResult?.isPerfect ? 'Đạt chuẩn 100%! Nhấn Enter để sang câu kế tiếp' : `Đạt chuẩn (${diffResult?.score || liveStream?.score}%)! Nhấn Enter để sang câu kế tiếp`}
                </span>
              </span>
            ) : (
              <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-muted">
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-rule bg-paper-2 px-1 font-body text-[10px] text-ink-2">Tab</kbd>
                  nghe lại
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-rule bg-paper-2 px-1 font-body text-[10px] text-ink-2">Shift+Tab</kbd>
                  0.75x
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-rule bg-paper-2 px-1 font-body text-[10px] text-ink-2">Enter</kbd>
                  nộp bài
                </span>
              </span>
            )}
          </div>

          {isStandardMet ? (
            <button
              type="button"
              onClick={handleAdvance}
              className="studio-btn-primary focus-ring whitespace-nowrap"
              title="Nhấn phím Enter hoặc click để chuyển sang câu kế tiếp"
            >
              <span>{segmentIndex < totalSegments - 1 ? 'Câu tiếp theo' : 'Hoàn thành bài'}</span>
              <ChevronRight className="h-4 w-4" />
              <kbd className="rounded border border-rule bg-paper-2 px-1 font-body text-[10px] text-ink-2">Enter</kbd>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCheckAnswer}
              disabled={!userInput.trim()}
              className="studio-btn-primary focus-ring whitespace-nowrap"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{diffResult ? 'Kiểm tra lại' : 'Nộp bài kiểm tra'}</span>
              <kbd className="rounded border border-rule bg-paper-2 px-1 font-body text-[10px] text-ink-2">Enter</kbd>
            </button>
          )}
        </div>
      </div>

      {/* Diff Result Breakdown and Live Stream Badges */}
      <DictationFeedbackView
        isLiveCheck={isLiveCheck}
        liveStream={liveStream}
        diffResult={diffResult}
        onOpenGrammar={() => setShowGrammarModal(true)}
        onAdvance={handleAdvance}
        segmentIndex={segmentIndex}
        totalSegments={totalSegments}
        isStandardMet={isStandardMet}
      />

      {/* AI Smart Translation Card */}
      <DictationTranslationCard
        sentenceText={activeSegment.text}
        initialTranslation={activeSegment.translationVi || ''}
        language={language}
        isStandardMet={isStandardMet}
      />

      {/* Grammar Analysis Modal */}
      {showGrammarModal && activeSegment && (
        <GrammarAnalysisModal
          sentenceText={activeSegment.text}
          language={language}
          onClose={() => setShowGrammarModal(false)}
        />
      )}
    </div>
  );
}
