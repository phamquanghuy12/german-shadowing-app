import React from 'react';
import { Star, CheckCircle2, Volume2, Target } from 'lucide-react';

export default function LetterCard({
  item,
  idx,
  isStarred = false,
  isFeaturedToday = false,
  isCompletedToday = false,
  isCurrentlyPlaying = false,
  activeFilter = 'daily5',
  playingAudioId,
  onSelect,
  onToggleStar,
  onToggleSoundCompleted,
  onPlayLetter
}) {
  const tileState = isCurrentlyPlaying
    ? 'border-accent bg-accent-soft'
    : isFeaturedToday && activeFilter === 'daily5'
      ? isCompletedToday
        ? 'border-success-border bg-success-bg'
        : 'border-accent bg-accent-soft'
      : 'bg-paper-hi border-rule hover:border-ink';

  const isPlayingAudio = playingAudioId === item.id || playingAudioId === `phonics_${item.id}`;

  return (
    <div
      onClick={() => onSelect && onSelect(item)}
      className={`group relative rounded-card p-4 transition-colors duration-200 cursor-pointer border flex flex-col justify-between ${tileState}`}
    >
      {/* Top Row: Difficulty Tag, Featured badge & Star */}
      <div className="flex items-start justify-between gap-1 mb-2">
        <div className="flex items-center gap-1 flex-wrap">
          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-sm truncate ${
            item.isDifficult
              ? 'bg-warning-bg text-warning'
              : 'bg-paper-2 text-muted'
          }`}>
            {item.category === 'umlaut' ? 'Umlaut' : item.category === 'cluster' ? 'Cụm âm' : item.name}
          </span>

          {isFeaturedToday && (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-sm bg-accent text-accent-ink">
              <Target className="w-2.5 h-2.5" />
              <span>Tiêu điểm</span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => onToggleStar && onToggleStar(e, item.id)}
          className={`focus-ring p-1 rounded-sm transition-colors cursor-pointer ${
            isStarred
              ? 'text-accent'
              : 'text-muted hover:text-ink'
          }`}
          title={isStarred ? 'Bỏ đánh dấu chữ khó' : 'Đánh dấu cần ôn tập'}
        >
          <Star className={`w-4 h-4 ${isStarred ? 'fill-accent text-accent' : ''}`} />
        </button>
      </div>

      {/* Big Letter Specimen */}
      <div className="text-center my-1">
        <div className="font-display font-normal tracking-tight text-ink text-4xl transition-colors">
          {item.letter}
        </div>
        <div className="font-body text-xs font-medium text-ink-2 mt-0.5 tabular-nums">
          {item.ipa}
        </div>
        <div className="text-[11px] text-muted truncate mt-0.5">
          ({item.viApprox})
        </div>
      </div>

      {/* Bottom Quick Play Button & Check-off Toggle */}
      <div className="mt-3 pt-2.5 border-t border-rule flex items-center justify-between gap-2">
        {isFeaturedToday ? (
          <button
            type="button"
            onClick={(e) => onToggleSoundCompleted && onToggleSoundCompleted(e, item.id)}
            className={`focus-ring px-2 py-1 rounded-sm text-[10px] font-medium inline-flex items-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
              isCompletedToday
                ? 'bg-success-bg text-success'
                : 'bg-paper-2 hover:bg-paper-3 text-ink-2'
            }`}
            title={isCompletedToday ? 'Đã hoàn thành âm này hôm nay' : 'Đánh dấu hoàn thành'}
          >
            <CheckCircle2 className="w-3 h-3" />
            <span>{isCompletedToday ? 'Đã ôn' : 'Đánh dấu ôn'}</span>
          </button>
        ) : (
          <div className="text-[10px] text-muted truncate max-w-[85px]">
            {item.examples?.[0]?.de || ''}
          </div>
        )}

        <button
          type="button"
          onClick={(e) => onPlayLetter && onPlayLetter(e, item)}
          className={`focus-ring w-7 h-7 rounded-sm flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
            isPlayingAudio
              ? 'bg-ink text-paper-hi'
              : 'bg-paper-2 hover:bg-paper-3 text-ink-2'
          }`}
          title="Nghe âm vị tự nhiên khi ghép từ (Bấm vào thẻ để nghe cả tên chữ cái đánh vần)"
        >
          <Volume2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
