# Copy audit ($unslop and design-taste copy-lint)

Applied to the rendered copy of all 13 public routes on 27 Dec 2026. The mechanical scan found 0 em dashes, 0 flagged AI words, 0 `0+` placeholders, 0 decorative emojis in headings, and 0 ASCII arrows. A second pass on 27 Dec 2026 also cleared internal build notes from `public/data/snapshot.json` and gated six Epiphany pages showing school-age children. The remaining tells sat in sentence phrasing rather than isolated keywords.

## Rewrites applied

| Route | Before | After | Why |
|---|---|---|---|
| `/epiphany` | "Compressed from 134.31 MB to 13.7 MB for fast web reading." | "A 50-page web edition of the 2026-27 issue." | Build detail a reader does not need |
| `/epiphany` | "Archive: Epiphany 2021 PDF (~31.8 MB on tcetmumbai.in, needs compression below 25 MiB before Cloudflare Pages hosting). A 2023 pubhtml5 edition is indexed externally (direct request returns 403)." | "Epiphany 2021. The earlier issue lives on the TCET website." | Internal hosting notes leaked into public UI |
| `/join` | "Skip login-walled forms and 20-field surveys." | "Five fields. Tell us who you are, how to reach you, and whether you can give one Saturday this semester." | Defensive comparison to other sites |
| `/` and every route | "Every volume of EWT ends with an empty sheet so the next semester has room to act, document, and verify its own work." plus three identical promo cards | One quiet line and one link | Rule of three and identical card grid repeated on every route |
| `/` | "5 fields only. No login wall." | "Five fields. Saved on this device." | Defensive list of absences |
| `/contact` | "No unverified phone numbers or embedded tracking maps are listed here." | removed | Defensive list of absences |
| `/wada` | "Editorial rule: this page will not conflate EWT student records with separate institutional or grant-funded projects in Palghar district." | "We publish this chapter only with verified school names, dates, and written consent." | Self-referential policy voice |
| `/` | "Unverified historic counts are omitted. Select any bracketed marker to read its source." | "Every number here cites a page. Open a bracketed marker to check it." | Active voice, plain speech |
| `/programmes` | "Photos remain consent-gated until written permission is logged." | "School photographs wait for written consent." | Plain speech, active voice |
| `/passport` | "Private preview", "Moderated queue" | "On this device", "After faculty review" | UI stamp jargon |

## Deliberate exceptions
- Verbatim quotes from Soumili Das (Epiphany p.28) and Harsh Singh (p.42), plus the published article title "Education for All: Not Just a Right, But a Lifeline" (p.24), stay exactly as printed because they are primary sources.
- `[p.xx]`, `[IG]`, and `[PDF]` are citation markers, not decorative labels.
- `Chivo Mono` renders only dates, figures, page numbers, and citations.
