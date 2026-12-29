import { useEffect, useRef, useState } from 'react';
import { compareSentence } from '../../utils/textDiff';
import { readCoach, saveCoach, logScore, nextRate, errorRange } from '../../utils/coaching';

export function useAdaptive({
  username,
  currentVideo,
  activeSegment,
  activeSegmentIndex,
  studyMode,
  playbackSpeed,
  setPlaybackSpeed,
  playerRef,
  onAttempt,
  currentLanguage,
}) {
  const [enabled, setEnabled] = useState(() => readCoach(username, 'adaptive', true));
  const [range, setRange] = useState(null);
  const recent = useRef([]);
  useEffect(() => {
    recent.current = [];
    setRange(null);
  }, [currentVideo, studyMode, enabled]);
  useEffect(() => setRange(null), [activeSegmentIndex]);

  function submit(answer, score) {
    onAttempt(answer, score);
    const { tokens } = compareSentence(answer, activeSegment.text, { language: currentLanguage });
    const part = errorRange(activeSegment, tokens);
    const errors = tokens.filter((t) => t.status !== 'correct' && t.status !== 'extra').map((t) => t.word);
    logScore(username, studyMode, score, {
      videoId: currentVideo.videoId,
      position: activeSegmentIndex, rate: playbackSpeed,
      language: currentLanguage,
      title: currentVideo.title,
      errors,
    });
    if (!enabled) return;
    setRange(part);
    recent.current = [score, ...recent.current].slice(0, 3);
    const rate = nextRate(playbackSpeed, recent.current);
    if (rate !== playbackSpeed) {
      setPlaybackSpeed(rate);
      recent.current = [];
    }
    if (part && score < 80 && studyMode === 'dictation') playerRef.current?.playRange(part);
  }

  const controls = (
    <div className="rounded-card border border-rule p-3 bg-paper-hi text-sm space-y-2">
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          className="accent-accent"
          checked={enabled}
          onChange={(e) => {
            setEnabled(e.target.checked);
            saveCoach(username, 'adaptive', e.target.checked);
          }}
        />
        Nghe thích ứng · {playbackSpeed}×
      </label>
      {enabled && <p className="text-xs text-muted">Giảm tốc sau 2 lượt dưới 80%, tăng sau 3 lượt từ 95%.</p>}
      {enabled && range && (
        <button className="studio-btn whitespace-normal" onClick={() => playerRef.current?.playRange(range)}>
          Nghe đoạn quanh “{range.word}” (ước tính)
        </button>
      )}
    </div>
  );
  return { submit, controls };
}
