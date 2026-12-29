import React, { useState, useMemo } from 'react';
import {
  BookOpen, Play, Search, Sparkles, CheckCircle2,
  Layers, GraduationCap, ArrowRight, ChevronRight, Film, Radio, X
} from 'lucide-react';
import { NICOS_WEG_PLAYLIST } from '../../data/nicosWegPlaylist.js';
import { EASY_GERMAN_PLAYLIST } from '../../data/easyGermanPlaylist.js';

export default function PlaylistView({
  initialPlaylist = 'nicos_weg',
  onSelectEpisode,
  completedVideoIds = [],
  practiceCounts = {},
  currentVideoId = null,
  onBackToStudio
}) {
  const [selectedCurriculum, setSelectedCurriculum] = useState(initialPlaylist || 'nicos_weg');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  const isEasyGerman = selectedCurriculum === 'easy_german';
  const activePlaylist = isEasyGerman ? EASY_GERMAN_PLAYLIST : NICOS_WEG_PLAYLIST;

  const nicosFilterOptions = [
    { id: 'all', label: 'Tất cả (80)', min: 0, max: 999 },
    { id: 'part1', label: 'Tập 1 - 20 (Khởi đầu)', min: 1, max: 20 },
    { id: 'part2', label: 'Tập 21 - 40 (Đời sống)', min: 21, max: 40 },
    { id: 'part3', label: 'Tập 41 - 60 (Giao tiếp & Mua sắm)', min: 41, max: 60 },
    { id: 'part4', label: 'Tập 61 - 76 (Xã hội & Gia đình)', min: 61, max: 76 },
    { id: 'special', label: 'Đặc biệt & Bài hát', special: true }
  ];

  const easyGermanFilterOptions = [
    { id: 'all', label: `Tất cả (${EASY_GERMAN_PLAYLIST.totalEpisodes})` },
    { id: 'Giao tiếp cơ bản', label: 'Giao tiếp cơ bản' },
    { id: 'Từ vựng đời sống', label: 'Từ vựng đời sống' },
    { id: 'Phát âm & Bảng chữ cái', label: 'Phát âm' },
    { id: 'Động từ & Ngữ pháp', label: 'Động từ & Ngữ pháp' },
    { id: 'Đời sống & Mua sắm', label: 'Đời sống & Mua sắm' }
  ];

  const filterOptions = isEasyGerman ? easyGermanFilterOptions : nicosFilterOptions;

  const filteredEpisodes = useMemo(() => {
    return activePlaylist.episodes.filter(ep => {
      // Search query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchTitle = ep.title.toLowerCase().includes(query);
        const matchFull = ep.fullTitle.toLowerCase().includes(query);
        const matchNum = `tập ${ep.episodeNumber}`.includes(query) || `${ep.episodeNumber}` === query;
        if (!matchTitle && !matchFull && !matchNum) return false;
      }

      // Range/category filter
      if (selectedFilter === 'all') return true;

      if (isEasyGerman) {
        return ep.category === selectedFilter;
      }

      if (selectedFilter === 'special') {
        return ep.category !== 'Bài học A1' || ep.episodeNumber === 0;
      }

      const activeOpt = nicosFilterOptions.find(f => f.id === selectedFilter);
      if (activeOpt && activeOpt.min !== undefined) {
        return ep.episodeNumber >= activeOpt.min && ep.episodeNumber <= activeOpt.max && ep.category === 'Bài học A1';
      }

      return true;
    });
  }, [activePlaylist, searchQuery, selectedFilter, isEasyGerman]);

  const tracks = [
    { id: 'nicos_weg', label: 'Nicos Weg (DW)', count: '80 tập', Icon: Film },
    { id: 'easy_german', label: 'Easy German (A1)', count: '10 tập', Icon: Radio }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">

      {/* Curriculum Switcher Tabs on Top */}
      <div className="flex flex-wrap items-center gap-1 border-b border-rule">
        <button
          type="button"
          onClick={() => { setSelectedCurriculum('nicos_weg'); setSelectedFilter('all'); }}
          className={`-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-ring cursor-pointer ${
            !isEasyGerman
              ? 'border-accent text-ink'
              : 'border-transparent text-muted hover:text-ink'
          }`}
        >
          <Film className="w-4 h-4" aria-hidden="true" />
          <span>Nicos Weg (DW)</span>
          <span className="text-xs font-medium tabular-nums text-muted">80 tập</span>
        </button>

        <button
          type="button"
          onClick={() => { setSelectedCurriculum('easy_german'); setSelectedFilter('all'); }}
          className={`-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-ring cursor-pointer ${
            isEasyGerman
              ? 'border-accent text-ink'
              : 'border-transparent text-muted hover:text-ink'
          }`}
        >
          <Radio className="w-4 h-4" aria-hidden="true" />
          <span>Easy German (A1)</span>
          <span className="text-xs font-medium tabular-nums text-muted">10 tập</span>
        </button>
      </div>

      {/* Editorial Header */}
      <header className="studio-proof border-b border-rule px-4 sm:px-6 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded bg-paper-hi px-2 py-0.5 text-[11px] font-medium text-ink-2">
                <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                {isEasyGerman ? 'Easy German A1 đường phố' : 'Giáo trình DW A1 chính thức'}
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-paper-hi px-2 py-0.5 text-[11px] font-medium text-ink-2">
                DE, Tiếng Đức chuẩn
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-paper-hi px-2 py-0.5 text-[11px] font-medium text-ink-2">
                <CheckCircle2 className="w-3 h-3 text-success" aria-hidden="true" />
                100% Không bao giờ lỗi
              </span>
            </div>

            <h1 className="font-display font-normal tracking-tight text-ink text-3xl sm:text-4xl leading-tight">
              {isEasyGerman ? 'Easy German: German A1' : 'Nicos Weg: Einfach Deutsch lernen'}
            </h1>
            <p className="text-sm text-ink-2 leading-relaxed">
              {isEasyGerman
                ? 'Trọn bộ 10 bài học tiếng Đức giao tiếp A1 thực tế ngoài đường phố Berlin từ kênh Easy German. Giọng nói chậm, phát âm rõ ràng, đi kèm kịch bản đối soát từng câu.'
                : 'Trọn bộ 76 tập phim học tiếng Đức trình độ A1 của Deutsche Welle. Toàn bộ các tập đã được tích hợp sẵn phụ đề chuẩn từng giây, chia câu tự động và hỗ trợ dịch từ vựng, luyện nghe & chép chính tả ngay lập tức!'}
            </p>

            {/* Quick Stats */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span><strong className="font-medium text-ink tabular-nums">{activePlaylist.totalEpisodes}</strong> tập đầy đủ</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span><strong className="font-medium text-ink tabular-nums">{activePlaylist.totalSentences.toLocaleString()}</strong> câu thực hành</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                <span><strong className="font-medium text-ink tabular-nums">{completedVideoIds.length}</strong> tập đã học</span>
              </span>
            </div>
          </div>

          {/* Quick Action Button */}
          <div className="shrink-0 flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button
              type="button"
              onClick={() => {
                const firstEp = activePlaylist.episodes[0];
                if (firstEp) onSelectEpisode(firstEp);
              }}
              className="studio-btn-primary focus-ring"
            >
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>{isEasyGerman ? 'Học từ Tập 1' : 'Học từ Tập 1: Hallo!'}</span>
            </button>
            {onBackToStudio && (
              <button
                type="button"
                onClick={onBackToStudio}
                className="studio-btn focus-ring"
              >
                <span>Về phòng luyện tập</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Filter and Search Bar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên bài hoặc số tập (VD: Hallo, Tập 5, Essen)…"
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

          <div className="text-xs text-muted font-medium text-right tabular-nums">
            Hiển thị <span className="font-medium text-ink">{filteredEpisodes.length}</span> / {NICOS_WEG_PLAYLIST.episodes.length} tập
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-rule">
          {filterOptions.map(opt => {
            const isActive = selectedFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedFilter(opt.id)}
                className={`-mb-px border-b-2 px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors focus-ring cursor-pointer ${
                  isActive
                    ? 'border-accent text-ink'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Episodes Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredEpisodes.map((ep) => {
          const isCompleted = completedVideoIds.includes(ep.videoId);
          const isCurrent = currentVideoId === ep.videoId;
          const statusLabel = isCompleted
            ? ((practiceCounts[ep.videoId] || 1) > 1
              ? `Đã học (${practiceCounts[ep.videoId]} lần)`
              : 'Đã học')
            : isCurrent
            ? 'Đang học'
            : null;

          return (
            <button
              type="button"
              key={ep.id}
              onClick={() => onSelectEpisode(ep)}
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
                    // Fallback to default thumbnail if needed
                    e.target.src = `https://img.youtube.com/vi/${ep.videoId}/0.jpg`;
                  }}
                />

                {/* Badge top-left: Episode Number */}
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

                {/* Badge top-right: Status */}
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

                {/* Bottom info on thumbnail */}
                <div className="absolute bottom-2 left-2 rounded bg-paper-hi px-2 py-0.5 text-[11px] font-medium tabular-nums text-ink-2">
                  {ep.sentenceCount} câu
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

                {/* Bottom Action */}
                <div className="flex items-center justify-between border-t border-rule pt-2 text-xs">
                  <span className="text-muted tabular-nums">
                    {ep.sentenceCount} câu đàm thoại
                  </span>
                  <span
                    className={`flex items-center gap-1 font-medium transition-colors ${
                      isCompleted ? 'text-success' : 'text-ink-2 group-hover:text-ink'
                    }`}
                  >
                    {isCompleted ? 'Luyện lại' : isCurrent ? 'Học tiếp' : 'Luyện tập'}
                    <ArrowRight
                      className="w-3 h-3 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {filteredEpisodes.length === 0 && (
        <div className="space-y-3 rounded border border-rule bg-paper-2 p-12 text-center">
          <BookOpen className="w-8 h-8 text-muted mx-auto" aria-hidden="true" />
          <h3 className="font-display font-normal tracking-tight text-ink text-lg">Không tìm thấy tập nào</h3>
          <p className="text-sm text-muted max-w-sm mx-auto">
            Không có tập phim nào khớp với từ khóa "{searchQuery}". Bạn hãy thử tìm với từ khác hoặc xóa bộ lọc.
          </p>
          <button
            type="button"
            onClick={() => { setSearchQuery(''); setSelectedFilter('all'); }}
            className="studio-btn focus-ring"
          >
            Xóa bộ lọc
          </button>
        </div>
      )}
    </div>
  );
}
