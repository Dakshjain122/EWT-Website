-- EWT TCET "The Open Book" (A.Y. 2026-27)
-- Supabase Postgres schema
-- Note: Do not add attendance or fine tables or endpoints.

create extension if not exists pgcrypto;

-- Shared updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. profiles (linked to auth.users; role-gated writes in RLS)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique,
  display_name text not null,
  role text not null default 'volunteer'
    check (role in ('volunteer', 'core', 'faculty', 'admin')),
  team_title text,
  academic_year text not null default '2026-27',
  source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. events (dated Epiphany events + tentative odd-semester rows)
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  event_date date,
  display_date text not null,
  location text,
  partner text,
  summary text,
  category text not null default 'event',
  tentative boolean not null default false,
  seats integer check (seats is null or seats >= 0),
  source text,
  image_url text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. registrations (event RSVPs and 5-field Join submissions; contact fields private)
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events (id) on delete set null,
  full_name text not null,
  email text not null,
  phone text,
  branch_year text,
  interest text,
  kind text not null default 'rsvp' check (kind in ('rsvp', 'join')),
  status text not null default 'submitted' check (status in ('submitted', 'confirmed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- 4. chapters (stories/drives; gated by published AND consent_verified)
create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  volume text not null default '2026-27',
  chapter_number integer,
  title text not null,
  event_date date,
  display_date text,
  location text,
  partner text,
  problem text,
  action_taken text,
  outcome text,
  source text,
  cover_image_url text,
  published boolean not null default false,
  consent_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. artifacts (Margin Wall cards, handwritten notes, posters; gated by published AND consent_verified)
create table if not exists public.artifacts (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid references public.chapters (id) on delete set null,
  title text not null,
  language text not null default 'en' check (language in ('en', 'hi', 'mr', 'other')),
  transcription text not null,
  image_url text,
  source text,
  published boolean not null default false,
  consent_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. notes (moderated Margin Wall reflections; public insert starts unapproved)
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid references public.chapters (id) on delete set null,
  author_label text not null default 'Anonymous',
  body text not null check (char_length(body) between 3 and 1000),
  approved boolean not null default false,
  consent_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. stamps (Volunteer Passport stamps earned per drive)
create table if not exists public.stamps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  event_id uuid references public.events (id) on delete set null,
  stamp_label text not null,
  stamped_on date not null default current_date,
  note text,
  created_at timestamptz not null default now(),
  unique (user_id, event_id)
);

-- 8. photos (event/chapter media; gated by published AND consent_verified)
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid references public.chapters (id) on delete set null,
  event_id uuid references public.events (id) on delete set null,
  storage_path text not null unique,
  alt_text text not null,
  source text not null,
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  depicts_children boolean not null default false,
  consent_reference text,
  published boolean not null default false,
  consent_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. epiphany_issues (magazine volumes)
create table if not exists public.epiphany_issues (
  id uuid primary key default gen_random_uuid(),
  volume text not null unique,
  academic_year text not null,
  title text not null,
  theme text,
  page_count integer check (page_count is null or page_count > 0),
  pdf_url text,
  heyzine_embed_url text,
  cover_image_url text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. epiphany_articles (Article -> Drive index using actual PDF pages)
create table if not exists public.epiphany_articles (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid not null references public.epiphany_issues (id) on delete cascade,
  chapter_id uuid references public.chapters (id) on delete set null,
  pdf_page_start integer not null check (pdf_page_start > 0),
  pdf_page_end integer check (pdf_page_end is null or pdf_page_end >= pdf_page_start),
  section text not null,
  title text not null,
  author text,
  target_route text,
  note text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_events_published_date on public.events (published, event_date);
create index if not exists idx_chapters_public on public.chapters (published, consent_verified, chapter_number);
create index if not exists idx_photos_public on public.photos (published, consent_verified, chapter_id);
create index if not exists idx_artifacts_public on public.artifacts (published, consent_verified, chapter_id);
create index if not exists idx_notes_moderation on public.notes (approved, consent_verified, chapter_id);
create index if not exists idx_epiphany_articles_issue on public.epiphany_articles (issue_id, pdf_page_start);
create index if not exists idx_stamps_user on public.stamps (user_id, stamped_on desc);

-- updated_at triggers
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles', 'events', 'chapters', 'artifacts', 'notes', 'photos',
    'epiphany_issues', 'epiphany_articles'
  ]
  loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I', tbl, tbl);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      tbl, tbl
    );
  end loop;
end;
$$;
