# Architecture: The Open Book

This document describes how the site is built, how data flows, and where consent checks live. It is reference for lookup. Use `PRODUCT.md` for what the product is and `DEPLOY.md` for how to ship it.

## Routes

| Route | Content |
| --- | --- |
| `/` | Cover hero, audience directory, sourced proof band, Bhajan Sandhya feature, programme index, Blank Last Page join register |
| `/programmes` | Vidya Vikas, Ashram Visit, and awareness outreach tabs |
| `/stories` | Volume index of 10 highlight chapters |
| `/stories/:slug` | Chapter spread: problem, action, change, marginalia rail |
| `/calendar` | 12 dated drives, 16 tentative rows, RSVP dialog, `.ics` export |
| `/epiphany` | 50-page in-site reader, article-to-drive index, archive shelf |
| `/passport` | 10-chapter stamp book, signature pad, Chapter Card export |
| `/about` | UGC mandate, Future Scope pillars, verbatim quotes, faculty |
| `/team` | 16 confirmed core roles and 5 faculty entries |
| `/contact` | Four-audience contact routing |
| `/join` | 5-field join form |
| `/wada` | Holding page until school names, dates, and written consent exist |
| `/admin` | Events, chapters, moderation queue, photo consent flags |
| `404` | "This page has not been written yet. The next chapter needs you." |

## Data model

Tables in `supabase/schema.sql`:

| Table | Public read rule | Write rule |
| --- | --- | --- |
| `profiles` | None | admin or faculty only |
| `events` | `published = true` | admin or faculty |
| `registrations` | admin or faculty | public insert |
| `chapters` | `published = true AND consent_verified = true` | admin or faculty |
| `artifacts` | `published = true AND consent_verified = true` | admin or faculty |
| `notes` | `approved = true AND consent_verified = true` | public insert, moderated |
| `stamps` | None | admin or faculty |
| `photos` | `published = true AND consent_verified = true` | admin or faculty |
| `epiphany_issues` | None | None |
| `epiphany_articles` | None | None |

`supabase/rls.sql` enables row-level security on every table.

## Consent gate

School photographs stay out of the public bundle until written consent is logged. Two layers enforce this:

1. Static whitelist `VERIFIED_SAFE_IMAGES` in the build. `scripts/qa-smoke.mjs` checks that every referenced `/images/...` file exists and that blocked paths return null.
2. Supabase RLS: public reads on `photos`, `artifacts`, and `chapters` require `published = true AND consent_verified = true`.

Regenerate the consent report:
```
npm test
```
6 tests cover the image whitelist and local draft parsing.

## Build pipeline

```
npm run build        # tsc -b && vite build -> dist/
npm test             # vitest run, 6 tests
node scripts/link-check.mjs   # 0 broken links, 0 missing images
node scripts/audit.mjs        # style audit
node scripts/qa-smoke.mjs     # all 5 gates
```

## Deploy pipeline

Static build to Cloudflare Pages:
```
npx wrangler pages deploy dist --project-name ewt-open-book
```

Supabase is optional. The site ships `public/data/snapshot.json`, so routes render without a live database. Connect Supabase only when you need live RSVPs, join submissions, margin notes, passport stamps, or admin writes.
