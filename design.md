# Design: PolyGlot Studio

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: editorial
- Shape of the first page: app screen (split listening and proofing desk)
- Theme: Studio (deal 1/3, seed `german-english-language-shadowing-8abf·8bc08575·2026-12-29·r0`)
- Axes: light/roman-serif/warm · posture: restrained

## Tokens
`client/src/tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(97.2% 0.006 215);  --color-paper-hi: oklch(99% 0.004 215);
  --color-paper-2: oklch(94% 0.009 215);  --color-paper-3: oklch(90.5% 0.011 215);
  --color-ink: oklch(16% 0.032 250);  --color-ink-2: oklch(34% 0.022 245);
  --color-muted: oklch(49% 0.018 240);  --color-rule: oklch(84% 0.010 225);
  --color-accent: oklch(68% 0.172 50);  --color-accent-ink: oklch(16% 0.032 250);
  --color-accent-soft: oklch(94% 0.045 55);  --color-focus: oklch(52% 0.15 48);
  --font-display: "Hedvig Letters Serif", ui-serif, Georgia, serif;
  --font-body: "Geist", ui-sans-serif, system-ui, sans-serif;
  --radius-card: 3px;  --radius-pill: 3px;  --rule-hair: 1px;
  --shadow-card: none;
}
```
Status tokens (`--color-success*`, `--color-warning*`, `--color-error*`) and German noun gender tokens (`--color-gender-der*`, `--color-gender-die*`, `--color-gender-das*`, `--color-gender-plural*`) live in `client/src/tokens.css`.

## Controls
- Primary: `.studio-btn-primary` (cadmium-orange fill `--color-accent`, `--color-accent-ink` text, 1px `--color-ink` border, 3px radius, min-height 36px)
- Secondary: `.studio-btn` (1px `--color-rule` border, `--color-paper-hi` surface, same radius and height)
- Ghost: `.studio-btn-ghost` (transparent, `--color-paper-2` hover)
- Input: `.studio-input` (1px `--color-muted` border, inset 2px `--color-focus` outline on `:focus-visible`, min-height 36px)

## Motion
- Character: calm and utilitarian; state changes only via `transition-colors`, `transition-opacity`, `transition-transform` (`--dur-micro` 120ms, `--dur-short` 220ms). Under `prefers-reduced-motion: reduce`, animations and transitions collapse to instant.

## Exports
`client/src/tokens.css` mapped into `client/tailwind.config.js` as CSS custom property utilities.
