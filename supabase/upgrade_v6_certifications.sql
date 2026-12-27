  -- Apply after schema.sql or upgrade_v5_owner.sql. Reuses portfolio-media.
  begin;
  create table if not exists public.certifications (
    id uuid primary key default gen_random_uuid(),
    title text not null check (length(trim(title)) between 1 and 160),
    issuer text not null check (length(trim(issuer)) between 1 and 160),
    category text not null check (length(trim(category)) between 1 and 60),
    issued_on date not null,
    expires_on date check (expires_on >= issued_on),
    credential_id text not null default '' check (length(credential_id) <= 160),
    verify_url text not null default '' check (verify_url = '' or verify_url ~ '^https://[^[:space:]]+$'),
    file_path text not null unique check (file_path ~ '^certificates/[0-9a-f-]{36}\.(jpg|png|webp|pdf)$'),
    sort_order integer not null default 0,
    created_at timestamptz not null default now()
  );
  alter table public.certifications enable row level security;
  revoke all on public.certifications from public, anon, authenticated;
  grant select on public.certifications to anon, authenticated;
  grant insert, update, delete on public.certifications to authenticated;
  drop policy if exists "Read certificates" on public.certifications;
  create policy "Read certificates" on public.certifications for select to anon, authenticated using (true);
  drop policy if exists "Manage certificates" on public.certifications;
  create policy "Manage certificates" on public.certifications for all to authenticated
  using (exists (select 1 from public.portfolio_admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.portfolio_admins where user_id = (select auth.uid())));
  notify pgrst, 'reload schema';
  commit;
