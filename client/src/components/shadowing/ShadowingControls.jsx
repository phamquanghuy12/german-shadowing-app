import React from 'react';
import {
  Volume2,
  Mic,
  Square,
  CheckCircle,
  Sparkles
} from 'lucide-react';

export default function ShadowingControls({
  onReplaySegment,
  isRecording = false,
  recordSeconds = 0,
  startRecording,
  stopRecording,
  audioUrl,
  isPlayingDual = false,
  handleDualPlayback
}) {
  return (
    <div className="grid grid-cols-1 divide-y divide-rule border-y border-rule sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {/* STEP 1: Nghe mẫu */}
      <div className="flex flex-col justify-between gap-3 py-3 sm:px-3.5 sm:first:pl-0 sm:last:pr-0">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-body text-xs font-medium text-ink">
              <span className="font-body tabular-nums text-muted">1.</span>
              <span>Nghe mẫu</span>
            </span>
            <kbd className="rounded border border-rule bg-paper-2 px-1.5 font-body text-[10px] text-ink-2">Tab</kbd>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-muted">Lắng nghe ngữ điệu và trọng âm câu gốc.</p>
        </div>

        <button
          type="button"
          onClick={onReplaySegment}
          className="studio-btn focus-ring w-full"
        >
          <Volume2 className="h-3.5 w-3.5 text-muted" />
          <span>Phát câu gốc</span>
        </button>
      </div>

      {/* STEP 2: Ghi âm */}
      <div className="flex flex-col justify-between gap-3 py-3 sm:px-3.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-body text-xs font-medium text-ink">
              <span className="font-body tabular-nums text-muted">2.</span>
              <span>Ghi âm</span>
            </span>
            {isRecording && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-error">
                <span className="h-2 w-2 rounded-full bg-error motion-safe:animate-pulse" />
                <span className="tabular-nums">{recordSeconds}s Đang thu…</span>
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] leading-snug text-muted">
            Bấm mic và nói toàn bộ câu (hệ thống sẽ thu liên tục qua quãng ngắt).
          </p>
        </div>

        {!isRecording ? (
          <button
            type="button"
            onClick={startRecording}
            className="studio-btn-primary focus-ring w-full"
          >
            <Mic className="h-3.5 w-3.5" />
            <span>Bắt đầu thu âm</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="studio-btn-primary focus-ring w-full"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            <span>Dừng thu & Chấm điểm</span>
          </button>
        )}
      </div>

      {/* STEP 3: So sánh */}
      <div className="flex flex-col justify-between gap-3 py-3 sm:px-3.5 sm:first:pl-0 sm:last:pr-0">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-body text-xs font-medium text-ink">
              <span className="font-body tabular-nums text-muted">3.</span>
              <span>So sánh</span>
            </span>
            {audioUrl && (
              <span className="flex items-center gap-1 text-[11px] font-medium text-success">
                <CheckCircle className="h-3 w-3" />
                Đã có bản thu
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] leading-snug text-muted">Nghe tuần tự: Bản ngữ → Giọng của bạn.</p>
        </div>

        <button
          type="button"
          disabled={!audioUrl || isPlayingDual}
          onClick={handleDualPlayback}
          className="studio-btn focus-ring w-full"
        >
          <Sparkles className="h-3 w-3 text-muted" />
          <span>Bản ngữ</span>
          <span className="text-muted">→</span>
          <span>Bạn</span>
        </button>
      </div>
    </div>
  );
}
