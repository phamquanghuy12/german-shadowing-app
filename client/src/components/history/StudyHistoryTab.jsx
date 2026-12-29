import React, { useState, useMemo } from 'react';
import {
  History,
  BookOpen,
  ArrowLeft,
  Search,
  GraduationCap,
  Layers,
  ArrowRight,
  X
} from 'lucide-react';
import { NICOS_WEG_PLAYLIST } from '../../data/nicosWegPlaylist.js';
import HistoryStatsOverview from './HistoryStatsOverview';
import HistoryItemCard from './HistoryItemCard';
import NicosEpisodeCard from './NicosEpisodeCard';

export default function StudyHistoryTab({
  history = [],
  onSelectLesson,
  onSelectEpisode,
  onResetLesson,
  onRemoveLesson,
  onClearHistory,
  onBackToStudio,
  hasActiveVideo = false
}) {
  const [activeSubTab, setActiveSubTab] = useState('history');
  const [searchQuery, setSearchQuery] = useState('');
  const [nicosSearch, setNicosSearch] = useState('');
  const [nicosFilter, setNicosFilter] = useState('all');

  const historyMap = useMemo(() => {
    return history.reduce((acc, h) => {
      acc[h.videoId] = h;
      return acc;
    }, {});
  }, [history]);

  const totalCompletedSentences = history.reduce((acc, h) => acc + (h.completedCount || 0), 0);
  const totalSentences = history.reduce((acc, h) => acc + (h.totalSentences || 0), 0);
  const avgCompletion = totalSentences > 0 ? Math.round((totalCompletedSentences / totalSentences) * 100) : 0;

  const filteredHistory = useMemo(() => {
    if (!searchQuery.trim()) return history;
    const q = searchQuery.toLowerCase();
    return history.filter(
      (h) =>
        (h.title && h.title.toLowerCase().includes(q)) ||
        (h.author && h.author.toLowerCase().includes(q))
    );
  }, [history, searchQuery]);

  const filteredNicosEpisodes = useMemo(() => {
    let list = NICOS_WEG_PLAYLIST.episodes;

    if (nicosFilter !== 'all') {
      if (nicosFilter === 'special') {
        list = list.filter((ep) => ep.category !== 'Bài học A1');
      } else if (nicosFilter === 'studied') {
        list = list.filter((ep) => historyMap[ep.videoId]);
      } else if (nicosFilter.startsWith('stage_')) {
        const stageNum = parseInt(nicosFilter.replace('stage_', ''), 10);
        list = list.filter((ep) => {
          const num = ep.episodeNumber;
          if (stageNum === 1) return num >= 1 && num <= 18;
          if (stageNum === 2) return num >= 19 && num <= 36;
          if (stageNum === 3) return num >= 37 && num <= 54;
          if (stageNum === 4) return num >= 55 && num <= 76;
          return true;
        });
      }
    }

    if (nicosSearch.trim()) {
      const q = nicosSearch.toLowerCase();
      list = list.filter(
        (ep) =>
          (ep.title && ep.title.toLowerCase().includes(q)) ||
          (ep.category && ep.category.toLowerCase().includes(q)) ||
          (ep.episodeNumber && ep.episodeNumber.toString() === q)
      );
    }

    return list;
  }, [nicosFilter, nicosSearch, historyMap]);

  const nicosFilterOptions = [
    { id: 'all', label: 'Tất cả 76 tập' },
    { id: 'studied', label: `Đã học (${Object.keys(historyMap).filter(id => NICOS_WEG_PLAYLIST.episodes.some(e => e.videoId === id)).length})` },
    { id: 'stage_1', label: 'Chặng 1 (Tập 1 - 18)' },
    { id: 'stage_2', label: 'Chặng 2 (Tập 19 - 36)' },
    { id: 'stage_3', label: 'Chặng 3 (Tập 37 - 54)' },
    { id: 'stage_4', label: 'Chặng 4 (Tập 55 - 76)' },
    { id: 'special', label: 'Tập đặc biệt' }
  ];

  const handleStartEpisode = (ep) => {
    if (onSelectEpisode) {
      onSelectEpisode(ep);
    } else if (onSelectLesson) {
      onSelectLesson({
        videoId: ep.videoId,
        title: ep.title,
        author: 'DW Deutsch lernen',
        thumbnail: ep.thumbnail,
        language: 'de'
      });
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8">
      {/* Editorial Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-6">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
            <History className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Trung tâm học tập</span>
          </p>
          <h1 className="font-display font-normal tracking-tight text-ink text-3xl sm:text-4xl leading-tight">
            Trung tâm học tập & Lịch sử
          </h1>
          <p className="text-sm text-muted max-w-xl">
            Theo dõi tiến độ học tập hoặc chọn học trọn bộ 76 tập giáo trình Nicos Weg A1
          </p>
        </div>

        {hasActiveVideo && (
          <button
            type="button"
            onClick={onBackToStudio}
            className="studio-btn focus-ring shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Quay lại bài đang học</span>
          </button>
        )}
      </header>

      {/* Sub-tab Navigation Switcher */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-rule">
        <button
          type="button"
          onClick={() => setActiveSubTab('history')}
          className={`-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-ring cursor-pointer ${
            activeSubTab === 'history'
              ? 'border-accent text-ink'
              : 'border-transparent text-muted hover:text-ink'
          }`}
        >
          <History className="w-4 h-4" aria-hidden="true" />
          <span>Bài đã học gần đây</span>
          <span className="text-xs font-medium tabular-nums text-muted">{history.length}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('nicos')}
          className={`-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-ring cursor-pointer ${
            activeSubTab === 'nicos'
              ? 'border-accent text-ink'
              : 'border-transparent text-muted hover:text-ink'
          }`}
        >
          <GraduationCap className="w-4 h-4" aria-hidden="true" />
          <span>Trọn bộ Nicos Weg (76 tập A1)</span>
          <span className="text-xs font-medium tabular-nums text-muted">76 tập</span>
        </button>
      </div>

      {/* SUB-TAB 1: LỊCH SỬ BÀI HỌC GẦN ĐÂY */}
      {activeSubTab === 'history' && (
        <div className="space-y-6">
          <HistoryStatsOverview
            historyCount={history.length}
            totalCompletedSentences={totalCompletedSentences}
            avgCompletion={avgCompletion}
          />

          {/* Filter and Clear Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo tên bài học hoặc kênh…"
                className="studio-input focus-ring w-full pl-8 pr-3 text-xs text-ink"
              />
            </div>

            {history.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Bạn có chắc chắn muốn xoá toàn bộ lịch sử học tập không?')) {
                    onClearHistory();
                  }
                }}
                className="studio-btn-ghost focus-ring text-xs text-muted hover:text-error"
              >
                Xoá toàn bộ lịch sử
              </button>
            )}
          </div>

          {/* History Lessons List */}
          <div className="space-y-3">
            {history.length === 0 ? (
              <div className="space-y-4 rounded border border-rule bg-paper-2 p-10 text-center">
                <BookOpen className="w-10 h-10 mx-auto text-muted" aria-hidden="true" />
                <div className="space-y-1">
                  <h3 className="font-display font-normal tracking-tight text-ink text-xl">Chưa có bài học nào trong lịch sử</h3>
                  <p className="text-sm text-muted max-w-md mx-auto">
                    Bạn có thể chọn một bài học chuẩn trong giáo trình 76 tập Nicos Weg A1 để bắt đầu ngay bây giờ!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('nicos')}
                  className="studio-btn-primary focus-ring"
                >
                  <GraduationCap className="w-4 h-4" aria-hidden="true" />
                  <span>Xem trọn bộ 76 tập Nicos Weg</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : filteredHistory.length === 0 ? (
              <div className="rounded border border-rule bg-paper-2 p-8 text-center text-sm text-muted">
                Không tìm thấy bài học nào khớp với từ khóa "{searchQuery}".
              </div>
            ) : (
              filteredHistory.map((lesson) => (
                <HistoryItemCard
                  key={lesson.videoId}
                  lesson={lesson}
                  onSelectLesson={onSelectLesson}
                  onResetLesson={onResetLesson}
                  onRemoveLesson={onRemoveLesson}
                />
              ))
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: TRỌN BỘ 76 TẬP NICOS WEG A1 */}
      {activeSubTab === 'nicos' && (
        <div className="space-y-6">
          {/* Header Info */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-rule pb-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="rounded bg-paper-2 px-2 py-0.5 text-[11px] font-medium text-ink-2">
                  A1 tự học
                </span>
                <span className="text-xs font-medium text-muted">
                  Deutsche Welle (DW)
                </span>
              </div>
              <h2 className="font-display font-normal tracking-tight text-ink text-xl sm:text-2xl">
                Nicos Weg: Toàn bộ 76 tập có sẵn phụ đề chuẩn
              </h2>
              <p className="text-sm text-muted max-w-xl">
                Giáo trình phim học tiếng Đức hàng đầu thế giới của Đài DW. Hệ thống đã đồng bộ toàn bộ 2,428 câu đàm thoại.
              </p>
            </div>

            <div className="shrink-0 sm:text-right">
              <span className="block text-xs font-medium text-muted">Quy mô</span>
              <p className="font-display font-normal tracking-tight text-ink text-xl tabular-nums">
                {NICOS_WEG_PLAYLIST.totalSentences} câu thoại
              </p>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1 sm:max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" aria-hidden="true" />
                <input
                  type="text"
                  value={nicosSearch}
                  onChange={(e) => setNicosSearch(e.target.value)}
                  placeholder="Tìm tập (VD: Hallo, tập 1, Nico, Flughafen)…"
                  className="studio-input focus-ring w-full pl-9 pr-9 text-xs text-ink"
                />
                {nicosSearch && (
                  <button
                    type="button"
                    onClick={() => setNicosSearch('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded text-muted hover:text-ink transition-colors focus-ring cursor-pointer"
                    aria-label="Xóa tìm kiếm"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="text-xs text-muted font-medium text-right tabular-nums">
                Hiển thị <span className="font-medium text-ink">{filteredNicosEpisodes.length}</span> / {NICOS_WEG_PLAYLIST.episodes.length} tập
              </div>
            </div>

            {/* Stage filter tabs */}
            <div className="flex items-center gap-1 overflow-x-auto border-b border-rule">
              {nicosFilterOptions.map((opt) => {
                const isActive = nicosFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setNicosFilter(opt.id)}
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

          {/* Episode List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredNicosEpisodes.map((ep) => (
              <NicosEpisodeCard
                key={ep.id}
                ep={ep}
                studied={historyMap[ep.videoId]}
                onStartEpisode={handleStartEpisode}
              />
            ))}
          </div>

          {filteredNicosEpisodes.length === 0 && (
            <div className="space-y-3 rounded border border-rule bg-paper-2 p-8 text-center">
              <p className="text-sm text-muted">Không tìm thấy tập nào khớp với từ khóa "{nicosSearch}".</p>
              <button
                type="button"
                onClick={() => { setNicosSearch(''); setNicosFilter('all'); }}
                className="studio-btn focus-ring"
              >
                Xóa tìm kiếm
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
