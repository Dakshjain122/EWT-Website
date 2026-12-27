-- EWT TCET "The Open Book" (A.Y. 2026-27)
-- Row Level Security policies

-- Helper: true when the authenticated user has admin or faculty role
create or replace function public.is_admin_or_faculty()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') in ('admin', 'faculty')
    or exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role in ('admin', 'faculty')
    );
$$;

revoke all on function public.is_admin_or_faculty() from public;
grant execute on function public.is_admin_or_faculty() to anon, authenticated;

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.registrations enable row level security;
alter table public.chapters enable row level security;
alter table public.artifacts enable row level security;
alter table public.notes enable row level security;
alter table public.stamps enable row level security;
alter table public.photos enable row level security;
alter table public.epiphany_issues enable row level security;
alter table public.epiphany_articles enable row level security;

-- 1. profiles (private; users see own profile, admin/faculty manage all)
drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin on public.profiles
  for select using (id = auth.uid() or public.is_admin_or_faculty());

drop policy if exists profiles_admin_write on public.profiles;
create policy profiles_admin_write on public.profiles
  for all using (public.is_admin_or_faculty())
  with check (public.is_admin_or_faculty());

-- 2. events (public reads published only; admin/faculty write)
drop policy if exists events_public_read on public.events;
create policy events_public_read on public.events
  for select using (published = true or public.is_admin_or_faculty());

drop policy if exists events_admin_write on public.events;
create policy events_admin_write on public.events
  for all using (public.is_admin_or_faculty())
  with check (public.is_admin_or_faculty());

-- 3. registrations (public insert for RSVP/Join; NO public read; admin/faculty read/manage)
drop policy if exists registrations_public_insert on public.registrations;
create policy registrations_public_insert on public.registrations
  for insert to anon, authenticated
  with check (true);

drop policy if exists registrations_admin_read on public.registrations;
create policy registrations_admin_read on public.registrations
  for select using (public.is_admin_or_faculty());

drop policy if exists registrations_admin_write on public.registrations;
create policy registrations_admin_write on public.registrations
  for update using (public.is_admin_or_faculty())
  with check (public.is_admin_or_faculty());

drop policy if exists registrations_admin_delete on public.registrations;
create policy registrations_admin_delete on public.registrations
  for delete using (public.is_admin_or_faculty());

-- 4. chapters (public reads ONLY published = true AND consent_verified = true)
drop policy if exists chapters_public_read on public.chapters;
create policy chapters_public_read on public.chapters
  for select using ((published = true and consent_verified = true) or public.is_admin_or_faculty());

drop policy if exists chapters_admin_write on public.chapters;
create policy chapters_admin_write on public.chapters
  for all using (public.is_admin_or_faculty())
  with check (public.is_admin_or_faculty());

-- 5. artifacts (public reads ONLY published = true AND consent_verified = true)
drop policy if exists artifacts_public_read on public.artifacts;
create policy artifacts_public_read on public.artifacts
  for select using ((published = true and consent_verified = true) or public.is_admin_or_faculty());

drop policy if exists artifacts_admin_write on public.artifacts;
create policy artifacts_admin_write on public.artifacts
  for all using (public.is_admin_or_faculty())
  with check (public.is_admin_or_faculty());

-- 6. notes (public insert enters moderation queue unapproved; public reads approved AND consent_verified)
drop policy if exists notes_public_insert on public.notes;
create policy notes_public_insert on public.notes
  for insert to anon, authenticated
  with check (approved = false and consent_verified = false);

drop policy if exists notes_public_read on public.notes;
create policy notes_public_read on public.notes
  for select using ((approved = true and consent_verified = true) or public.is_admin_or_faculty());

drop policy if exists notes_admin_write on public.notes;
create policy notes_admin_write on public.notes
  for update using (public.is_admin_or_faculty())
  with check (public.is_admin_or_faculty());

drop policy if exists notes_admin_delete on public.notes;
create policy notes_admin_delete on public.notes
  for delete using (public.is_admin_or_faculty());

-- 7. stamps (users read own passport stamps; admin/faculty manage all)
drop policy if exists stamps_select_own_or_admin on public.stamps;
create policy stamps_select_own_or_admin on public.stamps
  for select using (user_id = auth.uid() or public.is_admin_or_faculty());

drop policy if exists stamps_admin_write on public.stamps;
create policy stamps_admin_write on public.stamps
  for all using (public.is_admin_or_faculty())
  with check (public.is_admin_or_faculty());

-- 8. photos (public reads ONLY published = true AND consent_verified = true)
drop policy if exists photos_public_read on public.photos;
create policy photos_public_read on public.photos
  for select using ((published = true and consent_verified = true) or public.is_admin_or_faculty());

drop policy if exists photos_admin_write on public.photos;
create policy photos_admin_write on public.photos
  for all using (public.is_admin_or_faculty())
  with check (public.is_admin_or_faculty());

-- 9. epiphany_issues (public reads published only; admin/faculty write)
drop policy if exists epiphany_issues_public_read on public.epiphany_issues;
create policy epiphany_issues_public_read on public.epiphany_issues
  for select using (published = true or public.is_admin_or_faculty());

drop policy if exists epiphany_issues_admin_write on public.epiphany_issues;
create policy epiphany_issues_admin_write on public.epiphany_issues
  for all using (public.is_admin_or_faculty())
  with check (public.is_admin_or_faculty());

-- 10. epiphany_articles (public reads published only; admin/faculty write)
drop policy if exists epiphany_articles_public_read on public.epiphany_articles;
create policy epiphany_articles_public_read on public.epiphany_articles
  for select using (published = true or public.is_admin_or_faculty());

drop policy if exists epiphany_articles_admin_write on public.epiphany_articles;
create policy epiphany_articles_admin_write on public.epiphany_articles
  for all using (public.is_admin_or_faculty())
  with check (public.is_admin_or_faculty());
