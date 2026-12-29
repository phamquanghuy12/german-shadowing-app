import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function LessonLevelSelector({
  levels = [],
  activeLevel,
  onSelectLevel
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {levels.map((lvl) => {
        const isActive = activeLevel === lvl.id;
        return (
          <button
            key={lvl.id}
            type="button"
            onClick={() => onSelectLevel && onSelectLevel(lvl.id)}
            className={`group flex flex-col justify-between gap-3 rounded border p-4 text-left transition-colors focus-ring cursor-pointer ${
              isActive
                ? 'border-ink bg-paper-hi'
                : 'border-rule bg-paper-hi hover:border-ink'
            }`}
          >
            <div className="space-y-1 w-full">
              <div className="flex items-start justify-between gap-2">
                <span className="font-display font-normal tracking-tight text-ink text-lg leading-tight">
                  {lvl.title}
                </span>
                <span
                  className={`shrink-0 rounded px-2 py-0.5 text-[11px] font-medium ${
                    isActive
                      ? 'bg-accent-soft text-ink'
                      : 'bg-paper-2 text-ink-2'
                  }`}
                >
                  {lvl.badge}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted font-medium">
                <span>{lvl.lang}</span>
                <span>,</span>
                <span>{lvl.subtitle}</span>
              </div>
              <p className="text-xs text-ink-2 line-clamp-1 pt-0.5">
                {lvl.desc}
              </p>
            </div>

            <div className="flex w-full items-center justify-between border-t border-rule pt-2 text-xs">
              <span className="text-muted font-medium tabular-nums">{lvl.episodesCount}</span>
              <span
                className={`flex items-center gap-1 font-medium transition-colors ${
                  isActive ? 'text-ink' : 'text-muted group-hover:text-ink'
                }`}
              >
                {isActive ? 'Đang chọn' : 'Xem bài'}
                <ArrowRight
                  className="w-3 h-3 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
