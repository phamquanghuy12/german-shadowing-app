import Rewards from '../adventure/Rewards';
import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Flame,
  History as HistoryIcon,
  Map,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

const LANGUAGE_LABELS = {
  de: 'Tiếng Đức',
  en: 'Tiếng Anh',
  vi: 'Tiếng Việt',
  ja: 'Tiếng Nhật',
  ko: 'Tiếng Hàn',
  zh: 'Tiếng Trung',
  fr: 'Tiếng Pháp',
};

function toCount(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, Math.floor(number)) : 0;
}

function getProgress(item) {
  const total = toCount(item?.totalSentences ?? item?.sentenceCount);
  const completed = Math.min(toCount(item?.completedCount), total);
  const percent = total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0;
  const position = total > 0 ? Math.min(toCount(item?.position ?? completed), total - 1) : 0;

  return {
    total,
    completed,
    percent,
    sentenceNumber: total > 0 ? position + 1 : 0,
  };
}

function isIncomplete(item) {
  const total = toCount(item?.totalSentences ?? item?.sentenceCount);
  return total > 0 && toCount(item?.completedCount) < total;
}

function getLanguageLabel(language) {
  if (!language) return null;
  const key = String(language).toLowerCase();
  return LANGUAGE_LABELS[key] || String(language).toUpperCase();
}

function StatCard({ icon: Icon, value, unit, label, tone }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-card border border-rule bg-paper-hi p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4">
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-control sm:h-10 sm:w-10 ${tone}`}>
        <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="font-display text-xl font-semibold leading-none tracking-tight text-ink tabular-nums sm:text-2xl">
          {value}
          <span className="ml-1 font-body text-[11px] font-normal text-muted sm:text-xs">{unit}</span>
        </p>
        <p className="mt-1 text-[11px] leading-tight text-muted sm:text-xs">{label}</p>
      </div>
    </div>
  );
}

function ShortcutButton({ icon: Icon, label, detail, tone, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-w-0 items-center gap-2 rounded-card border border-rule bg-paper-hi p-2.5 text-left focus-ring motion-safe:transition-all motion-safe:duration-200 hover:border-ink hover:bg-paper-2 sm:gap-3 sm:p-3"
    >
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-control sm:h-9 sm:w-9 ${tone}`}>
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-medium leading-tight text-ink sm:text-sm">{label}</span>
        <span className="mt-0.5 block truncate text-[11px] leading-tight text-muted sm:text-xs">{detail}</span>
      </span>
      <ArrowRight
        className="hidden h-4 w-4 shrink-0 text-muted motion-safe:transition-transform motion-safe:duration-200 group-hover:translate-x-0.5 group-hover:text-ink sm:block"
        aria-hidden="true"
      />
    </button>
  );
}

export default function Dashboard({
  profile, award, navigate,
  username,
  history = [],
  savedWords = [],
  streak = 0,
  dueCount = 0,
  errorCount = 0,
  onResume,
  onReview,
  onErrors,
  onRoadmap,
  onHistory,
}) {
  const lessons = Array.isArray(history) ? history.filter(Boolean) : [];
  const wordsCount = Array.isArray(savedWords)
    ? savedWords.length
    : savedWords && typeof savedWords === 'object'
      ? Object.keys(savedWords).length
      : toCount(savedWords);
  const safeStreak = toCount(streak);
  const safeDueCount = toCount(dueCount);
  const safeErrorCount = toCount(errorCount);
  const completedLessons = lessons.filter((item) => {
    const total = toCount(item.totalSentences ?? item.sentenceCount);
    return item.practiceCount > 0 || (total > 0 && toCount(item.completedCount) >= total);
  }).length;
  const resumeLesson = lessons.find(isIncomplete) || null;
  const displayName = String(username || '').trim() || 'bạn';
  const progress = resumeLesson ? getProgress(resumeLesson) : null;
  const resumeLanguage = resumeLesson ? getLanguageLabel(resumeLesson.language) : null;
  const resumePracticeCount = resumeLesson ? toCount(resumeLesson.practiceCount) : 0;
  const resumeTitle = resumeLesson?.title || 'Bài học chưa đặt tên';

  return (
    <section className="space-y-3.5 sm:space-y-4" aria-labelledby="learning-dashboard-title">
      <header>
        <h1
          id="learning-dashboard-title"
          className="font-display text-xl font-semibold leading-tight tracking-tight text-ink sm:text-2xl"
        >
          Chào {displayName}, sẵn sàng học tiếp chưa?
        </h1>
        <p className="mt-1 text-sm leading-snug text-ink-2">
          Hôm nay có {safeDueCount} thẻ đến hạn và {safeErrorCount} lỗi cần ôn.
        </p>
      </header>
      <Rewards profile={profile} award={award} onDaily={() => navigate('daily')} onJourney={() => navigate('journey')} />

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatCard
          icon={Flame}
          value={safeStreak}
          unit="ngày"
          label="Chuỗi ngày"
          tone="bg-accent-soft text-accent"
        />
        <StatCard
          icon={CheckCircle2}
          value={completedLessons}
          unit="bài"
          label="Bài hoàn thành"
          tone="bg-paper-2 text-success"
        />
        <StatCard
          icon={Bookmark}
          value={wordsCount}
          unit="từ"
          label="Từ đã lưu"
          tone="bg-paper-2 text-ink-2"
        />
      </div>

      {resumeLesson && progress ? (
        <article
          className="relative overflow-hidden rounded-card border border-accent bg-paper-hi p-4 shadow-card sm:p-5"
          aria-labelledby="dashboard-resume-title"
        >
          <span className="absolute inset-y-0 left-0 w-1 bg-accent" aria-hidden="true" />
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-pill bg-accent-soft px-2.5 py-1 text-[11px] font-semibold text-ink">
                  <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  Tiếp tục hành trình
                </span>
                {resumeLanguage && (
                  <span className="rounded-pill bg-paper-2 px-2.5 py-1 text-[11px] font-medium text-ink-2">
                    {resumeLanguage}
                  </span>
                )}
                {resumePracticeCount > 0 && (
                  <span className="text-[11px] text-muted">Đã luyện {resumePracticeCount} lần</span>
                )}
              </div>

              <h2
                id="dashboard-resume-title"
                className="mt-2 line-clamp-2 font-display text-lg font-semibold leading-snug tracking-tight text-ink sm:text-xl"
              >
                {resumeTitle}
              </h2>

              <div className="mt-3 max-w-xl space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
                  <span className="text-ink-2">
                    Vị trí câu:{' '}
                    <strong className="font-semibold text-ink tabular-nums">
                      Câu {progress.sentenceNumber} / {progress.total}
                    </strong>
                  </span>
                  <span className="text-muted tabular-nums">
                    Đã xong {progress.completed}/{progress.total} câu · {progress.percent}%
                  </span>
                </div>
                <div
                  className="h-2 w-full overflow-hidden rounded-pill bg-paper-2"
                  role="progressbar"
                  aria-label={`Tiến độ bài ${resumeTitle}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress.percent}
                >
                  <div
                    className="h-full rounded-pill bg-accent motion-safe:transition-all motion-safe:duration-500"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="shrink-0 sm:pl-2">
              <button
                type="button"
                onClick={() => onResume?.(resumeLesson)}
                className="studio-btn-primary focus-ring group w-full sm:w-auto"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                Học tiếp
                <ArrowRight
                  className="h-4 w-4 motion-safe:transition-transform motion-safe:duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </article>
      ) : (
        <article className="rounded-card border border-dashed border-rule bg-paper-hi p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-accent-soft text-accent">
                {lessons.length === 0 ? (
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-base font-semibold leading-snug tracking-tight text-ink sm:text-lg">
                  {lessons.length === 0
                    ? 'Chưa có bài học nào đang chờ bạn'
                    : 'Tuyệt vời, bạn đã hoàn thành mọi bài học!'}
                </h2>
                <p className="mt-1 max-w-lg text-sm leading-snug text-ink-2">
                  {lessons.length === 0
                    ? 'Chọn một bài trong lộ trình để bắt đầu câu đầu tiên. Tiến độ của bạn sẽ được lưu tại đây.'
                    : 'Các bài trong lịch sử đều đã xong. Hãy chọn bài mới trong lộ trình để tiếp tục nhé.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRoadmap}
              className="studio-btn focus-ring w-full shrink-0 sm:w-auto"
            >
              Khám phá lộ trình
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </article>
      )}

      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4" aria-label="Truy cập nhanh">
        <ShortcutButton
          icon={RotateCcw}
          label="Ôn tập"
          detail={`${safeDueCount} từ đến hạn`}
          tone={safeDueCount > 0 ? 'bg-accent-soft text-accent' : 'bg-paper-2 text-muted'}
          onClick={onReview}
        />
        <ShortcutButton
          icon={AlertCircle}
          label="Sửa lỗi"
          detail={`${safeErrorCount} lỗi cần sửa`}
          tone={safeErrorCount > 0 ? 'bg-error-bg text-error' : 'bg-paper-2 text-muted'}
          onClick={onErrors}
        />
        <ShortcutButton
          icon={Map}
          label="Lộ trình"
          detail="A1–B2"
          tone="bg-accent-soft text-accent"
          onClick={onRoadmap}
        />
        <ShortcutButton
          icon={HistoryIcon}
          label="Lịch sử"
          detail="Xem lại các bài đã học"
          tone="bg-paper-2 text-ink-2"
          onClick={onHistory}
        />
      </div>
    </section>
  );
}
