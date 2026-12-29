import React from 'react';
import { GraduationCap, BookOpen, History, ArrowRight, Coffee, MessageCircle } from 'lucide-react';

const STARTER_LESSONS = [
  {
    videoId: 'dC6ZGLzdaTs',
    lang: 'de',
    level: 'DE A1',
    tag: 'Khởi đầu',
    title: 'Nicos Weg: Folge 1',
    description: 'Hallo! Giới thiệu bản thân & tên',
    meta: 'DW Deutsch',
    cefr: 'CEFR A1',
    count: '19 câu',
    Icon: GraduationCap
  },
  {
    videoId: 'jPvhLhCkhB8',
    lang: 'de',
    level: 'DE B1',
    tag: 'Giao tiếp',
    title: 'Easy German: Berlin',
    description: 'Phỏng vấn đường phố thực tế',
    meta: 'Khẩu ngữ tự nhiên',
    count: '7 câu',
    Icon: MessageCircle
  },
  {
    videoId: 'gghSrnzS9kY',
    lang: 'en',
    level: 'EN',
    tag: 'Daily',
    title: 'Ordering at a Café',
    description: 'Hội thoại gọi cà phê chuẩn bản xứ',
    meta: 'Tiếng Anh giao tiếp',
    count: '8 câu',
    Icon: Coffee
  }
];

const EQ_BARS = [34, 58, 44, 76, 52, 88, 64, 46, 30];

export default function StudioStarterView({
  isLoading,
  hasHistory,
  historyCount = 0,
  onOpenLessons,
  onLoadVideo,
  onOpenHistory
}) {
  const starterCard = 'studio-card-enter group relative flex h-full min-h-[188px] flex-col justify-between gap-4 rounded-card border border-rule bg-paper-hi p-4 sm:p-5 text-left shadow-card transition-[transform,box-shadow,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-paper-hi hover:shadow-sheet active:translate-y-0 active:scale-[0.99] focus-ring disabled:opacity-55 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-card motion-reduce:transform-none motion-reduce:transition-none';

  return (
    <div className="mt-5 rounded-card overflow-hidden shadow-card border border-rule bg-paper-hi">
      {/* Hero: warm accent, strong display title and CSS equalizer artwork */}
      <section className="studio-hero studio-hero-enter relative overflow-hidden px-5 sm:px-8 py-8 sm:py-10">
        <div className="relative grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div className="min-w-0 max-w-2xl">
            <div className="flex items-center gap-2 text-[11px] font-medium text-muted">
              <span className="w-6 h-px bg-accent/60" aria-hidden="true" />
              <span>Giáo trình Nicos Weg A1 (DW) · Trọn bộ 80 tập</span>
            </div>
            <h2 className="font-display font-semibold tracking-tight text-2xl sm:text-3xl lg:text-4xl text-ink mt-3">
              Bắt đầu bài học của bạn
            </h2>
            <p className="text-sm sm:text-base text-ink-2 mt-3 leading-relaxed max-w-xl">
              Dán link YouTube hoặc chọn một bài có sẵn để luyện nghe, chép chính tả và nói đuổi.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3">
              <button
                type="button"
                onClick={onOpenLessons}
                className="studio-btn-primary focus-ring min-h-[44px] px-5 text-sm shadow-card active:scale-[0.98]"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Mở kho bài học (A1 & A2)</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Purely decorative abstract audio / equalizer artwork */}
          <div
            aria-hidden="true"
            className="studio-eq-panel relative mx-auto md:mx-0 hidden sm:flex h-36 w-full md:w-52 lg:w-60 max-w-[250px] items-end justify-center gap-1.5 sm:gap-2 rounded-card border border-rule bg-paper-hi/70 px-5 pb-5 pt-7 shadow-card"
          >
            {EQ_BARS.map((height, index) => (
              <span
                key={index}
                className="studio-eq-bar"
                style={{ '--eq-index': index, '--eq-h': `${height}%` }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Quick Starter Lessons */}
      <div className="p-4 sm:p-6 bg-paper-2 border-t border-rule">
        <div className="mb-3.5">
          <h2 className="text-base font-semibold text-ink">Bài học khởi đầu nhanh</h2>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {STARTER_LESSONS.map((lesson, index) => (
            <button
              key={lesson.videoId}
              type="button"
              onClick={() => onLoadVideo(lesson.videoId, lesson.lang)}
              disabled={isLoading}
              style={{ '--stagger': index }}
              className={starterCard}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="w-10 h-10 rounded-xl bg-accent-soft text-accent flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                  <lesson.Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium tabular-nums px-2 py-0.5 rounded-full bg-paper-2 text-ink-2 shrink-0">
                  {lesson.count}
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-2 py-0.5 rounded-full bg-accent-soft text-ink text-[10px] font-semibold">
                    {lesson.level}
                  </span>
                  <span className="text-[11px] text-muted">{lesson.tag}</span>
                </div>
                <p className="font-display font-semibold tracking-tight text-base sm:text-lg text-ink mt-2 leading-snug">
                  {lesson.title}
                </p>
                <p className="text-xs text-ink-2 mt-1 leading-relaxed">
                  {lesson.description}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-rule">
                <span className="flex items-center gap-2 text-[11px] text-muted min-w-0">
                  <span className="truncate">{lesson.meta}</span>
                  {lesson.cefr && <span className="shrink-0">{lesson.cefr}</span>}
                </span>
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-paper-2 text-ink-2 shrink-0 transition-[background-color,color,transform] duration-200 group-hover:bg-accent group-hover:text-accent-ink group-hover:translate-x-0.5">
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {hasHistory && (
        <div className="px-4 sm:px-6 py-4 border-t border-rule">
          <button
            type="button"
            onClick={onOpenHistory}
            className="studio-btn focus-ring min-h-[44px] active:scale-[0.98]"
          >
            <History className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
            <span>Xem lại lịch sử học tập ({historyCount} bài)</span>
          </button>
        </div>
      )}
    </div>
  );
}
