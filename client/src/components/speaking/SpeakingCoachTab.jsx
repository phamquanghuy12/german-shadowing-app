import { logScore } from '../../utils/coaching';
import { recordAttempt } from '../../utils/mistakes';
import React, { useState, useEffect, useMemo } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  Volume1,
  ArrowLeft,
  CheckCircle2,
  Award,
  Tv,
  PenLine
} from 'lucide-react';
import {
  GERMAN_SPEAKING_DRILLS,
  analyzeSpeechPhonetics
} from '../../utils/speakingCoachEngine';
import { useShadowingRecorder } from '../../hooks/useShadowingRecorder';
import { speakWord } from '../../utils/pronunciationGuide';
import SpeakingWordModal from './SpeakingWordModal';
import SpeakingResultSection from './SpeakingResultSection';

export default function SpeakingCoachTab({
  currentVideo,
  currentUser,
  onBackToStudio,
  onRecordSpeakingReward
}) {
  const [activeCategoryId, setActiveCategoryId] = useState('umlaute');
  const [selectedSentenceIndex, setSelectedSentenceIndex] = useState(0);
  const [customText, setCustomText] = useState('');
  const [diagnosticResult, setDiagnosticResult] = useState(null);
  const [selectedWordEval, setSelectedWordEval] = useState(null);

  const {
    isRecording,
    recordSeconds,
    recognizedText,
    startRecording,
    stopRecording,
    resetAudio
  } = useShadowingRecorder('de',currentUser?.username);

  // Build active sentence list based on category
  const activeSentences = useMemo(() => {
    if (activeCategoryId === 'custom') {
      return customText.trim()
        ? [{ id: 'custom-1', de: customText.trim(), vi: 'Câu tùy chọn của bạn', focus: 'Tự luyện phát âm' }]
        : [];
    }
    if (activeCategoryId === 'synced_video' && currentVideo?.segments?.length > 0) {
      return currentVideo.segments.slice(0, 20).map((s, idx) => ({
        id: `video-${idx}`,
        de: s.text,
        vi: s.vi || `Câu số ${idx + 1} từ ${currentVideo.title || 'bài học hiện tại'}`,
        focus: 'Theo nhịp bài học DW'
      }));
    }
    const cat = GERMAN_SPEAKING_DRILLS.find((c) => c.categoryId === activeCategoryId);
    return cat ? cat.sentences : GERMAN_SPEAKING_DRILLS[0].sentences;
  }, [activeCategoryId, customText, currentVideo]);

  const currentSentence = activeSentences[selectedSentenceIndex] || activeSentences[0];

  // Reset when sentence changes
  useEffect(() => {
    resetAudio();
    setDiagnosticResult(null);
  }, [selectedSentenceIndex, activeCategoryId, resetAudio]);

  const handleSpeak = (speed = 0.85) => {
    if (currentSentence?.de) {
      speakWord(currentSentence.de, 'de', speed);
    }
  };

  const handleStopAndEvaluate = () => {
    stopRecording((spoken) => {
      const target = currentSentence?.de || '';
      const textToEval = (spoken || recognizedText || '').trim();
      const result = analyzeSpeechPhonetics(target, textToEval);
      setDiagnosticResult(result);
      if (textToEval) logScore(currentUser?.username, 'pronunciation', result.score);
      if (textToEval) recordAttempt(currentUser?.username, {
        expected: target, answer: textToEval, score: result.score, title: 'Luyện nói', language: 'de'
      });

      if (onRecordSpeakingReward) {
        onRecordSpeakingReward({
          score: result.score,
          targetText: target,
          spokenText: textToEval
        });
      }
    });
  };

  const handleSelfValidate = () => {
    if (!currentSentence?.de) return;
    const result = analyzeSpeechPhonetics(currentSentence.de, currentSentence.de);
    setDiagnosticResult({ ...result, score: 92, generalTip: 'Tự xác nhận phát âm to, rõ ràng và chuẩn xác!' });
    if (onRecordSpeakingReward) {
      onRecordSpeakingReward({
        score: 92,
        targetText: currentSentence.de,
        spokenText: currentSentence.de
      });
    }
  };

  const handleNextSentence = () => {
    if (selectedSentenceIndex < activeSentences.length - 1) {
      setSelectedSentenceIndex(prev => prev + 1);
    } else {
      setSelectedSentenceIndex(0);
    }
  };

  const categoryTabClass = (isActive) =>
    `-mb-px flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 font-body text-xs font-medium transition-colors ${
      isActive
        ? 'border-accent text-ink'
        : 'border-transparent text-muted hover:text-ink'
    }`;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 pb-16">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToStudio}
            className="studio-btn-ghost focus-ring px-2"
            title="Quay lại Studio"
            aria-label="Quay lại Studio"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl tracking-tight text-ink">
                AI Huấn luyện Phát âm chuyên sâu
              </h1>
              <span className="rounded bg-paper-2 px-2 py-0.5 font-body text-[10px] font-medium text-muted">
                Coach
              </span>
            </div>
            <p className="text-xs text-muted">
              Phân tích từng âm vị, phát hiện thiếu Umlaut (Ö/Ä/Ü) và hướng dẫn khẩu hình chuẩn Đức
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-ink-2">
          <Award className="h-4 w-4 shrink-0 text-muted" />
          <span>Điểm ≥90% nhận huy hiệu “Giọng nói bản xứ”</span>
        </div>
      </div>

      {/* Drill Categories selector */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-rule">
        {GERMAN_SPEAKING_DRILLS.map((cat) => (
          <button
            key={cat.categoryId}
            type="button"
            onClick={() => {
              setActiveCategoryId(cat.categoryId);
              setSelectedSentenceIndex(0);
            }}
            className={`focus-ring ${categoryTabClass(activeCategoryId === cat.categoryId)}`}
          >
            <span>{cat.categoryTitle}</span>
          </button>
        ))}

        {currentVideo?.segments?.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setActiveCategoryId('synced_video');
              setSelectedSentenceIndex(0);
            }}
            className={`focus-ring ${categoryTabClass(activeCategoryId === 'synced_video')}`}
          >
            <Tv className="h-3.5 w-3.5" />
            <span>Từ video đang học ({currentVideo.segments.length})</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setActiveCategoryId('custom');
            setSelectedSentenceIndex(0);
          }}
          className={`focus-ring ${categoryTabClass(activeCategoryId === 'custom')}`}
        >
          <PenLine className="h-3.5 w-3.5" />
          <span>Tự nhập câu</span>
        </button>
      </div>

      {/* Custom Sentence Input Form */}
      {activeCategoryId === 'custom' && (
        <div className="flex flex-col gap-2.5 rounded bg-paper-2 p-4">
          <label className="text-xs font-medium text-ink" htmlFor="speaking-custom-text">
            Nhập câu tiếng Đức bạn muốn luyện:
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="speaking-custom-text"
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="VD: Entschuldigung, wie spät ist es?…"
              className="studio-input min-w-0 flex-1 text-xs"
            />
            <button
              type="button"
              disabled={!customText.trim()}
              onClick={() => setSelectedSentenceIndex(0)}
              className="studio-btn focus-ring"
            >
              Luyện câu này
            </button>
          </div>
        </div>
      )}

      {/* Main Practice */}
      {currentSentence && (
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded bg-paper-2 px-2.5 py-1 font-body text-xs font-medium tabular-nums text-ink-2">
              Câu {selectedSentenceIndex + 1} / {activeSentences.length}
            </span>
            {currentSentence.focus && (
              <span className="rounded bg-paper-2 px-2.5 py-1 text-xs text-muted">
                Trọng tâm: {currentSentence.focus}
              </span>
            )}
          </div>

          {/* Sentence Display & Translation */}
          <div className="flex flex-col gap-1.5">
            <div className="font-display text-2xl leading-snug tracking-tight text-ink sm:text-3xl">
              {currentSentence.de}
            </div>
            <p className="font-body text-sm italic text-muted">
              „{currentSentence.vi}“
            </p>
          </div>

          {/* Audio Reference Buttons */}
          <div className="flex flex-wrap items-center gap-2 border-t border-rule pt-4">
            <button
              type="button"
              onClick={() => handleSpeak(0.85)}
              className="studio-btn focus-ring"
            >
              <Volume2 className="h-4 w-4 text-muted" />
              <span>Nghe mẫu chuẩn (1.0x)</span>
            </button>
            <button
              type="button"
              onClick={() => handleSpeak(0.65)}
              className="studio-btn focus-ring"
            >
              <Volume1 className="h-4 w-4 text-muted" />
              <span>Nghe chậm (0.75x)</span>
            </button>
          </div>

          {/* Interactive Recording Area */}
          <div className="flex flex-col items-center justify-center gap-4 border-t border-rule py-6">
            {!isRecording ? (
              <div className="flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={startRecording}
                  className="studio-btn-primary focus-ring h-16 w-16 rounded-full p-0"
                  title="Nhấn để bắt đầu ghi âm phát âm của bạn"
                  aria-label="Bắt đầu ghi âm phát âm"
                >
                  <Mic className="h-7 w-7" />
                </button>
                <div className="text-center">
                  <span className="block text-xs font-medium text-ink">
                    Nhấn vào micro để đọc to câu trên
                  </span>
                  <span className="text-[11px] text-muted">
                    AI sẽ phân tích từng từ và chỉ ra âm sai
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex w-full flex-col items-center gap-3">
                <div className="flex items-center gap-2 text-xs font-medium text-error">
                  <span className="h-2.5 w-2.5 rounded-full bg-error motion-safe:animate-pulse" />
                  <span className="tabular-nums">Đang lắng nghe… ({recordSeconds}s)</span>
                </div>
                {recognizedText && (
                  <div className="w-full max-w-lg rounded bg-paper-2 p-3 text-center text-xs text-ink">
                    <span className="mb-1 block text-[11px] text-muted">Văn bản nhận diện:</span>
                    <span className="font-medium text-ink">„{recognizedText}“</span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleStopAndEvaluate}
                  className="studio-btn-primary focus-ring"
                >
                  <MicOff className="h-4 w-4" />
                  <span>Dừng & Chẩn đoán âm vị</span>
                </button>
              </div>
            )}

            {/* Self-validation fallback button */}
            {!isRecording && !diagnosticResult && (
              <button
                type="button"
                onClick={handleSelfValidate}
                className="focus-ring mt-1 flex items-center gap-1.5 rounded text-[11px] text-muted transition-colors hover:text-ink"
                title="Bấm nếu trình duyệt không hỗ trợ Web Speech API để vẫn nhận thưởng điểm và XP"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Tôi đã tự đọc to chuẩn câu này (Nhận thưởng)</span>
              </button>
            )}
          </div>

          {/* Diagnostic Result Section */}
          <SpeakingResultSection
            diagnosticResult={diagnosticResult}
            onSelectWord={setSelectedWordEval}
            onRetry={() => {
              setDiagnosticResult(null);
              resetAudio();
            }}
            onNextSentence={handleNextSentence}
          />
        </div>
      )}

      {/* Word Detail & Mouth Posture Modal */}
      {selectedWordEval && (
        <SpeakingWordModal
          wordEval={selectedWordEval}
          onClose={() => setSelectedWordEval(null)}
        />
      )}
    </div>
  );
}
