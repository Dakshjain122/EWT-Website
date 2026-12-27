# Deploy The Open Book

Every service used runs on a free tier.

## 1. Static site (Cloudflare Pages)

The repo already includes `wrangler.toml`, `public/_redirects` (SPA fallback), `public/_headers` (cache and security), `public/robots.txt`, `public/sitemap.xml`, and `public/site.webmanifest`.

With the Cloudflare CLI authenticated:
```
npx wrangler pages deploy dist --project-name ewt-open-book
```
Or connect the GitHub repo in the Cloudflare Pages dashboard with build command `npm run build` and output directory `dist`.

The static build ships `public/data/snapshot.json`, so the site runs without a backend. Supabase is optional for live writes.

## 2. Live data and writes (Supabase free)

1. Create a free Supabase project.
2. Run `supabase/schema.sql`, then `supabase/rls.sql`, in the SQL editor.
3. Copy the project URL and anon key into `.env.local`:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```
Never commit the `service_role` key or expose it in Vite env vars.
4. Create the storage bucket and assign admin or faculty roles as described in `supabase/README.md`.
5. Keep `photos.consent_verified = false` until written permission is filed. RLS blocks public reads unless both `consent_verified = true` and `published = true`.

## 3. Magazine

`ewt_assets/epiphany/EWT_Epiphany_8.1_web.pdf` (50 pages, 13.70 MB) is the master source and stays out of `public/` until written consent is recorded for the spreads showing school-age children. The in-site reader loads `public/epiphany/pages/page-XX.webp` and shows a consent plate on pages 1, 28, 30, 35, 38, and 39. No external Heyzine account is required. Publish those six pages and the master PDF only after written school consent is logged.

Archive issues Vol. 7.1 (57 pages) and Vol. 7.2 (33 pages) ship as compressed web PDFs under `public/epiphany/` with page renders under `public/epiphany/archive/7-1/` and `7-2/` and cover thumbnails in `public/images/`. They are selectable in the same flipbook reader and downloadable from the archive shelf; review their school-visit photos under the same consent policy before publication.

## 4. Optional free services

- Resend (3,000 emails/month) sends Join and RSVP confirmation emails.
- Umami Cloud (100,000 events/month) handles privacy-friendly analytics.
- Sentry Developer (5,000 errors/month) records runtime errors.

## 5. Pre-launch checks

```
npm run build
node scripts/qa-smoke.mjs
```

Manual checks before launch:
- Collect written consent for school photos before flipping any `consent_verified` flag.
- Confirm `tcetewt@gmail.com` inbox ownership.
