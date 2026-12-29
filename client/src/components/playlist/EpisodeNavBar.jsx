import React from 'react';
import { ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';
import { getEpisodeByVideoId, getCurriculumByVideoId } from '../../data/curriculumRegistry.js';

export default function EpisodeNavBar({
  currentVideoId,
  onSelectEpisode,
  onOpenPlaylistView
}) {
  const currentEp = getEpisodeByVideoId(currentVideoId);
  if (!currentEp) return null;

  const curriculum = getCurriculumByVideoId(currentVideoId);
  const playlist = curriculum?.playlist;
  const episodes = playlist?.episodes || [];

  // Find index in episodes list
  const currentIndex = episodes.findIndex(e => e.videoId === currentVideoId);
  const prevEp = currentIndex > 0 ? episodes[currentIndex - 1] : null;
  const nextEp = currentIndex >= 0 && currentIndex < episodes.length - 1
    ? episodes[currentIndex + 1]
    : null;

  const curriculumBadge = curriculum?.id === 'easy_german' ? 'Easy German' : 'Nicos Weg';

  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-rule bg-paper-2 px-3 py-1.5 text-xs">
      {/* Left: Previous Episode Button */}
      <button
        type="button"
        disabled={!prevEp}
        onClick={() => prevEp && onSelectEpisode(prevEp)}
        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium text-ink-2 whitespace-nowrap transition-colors hover:bg-paper-hi hover:text-ink focus-ring cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
        title={prevEp ? `Tập trước: ${prevEp.title}` : 'Đang ở tập đầu tiên'}
      >
        <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Tập trước</span>
      </button>

      {/* Middle: Current Episode Badge & Title */}
      <div className="flex items-center gap-2 max-w-[200px] sm:max-w-md truncate">
        <span className="shrink-0 rounded bg-paper-hi px-2 py-0.5 text-[11px] font-medium text-ink-2 tabular-nums">
          {curriculumBadge}, {currentEp.episodeNumber > 0 ? `Tập ${currentEp.episodeNumber}` : 'Special'}
        </span>
        <span className="font-medium text-ink truncate text-xs" title={currentEp.title}>
          {currentEp.title}
        </span>
        <button
          type="button"
          onClick={() => onOpenPlaylistView && onOpenPlaylistView(curriculum?.id)}
          className="ml-1 shrink-0 inline-flex items-center gap-1 text-[11px] font-medium text-ink-2 hover:text-ink whitespace-nowrap underline underline-offset-2 transition-colors focus-ring cursor-pointer"
          title="Xem kho bài học"
        >
          <BookOpen className="w-3 h-3" aria-hidden="true" />
          <span className="hidden md:inline">Kho bài học</span>
        </button>
      </div>

      {/* Right: Next Episode Button */}
      <button
        type="button"
        disabled={!nextEp}
        onClick={() => nextEp && onSelectEpisode(nextEp)}
        className="inline-flex items-center gap-1 rounded border border-rule bg-paper-hi px-2.5 py-1.5 text-xs font-medium text-ink whitespace-nowrap transition-colors hover:border-ink focus-ring cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        title={nextEp ? `Tập tiếp theo: ${nextEp.title}` : 'Đã là tập cuối cùng'}
      >
        <span className="hidden sm:inline">Tập tiếp</span>
        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
