# QA report for The Open Book

Current status (27 Dec 2026). `node scripts/qa-smoke.mjs` passes 5/5 gates (build, link-check, audit, `dist/index.html`, `snapshot.json`). Initial JS entry is 424.44 kB raw / 127.36 kB gzip. Unit tests pass 6/6. Browser sweep of 14 routes at 1280x800 and 320x700 found 0 console errors, 0 broken images, and 0 horizontal overflow.

Run date: 26 Dec 2026
Gate script: `scripts/qa-smoke.mjs`

## Gate results

| # | Gate | Result | Notes |
|---|---|---|---|
| 1 | `npm run build` | PASS | `tsc -b && vite build` succeeded in 11.87s. Initial JS entry was 464.93 kB raw / 138.71 kB gzip. |
| 2 | `node scripts/link-check.mjs` | PASS | Checked 41 source files and `public/data/snapshot.json`. 0 broken links, 0 missing images. |
| 3 | `node scripts/audit.mjs` | FAIL | Found 1 violation across 34 files: `src/index.css:165`, `repeating-linear-gradient`. Violates the PRD no-gradients rule. |
| 4 | `dist/index.html` | PASS | File exists, has `#root` mount, omits `0+` and `coming soon`. |
| 5 | `public/data/snapshot.json` | PASS | 16 confirmed core roles (plus 5 `to-be-confirmed` placeholder cards, 21 total), 12 dated events, 16 tentative rows, omits `0+`, all 35 referenced `/images/...` files exist. |

Summary: 4/5 gates passed on 26 Dec (exit 1).

## Violation found (26 Dec run)

Gradient in source CSS blocked gate 3 at `src/index.css:165`:
```css
background-image: repeating-linear-gradient(
```
The `no-gradient` audit check flagged `.ruled-surface`. Replace it with a non-gradient ruled texture such as a 1px `border-bottom` per line or an inline SVG pattern, then rerun `node scripts/qa-smoke.mjs`.

## Design-system and accessibility check on `src/index.css`

- Purple or violet values did not appear.
- Em dashes did not appear in user-facing strings scanned by `audit.mjs` across `.tsx` and `.css`.
- Glass or `backdrop-filter` did not appear.
- Skip link styles sit at `src/index.css:59`. `:focus-visible` at line 78. The link element sits at `src/components/Layout.tsx:51`.
- Global `:focus-visible` ring sits at `src/index.css:83`.
- Reduced motion rules sit at `src/index.css:202`. `MotionConfig reducedMotion="user"` sits at `src/App.tsx:36`. `matchMedia` sits at `src/pages/StoryDetailPage.tsx:34`.
- `<nav>`, `<main id="main-content">`, and `<footer>` landmarks are present in `src/components/Layout.tsx`.
- `transition: all` did not appear. Transitions name explicit properties.
- `.ruled-surface` stripes at line 165 were the only gradient hit and failed the audit gate.

## Prioritized fix list

P1 (blocks gate 3). Replace `.ruled-surface`'s `repeating-linear-gradient` in `src/index.css:165` with a non-gradient ruled texture such as a 1px `border-bottom` per line or an inline SVG pattern. Then rerun `node scripts/qa-smoke.mjs`.

P2 (outside automated gates). Verify Lighthouse thresholds, axe, contrast ratios, tap-target sizes, alt text coverage, ordered headings, and 320px horizontal scroll.

P2 (data, informational). `snapshot.json` contains 5 core cards with `name: "To be confirmed"`. Exclude them from the 16 confirmed count and label them clearly until names are confirmed.

## Not checked on 26 Dec

- Lighthouse, axe, and Playwright screenshot checks.
- Instagram in-app browser smoke on iOS WebKit and Android WebView.
- Per-route HTML size (<=60 KB) and bundle budget for lazy chunks.
- Visual review of rendered pages (only build output and source checks ran on 26 Dec).
