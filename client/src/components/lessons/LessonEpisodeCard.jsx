import React from 'react';
import { Play, CheckCircle2, ArrowRight } from 'lucide-react';

export default function LessonEpisodeCard({
  ep,
  isCompleted = false,
  practiceCount = 0,
  isCurrent = false,
  onSelectEpisode
}) {
  const statusLabel = isCompleted
    ? (practiceCount > 1 ? `Đã học (${practiceCount} lần)` : 'Đã học')
    : isCurrent
    ? 'Đang học'
    : null;

  return (
    <button
      type="button"
      onClick={() => onSelectEpisode && onSelectEpisode(ep)}
      className={`group flex w-full flex-col justify-between rounded border bg-paper-hi p-3 text-left transition-colors focus-ring cursor-pointer ${
        isCurrent
          ? 'border-ink'
          : isCompleted
          ? 'border-success-border hover:border-ink'
          : 'border-rule hover:border-ink'
      }`}
    >
      {/* Thumbnail Container */}
      <div className="relative aspect-video w-full rounded overflow-hidden bg-paper-2 mb-3">
        <img
          src={ep.thumbnail}
          alt={ep.title}
          className="w-full h-full object-cover"
          decoding="async"
          onError={(e) => {
            e.target.src = `https://img.youtube.com/vi/${ep.videoId}/0.jpg`;
          }}
        />

        <div className="absolute top-2 left-2 flex items-center gap-1">
          <span className="rounded bg-paper-hi px-2 py-0.5 text-[11px] font-medium tabular-nums text-ink">
            {ep.episodeNumber > 0 ? `Tập ${ep.episodeNumber}` : 'Special'}
          </span>
          {ep.category !== 'Bài học A1' && (
            <span className="rounded bg-paper-2 px-1.5 py-0.5 text-[10px] font-medium text-ink-2">
              {ep.category}
            </span>
          )}
        </div>

        {statusLabel && (
          <div
            className={`absolute top-2 right-2 flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-medium ${
              isCompleted
                ? 'bg-success-bg text-success border border-success-border'
                : 'bg-accent-soft text-ink border border-accent'
            }`}
          >
            {isCompleted && <CheckCircle2 className="w-3 h-3" aria-hidden="true" />}
            <span>{statusLabel}</span>
          </div>
        )}

        <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded bg-paper-hi px-2 py-0.5 text-[11px] font-medium tabular-nums text-ink-2">
          <Play className="w-3 h-3" aria-hidden="true" />
          <span>{ep.sentenceCount} câu</span>
        </div>
      </div>

      {/* Title & Description */}
      <div className="flex flex-1 flex-col justify-between gap-2">
        <div>
          <h3 className="font-display font-normal tracking-tight text-ink text-base line-clamp-2 leading-snug">
            {ep.title}
          </h3>
          <p className="mt-0.5 text-xs text-muted line-clamp-1">
            DW Deutsch lernen, A1
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-rule pt-2 text-xs">
          <span className="text-muted tabular-nums">
            {ep.sentenceCount} câu đàm thoại
          </span>
          <span
            className={`flex items-center gap-1 font-medium transition-colors ${
              isCompleted ? 'text-success' : 'text-ink-2 group-hover:text-ink'
            }`}
          >
            {isCompleted ? 'Luyện lại' : isCurrent ? 'Học tiếp' : 'Học tập này'}
            <ArrowRight
              className="w-3 h-3 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </button>
  );
}
