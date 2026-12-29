import React from 'react';
import { Flame, Star, CheckCircle2, Pause, Play, Trophy } from 'lucide-react';

export default function AlphabetHeroBanner({
  reviewStreak = 0,
  totalAlphabetCount = 0,
  hardLettersCount = 0,
  isReviewedToday = false,
  isAutoPlaying = false,
  onToggleAutoPlay,
  onOpenReview
}) {
  return (
    <div className="studio-proof rounded-card p-6 sm:p-8 mb-8">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3 mb-3 flex-wrap">
            <span className="inline-flex items-center gap-2 text-xs text-muted">
              <span className="font-display text-sm text-ink">Deutsches Alphabet</span>
              <span>Bảng chữ cái tiếng Đức</span>
            </span>
            {reviewStreak > 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-2">
                <Flame className="w-3.5 h-3.5 text-accent" />
                <span className="tabular-nums">{reviewStreak} ngày streak</span>
              </span>
            )}
          </div>

          <h1 className="font-display font-normal tracking-tight text-ink text-2xl sm:text-3xl mb-2">
            Làm chủ 26 Chữ cái & Các Cặp Âm Khó Tiếng Đức
          </h1>
          <p className="text-xs sm:text-sm text-ink-2 leading-relaxed">
            Bấm vào từng chữ để nghe phát âm chuẩn, xem mẹo khẩu hình miệng và các lỗi người Việt hay gặp nhất. Đánh dấu{' '}
            <Star className="w-3.5 h-3.5 inline text-accent fill-accent" /> các chữ khó để đưa vào bài ôn tập hàng ngày!
          </p>

          {/* Vertical-hairline stats */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-5 text-xs">
            <div className="pr-5 border-r border-rule">
              <span className="text-muted block">Tổng cộng</span>
              <span className="font-medium text-ink tabular-nums">{totalAlphabetCount} âm vị</span>
            </div>
            <div className="pr-5 border-r border-rule">
              <span className="text-muted block">Đã lưu cần ôn</span>
              <span className="font-medium text-ink tabular-nums">{hardLettersCount} chữ</span>
            </div>
            <div className="flex items-center gap-1.5">
              {isReviewedToday ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-success" />
                  <span className="text-success font-medium">Hôm nay đã hoàn thành ôn tập</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-warning" />
                  <span className="text-ink-2">Chưa ôn tập hôm nay</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full lg:w-auto shrink-0">
          <button
            type="button"
            onClick={onToggleAutoPlay}
            className={`studio-btn focus-ring ${isAutoPlaying ? 'border-error-border bg-error-bg text-error' : ''}`}
            title="Nghe tự động lần lượt các chữ cái"
          >
            {isAutoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isAutoPlaying ? 'Dừng đọc tự động' : 'Đọc tự động A - Z'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenReview}
            className="studio-btn-primary focus-ring"
          >
            <Trophy className="w-4 h-4" />
            <span>{isReviewedToday ? 'Ôn tập thêm (+XP)' : 'Ôn tập mỗi ngày (2p)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
