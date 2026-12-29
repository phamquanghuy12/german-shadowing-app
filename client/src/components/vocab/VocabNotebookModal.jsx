import React, { useState } from 'react';
import { X, Bookmark, Trash2, Volume2, Download, Search } from 'lucide-react';
import { getGermanNounInfo, getGenderStyles } from '../../utils/germanGrammar';

export default function VocabNotebookModal({
  isOpen,
  onClose,
  savedWords = [],
  onRemoveWord,
  onClearAll
}) {
  const [filterLang, setFilterLang] = useState('all');
  const [filterType, setFilterType] = useState('all'); // 'all' | 'nouns' | 'other'
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const filtered = savedWords.filter((item) => {
    const matchLang = filterLang === 'all' || item.language === filterLang;
    const matchSearch = item.word.toLowerCase().includes(search.toLowerCase()) ||
                        (item.context && item.context.toLowerCase().includes(search.toLowerCase()));

    const nounInfo = item.language === 'de' ? getGermanNounInfo(item.word) : null;
    const isNoun = Boolean(nounInfo);

    if (filterType === 'nouns') {
      return matchLang && matchSearch && isNoun;
    }
    return matchLang && matchSearch;
  });

  const handleSpeak = (word, lang) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = lang === 'de' ? 'de-DE' : 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(savedWords, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `polyglot-vocab-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-scrim overflow-y-auto">
      <div className="studio-sheet relative w-full max-w-3xl flex flex-col max-h-[85vh] overflow-hidden my-auto">

        {/* Modal Top Header */}
        <div className="p-5 sm:p-6 border-b border-rule flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-card bg-paper-2 flex items-center justify-center shrink-0">
              <Bookmark className="w-6 h-6 text-ink-2" />
            </div>
            <div>
              <div className="text-[11px] font-medium text-muted mb-0.5">
                Kho từ vựng cá nhân
              </div>
              <h2 className="font-display font-normal tracking-tight text-ink text-base sm:text-lg">
                Sổ Từ Vựng & Tra Cứu 1-Chạm ({savedWords.length} từ)
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="focus-ring w-9 h-9 rounded-card bg-paper-2 hover:bg-paper-3 text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title="Đóng sổ từ vựng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="p-3.5 sm:p-4 border-b border-rule bg-paper-2 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-1 max-w-sm">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm từ vựng hoặc câu ngữ cảnh…"
                className="studio-input focus-ring w-full pl-9 pr-3 text-xs"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setFilterType(filterType === 'nouns' ? 'all' : 'nouns')}
              className={`studio-btn focus-ring ${
                filterType === 'nouns' ? 'border-ink bg-accent-soft' : ''
              }`}
            >
              Chỉ danh từ (der/die/das)
            </button>

            <select
              value={filterLang}
              onChange={(e) => setFilterLang(e.target.value)}
              aria-label="Lọc theo ngôn ngữ"
              className="studio-input focus-ring text-xs font-medium cursor-pointer"
            >
              <option value="all">Mọi ngôn ngữ</option>
              <option value="de">Tiếng Đức</option>
              <option value="en">Tiếng Anh</option>
            </select>

            {savedWords.length > 0 && (
              <button
                type="button"
                onClick={handleExportJSON}
                className="studio-btn focus-ring"
                title="Tải về file JSON"
              >
                <Download className="w-3.5 h-3.5 text-ink-2" />
                <span>Xuất file</span>
              </button>
            )}
          </div>
        </div>

        {/* Word Rows */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-muted">
              <Bookmark className="w-10 h-10 mx-auto text-muted mb-2 opacity-50" />
              <p className="font-display font-normal text-ink text-sm">Không có từ vựng nào</p>
              <p className="text-xs mt-1">Click vào bất kỳ từ nào trên kịch bản video để tra từ và bấm “Lưu từ”.</p>
            </div>
          ) : (
            <div className="studio-set">
              {filtered.map((item, idx) => {
                const nounInfo = item.language === 'de' ? getGermanNounInfo(item.word) : null;
                const genderStyle = nounInfo ? getGenderStyles(nounInfo.gender) : null;

                return (
                  <div key={idx} className="py-4 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        {genderStyle && (
                          <span className={`px-2.5 py-0.5 rounded-card text-xs font-medium border ${genderStyle.pillClass}`}>
                            {genderStyle.article}
                          </span>
                        )}
                        <h4 className="font-display font-normal tracking-tight text-base text-ink">
                          {item.word}
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleSpeak(item.word, item.language)}
                          className="focus-ring p-1 rounded-card text-ink-2 hover:text-ink hover:bg-paper-2 transition-colors"
                          title="Nghe phát âm"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveWord(item.word)}
                        className="focus-ring text-muted hover:text-error transition-colors p-1 rounded-card"
                        title="Xóa khỏi sổ tay"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {item.context && (
                      <div className="p-3 rounded-card bg-paper-2 text-xs text-ink-2 italic">
                        “{item.context}”
                      </div>
                    )}

                    {nounInfo && nounInfo.vi && (
                      <div className="text-xs text-muted flex items-center gap-1.5 pt-1 flex-wrap">
                        <span>Nghĩa tiếng Việt:</span>
                        <strong className="text-ink font-medium">{nounInfo.vi}</strong>
                        {nounInfo.plural && (
                          <span className="text-[11px] text-ink-2 tabular-nums">
                            (Số nhiều: die {nounInfo.plural})
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
