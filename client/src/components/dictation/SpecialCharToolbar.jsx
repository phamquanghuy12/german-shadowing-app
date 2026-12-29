import React from 'react';
import { Tag, Zap } from 'lucide-react';
import { GERMAN_SPECIAL_CHARS } from '../../utils/germanUtils';

export default function SpecialCharToolbar({
  language = 'de',
  properNouns = [],
  onInsertChar,
  onInsertProperNoun,
  isLiveCheck,
  onToggleLiveCheck,
  strictGerman,
  onToggleStrict
}) {
  return (
    <div className="flex flex-col gap-2.5">
      {/* Proper Nouns Hint Bar */}
      {properNouns.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded bg-paper-2 px-3 py-2 text-xs">
          <span className="flex shrink-0 items-center gap-1 font-medium text-ink-2">
            <Tag className="h-3.5 w-3.5 text-muted" />
            <span>Tên riêng:</span>
          </span>
          <div className="flex flex-wrap gap-1.5">
            {properNouns.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => onInsertProperNoun && onInsertProperNoun(name)}
                className="studio-btn focus-ring min-h-0 px-2 py-1 text-xs"
                title={`Nhấn để chèn “${name}”`}
              >
                <span>{name}</span>
                <span className="text-[10px] font-medium text-muted">+</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* German Special Characters Virtual Keyboard & Toggles */}
      <div className="flex flex-wrap items-center gap-1.5">
        {language === 'de' && (
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Ký tự tiếng Đức">
            <span className="mr-1 w-full text-xs text-muted sm:w-auto">Ký tự Đức</span>
            {GERMAN_SPECIAL_CHARS.map(({ char, label }) => (
              <button
                key={char}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onInsertChar && onInsertChar(char)}
                className="studio-btn focus-ring min-w-8 px-0 font-body text-sm"
                title={`Chèn ký tự ${char}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <div className="ml-auto flex flex-wrap items-center gap-3">
          {/* Live Check Toggle */}
          <label className="flex cursor-pointer select-none items-center gap-1.5 text-xs text-ink-2 transition-colors hover:text-ink" title="Bật/tắt kiểm tra từ Xanh/Đỏ ngay khi gõ">
            <input
              type="checkbox"
              checked={isLiveCheck}
              onChange={(e) => onToggleLiveCheck && onToggleLiveCheck(e.target.checked)}
              className="h-3.5 w-3.5 cursor-pointer accent-accent focus-ring"
            />
            <span className="flex items-center gap-1">
              <Zap className="h-3 w-3 text-muted" />
              <span>Kiểm tra tức thì (Xanh/Đỏ)</span>
            </span>
          </label>

          {language === 'de' && (
            <label className="flex cursor-pointer select-none items-center gap-1.5 text-xs text-ink-2 transition-colors hover:text-ink">
              <input
                type="checkbox"
                checked={strictGerman}
                onChange={(e) => onToggleStrict && onToggleStrict(e.target.checked)}
                className="h-3.5 w-3.5 cursor-pointer accent-accent focus-ring"
              />
              <span>Bắt buộc viết hoa danh từ</span>
            </label>
          )}
        </div>
      </div>
    </div>
  );
}
