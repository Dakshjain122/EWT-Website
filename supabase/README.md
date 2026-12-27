# Supabase setup: The Open Book

Free-tier backend for RSVPs, Join submissions, moderated margin notes, volunteer passport stamps, photo consent flags, chapters, and Epiphany magazine indexing. The site ships `public/data/snapshot.json` as a static fallback so a 7-day Supabase idle pause never leaves visitors on a spinner.

## 1. Create the project

1. Create a new project on the free tier at `https://supabase.com/dashboard` in the closest region such as `ap-south-1` Mumbai.
2. Copy the Project URL and `anon` public key from Project Settings -> API.
3. Add them to local `.env.local` and Cloudflare Pages environment variables:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```
Never commit the `service_role` key or expose it in Vite env vars.

## 2. Apply schema and RLS

Open the SQL Editor in Supabase and run these files in order:

1. `supabase/schema.sql` creates all 10 tables, constraints, indexes, and `updated_at` triggers (`profiles`, `events`, `registrations`, `chapters`, `artifacts`, `notes`, `stamps`, `photos`, `epiphany_issues`, `epiphany_articles`).
2. `supabase/rls.sql` enables RLS on every table and sets public read, public insert, and admin or faculty write policies.

## 3. Configure admin and faculty access

1. Enable Email auth (or magic link) under Authentication -> Providers.
2. Create the initial admin account for the faculty PO or club lead.
3. Insert a matching row in `public.profiles` with `role = 'admin'` or `role = 'faculty'`:
```sql
insert into public.profiles (id, email, display_name, role, academic_year)
values ('<auth-user-uuid>', 'tcetewt@gmail.com', 'TCET-EWT Admin', 'admin', '2026-27');
```
Optionally mirror `{"role": "admin"}` into `auth.users.raw_app_meta_data` so JWT checks in `public.is_admin_or_faculty()` also pass.

## 4. Storage bucket

Create one bucket under Storage:
- `ewt-media`, kept private until photo consent is verified. Alternatively, serve only consented optimized assets committed under `public/images/`.

## 5. Privacy and consent checks

Before publishing live data, verify these rules:

- `photos`, `artifacts`, and `chapters` return rows to `anon` only when `published = true AND consent_verified = true`. Epiphany school-visit photos from pages `35`, `38` (`p38_x2875.webp`), and `39` stay `consent_verified = false` until written consent is filed.
- `registrations` allows public `INSERT` for event RSVPs and 5-field Join forms, while reads and updates stay restricted to `admin` and `faculty`.
- `notes` submitted by the public insert with `approved = false` and `consent_verified = false`. Public reads require `approved = true AND consent_verified = true`.
- Do not add attendance or fine tables or endpoints.
