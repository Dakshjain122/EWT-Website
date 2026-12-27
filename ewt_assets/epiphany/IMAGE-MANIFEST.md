# Epiphany Vol. 8.1 image bank

**85 real 2026-27 WebP images**, extracted from `EWT_Epiphany_8.1_web.pdf`, total **4.45 MB** (all at most 1400px, quality 80). This is the **primary image source for the website**, ahead of Instagram thumbnails and `EWT-Activities-1..9.webp`.

Machine-readable list: `IMAGE-MANIFEST.json` (`file`, `xref`, `width`, `height`, `pages`, `section`, `approx_kb`).

## Section breakdown & website use

| Section | Files | Website slot |
|---|---|---|
| `cover-toc` | 3 | `/epiphany` cover card, `/` volume badge (skip TOC image — still has placeholder text) |
| `about` | 4 | `/about` + `/` first spread. **Do not use `p03_x2708.webp` as hero:** visual audit shows it is blank torn-edge paper texture. Use `p30_x2814.webp` (real group photo) or the editorial `/images/hero-editorial.webp`. |
| `administration` | 1 | `/about` Administration message |
| `articles` | 24 | `/epiphany` article cards + `/margin` real student artwork/posters |
| `president` | 2 | `/about` President's Desk quote as text on ruled paper. **Do not use `p28_x2806.webp`:** visual audit shows school-age students drawing in a classroom (consent-gated), despite the `president` section label. |
| `events-intro` | 7 (`p30_x2814.webp` 1092×615, 111 KB is a group photo of 15 college volunteers) | `/` hero + `/stories` Volume 2026-27 opener |
| `events` | 31, named `p31_*` … `p41_*` | `/stories/:slug` and `/calendar` per-event photos, matched by PDF page |
| `managers-pov` | 3 | `/team` + `/about` Manager's POV quotes |
| `team` | 6 (`p46_x2911/2913/2914.webp` 602×720 portraits) | `/team` portrait cards (cross-check with 16 IG role cards) |
| `acknowledgement` / `contact` | 1 / 3 | `/about` partners, `/contact` |

## Event page → image prefix map
`p31` Karnival (3 Jul) · `p32` Trishool 3.0 (17-18 Jul) · `p33` Membership Drive (13-15 Jul) · `p34` Orientation (24 Jul) · `p35` School Visits (Vidya Vikas, Matrubhumi) · `p36` Pen & Pixel (7 Aug) · `p37` Rakhi Stall (21 Aug, Seva Vivek) · `p38` Swachhata Pakhwada (Matrubhumi) · `p39` Save Art Foundation · `p40` TSDW Anti-Ragging and Tiranga Rally · `p41` Bhajan Sandhya plus EWT training.

## Rules before any image goes live
1. **Consent gate:** visual audit found minors in `p28_x2806.webp` (p.28), `p35_x2858.webp`, `p35_x2859.webp`, and `p39_x2888.webp`. Do not publish those frames until `photos.consent_verified = true` in Supabase (RLS enforces public reads). Pages `30-34`, `36-37`, `40-41`, `45-46` show volunteers and are lower risk, but still tag `event`, `date`, `source = "Epiphany Vol. 8.1 p.N"` and obtain sign-off.
1b. **Visual audit exclusions (see `CONTENT-PACK-VL.json`):** `p03_x2708.webp` and the old `hero.webp` are blank paper textures; the old `epiphany_cover.png` was a nearly blank export with a smudge and must be re-rendered from PDF p.1; `p31_x2821`, `p32_x2839`, `p35_x2854`, `p37_x2871`, `p38_x2875`, `p39_x2882`, `p39_x2884`, `p39_x2886` are clipart or paper scraps, not event photographs. Use `p37_x2873.webp` for the Rakhi Stall. `p34_x2851.webp` visually confirms the affiliation slide "UNIVERSITY OF MUMBAI / DEPT. OF LIFELONG LEARNING & EXTENSION / EWT A PART OF TCET".
2. **No captions under images.** Show an inline `[p.35]` source marker or a field-log strip; the photo itself stays clean.
3. **Child dignity over pity:** prefer wide field shots, hands, chalkboards, group activity; no close-up faces of children without written consent.
4. **Alt text:** describe the action and transcribe any handwritten text visible in posters/articles; never leave alt empty.
5. **Never use the p.2 TOC image** (contains "EDITABLE PHOTO PLACEHOLDER").
