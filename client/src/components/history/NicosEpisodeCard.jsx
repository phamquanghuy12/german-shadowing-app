import React from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export default function NicosEpisodeCard({
  ep,
  studied,
  onStartEpisode
}) {
  const isCompleted = studied && (studied.completedCount >= (studied.totalSentences || 1));
  const progressPct = studied && ep.sentenceCount > 0
    ? Math.min(100, Math.round(((studied.completedCount || 0) / ep.sentenceCount) * 100))
    : 0;

  return (
    <button
      type="button"
      onClick={() => onStartEpisode && onStartEpisode(ep)}
      className={`group flex w-full flex-col justify-between rounded border bg-paper-hi p-3 text-left transition-colors focus-ring cursor-pointer ${
        isCompleted
          ? 'border-success-border hover:border-ink'
          : 'border-rule hover:border-ink'
      }`}
    >
      <div className="space-y-2.5 w-full">
        {/* Thumbnail & Badges */}
        <div className="relative aspect-video w-full rounded overflow-hidden bg-paper-2">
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

          {isCompleted && (
            <div className="absolute top-2 right-2 flex items-center gap-1 rounded border border-success-border bg-success-bg px-2 py-0.5 text-[10px] font-medium text-success">
              <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
              <span>{studied?.practiceCount > 1 ? `Đã học (${studied.practiceCount} lần)` : 'Đã học'}</span>
            </div>
          )}

          <div className="absolute bottom-2 left-2 rounded bg-paper-hi px-2 py-0.5 text-[11px] font-medium tabular-nums text-ink-2">
            {ep.sentenceCount} câu
          </div>
        </div>

        {/* Titles */}
        <div>
          <h3 className="font-display font-normal tracking-tight text-ink text-base line-clamp-1">
            {ep.title}
          </h3>
          <p className="mt-0.5 text-xs text-muted line-clamp-1">
            DW Deutsch lernen, A1
          </p>
        </div>

        {/* Progress Bar if practiced */}
        {studied && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-muted">
              <span className="tabular-nums">Đã học {studied.completedCount || 0} / {ep.sentenceCount} câu</span>
              <span className="font-medium tabular-nums text-ink">{progressPct}%</span>
            </div>
            <div className="w-full h-1.5 bg-paper-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Footer */}
      <div className="mt-2 flex items-center justify-between border-t border-rule pt-2 text-xs">
        <span className="text-muted tabular-nums">
          {ep.sentenceCount} câu đàm thoại
        </span>
        <span className="flex items-center gap-1 font-medium text-ink-2 transition-colors group-hover:text-ink">
          {studied ? 'Học tiếp' : 'Học ngay'}
          <ArrowRight
            className="w-3 h-3 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </span>
      </div>
    </button>
  );
}
