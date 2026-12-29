import React, { useState } from 'react';
import {
  Menu, Search, Bookmark, HelpCircle, Trophy, Clipboard,
  ArrowRight, ChevronDown, User
} from 'lucide-react';

export default function Header({
  onOpenMobileMenu,
  onLoadVideo,
  isLoading,
  currentLanguage,
  onChangeLanguage,
  onOpenVocab,
  savedVocabCount = 0,
  onOpenShortcuts,
  gamificationData,
  onOpenGamification,
  currentUser,
  onOpenUserProfile
}) {
  const [inputUrl, setInputUrl] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputUrl.trim()) {
      onLoadVideo(inputUrl.trim(), currentLanguage);
    }
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputUrl(text);
        onLoadVideo(text.trim(), currentLanguage);
      }
    } catch (e) {
      // Clipboard access denied, keep manual input
    }
  };

  const streakCount = gamificationData?.streak?.currentStreak || 0;

  return (
    <header className="sticky top-0 z-30 h-16 bg-paper-hi border-b border-rule">
      <div className="w-full px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Mobile Hamburger & Language Selector */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="studio-btn-ghost focus-ring lg:hidden p-2"
            title="Mở menu điều hướng"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center p-1 bg-paper-2 rounded-pill">
            <button
              type="button"
              onClick={() => onChangeLanguage('de')}
              className={`focus-ring px-3 py-1 rounded-pill text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                currentLanguage === 'de' ? 'bg-paper-hi text-ink shadow-card' : 'text-muted hover:text-ink'
              }`}
              title="Tiếng Đức (Deutsch)"
            >
              DE
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`focus-ring px-3 py-1 rounded-pill text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                currentLanguage === 'en' ? 'bg-paper-hi text-ink shadow-card' : 'text-muted hover:text-ink'
              }`}
              title="Tiếng Anh (English)"
            >
              EN
            </button>
          </div>
        </div>

        {/* Center: YouTube URL Input Bar */}
        <div className="flex-1 max-w-xl mx-2 min-w-0">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="Dán link YouTube (VD: Nicos Weg, Easy German)…"
                className="studio-input w-full pl-8 pr-3 text-xs"
              />
            </div>
            {!inputUrl && (
              <button
                type="button"
                onClick={handlePasteClipboard}
                className="studio-btn-ghost hidden md:inline-flex focus-ring"
                title="Dán từ Clipboard"
              >
                <Clipboard className="w-3 h-3" />
                <span>Dán</span>
              </button>
            )}
            <button
              type="submit"
              disabled={isLoading || !inputUrl.trim()}
              className="studio-btn shrink-0 focus-ring"
              title="Tải bài học"
            >
              <span>{isLoading ? 'Đang tải…' : 'Tải'}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </form>
        </div>

        {/* Right: Gamification, Vocab & User Profile */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onOpenGamification}
            className="studio-btn-ghost focus-ring px-2" 
            title={`Thành tích & Thói quen (${streakCount} ngày streak)`}
          >
            <Trophy className="w-3.5 h-3.5 text-muted" />
            {streakCount > 0 && (
              <span className="text-xs font-medium text-ink tabular-nums">{streakCount}d</span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenVocab}
            className="studio-btn-ghost focus-ring px-2"
            title="Sổ từ vựng cá nhân"
          >
            <Bookmark className="w-3.5 h-3.5 text-muted" />
            {savedVocabCount > 0 && (
              <span className="text-[10px] font-medium tabular-nums px-1.5 py-0.5 rounded-card bg-paper-3 text-ink-2">
                {savedVocabCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenShortcuts}
            className="studio-btn-ghost hidden sm:inline-flex focus-ring px-2"
            title="Phím tắt học tập"
          >
            <HelpCircle className="w-3.5 h-3.5 text-muted" />
          </button>

          <div className="pl-1 border-l border-rule">
            <button
              type="button"
              onClick={onOpenUserProfile}
              className="studio-btn-ghost focus-ring px-2"
              title={`Người dùng: ${currentUser?.username || 'Khách'} - Nhấp để đổi tài khoản`}
            >
              <span className="w-6 h-6 rounded-full bg-paper-3 border border-rule flex items-center justify-center text-[10px] text-ink-2 shrink-0">
                {currentUser?.avatar || <User className="w-3.5 h-3.5" />}
              </span>
              <span className="hidden sm:inline text-xs font-medium text-ink max-w-[90px] truncate">
                {currentUser?.username || 'Đăng nhập'}
              </span>
              <ChevronDown className="w-3 h-3 text-muted" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
