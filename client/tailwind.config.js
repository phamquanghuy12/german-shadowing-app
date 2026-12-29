const alphaVar = (cssVar) => ({ opacityValue }) => {
  if (opacityValue === undefined) return `var(${cssVar})`;
  const num = Number(opacityValue);
  const pct = Number.isFinite(num)
    ? `${Math.round(num * 10000) / 100}%`
    : `calc(${opacityValue} * 100%)`;
  return `color-mix(in oklab, var(${cssVar}) ${pct}, transparent)`;
};

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Hallmark Studio Semantic Tokens
        paper: alphaVar('--color-paper'),
        'paper-hi': alphaVar('--color-paper-hi'),
        'paper-2': alphaVar('--color-paper-2'),
        'paper-3': alphaVar('--color-paper-3'),
        ink: alphaVar('--color-ink'),
        'ink-2': alphaVar('--color-ink-2'),
        muted: alphaVar('--color-muted'),
        rule: alphaVar('--color-rule'),
        accent: alphaVar('--color-accent'),
        'accent-ink': alphaVar('--color-accent-ink'),
        'accent-soft': alphaVar('--color-accent-soft'),
        focus: alphaVar('--color-focus'),
        scrim: alphaVar('--color-scrim'),

        // Status Feedback Tokens
        success: alphaVar('--color-success'),
        'success-bg': alphaVar('--color-success-bg'),
        'success-border': alphaVar('--color-success-border'),
        warning: alphaVar('--color-warning'),
        'warning-bg': alphaVar('--color-warning-bg'),
        'warning-border': alphaVar('--color-warning-border'),
        error: alphaVar('--color-error'),
        'error-bg': alphaVar('--color-error-bg'),
        'error-border': alphaVar('--color-error-border'),
        'error-container': alphaVar('--color-error-bg'),

        // Backwards-Compatible Surface Aliases
        surface: alphaVar('--color-paper'),
        'surface-dim': alphaVar('--color-paper-2'),
        'surface-bright': alphaVar('--color-paper-3'),
        'surface-container-lowest': alphaVar('--color-paper-2'),
        'surface-container-low': alphaVar('--color-paper-2'),
        'surface-container': alphaVar('--color-paper-hi'),
        'surface-container-high': alphaVar('--color-paper-3'),
        'surface-container-highest': alphaVar('--color-paper-3'),
        'on-surface': alphaVar('--color-ink'),
        'on-surface-variant': alphaVar('--color-ink-2'),
        outline: alphaVar('--color-muted'),
        'outline-variant': alphaVar('--color-rule'),

        // Backwards-Compatible Brand Aliases
        primary: alphaVar('--color-ink'),
        'primary-container': alphaVar('--color-accent'),
        'on-primary': alphaVar('--color-paper-hi'),
        'on-primary-container': alphaVar('--color-accent-ink'),
        'inverse-primary': alphaVar('--color-ink'),
        'primary-fixed': alphaVar('--color-accent-soft'),
        'primary-fixed-dim': alphaVar('--color-accent'),

        secondary: alphaVar('--color-ink'),
        'secondary-container': alphaVar('--color-paper-3'),
        'on-secondary': alphaVar('--color-paper-hi'),
        'on-secondary-container': alphaVar('--color-ink'),
        'secondary-fixed': alphaVar('--color-paper-2'),
        'secondary-fixed-dim': alphaVar('--color-paper-3'),

        tertiary: alphaVar('--color-warning'),
        'tertiary-container': alphaVar('--color-warning-bg'),
        'tertiary-fixed': alphaVar('--color-warning'),
        'tertiary-fixed-dim': alphaVar('--color-warning'),
        'on-tertiary-container': alphaVar('--color-warning'),

        // German Noun Genders (RULES.md)
        'gender-der': alphaVar('--color-gender-der'),
        'gender-der-bg': alphaVar('--color-gender-der-bg'),
        'gender-der-border': alphaVar('--color-gender-der-border'),
        'gender-die': alphaVar('--color-gender-die'),
        'gender-die-bg': alphaVar('--color-gender-die-bg'),
        'gender-die-border': alphaVar('--color-gender-die-border'),
        'gender-das': alphaVar('--color-gender-das'),
        'gender-das-bg': alphaVar('--color-gender-das-bg'),
        'gender-das-border': alphaVar('--color-gender-das-border'),
        'gender-plural': alphaVar('--color-gender-plural'),
        'gender-plural-bg': alphaVar('--color-gender-plural-bg'),
        'gender-plural-border': alphaVar('--color-gender-plural-border'),

        // Diff Feedback
        'diff-match': alphaVar('--color-success'),
        'diff-warn': alphaVar('--color-warning'),
        'diff-error': alphaVar('--color-error'),
      },
      fontFamily: {
        display: ['var(--font-display)'],
        headline: ['var(--font-display)'],
        sans: ['var(--font-body)'],
        body: ['var(--font-body)'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        transcription: ['var(--font-body)'],
      },
      borderRadius: {
        DEFAULT: 'var(--radius-card)',
        card: 'var(--radius-card)',
        control: 'var(--radius-control)',
        pill: 'var(--radius-pill)',
        sm: '8px',
        md: '10px',
        lg: '12px',
        xl: '14px',
        '2xl': '16px',
        '3xl': '20px',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        sheet: 'var(--shadow-sheet)',
      },
    },
  },
  plugins: [],
};
