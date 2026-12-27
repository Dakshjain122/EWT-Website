# Design system: The Open Book (2026-27 redesign)

This replaces the first build's visual world. The earlier version used Fraunces, Plus Jakarta Sans, IBM Plex Mono, cream cards, eyebrow labels, and repeated four-card grids, which looked like a generated template. The new world uses archival campus press and clothbound book styling.

## Product truth
TCET-EWT Students' Chapter public yearbook, drive calendar, magazine reader, and volunteer passport for A.Y. 2026-27. Real Epiphany Vol. 8.1 content, 16 named core roles, 12 dated drives, 16 tentative rows, `[p.xx]` sources on every figure, and written consent before publishing child photos.

## Character
Editorial, direct, archival, accountable. The layout draws from physical bound books rather than software dashboards.

## Type
- Display uses `Spectral` 400 upright, with 400 italic only for verbatim published pull quotes. No bold headings.
- Body and UI use `Public Sans` 400 and 500, with 600 only for table totals.
- Mono uses `Chivo Mono` 400 and 500 with tabular numerals, reserved for dates, page numbers, figures, and folio citations.
- `Noto Sans Devanagari` provides a subset fallback for Devanagari copy.
- Minimum visible text size is 13px. Tracking stays at `-0.04em` or wider. Headings and buttons use sentence case, straight quotes, and no trailing periods. Avoid uppercase wide-tracked eyebrows.

| Role | Desktop | Mobile | Weight | Tracking |
|---|---|---|---|---|
| Hero h1 | clamp(3.75rem, 8.2vw, 7.25rem) / 0.94 | 3.25rem / 0.96 | 400 | -0.035em |
| Page h1 | 3.25rem / 1.02 | 2.25rem / 1.06 | 400 | -0.03em |
| Section h2 | 2.5rem / 1.08 | 1.75rem / 1.14 | 400 | -0.025em |
| Row title h3 | 1.375rem / 1.25 | 1.125rem / 1.3 | 500 | -0.015em |
| Sourced figure | clamp(4rem, 7vw, 6.5rem) / 0.92 | 3rem / 0.96 | 400 | -0.04em |
| Lead | 1.125rem / 1.5 | 1rem / 1.55 | 400 | 0 |
| Body | 1rem / 1.6, max 62ch | 1rem / 1.6 | 400 | 0 |
| Mono and marginalia | 0.8125rem / 1.45 | 0.8125rem / 1.45 | 400 | 0 |

## Color fields
| Token | Hex | Role |
|---|---|---|
| `--cloth` | `#143225` | Cover field, footer colophon, mobile bar, 12px desktop binding seam |
| `--cloth-mid` | `#1E4635` | Primary button on paper, active row marker |
| `--paper` | `#F7F3EA` | Main reading spreads |
| `--newsprint` | `#EAE3D2` | Alternating full-width bands, Blank Last Page |
| `--ink` | `#161B17` | Headings, body, strong 1px rules |
| `--ink-2` | `#434D46` | Secondary text |
| `--rule` | `#C7BEAA` | Printed hairline |
| `--brass` | `#E5B53D` | Gilt foil accent, hero CTA on cloth, active margin bookmark |
| `--stamp-ink` | `#8E2C23` | Red stamp for Tentative status and consent-gated plates |

Full-width ground changes separate sections. Keep surfaces flat without inner card borders, gradients, glass effects, purple tones, drop shadows, or `feTurbulence` grain.

## Geometry and layout
- A 12px fixed `#143225` desktop cloth seam sits on the left edge (`pointer-events: none`, hidden below 1024px). Skip numbered spine rails and right-edge scroll ticks.
- A single 56px masthead carries one 1px bottom rule and 6 text links.
- `.spread` uses `max-width: 1360px` with padding 20px, 32px, and 48px by breakpoint. Full-bleed section grounds span 100% width.
- The 12-column grid uses a 24px gutter on desktop and 16px on mobile. Reading and sourced-figure sections put main content in columns 1-9 and marginalia in columns 10-12.
- Photos, tables, dialogs, and cloth bands use 0px radius. Buttons and inputs use 2px radius. Avoid rounded-xl and pill shapes.
- Section vertical padding is 88px on desktop and 56px on mobile. The spacing scale is 4, 8, 12, 16, 24, 32, 48, 64, 96, and 128px.

## Photographs
Render photos with sharp edges, zero captions underneath, zero half-cropped faces, and zero rounded corners. Put provenance in inline marginalia (`[p.30]`, `[p.41]`) or the colophon credit line. Render only entries in `VERIFIED_SAFE_IMAGES`. Keep consent-gated school photos out of the static bundle.

## Citations and marginalia
Inline `[p.xx]`, `[IG]`, and `[PDF]` mono triggers use a dotted underline, an `aria-label`, and a minimum 44px touch target via invisible padding. On desktop, clicking highlights the matching note in the right marginalia rail with a 2px brass bookmark bar (180ms). On mobile, a sharp bottom footnote drawer opens with a direct link to that Epiphany page in the in-site reader.

## Motion
One signature interaction turns the cloth cover leaf off the left binding seam on first visit (`rotateY(-102deg)`, 750ms, `cubic-bezier(0.2,0,0,1)`, visible Skip button, `localStorage` memory, reduced-motion bypass). Other transitions stay minimal: underline draws (150ms), button press `scale(0.98)` (120ms), and flat row tint shifts (120ms). Skip scroll-fades, static NumberTicker spins, and repeated entrance animations.

## Browser surfaces
Theme `::selection` (cloth background, paper text), caret, scrollbar, focus ring, underline offset, and tabular numerals from the palette. Every interactive element carries a visible focus ring.

## Banned patterns
Avoid eyebrows or kickers above headings, same-size icon plus heading card grids, hero-metric templates, section numbers unless sequence carries meaning, decorative monospace, `feTurbulence` grain, gradient text, colored 3px left-border callouts, hard offset shadows, and centered inner-route headings.
