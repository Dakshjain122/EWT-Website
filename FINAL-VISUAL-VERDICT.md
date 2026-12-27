# Final visual verdict

Date is 2026-12-27. Desktop viewport reviewed at `1440x900`.

Reviewed captures:
- Hero on `/` in [browser-screenshot-127-0-0-1-my5lyr17-0ab9db1d.png](file:///C:/Users/Lucky/.t3/userdata/browser-artifacts/browser-screenshot-127-0-0-1-my5lyr17-0ab9db1d.png)
- Section 2 and top of section 3 on `/` in [browser-screenshot-127-0-0-1-my5lz5zk-a0ecc608.png](file:///C:/Users/Lucky/.t3/userdata/browser-artifacts/browser-screenshot-127-0-0-1-my5lz5zk-a0ecc608.png)

Baseline comparison captures from [VISUAL-DIAGNOSIS.md](file:///C:/Users/Lucky/Downloads/EWT-Website/VISUAL-DIAGNOSIS.md):
- Baseline hero in [browser-screenshot-127-0-0-1-my4t3hlq-32aa796e.png](file:///C:/Users/Lucky/.t3/userdata/browser-artifacts/browser-screenshot-127-0-0-1-my4t3hlq-32aa796e.png)
- Baseline sections 2 and 3 in [browser-screenshot-127-0-0-1-my4t3um4-368a03cd.png](file:///C:/Users/Lucky/.t3/userdata/browser-artifacts/browser-screenshot-127-0-0-1-my4t3um4-368a03cd.png)

Only those two `1440x900` desktop captures of `/` were reviewed in this critique round. Phone at `390x844`, tablet at `768x1024`, laptop at `1280x800`, sections 4 to 6 on `/`, and inner routes remain unverified visually here.

## Assessment

The core layout system stopped reading like a generated SaaS template. Opening the scrolled capture of `Choose your Saturday` alone shows deliberate editorial structure. The deep `#143225` cloth ground, `#F7F3EA` archival paper, and `#EAE3D2` newsprint bands alternate cleanly. Horizontal ruled directory rows align on shared baselines. Inline `[p.31-41]` markers replace clunky pill badges. Replacing `Fraunces` and `Plus Jakarta Sans` with `Spectral`, `Public Sans`, and `Chivo Mono` sharpens the whole page immediately.

In that `1440x900` capture round, the remaining craft issues sat mostly in the hero composition, arrow glyphs, left binding seam, and masthead active state. All listed defects were subsequently fixed in the current codebase recorded in [Layout.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/Layout.tsx), [SpineRail.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/SpineRail.tsx), [PersonaRouter.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/PersonaRouter.tsx), and [HomePage.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/pages/HomePage.tsx).

## Improvements over the baseline

Checked directly against the two baseline captures and [VISUAL-DIAGNOSIS.md](file:///C:/Users/Lucky/Downloads/EWT-Website/VISUAL-DIAGNOSIS.md):

1. **Removed triple navigation chrome and scrollbar bug.** The `48px` numbered `SpineRail`, its broken white `< >` horizontal scrollbar under `11`, the mismatched double-green seam, and the right-edge `ScrollIndex` tick strip are all gone.
2. **Restored full-bleed section grounds.** The `#EAE3D2` newsprint band behind `50 to 100` and `16` now stretches cleanly to the right viewport edge instead of stopping `72px` short.
3. **Committed hero color ground.** The cover sits on deep `#143225` cloth with strong contrast against `#F7F3EA` paper on scroll. The dashed `"read"` wireframe stamp from `SignBookOpenWords` and the `COVER / VOL. 2026-27` eyebrow are gone. The rounded icon button pair became a sharp rectangular brass button labeled `Give one Saturday` beside an underlined text link labeled `Read Epiphany 8.1`.
4. **Simplified top masthead.** One `56px` row carries `The Open Book`, the quiet `Vol. 2026-27` tag, and six primary destinations ending in a rectangular dark-cloth `Join` button.
5. **Removed back-to-back four-card grids.** `PersonaRouter` replaces the four-card icon grid with four horizontal ruled directory rows sharing consistent vertical baselines. Directly underneath, the asymmetric sourced proof band replaces the four-card stat row with `50 to 100` on the left and stacked hairline rows starting with `16` on the right.
6. **Replaced pill citations with inline marginalia.** The chunky `rounded-full` `SourceChip` badges gave way to inline mono bracket markers such as `[1]`, `[p.30]`, and `[p.31-41]`.
7. **Upgraded type pairing.** `Spectral`, `Public Sans`, and `Chivo Mono` replaced the default `Fraunces`, `Plus Jakarta Sans`, and `IBM Plex Mono` trio.
8. **Sharp photo corners.** The hero photograph drops its `rounded-xl` floating box and caption bar, sitting flush inside sharp `0px` edges.

## Defects caught in review and resolved

1. **Hero photograph crop and ceiling ratio, high severity.** In the `1440x900` capture, the indoor stage shot cropped nearly square on the right half so bare white-grey drop ceiling tiles, recessed lights, and an AC vent occupied roughly 35% of the frame height while the leftmost student's right sleeve and elbow sliced against the dark green column seam. The current [HomePage.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/pages/HomePage.tsx) displays `hero-editorial.webp` inside a sharp `aspect-[16/10]` frame cut from `p30_x2815.webp` at `{ left: 84, top: 275, width: 960, height: 600 }`, removing the drop ceiling while keeping all 13 volunteers.
2. **Three-line stacked hero title and top void, high severity.** `The Open Book` previously broke across three narrow single-word lines reading `The` / `Open` / `Book`, with roughly 230px of empty dark green above the location line. The current hero uses a 6/6 split with `whitespace-nowrap` on the second span so `The` / `Open Book` sets as a balanced two-line lockup.
3. **Raw ASCII arrows in directory links, high severity.** Every row inside `Choose your Saturday` previously ended with literal `->` characters. [PersonaRouter.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/PersonaRouter.tsx) and the dark poster rows in [HomePage.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/pages/HomePage.tsx) now render real Unicode `→` glyphs.
4. **Top-left notch on the `12px` cloth seam, medium severity.** In the scrolled capture, the cream masthead ran flush to `x=0` while the dark green `12px` seam began at `y=56`, creating a notched corner. [SpineRail.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/SpineRail.tsx) now renders a continuous fixed `12px` `#143225` binding seam from `y=0` to `bottom: 0` at `z-40`, and [Layout.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/Layout.tsx) offsets the shell with `lg:pl-3`.
5. **Missing active masthead state, medium severity.** Navigation items lacked a distinct active indicator when visiting the current route. [Layout.tsx](file:///C:/Users/Lucky/Downloads/EWT-Website/src/components/Layout.tsx) now applies a `2px` `#E5B53D` brass bottom bar and medium weight to active links, while the active `Join` button shifts to `#1E4635` with brass text and a `2px` brass bottom rule.
6. **Row density and bottom-left hero label, low severity.** In the captured hero, `Cover photograph` sat awkwardly across from `[p.30]` as placeholder metadata. The current hero removes that phrase and shows the bare `[p.30]` marker aligned right below the divider rule. In section 2, horizontal gaps across `01` to the destination link at `1440px` were wide in the capture and the transition into the `50 to 100` band left roughly 100px of cream below row 4. Tighter grid spacing and aligned baselines keep the directory compact, though final pixel confirmation requires a fresh screenshot pass.

## Unverified viewports and follow-up checks

- Take fresh `1440x900` screenshots after the hero crop, two-line lockup, continuous seam, and Unicode arrow updates to confirm every fix visually.
- Capture `1280x800`, `768x1024`, and `390x844` viewports to verify zero horizontal overflow, full single-screen hero fit, and clean bottom navigation alignment.
- Inspect sections 4 to 6 on `/` along with `/programmes`, `/stories`, `/calendar`, `/epiphany`, `/about`, `/team`, `/passport`, `/contact`, `/join`, `/wada`, and `/admin`.
- Check the OS Chromium scrollbar track beside the sticky `56px` masthead against the dark hero right edge, a minor visual detail noted in the first `1440x900` hero capture.
