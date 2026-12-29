import RecordingCompare from '../coach/RecordingCompare';
import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Sparkles,
  BookOpen,
  Radio,
  CheckCircle2
} from 'lucide-react';
import { compareSentence } from '../../utils/textDiff';
import { useShadowingRecorder } from '../../hooks/useShadowingRecorder';
import GrammarAnalysisModal from '../grammar/GrammarAnalysisModal';
import ShadowingControls from './ShadowingControls';
import ShadowingScoreCard from './ShadowingScoreCard';
import WordPronunciationDrawer from './WordPronunciationDrawer';

export default function ShadowingWorkspace({
  username, videoId, activeSegment,
  segmentIndex,
  totalSegments,
  onNextSegment,
  onPrevSegment,
  onReplaySegment,
  language = 'de',
  onCompleteSentence,
  onAttempt,
  onCompleteLesson
}) {
  const [speechScore, setSpeechScore] = useState(null);
  const [isPlayingDual, setIsPlayingDual] = useState(false);
  const [showGrammarModal, setShowGrammarModal] = useState(false);
  const [showAllWordsGuide, setShowAllWordsGuide] = useState(false);

  // Single-word targeted practice state
  const [practicingWord, setPracticingWord] = useState(null);
  const [isPracticingMic, setIsPracticingMic] = useState(false);
  const [practiceResults, setPracticeResults] = useState({});

  const singleWordRecognitionRef = useRef(null);
  const userAudioPlayerRef = useRef(null);

  const {
    isRecording,
    audioBlob, audioUrl,
    recordSeconds,
    recognizedText,
    startRecording,
    stopRecording,
    resetAudio
  } = useShadowingRecorder(language,username);

  const isSpeechStandardMet = Boolean(speechScore && speechScore.score >= 80);

  useEffect(() => {
    const handleGlobalKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (showGrammarModal) return;

      if (e.key === 'Tab') {
        e.preventDefault();
        onReplaySegment();
        return;
      }

      if (e.key === 'Enter' && !e.shiftKey) {
        if (isSpeechStandardMet) {
          e.preventDefault();
          if (segmentIndex < totalSegments - 1) {
            onNextSegment();
          } else if (onCompleteLesson) {
            onCompleteLesson();
          }
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [onReplaySegment, isSpeechStandardMet, segmentIndex, totalSegments, onNextSegment, onCompleteLesson, showGrammarModal]);

  // Reset when segment changes
  useEffect(() => {
    resetAudio();
    setSpeechScore(null);
    setPracticeResults({});
    setPracticingWord(null);
    setShowAllWordsGuide(false);
  }, [activeSegment?.id, resetAudio]);

  // Clean up single-word recognition on unmount
  useEffect(() => {
    return () => {
      if (singleWordRecognitionRef.current) {
        try { singleWordRecognitionRef.current.abort(); } catch (e) {}
      }
    };
  }, []);

  const evaluatePronunciation = (spokenText) => {
    if (!activeSegment) return;
    const recognized = (spokenText || recognizedText).trim();
    if (!recognized) {
      setSpeechScore(null);
      return;
    }

    const diff = compareSentence(recognized, activeSegment.text, {
      strictCase: false,
      strictGermanUmlauts: true
    });

    setSpeechScore(diff);
    onAttempt?.(recognized, diff.score);
    if (onCompleteSentence && diff.score >= 80) {
      onCompleteSentence(activeSegment.id, diff.score);
    }
  };

  const handleStopRecording = () => {
    stopRecording((spoken) => {
      evaluatePronunciation(spoken);
    });
  };

  const handleDualPlayback = () => {
    if (isPlayingDual) return;
    setIsPlayingDual(true);
    onReplaySegment();

    const segmentDuration = Math.max((activeSegment.end - activeSegment.start) * 1000, 1000);
    setTimeout(() => {
      if (userAudioPlayerRef.current) {
        userAudioPlayerRef.current.currentTime = 0;
        userAudioPlayerRef.current.play();
        userAudioPlayerRef.current.onended = () => {
          setIsPlayingDual(false);
        };
      } else {
        setIsPlayingDual(false);
      }
    }, segmentDuration + 300);
  };

  const startPracticeWord = (targetWord) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Trình duyệt của bạn không hỗ trợ Web Speech API.');
      return;
    }

    if (singleWordRecognitionRef.current) {
      try {
        singleWordRecognitionRef.current.abort();
      } catch (e) {}
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    recognition.lang = language === 'de' ? 'de-DE' : 'en-US';

    setPracticingWord(targetWord);
    setIsPracticingMic(true);

    recognition.onresult = (event) => {
      const results = Array.from(event.results[0]).map((r) => r.transcript.trim());
      const spoken = results[0] || '';

      const cleanTarget = targetWord.toLowerCase().replace(/^[.,!?;:"'„“”»«()]+|[.,!?;:"'„“”»«()]+$/g, '');
      const isMatch = results.some((trans) => {
        const cleanSpoken = trans.toLowerCase().replace(/^[.,!?;:"'„“”»«()]+|[.,!?;:"'„“”»«()]+$/g, '');
        return cleanSpoken === cleanTarget || cleanSpoken.includes(cleanTarget) || cleanTarget.includes(cleanSpoken);
      });

      setPracticeResults((prev) => ({
        ...prev,
        [targetWord]: {
          success: isMatch,
          recognized: spoken
        }
      }));
      setIsPracticingMic(false);
      setPracticingWord(null);
    };

    recognition.onerror = (event) => {
      console.warn('Single word practice error:', event.error);
      setIsPracticingMic(false);
      setPracticingWord(null);
    };

    recognition.onend = () => {
      setIsPracticingMic(false);
      setPracticingWord(null);
    };

    singleWordRecognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (e) {
      setIsPracticingMic(false);
      setPracticingWord(null);
    }
  };

  if (!activeSegment) {
    return (
      <div className="studio-proof flex flex-col items-center justify-center gap-2 rounded border border-rule p-10 text-center">
        <Sparkles className="mb-1 h-8 w-8 text-muted" />
        <h3 className="font-display text-lg text-ink">Chưa chọn câu học</h3>
        <p className="text-sm text-muted">Chọn một câu từ danh sách phụ đề để bắt đầu luyện nói đuổi (Shadowing).</p>
      </div>
    );
  }

  const mispronouncedTokens = speechScore?.tokens
    ? speechScore.tokens.filter((t) => t.status === 'typo' || t.status === 'missing')
    : [];

  const allSentenceWords = activeSegment.text
    .split(/\s+/)
    .map((w) => w.replace(/^[.,!?;:"'„“”»«()]+|[.,!?;:"'„“”»«()]+$/g, ''))
    .filter(Boolean);

  const wordsToDisplay = showAllWordsGuide
    ? allSentenceWords.map((word) => {
        const existingToken = speechScore?.tokens?.find((t) => t.word.toLowerCase() === word.toLowerCase());
        return {
          word,
          status: existingToken ? existingToken.status : 'neutral',
          userInput: existingToken ? existingToken.userInput : null
        };
      })
    : mispronouncedTokens;

  return (
    <div className="flex flex-col gap-4 rounded border border-rule bg-paper-hi p-4 sm:p-5">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-rule pb-3">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded bg-paper-2 px-2.5 py-1 font-body text-xs font-medium text-ink-2">
            <Radio className="h-3.5 w-3.5 text-muted" />
            <span>Nói đuổi: Câu {segmentIndex + 1} / {totalSegments}</span>
          </span>
          <span className="font-body text-xs tabular-nums text-muted">
            {activeSegment.start.toFixed(1)}s - {activeSegment.end.toFixed(1)}s
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowGrammarModal(true)}
            className="studio-btn focus-ring"
            title="Xem phân tích ngữ pháp câu này"
          >
            <BookOpen className="h-3.5 w-3.5 text-muted" />
            <span>Ngữ pháp</span>
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={segmentIndex === 0}
              onClick={onPrevSegment}
              className="studio-btn focus-ring px-2"
              title="Câu trước"
              aria-label="Câu trước"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {segmentIndex === totalSegments - 1 && onCompleteLesson ? (
              <button
                type="button"
                onClick={() => onCompleteLesson()}
                className="studio-btn focus-ring"
                title="Hoàn thành bài học"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                <span>Hoàn thành bài</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={segmentIndex === totalSegments - 1}
                onClick={onNextSegment}
                className="studio-btn focus-ring px-2"
                title="Câu tiếp theo"
                aria-label="Câu tiếp theo"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Target Sentence Display */}
      <div className="flex flex-col gap-1.5 rounded bg-paper-2 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-muted">
          <span className="font-medium text-ink-2">Câu mẫu luyện nói:</span>
          <span className="flex items-center gap-1 text-[11px]">
            <kbd className="rounded border border-rule bg-paper-hi px-1 font-body text-[10px] text-ink-2">Tab</kbd>
            nghe lại
          </span>
        </div>
        <p className="font-display text-xl leading-snug tracking-tight text-ink sm:text-2xl">
          „{activeSegment.text}“
        </p>
      </div>

      {/* Clean 3-Step Interactive Shadowing Controls */}
      <ShadowingControls
        onReplaySegment={onReplaySegment}
        isRecording={isRecording}
        recordSeconds={recordSeconds}
        startRecording={() => { setSpeechScore(null); return startRecording(); }}
        stopRecording={handleStopRecording}
        audioUrl={audioUrl}
        isPlayingDual={isPlayingDual}
        handleDualPlayback={handleDualPlayback}
      />

      {/* Speech-to-Text Recognition Feedback & Overall Score */}
      {!isRecording && <button className="studio-btn" onClick={async () => {
        setSpeechScore(null);
        if (await startRecording()) onReplaySegment();
      }}>Ghi âm cùng câu mẫu · nên dùng tai nghe</button>}
      <RecordingCompare {...{username,videoId,language,audioBlob,recognizedText}} sentence={activeSegment.text}/>
      <ShadowingScoreCard
        recognizedText={recognizedText}
        speechScore={speechScore}
        targetSentence={activeSegment?.text}
        language={language}
      />

      {/* Word-by-Word Pronunciation Correction & Practice Drawer */}
      <WordPronunciationDrawer
        wordsToDisplay={wordsToDisplay}
        language={language}
        practiceResults={practiceResults}
        isPracticingMic={isPracticingMic}
        practicingWord={practicingWord}
        startPracticeWord={startPracticeWord}
        showAllWordsGuide={showAllWordsGuide}
        setShowAllWordsGuide={setShowAllWordsGuide}
        allSentenceWords={allSentenceWords}
        mispronouncedTokens={mispronouncedTokens}
      />

      {/* Hidden User Audio Player */}
      {audioUrl && (
        <audio ref={userAudioPlayerRef} src={audioUrl} className="hidden" preload="auto" />
      )}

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
