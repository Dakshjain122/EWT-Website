# Visual diagnosis and design record

Date is 2026-12-27.

This document records the baseline visual critique of the first build of The Open Book and the design system built for the current site. It is a yearbook, drive calendar, magazine reader, and volunteer passport for the TCET Extension Work Team Students' Chapter in A.Y. 2026-27.

Reviewed baseline captures:
- Hero at 1280x800 in [browser-screenshot-127-0-0-1-my4t3hlq-32aa796e.png](file:///C:/Users/Lucky/.t3/userdata/browser-artifacts/browser-screenshot-127-0-0-1-my4t3hlq-32aa796e.png)
- Scrolled sections 2 and 3 in [browser-screenshot-127-0-0-1-my4t3um4-368a03cd.png](file:///C:/Users/Lucky/.t3/userdata/browser-artifacts/browser-screenshot-127-0-0-1-my4t3um4-368a03cd.png)

Source files inspected for root causes include [HomePage.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/pages/HomePage.tsx), [Layout.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/Layout.tsx), [SpineRail.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/SpineRail.tsx), [PersonaRouter.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/PersonaRouter.tsx), [SourceChip.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/SourceChip.tsx), [ChapterLabel.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/ChapterLabel.tsx), [scroll-index.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/kokonutui/scroll-index.tsx), [index.css](file:///C:/Users/Lucky/Downloads/EWT-Website/src/index.css), [DESIGN-REVIEW.md](file:///C:/Users/Lucky/Downloads/EWT-Website/DESIGN-REVIEW.md), [PRD.md](file:///C:/Users/Lucky/Downloads/EWT-Website/PRD.md), [App.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/App.tsx), and [DESIGN.md](file:///C:/Users/Lucky/Downloads/EWT-Website/DESIGN.md).

The first build looked like a generic cream-and-green SaaS landing page. The book concept lived only in labels and small icons, never in composition, scale, contrast, or page structure.

## Baseline diagnosis

Concrete evidence from the first two captures:

1. **Back-to-back four-card grids.** In the second screenshot, section 2 laid out four identical `rounded-xl` hairline cards with top-left `36x36` tinted icon squares. Directly below it, section 3 opened with a second four-column row of identical `rounded-xl` cards showing `50 to 100`, `16`, `16`, and `50`. That broke the rule in [PRD.md](file:///C:/Users/Lucky/Downloads/EWT-Website/PRD.md) against repeating identical section layouts.
2. **Symmetric 50/50 hero drowning in cream.** In the first screenshot, both columns sat vertically centered with roughly 200px of blank `#FAF7F0` above the left stack and 160px below the buttons. The cover lacked focal scale, edge tension, and hierarchy.
3. **Default font trio.** [index.css](file:///C:/Users/Lucky/Downloads/EWT-Website/src/index.css) loaded `Fraunces`, `Plus Jakarta Sans`, and `IBM Plex Mono`. Warm cream `#FAF7F0` paired with soft `Fraunces`, forest green, and muted gold buttons read straight away as a generated editorial template.
4. **Triple navigation chrome and layout bugs.** A fixed `48px` `#143225` [SpineRail.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/SpineRail.tsx) displayed codes `00` to `11`. Its hover tooltip sat inside an `overflow-y-auto` column, so Windows Chromium painted a permanent white horizontal scrollbar with `<` and `>` arrows beneath `11`. Beside that rail sat a second `12px` `#1E4635` strip inside the hero section, creating a mismatched `60px` double-green seam. On the right, [scroll-index.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/kokonutui/scroll-index.tsx) wrapped `HomePage` in `grid-cols-[minmax(0,1fr)_3rem] gap-6`, adding four stray black tick marks and cutting section 3's `#F3EEE3` background band `72px` short of the viewport edge.
5. **Broken hero photo crop.** The campus courtyard selfie sat inside a small floating `rounded-xl` box on the right. Its `object-center` crop sliced the rightmost student's face in half vertically while keeping brick wall, a red shutter, and a white sign across the top. Beneath it sat a caption and a pill badge, breaking the rule against placing caption text under photographs.
6. **Wireframe book stamp and orphan headline word.** Above `The Open Book` sat [sign-book-open-words.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/ui/sign-book-open-words.tsx), a faint dashed book outline with the literal word `"read"` underneath. Next to the hairline eyebrow, it looked like a missing asset. Below it, `The Open` / `Book` dropped a single orphan word onto line 2.
7. **Repeated eyebrow headers.** Every visible section stamped the same `ChapterLabel` template of a short horizontal rule, tracked uppercase mono text, a slash, and secondary uppercase text such as `COVER / VOL. 2026-27`, `START HERE / CHOOSE A PATH`, and `RECORD / SOURCED FIGURES`.
8. **Pill badges where footnotes belong.** [SourceChip.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/SourceChip.tsx) rendered citations as chunky `rounded-full` UI pills at `11px` with a Lucide circle icon. On the hero, `Epiphany 8.1` sat alone on an orphan row between the subtitle and the buttons like a software status badge.
9. **Low-contrast beige stacking.** Section 2 placed `#FAF7F0` cards on `#FAF7F0` with `#DDD6C6` borders. Section 3 placed `#FAF7F0` cards on `#F3EEE3`. Deep cloth green `#1E4635` barely claimed 8% of the visible pixels.
10. **Text below floor and broken baselines.** Eyebrow labels, photo credit, spine codes, and citation pills all ran at `11px`, below the `13px` minimum floor. In section 2, cards 1 and 3 had single-line titles while cards 2 and 4 wrapped to two lines, pushing body copy onto uneven baselines across the row.
11. **Sliced numerals and stuck rail state.** Half of section 3's numerals were cut horizontally at the bottom edge of screenshot 2 while the left rail still highlighted `00` in gold.
12. **Hidden duplication in the shell and roster.** [Layout.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/Layout.tsx) appended `<BlankLastPage />` to every route unless `hideBlankPage` was passed in [App.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/App.tsx). The `/` route omitted that prop even though section 6 of [HomePage.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/pages/HomePage.tsx) already rendered the blank last page with `<JoinForm compact />`. Meanwhile, [TeamPage.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/pages/TeamPage.tsx) still listed `"5 to confirm"` slots after [DESIGN-REVIEW.md](file:///C:/Users/Lucky/Downloads/EWT-Website/DESIGN-REVIEW.md) verified those five Instagram JPGs were `E W T / CORE REVEAL` banner tiles.

## Replaced patterns

| Removed pattern | Baseline evidence | Replacement in final site |
|---|---|---|
| `ScrollIndex` right-edge tick rail | Stray black marks on far right; clipped section 3 background `72px` short | Deleted from `HomePage.tsx`; full-bleed bands span 100% viewport width |
| Numbered `00` to `11` `SpineRail` with tooltips | White `< >` horizontal scrollbar under `11`; stuck on `00` during scroll | Static `12px` fixed `#143225` cloth seam on desktop running from `y=0` to `bottom: 0`, paired with one top masthead |
| Double left green bar | `48px` `#143225` rail glued to `12px` `#1E4635` hero strip | One continuous `12px` `#143225` binding seam |
| `rounded-xl` floating hero photo with caption | Courtyard selfie with bisected face and glued caption pill | Sharp `border-radius: 0` edge-aligned `hero-editorial.webp` with clean framing and provenance in `[p.30]` marginalia |
| `SignBookOpenWords` dashed `"read"` stamp | Wireframe placeholder look above the hero heading | Removed; hierarchy comes from `Spectral` scale and ruled spacing |
| Repeated `LABEL / SUBLABEL` eyebrows | Same micro-header above every section | Single `Vol. 2026-27` tag beside the masthead title; numbered `[p.xx]` notes only for real sources |
| Four-card `PersonaRouter` icon grid | Identical bordered boxes with `36x36` icon squares and uneven wraps | Four-row horizontal ruled directory table with aligned baselines and real `<a href="?path=...">` anchors |
| Four-card figure strip | Repeated the four-card grid directly beneath `PersonaRouter` | Asymmetric sourced proof band with `50 to 100` left and three stacked hairline rows right |
| Pill badges for citations | Chunky `rounded-full` `11px` pill floating between hero copy and buttons | Inline mono bracket markers such as `[1]`, `[p.3]`, `[p.30]`, `[p.31-41]`, `[IG]`, and `[PDF]` with `44px` touch targets |
| Rounded button pair with embedded icons | Pill green button and outlined beige button stuffed with icons | Square `2px`-radius solid button paired with an underlined text link |
| Text smaller than `13px` | `11px` labels, credits, pills, and spine codes | Hard `13px` minimum for all visible text |
| Duplicate `BlankLastPage` on `/` | Section 6 repeated by `Layout.tsx` footer block | `hideBlankPage` passed on `/` and `/admin` in [App.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/App.tsx) |
| Pending `"5 to confirm"` team slots | `TeamPage.tsx` copy and pending entries | Removed; roster shows the 16 confirmed core roles and faculty officers |

## Design direction

The redesign draws from physical objects a Mumbai university extension team actually prints. Printed college annual reports, hand-numbered attendance registers, stitched field notebooks, and library issue slips give the site a clear voice distinct from boutique coffee-shop serif templates.

### Masthead and hero composition

The top masthead is `56px` tall, spans full width, and ends with a `1px` `#161B17` bottom rule. The left side holds the small geometric `BookLogo`, `The Open Book` in `18px` medium `Spectral`, and the quiet `Vol. 2026-27` tag in `13px` `Chivo Mono`. The right side carries six primary links in [Layout.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/Layout.tsx). Those are `Our work`, `Stories`, `Calendar`, `Epiphany`, `About`, and the primary dark-cloth `Join` action at `36px` tall with a `2px` radius. Active text links show a `2px` `#E5B53D` brass bottom bar with medium weight. The active `Join` button shifts to `#1E4635` with brass text and a `2px` brass bottom edge.

A continuous `12px` fixed `#143225` cloth binding seam runs along the desktop left edge from `y=0` to `bottom: 0` at `z-40`, sitting above the sticky masthead so the top-left corner forms a clean uninterrupted spine instead of a notch. It hides below `1024px` and ignores pointer events.

The hero fills `calc(100svh - 56px)` on a full-bleed `#143225` cloth ground so scrolling onto `#F7F3EA` archival paper creates the physical turn of opening a cover board. Desktop uses a 6/6 split inside `.spread`:
- Left column carries `TCET-EWT Students' Chapter · Mumbai` in `13px` mono, the balanced two-line `Spectral` masthead `The` / `Open Book` with `whitespace-nowrap` on line 2 so `Book` never drops alone, the factual summary `"12 dated drives. 16 core volunteers. The 2026-27 year is still open."` with inline brass `[1]` citation, a `48px` `#E5B53D` brass button `Give one Saturday`, and an underlined `Read Epiphany 8.1` link.
- Right column displays `hero-editorial.webp` in an `aspect-[16/10]` frame with `border-radius: 0`, `outline: 1px solid rgba(247,243,234,0.15)`, and all 13 volunteers framed without drop ceiling. Its provenance `[p.30]` sits at the bottom-right of the left cloth column on desktop and beneath the image on mobile.

On mobile at `390x844`, the masthead collapses to `The Open Book` plus a rectangular `Menu` trigger opening the full 11-route index drawer. A sticky `60px` bottom bar in `#143225` anchors `Work`, `Stories`, `Epiphany`, and `Join` with a `2px` brass top bar on the active route.

### Typography and scale

The default trio was replaced with self-hosted print faces using `font-display: swap`:
- Display uses `Spectral` at weight `400` upright for headings and `400` italic strictly for verbatim published pull quotes from Epiphany Vol. 8.1.
- Body and interface copy use `Public Sans` at weights `400` and `500`, keeping `600` strictly for table totals.
- Dates, page numbers, figures, and folio citations use `Chivo Mono` at weights `400` and `500` with mandatory tabular numerals.
- Devanagari text falls back to a subsetted `Noto Sans Devanagari`.

| Role | Family | Desktop size / line-height | Mobile size / line-height | Weight | Tracking |
|---|---|---|---|---|---|
| Hero masthead `h1` | `Spectral` | `clamp(3.25rem, 6.2vw, 6.1rem)` / `0.95` | `3.25rem` / `0.96` | `400` | `-0.035em` |
| Page title `h1` | `Spectral` | `3.25rem` / `1.02` | `2.25rem` / `1.06` | `400` | `-0.03em` |
| Section heading `h2` | `Spectral` | `2.5rem` / `1.08` | `1.75rem` / `1.14` | `400` | `-0.025em` |
| Row title `h3` | `Public Sans` | `1.375rem` / `1.25` | `1.125rem` / `1.3` | `500` | `-0.015em` |
| Sourced primary figure | `Spectral` | `clamp(3.25rem, 7vw, 6.25rem)` / `0.94` | `3rem` / `0.96` | `400` | `-0.04em` |
| Lead paragraph | `Public Sans` | `1.125rem` / `1.5` | `1rem` / `1.55` | `400` | `0` |
| Body copy | `Public Sans` | `1rem` / `1.6`, max `62ch` | `1rem` / `1.6` | `400` | `0` |
| Mono and marginalia | `Chivo Mono` | `0.8125rem` / `1.45` | `0.8125rem` / `1.45` | `400` | `0` |

Headings stay in sentence case with upright regular weight, straight quotes, and clean ends without trailing periods. All visible text meets the `13px` minimum floor.

### Color fields

Sections alternate across committed full-width grounds so chapter turns read clearly at a glance.

| Token | Hex | Role |
|---|---|---|
| `--cloth` | `#143225` | Cover hero field, mid-page poster band, footer colophon, mobile bar, `12px` left binding seam |
| `--cloth-mid` | `#1E4635` | Hover ground on dark cloth rows, active `Join` button ground, primary button hover on paper |
| `--paper` | `#F7F3EA` | Reading spreads, directory rows, calendar, stories, team, tables |
| `--newsprint` | `#EAE3D2` | Sourced proof band, flip reader stage, Blank Last Page |
| `--ink` | `#161B17` | Headings, body text, strong `1px` rules |
| `--ink-2` | `#434D46` | Supporting labels, dates, secondary prose |
| `--rule` | `#C7BEAA` | Printed hairline dividers and margin rules |
| `--brass` | `#E5B53D` | Hero CTA on cloth, active nav indicator, active margin bookmark, citation ink on dark cloth |
| `--stamp-ink` | `#8E2C23` | Rare archival stamp for tentative calendar entries and consent-gated plates |

Verified contrast checks keep `--ink` on `--paper` above `13:1`, `--paper` on `--cloth` above `12:1`, `--cloth` on `--brass` above `7.8:1`, and `--ink-2` on `--newsprint` above `6.3:1`. Flat solid fills and `1px` rules define structure throughout.

### Grid, spacing, and edges

Desktop layouts shift right by `lg:pl-3` to clear the fixed `12px` cloth seam. Inside each full-bleed `<section>`, `.spread` caps width at `1360px` with horizontal padding of `20px` on phone, `32px` on tablet, and `48px` on desktop. The 12-column grid uses a `24px` gutter on desktop and `16px` on mobile. Reading and sourced-figure spreads reserve columns 1 to 9 for content and columns 10 to 12 for the marginalia rail where present.

Geometry stays sharp and print-derived. Photographs, tables, dialogs, and cloth bands use `0px` radius. Buttons and form inputs use `2px` radius. Spacing follows a `4px` base scale of `4, 8, 12, 16, 24, 32, 48, 64, 96, 128` with standard vertical section padding of `88px` on desktop and `56px` on mobile.

### Home page section rhythm

Every section on `/` uses a distinct layout structure and alternates full-width ground color:

1. **Cover spread on `--cloth`.** Full-bleed dark cover with the 6/6 split, two-line `The` / `Open Book` title lockup left, and sharp `aspect-[16/10]` `hero-editorial.webp` right.
2. **Audience directory on `--paper`.** `PersonaRouter` renders four horizontal ruled rows labeled `01` Student, `02` One-Saturday volunteer, `03` Reader / partner, and `04` Curious visitor. Each row is a single real `<a href="?path=...">` anchor with a `min-h-[96px]` band, flat `#EAE3D2` hover shift, aligned baselines, and a right-aligned Unicode `→` action link.
3. **Sourced proof band on `--newsprint`.** Left six columns hold the oversized `50 to 100` figure inside top and bottom `#161B17` rules, labeled honestly as a magazine claim rather than an audited attendance log, with `[p.3]`. Right six columns stack three hairline rows of `16` dated drives `[p.31-41]`, `16` named core volunteers `[IG]`, and `50` pages in Epiphany Vol. 8.1 `[PDF]`.
4. **Featured documentary spread on `--paper`.** Seven-column sharp photograph of Bhajan Sandhya from `p41_x2896.webp`, capped at `max-w-[600px]` in `aspect-[16/10]`, paired with five columns of date, heading, summary, `[p.41]` marker, `Read chapter` button, and `Full calendar` link.
5. **Where the year went on `--cloth`.** Lead full-width row for `Vidya Vikas school visits` followed by four hairline poster rows labeled `02` Awareness and cultural outreach, `03` Pen & Pixel, `04` Epiphany Vol. 8.1 flip reader, and `05` Volunteer Passport with Unicode `→` links, then verbatim italic pull quotes from Soumili Das `[p.28]` and Harsh Singh `[p.42]`.
6. **Single Blank Last Page on `--newsprint`.** Five-column introduction and quick links beside the borderless bottom-ruled five-field `JoinForm compact` register.

### Photo framing rules

Documentary photographs use sharp `0px` corners and clean cropping that keeps faces whole. Photo provenance belongs in inline marginalia such as `[p.30]` or `[p.41]` or in the colophon credit line rather than caption bars beneath images.

Native pixel ceilings from [DESIGN-REVIEW.md](file:///C:/Users/Lucky/Downloads/EWT-Website/DESIGN-REVIEW.md) govern rendering size:
- `p37_x2873.webp` at `486x425` caps at `max-width: 480px`.
- `p40_x2892.webp` at `415x381` caps at `max-width: 420px`.
- `p41_x2896.webp` at `591x368` caps at `max-width: 600px`.
- `p34_x2850.webp` at `826x347` works only as a horizontal strip.
- `p46_x2911.webp`, `p46_x2913.webp`, and `p46_x2914.webp` at `602x720` require pre-cropped borders before rendering in `aspect-[4/5]`.

Unverified minor photos `p28_x2806.webp`, `p35_x2858.webp`, `p35_x2859.webp`, and `p39_x2888.webp` remain excluded from the static bundle until written consent is confirmed. Only `VERIFIED_SAFE_IMAGES` render.

### Citation marginalia

Every factual claim keeps its clickable source check, rendered as editorial footnote notation in `Chivo Mono` at `13px`:
- On light paper, markers use a muted brass text color with a dotted bottom border and invisible padding that preserves a `44px` minimum touch target.
- On dark cloth, markers use `#E5B53D` brass ink with a subtle dotted underline.
- On desktop viewports from `1024px`, selecting a marker highlights its matching note in the right marginalia rail with a `2px` brass bookmark rule transitioning in `180ms`. Where no rail exists, such as the hero cover, a square-cornered bordered slip opens beneath the trigger.
- On mobile, tapping a marker opens a slim bottom footnote drawer with a `2px` `#143225` top rule, the claim note, and a direct jump into the corresponding page inside `/epiphany`.

### Cover turn interaction

One authored motion cue gives the site physical character. On first visit to `/` only, `CoverPeel` hinges a `#143225` cloth cover leaf off the `12px` left binding seam using `rotateY(-102deg)` over `750ms` with `cubic-bezier(0.2,0,0,1)`. It keeps a visible `Skip` button, remembers completion in `localStorage` inside `try/catch`, and bypasses completely under `prefers-reduced-motion: reduce`. Static counts stay still without number-spinner animations. Micro-interactions stay restrained to `150ms` underline draws, `120ms` button press `scale(0.98)`, and `120ms` flat row tint shifts.

## Route layout map

All routes defined in [App.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/App.tsx) share the `56px` masthead, the continuous `12px` desktop cloth seam, full-bleed section grounds, sharp photo edges, left-aligned headings, and the `13px` minimum type floor. `/` and `/admin` pass `hideBlankPage` so the closing join register appears once.

- `/` renders the six-section cover spread, ruled directory, sourced proof band, Bhajan Sandhya documentary feature, dark poster index, and single Blank Last Page.
- `/epiphany` pairs a compact `--cloth` opener for Vol. 8.1, covering 50 pages and the 13.7 MB `EWT_Epiphany_8.1_web.pdf`, with a full-width `--newsprint` flip reader and a ruled Article-to-Drive index table linking pages to `/stories/:slug`.
- `/calendar` sets a left-aligned header with `Agenda` and `Month grid` rectangular toggles, plain underlined filter tabs, chronological hairline rows separating 12 dated Epiphany events and 16 tentative odd-semester rows, sharp `#8E2C23` rectangular `Tentative` stamps, and a square-cornered RSVP dialog with `.ics` export.
- `/stories` opens with a 7/5 text-and-photo intro, underlined category tabs, one featured lead chapter, and ruled table-of-contents rows for the remaining nine chapters. `/stories/:slug` pairs an 8-column reading column structured around problem, action, and change with a sticky marginalia rail.
- `/team` presents the 16 confirmed core roles sourced from Instagram 25 Sep 2026 and Epiphany Vol. 8.1 p.45-46, a `--newsprint` faculty directory band for Dr. Nidhi Tiwari, Mr. Mahesh Biradar, Dr. Ela Agarkar, Dr. Lochan Jolly, and Dr. B. K. Mishra, a two-column ruled roster split into managers and leads, and three pre-cropped cleared portraits from page 46.
- `/programmes`, `/wada`, `/passport`, `/about`, `/contact`, `/join`, and `/admin` carry the same cloth, paper, and newsprint fields, hairline rules, and `Chivo Mono` source markers.

## Implementation checklist

1. Remove `ScrollIndex` from [HomePage.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/pages/HomePage.tsx), replace the scrolling `SpineRail` tooltip column with the continuous `12px` static cloth seam in [SpineRail.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/SpineRail.tsx), and pass `hideBlankPage` on `/` and `/admin` in [App.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/App.tsx).
2. Install and self-host `Spectral`, `Public Sans`, and `Chivo Mono`, then set color, radius, and `13px` minimum floor tokens in [index.css](file:///C:/Users/Lucky/Downloads/EWT-Website/src/index.css).
3. Prepare clean raster assets, keeping `hero-editorial.webp` properly framed at `aspect-[16/10]`, cropping Polaroid frames from page 46 portraits, verifying `epiphany_cover.png` from PDF page 1, and excluding consent-gated photos from the static bundle.
4. Build the six distinct `/` sections using the ruled `PersonaRouter` directory, asymmetric sourced proof band, 7/5 Bhajan Sandhya spread, dark poster index, and single Blank Last Page.
5. Convert `SourceChip` into inline `[p.xx]` mono marginalia triggers with right-rail desktop highlights and a sharp mobile bottom drawer.
6. Verify `1440x900`, `1280x800`, `768x1024`, `390x844`, and `320px` viewports for overflow, framing, contrast, active nav states, and keyboard access.
