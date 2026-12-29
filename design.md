# Design: PolyGlot Studio

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: editorial
- Shape of the first page: app screen (split listening and proofing desk)
- Theme: Studio, softened warm paper variant (`deal 1/3, seed german-english-language-shadowing-8abf·8bc08575·2026-12-29·r0`)
- Axes: light/grotesk-sans/warm · posture: restrained

## Tokens
`client/src/tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(97.8% 0.005 80);  --color-paper-hi: oklch(99.5% 0.002 80);
  --color-paper-2: oklch(95.2% 0.007 80);  --color-paper-3: oklch(91.8% 0.009 80);
  --color-ink: oklch(22% 0.014 255);  --color-ink-2: oklch(40% 0.012 250);
  --color-muted: oklch(52% 0.012 245);  --color-rule: oklch(89.5% 0.008 80);
  --color-accent: oklch(56% 0.165 36);  --color-accent-ink: oklch(99.2% 0.003 80);
  --color-accent-soft: oklch(95.2% 0.032 45);  --color-focus: oklch(50% 0.16 36);
  --font-display: "Bricolage Grotesque", "Be Vietnam Pro", ui-sans-serif, system-ui, sans-serif;
  --font-body: "Be Vietnam Pro", ui-sans-serif, system-ui, sans-serif;
  --radius-card: 16px;  --radius-control: 10px;  --radius-pill: 9999px;  --rule-hair: 1px;
  --shadow-card: 0 1px 2px oklch(24% 0.012 75 / 0.04), 0 4px 12px -4px oklch(24% 0.012 75 / 0.06);
}
```
Status tokens (`--color-success*`, `--color-warning*`, `--color-error*`) and German noun gender tokens (`--color-gender-der*`, `--color-gender-die*`, `--color-gender-das*`, `--color-gender-plural*`) live in `client/src/tokens.css`.

## Controls
- Primary: `.studio-btn-primary` (warm terracotta-coral fill `--color-accent`, `--color-accent-ink` text, soft 10px radius, min-height 38px)
- Secondary: `.studio-btn` (1px `--color-rule` border, `--color-paper-hi` surface, same radius and height)
- Ghost: `.studio-btn-ghost` (transparent, `--color-paper-2` hover)
- Input: `.studio-input` (soft muted border, inset 2px `--color-focus` outline on `:focus-visible`, 10px radius, min-height 38px)

## Motion
- Character: calm and natural; state changes only via `transition-colors`, `transition-opacity`, `transition-transform` (`--dur-micro` 140ms, `--dur-short` 240ms). Under `prefers-reduced-motion: reduce`, animations and transitions collapse to instant.

## Exports
`client/src/tokens.css` mapped into `client/tailwind.config.js` as CSS custom property utilities.
