-- Run AFTER schema.sql, rls.sql, migrations_cms_and_members.sql, and the member seed.
-- Grants admin/faculty access and creates the public media bucket used by /admin.

-- 1. Promote the initial admin (create this Auth user in Dashboard -> Authentication first).
do $$
declare
  admin_id uuid;
begin
  select id into admin_id from auth.users where lower(email) = 'tcetewt@gmail.com' limit 1;
  if admin_id is null then
    raise notice 'Create Auth user tcetewt@gmail.com first, then rerun bootstrap.sql';
  else
    insert into public.profiles (id, email, display_name, role, academic_year)
    values (admin_id, 'tcetewt@gmail.com', 'TCET-EWT Admin', 'admin', '2026-27')
    on conflict (id) do update set role = 'admin', email = excluded.email;

    -- Mirrors the role into the JWT so public.is_admin_or_faculty() passes without a profile lookup.
    update auth.users
    set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
    where id = admin_id;
  end if;
end $$;

-- 2. Public ewt-media bucket. AdminPage.tsx uses storage.getPublicUrl() for PDFs and images.
insert into storage.buckets (id, name, public, file_size_limit)
values ('ewt-media', 'ewt-media', true, 52428800)
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit;

drop policy if exists "ewt-media public read" on storage.objects;
create policy "ewt-media public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'ewt-media');

drop policy if exists "ewt-media admin write" on storage.objects;
create policy "ewt-media admin write" on storage.objects
  for all to authenticated
  using (bucket_id = 'ewt-media' and public.is_admin_or_faculty())
  with check (bucket_id = 'ewt-media' and public.is_admin_or_faculty());

-- 3. Table and function privileges. RLS still gates every row.
-- Needed when schemas are applied via the Management API instead of the SQL Editor.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant execute on all functions in schema public to anon, authenticated;
