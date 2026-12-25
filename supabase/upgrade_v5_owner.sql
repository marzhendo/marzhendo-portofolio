begin;
-- Only a database operator can enroll the owner.
create table if not exists public.portfolio_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.portfolio_admins enable row level security;
revoke all on public.portfolio_admins from public, anon, authenticated;
grant select on public.portfolio_admins to authenticated;
drop policy if exists "Read own membership" on public.portfolio_admins;
create policy "Read own membership" on public.portfolio_admins for select to authenticated
using (user_id = (select auth.uid()));

-- Row Level Security (Public Read, Owner Write)
-- ============================================================
alter table public.profile enable row level security;
alter table public.projects enable row level security;
alter table public.organizations enable row level security;
alter table public.skills enable row level security;

revoke all on public.profile, public.projects, public.organizations, public.skills from public, anon, authenticated;
grant select on public.profile, public.projects, public.organizations, public.skills to anon, authenticated;
grant insert, update, delete on public.profile, public.projects, public.organizations, public.skills to authenticated;

-- Profile policies
drop policy if exists "Public read profile" on public.profile;
create policy "Public read profile" on public.profile for select to anon, authenticated using (true);
drop policy if exists "Admin write profile" on public.profile;
create policy "Admin write profile" on public.profile for all to authenticated
using (exists (select 1 from public.portfolio_admins where user_id = (select auth.uid())))
with check (exists (select 1 from public.portfolio_admins where user_id = (select auth.uid())));

-- Projects policies
drop policy if exists "Public read projects" on public.projects;
create policy "Public read projects" on public.projects for select to anon, authenticated using (true);
drop policy if exists "Admin write projects" on public.projects;
create policy "Admin write projects" on public.projects for all to authenticated
using (exists (select 1 from public.portfolio_admins where user_id = (select auth.uid())))
with check (exists (select 1 from public.portfolio_admins where user_id = (select auth.uid())));

-- Organizations policies
drop policy if exists "Public read organizations" on public.organizations;
create policy "Public read organizations" on public.organizations for select to anon, authenticated using (true);
drop policy if exists "Admin write organizations" on public.organizations;
create policy "Admin write organizations" on public.organizations for all to authenticated
using (exists (select 1 from public.portfolio_admins where user_id = (select auth.uid())))
with check (exists (select 1 from public.portfolio_admins where user_id = (select auth.uid())));

-- Skills policies
drop policy if exists "Public read skills" on public.skills;
create policy "Public read skills" on public.skills for select to anon, authenticated using (true);
drop policy if exists "Admin write skills" on public.skills;
create policy "Admin write skills" on public.skills for all to authenticated
using (exists (select 1 from public.portfolio_admins where user_id = (select auth.uid())))
with check (exists (select 1 from public.portfolio_admins where user_id = (select auth.uid())));

-- ============================================================
-- Storage Bucket for Uploaded Project Screenshots & Photos
-- ============================================================
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;
update storage.buckets set file_size_limit = 5242880,
  allowed_mime_types = array['image/png','image/jpeg','image/webp','image/gif','application/pdf']
where id = 'portfolio-media';

drop policy if exists "Public view portfolio-media" on storage.objects;
create policy "Public view portfolio-media"
on storage.objects for select
to public
using (bucket_id = 'portfolio-media');

drop policy if exists "Authenticated upload portfolio-media" on storage.objects;
create policy "Authenticated upload portfolio-media"
on storage.objects for insert
to authenticated
with check (bucket_id = 'portfolio-media' and exists (select 1 from public.portfolio_admins where user_id = (select auth.uid())));

drop policy if exists "Authenticated delete portfolio-media" on storage.objects;
create policy "Authenticated delete portfolio-media"
on storage.objects for delete
to authenticated
using (bucket_id = 'portfolio-media' and exists (select 1 from public.portfolio_admins where user_id = (select auth.uid())));

-- ============================================================
commit;
