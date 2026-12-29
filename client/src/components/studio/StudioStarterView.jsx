import React from 'react';
import { GraduationCap, BookOpen, History } from 'lucide-react';

export default function StudioStarterView({
  isLoading,
  hasHistory,
  historyCount = 0,
  onOpenLessons,
  onLoadVideo,
  onOpenHistory
}) {
  const starterRow = 'w-full flex items-start justify-between gap-4 p-4 text-left hover:bg-paper-2 transition-colors cursor-pointer focus-ring disabled:opacity-55 disabled:cursor-not-allowed';

  return (
    <div className="studio-proof border border-rule bg-paper-2">
      {/* Hero Header Strip */}
      <div className="px-6 sm:px-8 py-6 bg-paper-hi border-b border-rule">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-card border border-rule bg-paper-2 flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5 text-ink" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-normal tracking-tight text-xl sm:text-2xl text-ink">
              Bắt đầu bài học của bạn
            </h2>
            <p className="text-sm text-ink-2 max-w-md mt-1.5 leading-relaxed">
              Dán link YouTube bất kỳ vào thanh tìm kiếm ở trên, hoặc bấm chọn một bài học chuẩn dưới đây để bắt đầu ngay:
            </p>
          </div>
        </div>

        {/* Featured Curriculum: Nicos Weg A1 (DW) */}
        <div className="mt-5 pt-4 border-t border-rule flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-card text-[10px] font-medium border border-rule bg-paper-2 text-ink-2">
                Trọn bộ 80 tập
              </span>
              <span className="text-xs font-medium text-ink flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5" />
                Giáo trình Nicos Weg A1 (DW)
              </span>
            </div>
            <p className="text-[11px] text-muted leading-snug">
              80 video bài học đã tích hợp sẵn 100% phụ đề chuẩn, chia câu tự động và học offline/online không bao giờ lỗi.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLessons}
            className="studio-btn-primary focus-ring shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Mở kho bài học (A1 & A2)</span>
          </button>
        </div>
      </div>

      {/* Quick Starter Lessons */}
      <div className="p-5 sm:p-6">
        <div className="mb-2">
          <span className="text-xs font-medium text-muted">Bài học khởi đầu nhanh</span>
        </div>
        <div className="studio-set bg-paper-hi">
          <button
            type="button"
            onClick={() => onLoadVideo('dC6ZGLzdaTs', 'de')}
            disabled={isLoading}
            className={starterRow}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded-card border border-rule bg-paper-2 text-[10px] font-medium text-ink-2">DE A1</span>
                <span className="text-[11px] text-muted">Khởi đầu</span>
              </div>
              <p className="text-sm font-medium text-ink mt-1.5">Nicos Weg: Folge 1</p>
              <p className="text-xs text-muted mt-0.5">Hallo! Giới thiệu bản thân & tên</p>
              <span className="flex items-center gap-2 text-[11px] text-muted mt-1.5">
                <span>DW Deutsch</span>
                <span>CEFR A1</span>
              </span>
            </div>
            <span className="text-xs text-muted tabular-nums shrink-0">19 câu</span>
          </button>

          <button
            type="button"
            onClick={() => onLoadVideo('jPvhLhCkhB8', 'de')}
            disabled={isLoading}
            className={starterRow}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded-card border border-rule bg-paper-2 text-[10px] font-medium text-ink-2">DE B1</span>
                <span className="text-[11px] text-muted">Giao tiếp</span>
              </div>
              <p className="text-sm font-medium text-ink mt-1.5">Easy German: Berlin</p>
              <p className="text-xs text-muted mt-0.5">Phỏng vấn đường phố thực tế</p>
              <span className="flex items-center gap-2 text-[11px] text-muted mt-1.5">
                <span>Khẩu ngữ tự nhiên</span>
              </span>
            </div>
            <span className="text-xs text-muted tabular-nums shrink-0">7 câu</span>
          </button>

          <button
            type="button"
            onClick={() => onLoadVideo('gghSrnzS9kY', 'en')}
            disabled={isLoading}
            className={starterRow}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded-card border border-rule bg-paper-2 text-[10px] font-medium text-ink-2">EN</span>
                <span className="text-[11px] text-muted">Daily</span>
              </div>
              <p className="text-sm font-medium text-ink mt-1.5">Ordering at a Café</p>
              <p className="text-xs text-muted mt-0.5">Hội thoại gọi cà phê chuẩn bản xứ</p>
              <span className="flex items-center gap-2 text-[11px] text-muted mt-1.5">
                <span>Tiếng Anh giao tiếp</span>
              </span>
            </div>
            <span className="text-xs text-muted tabular-nums shrink-0">8 câu</span>
          </button>
        </div>
      </div>

      {hasHistory && (
        <div className="px-5 sm:px-6 py-4 border-t border-rule">
          <button
            type="button"
            onClick={onOpenHistory}
            className="studio-btn focus-ring"
          >
            <History className="w-3.5 h-3.5 text-muted" />
            <span>Xem lại lịch sử học tập ({historyCount} bài)</span>
          </button>
        </div>
      )}
    </div>
  );
}
