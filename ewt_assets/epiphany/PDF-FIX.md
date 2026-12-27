# Epiphany Vol. 8.1 PDF fix report

## Summary

We removed the Canva placeholder text on page 2 (Table of Contents) of `ewt_assets/epiphany/EWT_Epiphany_8.1_web.pdf` using PyMuPDF and replaced it with a consent-safe volunteer group photo framed in `#1E4635`. We also rendered all 50 pages to WebP for the in-site flip reader, removing any dependency on an external Heyzine account.

## Changes applied to `EWT_Epiphany_8.1_web.pdf`

1. Placeholder text redaction on page 2 only.
   - Removed 3 faint text spans (`color: #F0F0E5`, `Poppins-SemiBold`, `10.96 pt`):
     - `EDITABLE` at `(248.22, 615.96, 299.29, 631.29)`
     - `PHOTO` at `(254.09, 629.50, 293.43, 644.84)`
     - `PLACEHOLDER` at `(234.16, 643.04, 313.36, 658.38)`
   - Ran `add_redact_annot(..., fill=None)` and `apply_redactions(images=PDF_REDACT_IMAGE_NONE, graphics=PDF_REDACT_LINE_ART_NONE)` so only text glyphs were removed and the original paper texture stayed intact.
   - Confirmed surrounding TOC text (`TABLE OF CONTENTS`, `MEET THE TEAM`, `EWT STUDENTS' CHAPTER.`, `FUTURE SCOPE`, `VISION OF TCET-EWT`, `ACKNOWLEDGEMENT`, `46`, `47`, `48`) stayed intact.

2. Consent-safe replacement photo.
   - Inserted `ewt_assets/epiphany/images/p30_x2814.webp` showing 15 college-age EWT volunteers outdoors on campus with zero minors.
   - Resized to `600x338 px` JPEG (quality `82`, `58,062 bytes`, ~322 DPI inside the placed frame).
   - Placed in open paper space at `Rect(362, 594, 496, 669.5)` between the `MEET THE TEAM` subtitle and page number `47`, with a `1.1 pt` `#1E4635` border at `Rect(361, 593, 497, 670.5)`.
   - Excluded all minor and school photos (`p28_x2806`, `p35_*`, `p38_x2875`, `p39_*`) and Canva clipart.

3. Save and size verification.
   - Saved with `garbage=4, deflate=True, clean=True`.
   - File size remained well under Cloudflare Pages' 25 MiB limit, so full-document image recompression was skipped to preserve legibility across pages 1-50.

| Metric | Value |
|---|---|
| Output PDF | `ewt_assets/epiphany/EWT_Epiphany_8.1_web.pdf` |
| Original compressed size | `13,269,618 bytes` (`12.65 MiB` / `13.27 MB`) |
| Fixed PDF size | `13,700,136 bytes` (`13.07 MiB` / `13.70 MB`) |
| Source Canva export | `134,305,728 bytes` (`128.08 MiB` / `134.31 MB`) |
| Page count | `50` |
| `EDITABLE` / `PLACEHOLDER` text hits (all 50 pages) | `0` (`[]`) |
| Under 25 MiB cap | Yes (`13.07 MiB < 25 MiB`) |

## In-site reader page renders

All 50 pages of the fixed `EWT_Epiphany_8.1_web.pdf` were rendered to WebP for the in-site flip reader:

- Output pattern is `public/epiphany/pages/page-01.webp` through `public/epiphany/pages/page-50.webp`.
- Settings were `72 DPI`, WebP quality `72`, `method=4`.
- Page dimensions are `596x843 px` (A4 aspect).
- Total size is `3,169,068 bytes` (`3.02 MiB` / `3.17 MB`), well under the ~12 MB budget.

> **Consent note.** The page 2 replacement photo uses only adult college volunteers, but several original magazine pages in `EWT_Epiphany 8.1.pdf` (including p.1 cover, p.30 highlights, p.35, p.38, and p.39) show school-age children. Obtain written school consent before opening the full magazine pages publicly.

## Verified partners

- Partners and schools cited from `EPIPHANY-TEXT.txt` and added to `public/data/snapshot.json` (`partners`):
  - `Seva Vivek` (`Epiphany 8.1 p.37`)
  - `Save Art Foundation` (`Epiphany 8.1 p.39`)
  - `Vidya Vikas School` (`Epiphany 8.1 p.35, p.39`)
  - `Matrubhumi School` (`Epiphany 8.1 p.35, p.38`)
  - `TSDW` (`Epiphany 8.1 p.40`)
  - `Mumbai University` (`Epiphany 8.1 p.41`; `DLLE` also referenced on `p.43`)
  - `St. Francis Institute of Management & Research, Borivali` (`Epiphany 8.1 p.41`)
