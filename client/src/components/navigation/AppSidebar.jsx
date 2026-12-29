import React, { useEffect, useRef, useState } from 'react';
import {
  Headphones,
  Home,
  Flame,
  Languages,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Mic,
  PenTool,
  BookOpen,
  History,
  Trophy,
  Settings,
  X,
  Sparkles,
  GraduationCap,
  User,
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
  currentUser,
}) {
  const groups = [
    [
      'Hôm nay',
      Home,
      [
        ['home', 'Kế hoạch học'],
        ['device', 'Ngoại tuyến & đồng bộ'],
        ['daily', 'Nhiệm vụ hôm nay'],
      ],
    ],
    [
      'Luyện tập',
      Headphones,
      [
        ['immerse', 'Deutsch pur'],
        ['think', 'Tư duy tiếng Đức'],
        ['transform', 'Biến đổi câu'],
        ['coach', 'Phòng luyện tập'],
        ['studio', 'Shadowing', 'shadowing'],
        ['studio', 'Chép chính tả', 'dictation'],
        ['lessons', 'Nicos Weg', 'nicos_weg'],
        ['lessons', 'Easy German', 'easy_german'],
      ],
    ],
    [
      'Kiến thức',
      BookOpen,
      [
        ['context', 'Từ theo ngữ cảnh'],
        ['vocab', 'Sổ từ vựng cá nhân'],
        ['review', 'Ôn flashcard'],
        ['roadmap', 'Lộ trình A1–B2'],
        ['alphabet', 'Bảng chữ cái'],
      ],
    ],
    [
      'Giao tiếp',
      Mic,
      [
        ['talk', 'Độc thoại tự do'],
        ['write', 'Luyện viết'],
        ['role', 'Hội thoại AI'],
        ['speaking_coach', 'Luyện phát âm'],
      ],
    ],
    [
      'Thử thách',
      Trophy,
      [
        ['goals', 'Chuỗi & Boss tuần'],
        ['life', 'Cuộc sống tại Đức'],
        ['speed', 'Phản xạ tốc độ'],
        ['journey', 'Khám phá nước Đức'],
      ],
    ],
    [
      'Tiến bộ',
      History,
      [
        ['progress', 'Báo cáo học tập'],
        ['exam', 'Luyện thi Goethe / telc'],
        ['bank', 'Phân tích lỗi'],
        ['errors', 'Sổ lỗi sai'],
        ['overview', 'Tổng quan'],
        ['history', 'Lịch sử'],
        ['gamification', 'Thành tích'],
      ],
    ],
  ];
  const [isSkillsExpanded, setIsSkillsExpanded] = useState(null);
  const selected = ([id, , mode]) =>
    activeTab === id && (!mode || mode === (id === 'studio' ? studyMode : activeCurriculum));
  const current = groups.findIndex((g) => g[2].some(selected));
  useEffect(() => setIsSkillsExpanded(null), [activeTab, studyMode, activeCurriculum]);
  const sidebarRef = useRef(null);
  const closeButtonRef = useRef(null);
  const wasMobileOpenRef = useRef(false);
  const onCloseMobileRef = useRef(onCloseMobile);
  onCloseMobileRef.current = onCloseMobile;

  useEffect(() => {
    if (!isMobileOpen) {
      if (wasMobileOpenRef.current) {
        const menuTrigger = document.getElementById('mobile-menu-button');
        if (menuTrigger) menuTrigger.focus();
      }
      wasMobileOpenRef.current = false;
      return;
    }

    wasMobileOpenRef.current = true;
    const focusFrame = requestAnimationFrame(() => closeButtonRef.current?.focus());

    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = () => {
      if (desktop.matches) onCloseMobileRef.current?.();
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseMobileRef.current?.();
      }
      if (event.key !== 'Tab') return;

      const buttons = Array.from(sidebarRef.current.querySelectorAll('button:not(:disabled)')).filter(
        (button) => button.getClientRects().length > 0,
      );
      const first = buttons[0];
      const last = buttons.at(-1);
      if (
        !sidebarRef.current.contains(document.activeElement) ||
        document.activeElement === (event.shiftKey ? first : last)
      ) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    };
    desktop.addEventListener('change', closeOnDesktop);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(focusFrame);
      desktop.removeEventListener('change', closeOnDesktop);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileOpen]);

  const isRail = isCollapsed && !isMobileOpen;
  const showLabels = !isRail;
  const handleNavClick = (tabId, mode) => {
    const action = { vocab: onOpenVocab, gamification: onOpenGamification, profile: onOpenUserProfile }[tabId];
    if (action) action();
    else onChangeTab?.(tabId, mode);
    if (isMobileOpen) onCloseMobile?.();
  };

  const activeStyles = 'bg-accent-soft text-ink font-semibold shadow-[inset_2px_0_0_var(--color-accent)]';
  const idleStyles = 'font-medium text-ink-2 hover:bg-paper-3 hover:text-ink';
  const navClass = (active) =>
    `relative w-full flex items-center gap-3 py-2.5 rounded-lg text-xs whitespace-nowrap transition-[background-color,color,transform] duration-150 active:scale-[0.98] cursor-pointer focus-ring ${isRail ? 'justify-center px-0' : 'px-3'} ${active ? activeStyles : idleStyles}`;
  const subClass = (active) =>
    `relative w-full flex items-center gap-2.5 py-2 rounded-lg text-xs whitespace-nowrap transition-[background-color,color,transform] duration-150 active:scale-[0.98] cursor-pointer focus-ring ${isRail ? 'justify-center px-0' : 'pl-3 pr-2'} ${active ? activeStyles : idleStyles}`;
  const badgeClass = 'text-[10px] font-medium px-2 py-0.5 rounded-full bg-paper-3 text-ink-2 tabular-nums shrink-0';
  return (
    <>
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          role="presentation"
          className="studio-backdrop-enter fixed inset-0 z-40 bg-scrim lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        ref={sidebarRef}
        id="app-sidebar"
        role={isMobileOpen ? 'dialog' : undefined}
        aria-modal={isMobileOpen || undefined}
        aria-label="Điều hướng chính"
        className={`fixed top-0 bottom-0 left-0 z-50 flex-col bg-paper-2 border-r border-rule ${
          isMobileOpen ? 'flex w-72 max-w-full studio-sidebar-enter' : 'hidden lg:flex'
        } ${isCollapsed ? 'lg:w-20' : 'lg:w-64'}`}
      >
        <div className="h-16 flex items-center justify-between px-3.5 border-b border-rule shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className={`flex items-center gap-2.5 cursor-pointer rounded-card focus-ring ${isRail ? 'justify-center w-full' : 'min-w-0'}`}
            title="PolyGlot Studio"
            aria-label="PolyGlot Studio - Trang chủ"
          >
            <span className="w-9 h-9 rounded-xl bg-accent-soft flex items-center justify-center shrink-0 transition-transform duration-200 active:scale-95">
              <Headphones className="w-4 h-4 text-accent" aria-hidden="true" />
            </span>
            {showLabels && (
              <span className="flex flex-col min-w-0 text-left">
                <span className="font-display font-semibold tracking-tight text-[15px] text-ink truncate">
                  PolyGlot Studio
                </span>
                <span className="text-[10px] text-muted font-medium">German Mastery AI</span>
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:inline-flex focus-ring p-1.5 rounded-card text-muted hover:text-ink hover:bg-paper-3 transition-colors cursor-pointer active:scale-95"
            title={isCollapsed ? 'Mở rộng menu' : 'Thu nhỏ menu'}
            aria-label={isCollapsed ? 'Mở rộng menu' : 'Thu nhỏ menu'}
            aria-expanded={!isCollapsed}
            aria-controls="app-sidebar"
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onCloseMobile}
            className="inline-flex lg:hidden focus-ring p-1.5 min-h-[44px] min-w-[44px] items-center justify-center rounded-card text-muted hover:text-ink hover:bg-paper-3 transition-colors cursor-pointer active:scale-95"
            title="Đóng menu"
            aria-label="Đóng menu"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mục học tập" className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1 scrollbar-thin">
          {groups.map(([label, Icon, links], i) => {
            const open = (isSkillsExpanded ?? current) === i;
            return (
              <div key={label}>
                <button
                  className={navClass(i === current)}
                  title={label}
                  aria-label={label}
                  aria-expanded={!isRail && open}
                  onClick={() => {
                    if (isRail) {
                      onToggleCollapse();
                      setIsSkillsExpanded(i);
                    } else setIsSkillsExpanded(open ? -1 : i);
                  }}
                >
                  <Icon size={17} />
                  {showLabels && (
                    <>
                      {label}
                      <ChevronDown
                        size={14}
                        className={'ml-auto transition-transform ' + (open ? 'rotate-180' : '')}
                      />
                    </>
                  )}
                </button>
                {showLabels && open && (
                  <div className="ml-5 border-l border-rule pl-1 my-1">
                    {links.map(([id, title, mode]) => {
                      const active = selected([id, title, mode]);
                      const count = id === 'vocab' ? savedVocabCount : id === 'history' ? historyCount : 0;
                      return (
                        <button
                          key={title}
                          title={title}
                          className={subClass(active)}
                          aria-current={active ? 'page' : undefined}
                          onClick={() => handleNavClick(id, mode)}
                        >
                          {title}
                          {count > 0 && <span className={badgeClass}>{count}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="p-3 border-t border-rule shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('profile')}
            className={`w-full flex items-center gap-2.5 p-2 rounded-card bg-paper-hi hover:bg-paper-3 border border-rule transition-colors cursor-pointer text-left focus-ring active:scale-[0.99] ${
              isRail ? 'justify-center' : ''
            }`}
            title={`Người dùng: ${currentUser?.username || 'Khách'}`}
            aria-label={`Người dùng: ${currentUser?.username || 'Khách'} - Cài đặt tài khoản`}
          >
            <div className="w-7 h-7 rounded-full bg-paper-3 border border-rule flex items-center justify-center text-xs text-ink-2 shrink-0">
              {currentUser?.avatar || <User className="w-3.5 h-3.5" aria-hidden="true" />}
            </div>
            {showLabels && (
              <div className="flex-1 min-w-0">
                <span className="text-xs font-medium text-ink block truncate">
                  {currentUser?.username || 'Đăng nhập'}
                </span>
                <span className="text-[10px] text-muted block">Cài đặt tài khoản</span>
              </div>
            )}
            {showLabels && <Settings className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />}
          </button>
        </div>
      </aside>
    </>
  );
}
