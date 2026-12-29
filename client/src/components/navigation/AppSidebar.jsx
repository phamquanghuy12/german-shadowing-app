import React, { useState } from 'react';
import {
  Headphones, Home, Flame, Languages, Bookmark, ChevronLeft,
  ChevronRight, ChevronDown, Mic, PenTool, BookOpen, History,
  Trophy, Settings, X, Sparkles, GraduationCap, User
} from 'lucide-react';

export default function AppSidebar({
  activeTab = 'studio',
  studyMode = 'dictation',
  activeCurriculum = 'nicos_weg',
  onChangeTab,
  savedVocabCount = 0,
  historyCount = 0,
  isCollapsed = false,
  onToggleCollapse,
  isMobileOpen = false,
  onCloseMobile,
  onOpenVocab,
  onOpenGamification,
  onOpenUserProfile,
  currentUser
}) {
  const [isSkillsExpanded, setIsSkillsExpanded] = useState(true);

  const handleNavClick = (tabId, mode) => {
    if (tabId === 'vocab') {
      if (onOpenVocab) onOpenVocab();
    } else if (tabId === 'gamification') {
      if (onOpenGamification) onOpenGamification();
    } else if (tabId === 'profile') {
      if (onOpenUserProfile) onOpenUserProfile();
    } else if (tabId === 'today') {
      if (onChangeTab) onChangeTab('alphabet');
    } else {
      if (onChangeTab) onChangeTab(tabId, mode);
    }
    if (isMobileOpen && onCloseMobile) {
      onCloseMobile();
    }
  };

  const isSkillsActive = activeTab === 'speaking_coach' || activeTab === 'lessons' || activeTab === 'playlist' ||
    (activeTab === 'studio' && (studyMode === 'shadowing' || studyMode === 'dictation'));

  const navClass = (active) => `w-full flex items-center gap-3 py-2.5 rounded-card text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-ring border-l-2 ${isCollapsed ? 'justify-center px-0' : 'px-3'} ${active ? 'border-accent bg-paper-hi text-ink' : 'border-transparent text-ink-2 hover:bg-paper-3 hover:text-ink'}`;
  const subClass = (active) => `w-full flex items-center gap-2.5 py-2 rounded-card text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-ring border-l-2 ${isCollapsed ? 'justify-center px-0' : 'pl-3 pr-2'} ${active ? 'border-accent bg-paper-hi text-ink' : 'border-transparent text-ink-2 hover:bg-paper-3 hover:text-ink'}`;
  const badgeClass = 'text-[10px] font-medium px-1.5 py-0.5 rounded-card bg-paper-3 text-ink-2 tabular-nums shrink-0';

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-scrim lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-paper-2 border-r border-rule transition-transform motion-reduce:transition-none duration-200 ${
          isMobileOpen
            ? 'translate-x-0 w-72'
            : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-20' : 'lg:w-64'}`}
      >
        {/* Header / Brand Logo */}
        <div className="h-16 flex items-center justify-between px-3.5 border-b border-rule shrink-0">
          <div
            onClick={() => handleNavClick('studio')}
            className={`flex items-center gap-2.5 cursor-pointer ${isCollapsed ? 'justify-center w-full' : ''}`}
            title="PolyGlot Studio"
          >
            <div className="w-9 h-9 rounded-card border border-rule bg-paper-hi flex items-center justify-center shrink-0">
              <Headphones className="w-4 h-4 text-ink" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="font-display font-normal tracking-tight text-[15px] text-ink truncate">
                  PolyGlot Studio
                </span>
                <span className="text-[10px] text-muted font-medium">
                  German Mastery AI
                </span>
              </div>
            )}
          </div>

          {/* Desktop Collapse Button */}
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:inline-flex focus-ring p-1.5 rounded-card text-muted hover:text-ink hover:bg-paper-3 transition-colors cursor-pointer"
            title={isCollapsed ? 'Mở rộng menu' : 'Thu nhỏ menu'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="inline-flex lg:hidden focus-ring p-1.5 rounded-card text-muted hover:text-ink hover:bg-paper-3 transition-colors cursor-pointer"
            title="Đóng menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items (Scrollable) */}
        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1 scrollbar-thin">
          {/* 1. Trang chủ */}
          <button
            type="button"
            onClick={() => handleNavClick('studio')}
            className={navClass(activeTab === 'studio' && !studyMode)}
            title="Trang chủ / Studio"
          >
            <Home className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span>Trang chủ</span>}
          </button>

          {/* 2. Hôm nay (Mục tiêu & 5 âm tiêu điểm) */}
          <button
            type="button"
            onClick={() => handleNavClick('today')}
            className={navClass(false)}
            title="Hôm nay: 5 âm tiêu điểm & Nhiệm vụ ngày"
          >
            <Flame className="w-4 h-4 shrink-0" />
            {!isCollapsed && (
              <div className="flex items-center justify-between flex-1 min-w-0">
                <span>Hôm nay</span>
                <span className={badgeClass}>5 âm</span>
              </div>
            )}
          </button>

          {/* 3. Bắt đầu từ 0 (Bảng chữ cái) */}
          <button
            type="button"
            onClick={() => handleNavClick('alphabet')}
            className={navClass(activeTab === 'alphabet')}
            title="Bắt đầu từ 0: Bảng chữ cái ABC & Umlaute"
          >
            <Languages className="w-4 h-4 shrink-0" />
            {!isCollapsed && (
              <div className="flex items-center justify-between flex-1 min-w-0">
                <span>Bắt đầu từ 0</span>
                <span className={badgeClass}>ABC</span>
              </div>
            )}
          </button>

          {/* 4. Sổ từ vựng */}
          <button
            type="button"
            onClick={() => handleNavClick('vocab')}
            className={navClass(false)}
            title="Sổ từ vựng cá nhân"
          >
            <Bookmark className="w-4 h-4 shrink-0" />
            {!isCollapsed && (
              <div className="flex items-center justify-between flex-1 min-w-0">
                <span>Từ vựng</span>
                {savedVocabCount > 0 && (
                  <span className={badgeClass}>{savedVocabCount}</span>
                )}
              </div>
            )}
          </button>

          {/* 5. Nhóm Kỹ năng (Expandable Accordion) */}
          <div className="pt-2">
            {!isCollapsed ? (
              <button
                type="button"
                onClick={() => setIsSkillsExpanded(!isSkillsExpanded)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-card text-xs font-medium transition-colors cursor-pointer focus-ring ${
                  isSkillsActive ? 'text-ink bg-paper-hi' : 'text-muted hover:text-ink hover:bg-paper-3'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Kỹ năng</span>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isSkillsExpanded ? 'rotate-180' : ''}`} />
              </button>
            ) : (
              <div className="my-1 border-t border-rule" />
            )}

            {/* Sub-items under Kỹ năng */}
            {(isSkillsExpanded || isCollapsed) && (
              <div className={`space-y-0.5 mt-1 ${!isCollapsed ? 'pl-2' : ''}`}>
                {/* 5.1 Nghe (Shadowing) */}
                <button
                  type="button"
                  onClick={() => handleNavClick('studio', 'shadowing')}
                  className={subClass(activeTab === 'studio' && studyMode === 'shadowing')}
                  title="Nghe & Nhại giọng (Shadowing)"
                >
                  <Headphones className="w-3.5 h-3.5 shrink-0" />
                  {!isCollapsed && <span>Nghe (Shadowing)</span>}
                </button>

                {/* 5.2 Luyện nói AI (Speaking Coach) */}
                <button
                  type="button"
                  onClick={() => handleNavClick('speaking_coach')}
                  className={subClass(activeTab === 'speaking_coach')}
                  title="Luyện phát âm AI (Speaking Coach)"
                >
                  <Mic className="w-3.5 h-3.5 shrink-0" />
                  {!isCollapsed && (
                    <div className="flex items-center justify-between flex-1 min-w-0">
                      <span>Nói (Speaking Coach)</span>
                      <span className={badgeClass}>AI</span>
                    </div>
                  )}
                </button>

                {/* 5.3 Viết (Dictation) */}
                <button
                  type="button"
                  onClick={() => handleNavClick('studio', 'dictation')}
                  className={subClass(activeTab === 'studio' && studyMode === 'dictation')}
                  title="Viết (Chép chính tả / Dictation)"
                >
                  <PenTool className="w-3.5 h-3.5 shrink-0" />
                  {!isCollapsed && <span>Viết (Chép chính tả)</span>}
                </button>

                {/* 5.4 Nicos Weg (DW) */}
                <button
                  type="button"
                  onClick={() => handleNavClick('lessons', 'nicos_weg')}
                  className={subClass((activeTab === 'lessons' || activeTab === 'playlist') && activeCurriculum !== 'easy_german')}
                  title="Nicos Weg (DW) - 80 tập cốt truyện"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  {!isCollapsed && (
                    <div className="flex items-center justify-between flex-1 min-w-0">
                      <span>Nicos Weg (DW)</span>
                      <span className={badgeClass}>80 tập</span>
                    </div>
                  )}
                </button>

                {/* 5.5 Easy German (A1) */}
                <button
                  type="button"
                  onClick={() => handleNavClick('lessons', 'easy_german')}
                  className={subClass((activeTab === 'lessons' || activeTab === 'playlist') && activeCurriculum === 'easy_german')}
                  title="Easy German (A1) - 10 tập giao tiếp"
                >
                  <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                  {!isCollapsed && (
                    <div className="flex items-center justify-between flex-1 min-w-0">
                      <span>Easy German (A1)</span>
                      <span className={badgeClass}>10 tập</span>
                    </div>
                  )}
                </button>
              </div>
            )}
          </div>

          <div className="my-2 border-t border-rule" />

          {/* 6. Lịch sử học tập */}
          <button
            type="button"
            onClick={() => handleNavClick('history')}
            className={navClass(activeTab === 'history')}
            title="Lịch sử bài học đã luyện"
          >
            <History className="w-4 h-4 shrink-0" />
            {!isCollapsed && (
              <div className="flex items-center justify-between flex-1 min-w-0">
                <span>Lịch sử bài học</span>
                {historyCount > 0 && (
                  <span className={badgeClass}>{historyCount}</span>
                )}
              </div>
            )}
          </button>

          {/* 7. Thành tích & Gamification */}
          <button
            type="button"
            onClick={() => handleNavClick('gamification')}
            className={navClass(false)}
            title="Thành tích, Cấp độ Level & Huy hiệu"
          >
            <Trophy className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span>Thành tích & Level</span>}
          </button>
        </div>

        {/* Footer User Profile Pill */}
        <div className="p-3 border-t border-rule shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('profile')}
            className={`w-full flex items-center gap-2.5 p-2 rounded-card bg-paper-hi hover:bg-paper-3 border border-rule transition-colors cursor-pointer text-left focus-ring ${
              isCollapsed ? 'justify-center' : ''
            }`}
            title={`Người dùng: ${currentUser?.username || 'Khách'}`}
          >
            <div className="w-7 h-7 rounded-full bg-paper-3 border border-rule flex items-center justify-center text-xs text-ink-2 shrink-0">
              {currentUser?.avatar || <User className="w-3.5 h-3.5" />}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <span className="text-xs font-medium text-ink block truncate">
                  {currentUser?.username || 'Đăng nhập'}
                </span>
                <span className="text-[10px] text-muted block">
                  Cài đặt tài khoản
                </span>
              </div>
            )}
            {!isCollapsed && <Settings className="w-3.5 h-3.5 text-muted shrink-0" />}
          </button>
        </div>
      </aside>
    </>
  );
}
