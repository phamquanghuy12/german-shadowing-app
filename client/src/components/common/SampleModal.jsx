import React from 'react';
import { X, Sparkles, PlayCircle } from 'lucide-react';

export default function SampleModal({
  isOpen,
  onClose,
  samples = [],
  onSelectSample
}) {
  if (!isOpen) return null;

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-scrim font-body overflow-y-auto">
      <div onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" className="relative w-full max-w-xl studio-sheet overflow-hidden flex flex-col my-auto">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-rule flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-card bg-paper-2 border border-rule flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-ink-2" />
            </div>
            <div>
              <h2 className="font-display font-normal tracking-tight text-base sm:text-lg text-ink">Kho bài học mẫu có sẵn</h2>
              <p className="text-xs text-muted">Luyện tập ngay không cần tìm link YouTube</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="focus-ring w-9 h-9 rounded-card border border-rule bg-paper-hi hover:bg-paper-2 text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 max-h-[70vh] overflow-y-auto">
          <div className="studio-set">
            {samples.map((item) => (
              <button
                type="button"
                key={item.videoId}
                onClick={() => {
                  onSelectSample(item.videoId, item.language);
                  onClose();
                }}
                className="w-full text-left group flex items-center gap-3.5 p-4 hover:bg-paper-2 cursor-pointer transition-colors focus-ring"
              >
                <div className="relative w-28 h-[68px] rounded-card overflow-hidden shrink-0 bg-paper-3 border border-rule">
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-scrim flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <PlayCircle className="w-6 h-6 text-paper-hi" />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] px-2 py-0.5 rounded-card font-medium border border-rule bg-paper-2 text-ink-2 inline-flex items-center gap-1">
                      <span className="font-medium">{item.language === 'de' ? 'DE' : 'EN'}</span>
                      <span>{item.language === 'de' ? 'Tiếng Đức' : 'Tiếng Anh'}</span>
                    </span>
                    <span className="text-xs text-muted tabular-nums">
                      {item.sentenceCount} câu luyện tập
                    </span>
                  </div>
                  <h3 className="text-xs sm:text-sm font-medium text-ink truncate">
                    {item.title}
                  </h3>
                  <p className="text-xs text-muted truncate">
                    Kênh: {item.author}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
