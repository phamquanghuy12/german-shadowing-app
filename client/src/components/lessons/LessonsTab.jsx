import React, { useState, useMemo } from 'react';
import {
  GraduationCap,
  Play,
  Search,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  ChevronRight,
  Languages,
  X
} from 'lucide-react';
import { NICOS_WEG_PLAYLIST } from '../../data/nicosWegPlaylist.js';
import { EASY_GERMAN_PLAYLIST } from '../../data/easyGermanPlaylist.js';
import LessonLevelSelector from './LessonLevelSelector';
import LessonEpisodeCard from './LessonEpisodeCard';
import OtherLevelsView from './OtherLevelsView';
import CurriculumTrackSwitcher from './CurriculumTrackSwitcher';
import EasyGermanLessonsView from './EasyGermanLessonsView';

export default function LessonsTab({
  activeCurriculum = 'nicos_weg',
  onChangeCurriculum,
  onSelectEpisode,
  onSelectLesson,
  completedVideoIds = [],
  practiceCounts = {},
  currentVideoId = null,
  onBackToStudio,
  onOpenAlphabet
}) {
  const [activeLevel, setActiveLevel] = useState('A1');
  const [activeTrack, setActiveTrack] = useState(activeCurriculum || 'nicos_weg');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStage, setSelectedStage] = useState('all');

  // Sync external curriculum changes (e.g. from Sidebar)
  React.useEffect(() => {
    if (activeCurriculum && (activeCurriculum === 'nicos_weg' || activeCurriculum === 'easy_german')) {
      setActiveTrack(activeCurriculum);
      setActiveLevel('A1');
    }
  }, [activeCurriculum]);

  const handleTrackChange = (track) => {
    setActiveTrack(track);
    if (onChangeCurriculum) onChangeCurriculum(track);
  };

  const totalA1Sentences = NICOS_WEG_PLAYLIST.totalSentences + EASY_GERMAN_PLAYLIST.totalSentences;

  const levels = [
    {
      id: 'A1',
      title: 'Trình độ A1',
      subtitle: 'Nicos Weg & Easy German',
      lang: 'DE',
      desc: 'Người mới bắt đầu từ con số 0 (DW & Đường phố)',
      status: 'available',
      badge: '90 tập đầy đủ',
      episodesCount: '90 tập',
      sentencesCount: totalA1Sentences
    },
    {
      id: 'A2',
      title: 'Trình độ A2',
      subtitle: 'Sơ trung cấp',
      lang: 'DE',
      desc: 'Giao tiếp hàng ngày & công sở',
      status: 'preview',
      badge: 'Sắp ra mắt',
      episodesCount: '4 bài học mẫu',
      sentencesCount: 120
    },
    {
      id: 'B1',
      title: 'Trình độ B1',
      subtitle: 'Trung cấp B1',
      lang: 'DE',
      desc: 'Luyện thi chứng chỉ & định cư',
      status: 'coming_soon',
      badge: 'Lộ trình 2025',
      episodesCount: 'Đang biên tập',
      sentencesCount: 0
    },
    {
      id: 'EN',
      title: 'Tiếng Anh',
      subtitle: 'English Daily',
      lang: 'EN',
      desc: 'Shadowing & Dictation chuẩn',
      status: 'available',
      badge: 'Bổ trợ',
      episodesCount: '4 bài mẫu',
      sentencesCount: 160
    }
  ];

  const stageOptions = [
    { id: 'all', label: 'Tất cả 76 tập' },
    { id: 'stage_1', label: 'Chặng 1: Làm quen (Tập 1 - 18)' },
    { id: 'stage_2', label: 'Chặng 2: Cuộc sống (Tập 19 - 36)' },
    { id: 'stage_3', label: 'Chặng 3: Gia đình (Tập 37 - 54)' },
    { id: 'stage_4', label: 'Chặng 4: Hội nhập (Tập 55 - 76)' },
    { id: 'special', label: 'Tập đặc biệt' }
  ];

  const a2PreviewLessons = [
    { id: 'a2_1', title: 'A2 - Bài 1: Đặt bàn và gọi món tại quán ăn Đức', description: 'Luyện cấu trúc nhã nhặn "Ich möchte gern…", "Könnten Sie bitte…", thì quá khứ Perfekt.', sentencesCount: 28, author: 'PolyGlot Curriculum', videoId: 'dC6ZGLzdaTs' },
    { id: 'a2_2', title: 'A2 - Bài 2: Hỏi đường và phương tiện công cộng tại Berlin', description: 'Làm chủ giới từ chỉ phương hướng (nach, zu, an, in) và cách hỏi đường tự nhiên.', sentencesCount: 32, author: 'PolyGlot Curriculum', videoId: 'SrcZ2ud4T3o' }
  ];

  const englishLessons = [
    { id: 'en_1', title: 'Daily English Conversation: Meeting New People', description: 'Luyện nói đuổi và ngữ điệu tự nhiên chuẩn bản ngữ khi làm quen người mới.', sentencesCount: 24, author: 'English Lab', videoId: 'upvuC9FR-xU' },
    { id: 'en_2', title: 'At the Coffee Shop: Ordering & Small Talk', description: 'Từ vựng và phản xạ giao tiếp tại quán cà phê.', sentencesCount: 26, author: 'English Lab', videoId: 'idFrq0H1Af0' }
  ];

  const filteredA1Episodes = useMemo(() => {
    let list = NICOS_WEG_PLAYLIST.episodes;

    if (selectedStage !== 'all') {
      if (selectedStage === 'special') {
        list = list.filter((ep) => ep.category !== 'Bài học A1');
      } else if (selectedStage.startsWith('stage_')) {
        const stageNum = parseInt(selectedStage.replace('stage_', ''), 10);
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

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (ep) =>
          (ep.title && ep.title.toLowerCase().includes(q)) ||
          (ep.category && ep.category.toLowerCase().includes(q)) ||
          (ep.episodeNumber && ep.episodeNumber.toString() === q)
      );
    }

    return list;
  }, [selectedStage, searchQuery]);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">
      {/* Editorial Header */}
      <header className="studio-proof border-b border-rule px-4 sm:px-6 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
              <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Thư viện giáo trình chuẩn Châu Âu (CEFR)</span>
            </p>
            <h1 className="font-display font-normal tracking-tight text-ink text-3xl sm:text-4xl leading-tight">
              Lộ trình bài học Tiếng Đức & Tiếng Anh
            </h1>
            <p className="text-sm text-ink-2 leading-relaxed">
              Trọn bộ 76 tập giáo trình phim Nicos Weg (Deutsche Welle) từ vỡ lòng A1 đến nâng cao, đi kèm phụ đề đối soát từng câu.
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
                <span><strong className="font-medium text-ink tabular-nums">80</strong> bài học có sẵn</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                <span><strong className="font-medium text-ink tabular-nums">{completedVideoIds.length}</strong> bài đã học</span>
              </span>
            </div>
          </div>

          {onBackToStudio && (
            <button
              type="button"
              onClick={onBackToStudio}
              className="studio-btn focus-ring shrink-0"
            >
              <span>Vào phòng luyện tập</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      {/* Level Selection Tabs */}
      <LessonLevelSelector
        levels={levels}
        activeLevel={activeLevel}
        onSelectLevel={setActiveLevel}
      />

      {/* Quick link to Alphabet & Pronunciation if available */}
      {onOpenAlphabet && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-rule pb-5">
          <div className="flex items-start gap-3">
            <Languages className="w-4 h-4 text-ink-2 mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-sm font-medium text-ink">Khởi đầu từ con số 0: Bảng chữ cái & Âm khó (ABC)</div>
              <div className="text-xs text-muted">Học cách phát âm 41 âm vị, mẹo khẩu hình Ä, Ö, Ü, ß và bài ôn luyện mỗi ngày</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAlphabet}
            className="studio-btn focus-ring shrink-0"
          >
            <span>Học Bảng chữ cái</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* CONTENT FOR LEVEL A1: NICOS WEG & EASY GERMAN */}
      {activeLevel === 'A1' && (
        <div className="space-y-5">
          {/* Curriculum Track Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CurriculumTrackSwitcher
              activeTrack={activeTrack}
              onChangeTrack={handleTrackChange}
              nicosCount={NICOS_WEG_PLAYLIST.totalEpisodes}
              easyGermanCount={EASY_GERMAN_PLAYLIST.totalEpisodes}
            />
          </div>

          {activeTrack === 'easy_german' ? (
            <EasyGermanLessonsView
              onSelectEpisode={onSelectEpisode}
              completedVideoIds={completedVideoIds}
              practiceCounts={practiceCounts}
              currentVideoId={currentVideoId}
            />
          ) : (
            <>
              {/* A1 Header info */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-rule pb-5">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-paper-2 px-2 py-0.5 text-[11px] font-medium text-ink-2">
                      Deutsche Welle A1
                    </span>
                    <h2 className="font-display font-normal tracking-tight text-ink text-xl sm:text-2xl">
                      Nicos Weg: Einfach Deutsch lernen (76 tập đầy đủ)
                    </h2>
                  </div>
                  <p className="text-sm text-muted">
                    Đã nạp sẵn 100% phụ đề tiếng Đức chuẩn. Bạn có thể bấm vào bất kỳ tập nào để học ngay lập tức.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const ep1 = NICOS_WEG_PLAYLIST.episodes.find(e => e.episodeNumber === 1);
                    if (ep1) onSelectEpisode(ep1);
                  }}
                  className="studio-btn-primary focus-ring shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>Bắt đầu từ Tập 1: Hallo!</span>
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
                      placeholder="Tìm theo số tập hoặc tên bài (VD: Hallo, Tập 5, Essen, Wohnung)…"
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
                    Hiển thị <span className="font-medium text-ink">{filteredA1Episodes.length}</span> / {NICOS_WEG_PLAYLIST.episodes.length} tập
                  </div>
                </div>

                {/* Stages tabs */}
                <div className="flex items-center gap-1 overflow-x-auto border-b border-rule">
                  {stageOptions.map((opt) => {
                    const isActive = selectedStage === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedStage(opt.id)}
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

              {/* Episode Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredA1Episodes.map((ep) => (
                  <LessonEpisodeCard
                    key={ep.id}
                    ep={ep}
                    isCompleted={completedVideoIds.includes(ep.videoId)}
                    practiceCount={practiceCounts[ep.videoId] || (completedVideoIds.includes(ep.videoId) ? 1 : 0)}
                    isCurrent={currentVideoId === ep.videoId}
                    onSelectEpisode={onSelectEpisode}
                  />
                ))}
              </div>

              {filteredA1Episodes.length === 0 && (
                <div className="space-y-3 border border-rule bg-paper-2 p-12 text-center">
                  <BookOpen className="w-8 h-8 text-muted mx-auto" aria-hidden="true" />
                  <h3 className="font-display font-normal tracking-tight text-ink text-lg">Không tìm thấy tập nào</h3>
                  <p className="text-sm text-muted max-w-sm mx-auto">
                    Không có tập phim nào khớp với từ khóa "{searchQuery}". Bạn hãy thử tìm với từ khác hoặc xóa bộ lọc.
                  </p>
                  <button
                    type="button"
                    onClick={() => { setSearchQuery(''); setSelectedStage('all'); }}
                    className="studio-btn focus-ring"
                  >
                    Xóa bộ lọc
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* CONTENT FOR OTHER LEVELS (A2, B1, EN) */}
      <OtherLevelsView
        activeLevel={activeLevel}
        onSelectLesson={onSelectLesson}
        setActiveLevel={setActiveLevel}
        a2PreviewLessons={a2PreviewLessons}
        englishLessons={englishLessons}
      />
    </div>
  );
}
