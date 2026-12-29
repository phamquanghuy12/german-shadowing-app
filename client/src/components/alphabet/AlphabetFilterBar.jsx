import React from 'react';
import { Flame, Star, Search, X, Target } from 'lucide-react';

export default function AlphabetFilterBar({
  activeFilter,
  setActiveFilter,
  daily5Progress = {},
  totalAlphabetCount = 0,
  safeHardLettersCount = 0,
  searchQuery,
  setSearchQuery
}) {
  const tabBase = 'focus-ring whitespace-nowrap px-3 py-2 text-xs font-medium transition-colors border-b-2 -mb-px inline-flex items-center gap-1.5';
  const tabActive = 'border-ink text-ink';
  const tabIdle = 'border-transparent text-muted hover:text-ink';

  return (
    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-6">
      {/* Flat hairline filter tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-rule">
        <button
          type="button"
          onClick={() => setActiveFilter('daily5')}
          className={`${tabBase} ${activeFilter === 'daily5' ? tabActive : tabIdle}`}
        >
          <Target className="w-3.5 h-3.5" />
          <span>5 Âm hôm nay</span>
          <span className={`tabular-nums text-[11px] ${
            daily5Progress.completedSoundIds?.length === 5 ? 'text-success' : 'text-muted'
          }`}>
            {daily5Progress.completedSoundIds?.length || 0}/5
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('all')}
          className={`${tabBase} ${activeFilter === 'all' ? tabActive : tabIdle}`}
        >
          <span>Tất cả</span>
          <span className="tabular-nums text-[11px] text-muted">({totalAlphabetCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('standard')}
          className={`${tabBase} ${activeFilter === 'standard' ? tabActive : tabIdle}`}
        >
          26 Chữ cái A-Z
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('umlaut')}
          className={`${tabBase} ${activeFilter === 'umlaut' ? tabActive : tabIdle}`}
        >
          Umlaute & Eszett (Ä, Ö, Ü, ß)
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('cluster')}
          className={`${tabBase} ${activeFilter === 'cluster' ? tabActive : tabIdle}`}
        >
          Cặp âm ghép (ei, ie, ch…)
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('difficult')}
          className={`${tabBase} ${activeFilter === 'difficult' ? tabActive : tabIdle}`}
        >
          <Flame className="w-3.5 h-3.5" />
          <span>Chữ khó</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('starred')}
          className={`${tabBase} ${activeFilter === 'starred' ? tabActive : tabIdle}`}
        >
          <Star className="w-3.5 h-3.5" />
          <span>Đã gắn sao</span>
          <span className="tabular-nums text-[11px] text-muted">({safeHardLettersCount})</span>
        </button>
      </div>

      {/* Search Box */}
      <div className="relative min-w-[220px]">
        <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Tìm chữ, IPA hoặc từ mẫu…"
          className="studio-input focus-ring w-full pl-9 pr-8 text-xs"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="focus-ring absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-card text-muted hover:text-ink transition-colors"
            title="Xóa tìm kiếm"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
