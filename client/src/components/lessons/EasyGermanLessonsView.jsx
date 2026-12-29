import React, { useState, useMemo } from 'react';
import { Play, Search, X } from 'lucide-react';
import { EASY_GERMAN_PLAYLIST } from '../../data/easyGermanPlaylist.js';
import LessonEpisodeCard from './LessonEpisodeCard';

export default function EasyGermanLessonsView({
  onSelectEpisode,
  completedVideoIds = [],
  practiceCounts = {},
  currentVideoId = null
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', label: `Tất cả (${EASY_GERMAN_PLAYLIST.totalEpisodes})` },
    { id: 'Giao tiếp cơ bản', label: 'Giao tiếp cơ bản' },
    { id: 'Từ vựng đời sống', label: 'Từ vựng đời sống' },
    { id: 'Phát âm & Bảng chữ cái', label: 'Phát âm' },
    { id: 'Động từ & Ngữ pháp', label: 'Động từ & Ngữ pháp' },
    { id: 'Đời sống & Mua sắm', label: 'Đời sống & Mua sắm' }
  ];

  const filteredEpisodes = useMemo(() => {
    let list = EASY_GERMAN_PLAYLIST.episodes;

    if (selectedCategory !== 'all') {
      list = list.filter((ep) => ep.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (ep) =>
          (ep.title && ep.title.toLowerCase().includes(q)) ||
          (ep.fullTitle && ep.fullTitle.toLowerCase().includes(q)) ||
          (ep.category && ep.category.toLowerCase().includes(q)) ||
          (ep.episodeNumber && ep.episodeNumber.toString() === q)
      );
    }

    return list;
  }, [selectedCategory, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Easy German Header Info */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-rule pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-paper-2 px-2 py-0.5 text-[11px] font-medium text-ink-2">
              Easy German A1
            </span>
            <h2 className="font-display font-normal tracking-tight text-ink text-xl sm:text-2xl">
              German A1: For Absolute Beginners (10 tập nền tảng)
            </h2>
          </div>
          <p className="text-sm text-muted max-w-2xl">
            Học tiếng Đức đời thực ngoài đường phố Berlin qua giọng nói chậm, phát âm rõ ràng và từ vựng hội thoại thiết yếu.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            const ep1 = EASY_GERMAN_PLAYLIST.episodes[0];
            if (ep1) onSelectEpisode(ep1);
          }}
          className="studio-btn-primary focus-ring shrink-0"
        >
          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          <span>Bắt đầu từ Tập 1</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo số tập hoặc chủ đề (VD: Introduce, Objects, Machen)…"
              className="studio-input focus-ring w-full pl-9 pr-9 text-xs text-ink"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded text-muted hover:text-ink transition-colors focus-ring cursor-pointer"
                aria-label="Xóa tìm kiếm"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="text-xs text-muted flex items-center gap-1.5 tabular-nums">
            Hiển thị <span className="font-medium text-ink">{filteredEpisodes.length}</span> / {EASY_GERMAN_PLAYLIST.episodes.length} tập
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-rule">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`-mb-px border-b-2 px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors focus-ring cursor-pointer ${
                  isActive
                    ? 'border-accent text-ink'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Episodes Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredEpisodes.map((ep) => {
          const isDone = completedVideoIds.includes(ep.videoId);
          const practiceCount = practiceCounts[ep.videoId] || (isDone ? 1 : 0);
          const isCurrent = currentVideoId === ep.videoId;

          return (
            <LessonEpisodeCard
              key={ep.id}
              ep={ep}
              isCompleted={isDone}
              practiceCount={practiceCount}
              isCurrent={isCurrent}
              onSelectEpisode={onSelectEpisode}
            />
          );
        })}
      </div>
    </div>
  );
}
