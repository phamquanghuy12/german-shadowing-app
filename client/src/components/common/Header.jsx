import React, { useState } from 'react';
import {
  Menu, Search, Bookmark, HelpCircle, Trophy, Clipboard,
  ArrowRight, ChevronDown, User
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';

export default function Header({
  onOpenMobileMenu,
  isMobileMenuOpen = false,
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
    <header className="sticky top-0 z-30 bg-paper-hi border-b border-rule">
      <div className="w-full px-2 sm:px-6 py-2 lg:h-16 lg:py-0 grid grid-cols-[auto_minmax(0,1fr)] lg:grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 sm:gap-x-3 gap-y-2">
        {/* Left: Mobile Hamburger & Language Selector */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          <button
            id="mobile-menu-button"
            type="button"
            onClick={onOpenMobileMenu}
            className="studio-btn-ghost focus-ring lg:hidden p-0 min-h-[44px] min-w-[40px] shrink-0 active:scale-95"
            title="Mở menu điều hướng"
            aria-label="Mở menu điều hướng"
            aria-controls="app-sidebar"
            aria-expanded={isMobileMenuOpen}
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="flex items-center p-0.5 sm:p-1 bg-paper-2 rounded-pill shrink-0">
            <button
              type="button"
              onClick={() => onChangeLanguage('de')}
              aria-pressed={currentLanguage === 'de'}
              className={`focus-ring px-2 sm:px-3 min-h-[40px] sm:min-h-[32px] rounded-pill text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                currentLanguage === 'de' ? 'bg-paper-hi text-ink shadow-card' : 'text-muted hover:text-ink'
              }`}
              title="Tiếng Đức (Deutsch)"
            >
              DE
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              aria-pressed={currentLanguage === 'en'}
              className={`focus-ring px-2 sm:px-3 min-h-[40px] sm:min-h-[32px] rounded-pill text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                currentLanguage === 'en' ? 'bg-paper-hi text-ink shadow-card' : 'text-muted hover:text-ink'
              }`}
              title="Tiếng Anh (English)"
            >
              EN
            </button>
          </div>
        </div>

        {/* Center: YouTube URL Input Bar (own full-width row on mobile) */}
        <div className="col-span-2 row-start-2 lg:col-span-1 lg:col-start-2 lg:row-start-1 w-full min-w-0">
          <form onSubmit={handleSubmit} className="flex items-center gap-1.5 sm:gap-2">
            <div className="relative flex-1 min-w-0">
              <label htmlFor="header-youtube-url" className="sr-only">
                Dán link YouTube để tải bài học
              </label>
              <Search
                className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="header-youtube-url"
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="Dán link YouTube…"
                autoComplete="off"
                className="studio-input studio-input--icon w-full pr-3 text-xs sm:text-sm min-h-[44px] focus-ring"
              />
            </div>
            {!inputUrl && (
              <button
                type="button"
                onClick={handlePasteClipboard}
                className="studio-btn-ghost hidden md:inline-flex focus-ring min-h-[44px]"
                title="Dán từ Clipboard"
              >
                <Clipboard className="w-3 h-3" aria-hidden="true" />
                <span>Dán</span>
              </button>
            )}
            <button
              type="submit"
              disabled={isLoading || !inputUrl.trim()}
              className="studio-btn-primary shrink-0 focus-ring min-h-[44px] px-3 sm:px-4"
              title="Tải bài học"
            >
              <span>{isLoading ? 'Đang tải…' : 'Tải'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </form>
        </div>

        {/* Right: Theme, Gamification, Vocab & User Profile */}
        <div className="flex items-center gap-0.5 sm:gap-1 justify-self-end col-start-2 row-start-1 lg:col-start-3 min-w-0">
          <div className="shrink-0 flex items-center">
            <ThemeToggle />
          </div>

          <button
            type="button"
            onClick={onOpenGamification}
            className="studio-btn-ghost focus-ring px-1.5 sm:px-2 min-h-[44px] min-w-[36px] active:scale-95"
            title={`Thành tích & Thói quen (${streakCount} ngày streak)`}
            aria-label={`Thành tích & Thói quen (${streakCount} ngày streak)`}
          >
            <Trophy className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
            {streakCount > 0 && (
              <span className="hidden sm:inline text-xs font-medium text-ink tabular-nums">{streakCount}d</span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenVocab}
            className="studio-btn-ghost focus-ring px-1.5 sm:px-2 min-h-[44px] min-w-[36px] active:scale-95"
            title="Sổ từ vựng cá nhân"
            aria-label={savedVocabCount ? `Sổ từ vựng cá nhân (${savedVocabCount} từ)` : 'Sổ từ vựng cá nhân'}
          >
            <Bookmark className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
            {savedVocabCount > 0 && (
              <span className="text-[10px] font-medium tabular-nums px-1.5 py-0.5 rounded-card bg-paper-3 text-ink-2">
                {savedVocabCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenShortcuts}
            className="studio-btn-ghost hidden sm:inline-flex focus-ring px-2 min-h-[44px]"
            title="Phím tắt học tập"
            aria-label="Phím tắt học tập"
          >
            <HelpCircle className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
          </button>

          <div className="pl-1 border-l border-rule shrink-0">
            <button
              type="button"
              onClick={onOpenUserProfile}
              className="studio-btn-ghost focus-ring px-1.5 sm:px-2 min-h-[44px] active:scale-95"
              title={`Người dùng: ${currentUser?.username || 'Khách'} - Nhấp để đổi tài khoản`}
            >
              <span className="w-6 h-6 rounded-full bg-paper-3 border border-rule flex items-center justify-center text-[10px] text-ink-2 shrink-0">
                {currentUser?.avatar || <User className="w-3.5 h-3.5" aria-hidden="true" />}
              </span>
              <span className="hidden sm:inline text-xs font-medium text-ink max-w-[90px] truncate">
                {currentUser?.username || 'Đăng nhập'}
              </span>
              <ChevronDown className="hidden sm:block w-3 h-3 text-muted" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
