import { useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const STORAGE_KEY = 'polyglot-theme';

function readStoredTheme() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  const hasManualChoice = useRef(false);
  const isDark = theme === 'dark';

  useEffect(() => {
    hasManualChoice.current = Boolean(readStoredTheme());
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const syncSystemTheme = () => {
      if (hasManualChoice.current) return;
      const next = media.matches ? 'dark' : 'light';
      applyTheme(next);
      setTheme(next);
    };
    syncSystemTheme();
    media.addEventListener('change', syncSystemTheme);
    return () => media.removeEventListener('change', syncSystemTheme);
  }, []);

  const toggle = () => {
    const next = isDark ? 'light' : 'dark';
    hasManualChoice.current = true;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage may be unavailable (private mode / blocked); still switch for this session.
    }
    applyTheme(next);
    setTheme(next);
  };

  const stateLabel = isDark ? 'Chế độ tối' : 'Chế độ sáng';
  const actionLabel = isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối';
  const Icon = isDark ? Moon : Sun;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Chế độ tối"
      title={actionLabel}
      aria-pressed={isDark}
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-control border border-rule bg-paper-hi px-2 text-xs font-medium text-ink-2 transition-colors duration-150 hover:bg-paper-2 hover:text-ink focus-ring sm:px-3"
    >
      <Icon
        key={theme}
        aria-hidden="true"
        size={18}
        strokeWidth={1.8}
        className="motion-safe:animate-[theme-icon-swap_var(--dur-short)_var(--ease-out)]"
      />
      <span aria-hidden="true" className="hidden md:inline">{stateLabel}</span>
    </button>
  );
}
