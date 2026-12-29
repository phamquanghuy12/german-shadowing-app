import React from 'react';
import { X, Keyboard } from 'lucide-react';

export default function ShortcutsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const shortcuts = [
    { key: 'Tab', desc: 'Nghe lại câu hiện tại (Replay Segment)' },
    { key: 'Shift + Tab', desc: 'Nghe lại câu với tốc độ chậm (0.75x)' },
    { key: 'Enter', desc: 'Nộp bài kiểm tra / Chuyển sang câu tiếp khi đạt chuẩn' },
    { key: 'Ctrl / Cmd + →', desc: 'Chuyển nhanh sang câu tiếp theo' },
    { key: 'Ctrl / Cmd + ←', desc: 'Quay lại câu trước đó' },
    { key: 'Space', desc: 'Phát / Tạm dừng câu hiện tại' },
    { key: 'L', desc: 'Bật / Tắt chế độ lặp lại câu (Loop)' },
    { key: 'ä, ö, ü, ß', desc: 'Chèn nhanh ký tự đặc biệt tiếng Đức hoặc tên riêng' }
  ];

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-scrim font-body overflow-y-auto">
      <div onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" className="relative w-full max-w-md studio-sheet p-5 sm:p-6 space-y-4 my-auto">
        <div className="flex items-center justify-between border-b border-rule pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-card bg-paper-2 border border-rule flex items-center justify-center">
              <Keyboard className="w-5 h-5 text-ink-2" />
            </div>
            <div>
              <h2 className="font-display font-normal tracking-tight text-base text-ink">Phím tắt thao tác nhanh</h2>
              <p className="text-[11px] text-muted">Tối ưu tốc độ luyện phản xạ ngôn ngữ</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="focus-ring w-8 h-8 rounded-card border border-rule bg-paper-hi hover:bg-paper-2 text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
            title="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="studio-set">
          {shortcuts.map((sc, idx) => (
            <div key={idx} className="flex items-center justify-between gap-3 py-2.5 px-1 text-xs">
              <span className="text-ink-2 font-medium">{sc.desc}</span>
              <kbd className="shrink-0 px-2 py-0.5 rounded-card bg-paper-2 border border-rule text-[11px] text-ink font-body whitespace-nowrap">
                {sc.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={onClose}
            className="studio-btn-primary focus-ring"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
}
