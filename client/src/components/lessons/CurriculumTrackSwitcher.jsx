import React from 'react';
import { Film, Radio } from 'lucide-react';

export default function CurriculumTrackSwitcher({
  activeTrack = 'nicos_weg',
  onChangeTrack,
  nicosCount = 80,
  easyGermanCount = 10
}) {
  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-rule">
      <button
        type="button"
        onClick={() => onChangeTrack('nicos_weg')}
        className={`-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-ring cursor-pointer ${
          activeTrack === 'nicos_weg'
            ? 'border-accent text-ink'
            : 'border-transparent text-muted hover:text-ink'
        }`}
      >
        <Film className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Nicos Weg (DW)</span>
        <span className="text-xs font-medium tabular-nums text-muted">
          {nicosCount} tập
        </span>
      </button>

      <button
        type="button"
        onClick={() => onChangeTrack('easy_german')}
        className={`-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-ring cursor-pointer ${
          activeTrack === 'easy_german'
            ? 'border-accent text-ink'
            : 'border-transparent text-muted hover:text-ink'
        }`}
      >
        <Radio className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Easy German (Slow German)</span>
        <span className="text-xs font-medium tabular-nums text-muted">
          {easyGermanCount} tập
        </span>
      </button>
    </div>
  );
}
