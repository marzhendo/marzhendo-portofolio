-- ============================================================
-- MARZHENDO.DEV // Portfolio CMS Schema (Supabase PostgreSQL)
-- Run this once in Supabase Dashboard > SQL Editor
-- ============================================================

-- 1. Profile (Singleton Row id = 1)
create table if not exists public.profile (
  id int primary key default 1 check (id = 1),
  full_name text not null,
  codename text not null default 'MARZHENDO // 01',
  eyebrow text not null default '',
  headline text not null default '',
  bio text not null default '',
  location text not null default '',
  timezone text not null default 'UTC+7',
  status_badge text not null default 'OPEN TO INTERNSHIP',
  availability_note text not null default '',
  motto_quote text not null default 'We all have two lives. The second one starts when we realize that we only have one.',
  motto_author text not null default 'Tom Hiddleston',
  photo_url text not null default '/src/marzhendo-cutout.png',
  cv_url text not null default '/src/cv.pdf',
  email text not null default '',
  github_url text not null default '',
  linkedin_url text not null default '',
  whatsapp_number text not null default '',
  education jsonb not null default '{"university":"Telkom University Purwokerto","degree":"B.Sc. Informatics Engineering","semester":"Semester 5","period":"2024 — PRESENT","location":"Purwokerto, Central Java","focus_areas":["Backend","Cloud Engineering","AI"]}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  year text not null default '2026',
  category text not null default 'SOFTWARE',
  description text not null default '',
  stack text[] not null default '{}',
  demo_type text not null default 'showcase-only' check (demo_type in ('live-embed', 'showcase-only')),
  demo_url text,
  screenshots text[] not null default '{}',
  repo_url text not null default '',
  featured boolean not null default true,
  sort_order int not null default 0,
  case_study jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Organizations
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  organization text not null,
  role text not null,
  division text not null default '',
  period text not null default '',
  location text not null default '',
  summary text not null default '',
  highlights text[] not null default '{}',
  entry_type text not null default 'organization',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Skills & Tools
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  category_code text not null default 'SYS-01',
  subtitle text not null default '',
  name text not null,
  level text not null default 'Production',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ============================================================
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
-- Initial Seed Data
-- ============================================================
insert into public.profile (
  id, full_name, codename, eyebrow, headline, bio, location, timezone,
  status_badge, availability_note, photo_url, cv_url, email, github_url, linkedin_url, whatsapp_number
) values (
  1,
  'Marzhendo Galang Saputra',
  'MARZHENDO // 01',
  'INFORMATICS ENGINEERING // TELKOM UNIVERSITY PURWOKERTO',
  'Backend systems, local-first desktop software, and applied AI.',
  'Fourth-semester Informatics Engineering student in Purwokerto. I build production APIs in Go and Python, offline desktop tools in Rust and Wails, and internal web systems used by student organizations and local businesses.',
  'Purwokerto, Central Java',
  'UTC+7',
  'OPEN TO INTERNSHIP',
  'Available for backend, fullstack, or desktop engineering internships — remote or on-site.',
  '/src/marzhendo-cutout.png',
  '/src/cv.pdf',
  'marzhendogalangs@gmail.com',
  'https://github.com/marzhendo',
  'https://linkedin.com/in/marzhendo',
  '6285156975860'
) on conflict (id) do nothing;

insert into public.projects (slug, title, year, category, description, stack, demo_type, demo_url, screenshots, repo_url, featured, sort_order) values
  ('e-voting-pemira', 'E-Voting Pemira HMIF', '2026', 'FULLSTACK SYSTEM', 'Online election system for HMIF Telkom University Purwokerto with anonymous ballot separation, atomic one-student-one-vote transactions, QR-verified SHA-256 tally certificates (BAST), and KPR admin controls.', array['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS', 'Playwright'], 'showcase-only', 'https://pemirahmif.com', array['/screenshots/e-voting-pemira/01-landing-page.png','/screenshots/e-voting-pemira/01b-landing-page-dark.png','/screenshots/e-voting-pemira/03-voting-chamber.png','/screenshots/e-voting-pemira/04-voting-confirmation-modal.png','/screenshots/e-voting-pemira/05-digital-receipt.png','/screenshots/e-voting-pemira/15-rekapitulasi.png','/screenshots/e-voting-pemira/14-bast-verify.png','/screenshots/e-voting-pemira/06-admin-dashboard-overview.png'], 'https://github.com/marzhendo/e-voting-pemira', true, 1),
  ('visco-informationsys', 'VISCO Information System', '2026', 'FULLSTACK SYSTEM', 'Internal recruitment and selection platform for VISCO Telkom University Purwokerto on Cloudflare Workers, Hono, and D1—featuring whitelist Google OAuth, bidirectional Google Sheets sync, parallel interview auto-scheduling, collaborative rubric scoring, and atomic Gmail API blasts.', array['Cloudflare Workers', 'Hono', 'Cloudflare D1', 'Drizzle ORM', 'React 19', 'TypeScript'], 'showcase-only', 'https://si.viscotup.my.id', array['/screenshots/visco-informationsys/01_login.png','/screenshots/visco-informationsys/02_data_berkas.png','/screenshots/visco-informationsys/03_jadwal_interview.png','/screenshots/visco-informationsys/04_penilaian_peringkat.png','/screenshots/visco-informationsys/05_kirim_email.png','/screenshots/visco-informationsys/06_batch_tim.png'], 'https://github.com/ViscoTUP/visco-informationsys', true, 2),
  ('visco-compro', 'VISCO Company Profile', '2026', 'WEB APPLICATION', 'Public community portal for VISCO (Vibecoding Informatics) Telkom University Purwokerto built with Astro 6, Tailwind CSS 4, Three.js 4-Path solar orbit explorer, GSAP learning chapters, Turnstile-protected Cloudflare Worker registration, and self-service status tracking.', array['Astro 6', 'Tailwind CSS 4', 'Three.js', 'GSAP', 'Cloudflare Workers', 'TypeScript'], 'showcase-only', 'https://viscotup.my.id', array['/screenshots/visco-compro/01_landing.png','/screenshots/visco-compro/02_paths_orbit.png','/screenshots/visco-compro/03_pengurus.png','/screenshots/visco-compro/04_path_ai.png','/screenshots/visco-compro/05_daftar.png','/screenshots/visco-compro/06_status.png'], 'https://github.com/ViscoTUP/visco-compro', true, 3),
  ('fintel', 'Fintel', '2026', 'DESKTOP / AI', 'Offline-first personal finance desktop app combining a Rust integer basis-point envelope budgeting engine, SQLite storage, linked saving goals, and local Ollama LLM natural-language expense logging.', array['Tauri v2', 'Rust', 'React 19', 'SQLite', 'Ollama'], 'showcase-only', null, array['/screenshots/fintel/screenshot_dashboard.png','/screenshots/fintel/screenshot_transactions.png','/screenshots/fintel/screenshot_accounts.png','/screenshots/fintel/screenshot_budget.png','/screenshots/fintel/screenshot_debts.png','/screenshots/fintel/screenshot_aichat.png','/screenshots/fintel/screenshot_settings.png'], 'https://github.com/marzhendo/Fintel', true, 2),
  ('motorent-cloud', 'MotoRent Cloud', '2026', 'DISTRIBUTED CLOUD', 'Decoupled vehicle rental platform built for multi-node Round-Robin load balancing on AWS ALB and Nginx, featuring thread-safe in-memory state with RLock, atomic booking lifecycle, and live X-Instance-Id node telemetry.', array['FastAPI', 'Python', 'React', 'TypeScript', 'Docker', 'Nginx'], 'showcase-only', null, array['/screenshots/motorent-cloud/live_landing_clean.png','/screenshots/motorent-cloud/live_customer_portal.png','/screenshots/motorent-cloud/live_team_profile.png','/screenshots/motorent-cloud/live_admin_dashboard.png','/screenshots/motorent-cloud/live_admin_catalog.png','/screenshots/motorent-cloud/live_admin_rentals.png','/screenshots/motorent-cloud/live_admin_diagnostics.png','/screenshots/motorent-cloud/live_login_clean.png'], 'https://github.com/marzhendo/MotoRent-Cloud', true, 3),
  ('mini-ctf-generatics', 'Generatics Mini-CTF', '2026', 'WEB APPLICATION', 'Real-time survival Capture-the-Flag arena for HMIF Generatics with sequential 10-level one-shot attempts, live Supabase scoreboard sync, and a dedicated projector tracker view for event admins.', array['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS'], 'showcase-only', null, array['/screenshots/mini-ctf-generatics/screen_01_landing.png','/screenshots/mini-ctf-generatics/screen_02_history.png','/screenshots/mini-ctf-generatics/screen_03_admin_gate.png','/screenshots/mini-ctf-generatics/screen_04_rules_modal.png'], 'https://github.com/marzhendo/mini-ctf-generatics', true, 4),
  ('get-ur-ats', 'get-ur-ats', '2026', 'WEB APPLICATION', 'ATS resume builder and parser that flags formatting issues and missing role keywords before applicants submit to automated screening systems.', array['Next.js', 'React', 'Tailwind CSS', 'Vercel'], 'live-embed', 'https://get-ur-ats.vercel.app/', '{}', 'https://github.com/marzhendo/get-ur-ats', true, 5),
  ('perintis', 'Perintis', '2026', 'AI / BACKEND', 'AI business assistant for Indonesian UMKM built with FastAPI and Gemini, featuring dependency-injected rate limiting and proxy-aware IP controls.', array['FastAPI', 'Python', 'Next.js', 'Gemini AI'], 'live-embed', 'https://perintis-umkm.web.app/', '{}', 'https://github.com/marzhendo/perintis', true, 2),
  ('toko-jadi-pos', 'Toko Jadi POS', '2026', 'FULLSTACK SYSTEM', 'Point-of-sale and accounting web app for local retail shops covering cashier checkout, stock tracking, customer credit (kasbon), consignment, and profit-loss reports.', array['Laravel', 'Vue', 'Tailwind CSS', 'MySQL'], 'showcase-only', null, array['/screenshots/toko-jadi-pos/welcome-page.png','/screenshots/toko-jadi-pos/login-page.png','/screenshots/toko-jadi-pos/dashboard.png','/screenshots/toko-jadi-pos/kasir.png','/screenshots/toko-jadi-pos/master-produk.png','/screenshots/toko-jadi-pos/stok.png','/screenshots/toko-jadi-pos/data-pelanggan.png','/screenshots/toko-jadi-pos/manajemen-kasbon.png','/screenshots/toko-jadi-pos/titipan-barang.png','/screenshots/toko-jadi-pos/produk-terlaris.png','/screenshots/toko-jadi-pos/riwayat-transaksi.png','/screenshots/toko-jadi-pos/laporan-penjualan.png','/screenshots/toko-jadi-pos/untung-rugi.png'], 'https://github.com/marzhendo/toko-jadi-pos', true, 3),
  ('hmif-erp', 'HMIF ERP', '2026', 'INTERNAL ERP', 'Internal operations platform for the Informatics Student Association (HMIF) unifying member directory, role-based finance ledger, inventory loans, and event workflows.', array['Laravel 11', 'Blade', 'Tailwind CSS', 'MySQL', 'Spatie'], 'showcase-only', null, array['/screenshots/hmif-erp/login-page.png','/screenshots/hmif-erp/dashboard.png','/screenshots/hmif-erp/dashboard-visualisasi.png','/screenshots/hmif-erp/events.png','/screenshots/hmif-erp/finance.png','/screenshots/hmif-erp/inventory.png','/screenshots/hmif-erp/member.png','/screenshots/hmif-erp/organization.png'], 'https://github.com/marzhendo/HMIF-ERP', true, 4),
  ('purepress', 'PurePress', '2026', 'DESKTOP UTILITY', 'Offline desktop batch compressor for images and PDFs powered by Go, Wails v2, and Ghostscript. Processes local files without uploading them to third-party servers.', array['Go', 'Wails v2', 'React', 'Ghostscript'], 'showcase-only', null, array['/screenshots/purepress/dashboard.png','/screenshots/purepress/batch-processing.png'], 'https://github.com/marzhendo/PurePress', true, 5),
  ('vaultkey', 'VaultKey', '2026', 'DESKTOP SECURITY', 'Local-only password vault built with Tauri and Rust. Encrypts credentials on disk using AES-256-GCM and Argon2id key derivation with zero cloud sync.', array['Tauri', 'Rust', 'React', 'SQLite'], 'showcase-only', null, array['/screenshots/vaultkey/setup.png','/screenshots/vaultkey/dashboard.png','/screenshots/vaultkey/add-entry.png','/screenshots/vaultkey/generator.png'], 'https://github.com/marzhendo/VaultKey', true, 6)
on conflict (slug) do nothing;

insert into public.organizations (organization, role, division, period, location, summary, highlights, sort_order)
select v.organization, v.role, v.division, v.period, v.location, v.summary, v.highlights, v.sort_order
from (values
  (
    'Telkomsel',
    'Information Technology Intern',
    'Internship',
    'OCT 2026 — PRESENT',
    'South Jakarta, ID',
    'Contributing to internal IT and software engineering initiatives during an active internship at Telkomsel.',
    '{}'::text[],
    1
  ),
  (
    'HMIF IT Telkom Purwokerto',
    'Staff, Talent Development & Innovation',
    'Informatics Student Association',
    'JAN 2026 — PRESENT',
    'Purwokerto, ID',
    'Ran budgeting, public outreach, event scheduling, and logistics across four department-wide student programs.',
    array[
      'Treasurer (Fit n Fun Public Fishing Competition): Built the event budget (RAB), tracked registration income and expenses, and submitted a balanced final financial report (LPJ).',
      'Head of Public Relations (PODCAST Informatics): Handled venue proposals and student outreach campaigns, lifting community engagement by over 20%.',
      'Head of Event Division (Academic Quiz Competition / LCC): Planned the competition format, coordinated sub-teams, and kept the event running on schedule.',
      'Head of Logistics (Ngafirmatics Iftar Gathering): Audited venue and equipment needs early so all gear was in place ahead of the gathering.'
    ],
    2
  ),
  (
    'HMIF IT Telkom Purwokerto',
    'Staff, Interest & Talent (Minat dan Bakat)',
    'Informatics Student Association',
    'JAN 2025 — JAN 2026',
    'Purwokerto, ID',
    'Helped plan and run five campus programs covering student orientation, sports, cybersecurity tournaments, and student elections.',
    array[
      'Head of Publication, Decoration & Documentation (Kenali): Led the creative team producing event visuals, promotional posts, and documentation.',
      'Head of Event Division (Fit n Fun): Planned the department sports rundown and coordinated on-site execution.',
      'Security Coordinator (INFENTRA): Set up crowd-flow guidelines and coordinated safety personnel for a campus cybersecurity and console tournament.',
      'Event & Logistics Staff (Welcoming Party & PEMIRA): Handled venue setup, on-site troubleshooting, equipment prep, and formal correspondence.'
    ],
    3
  )
) as v(organization, role, division, period, location, summary, highlights, sort_order)
where not exists (select 1 from public.organizations);

insert into public.skills (category, category_code, subtitle, name, level, sort_order)
select v.category, v.category_code, v.subtitle, v.name, v.level, v.sort_order
from (values
  ('ROLES', 'ENV-01', 'Primary engineering tracks across shipped work.', 'Backend Engineer', 'Primary', 1),
  ('ROLES', 'ENV-01', 'Primary engineering tracks across shipped work.', 'Fullstack Developer', 'Production', 2),
  ('ROLES', 'ENV-01', 'Primary engineering tracks across shipped work.', 'Desktop App Engineer', 'Production', 3),
  ('ROLES', 'ENV-01', 'Primary engineering tracks across shipped work.', 'Applied AI Engineer', 'Production', 4),
  ('OPERATING SYSTEMS', 'ENV-02', 'Daily development and deployment targets.', 'Linux (Ubuntu)', 'Primary', 5),
  ('OPERATING SYSTEMS', 'ENV-02', 'Daily development and deployment targets.', 'Windows', 'Primary', 6),
  ('CLOUD & HOSTING', 'ENV-03', 'Platforms used to ship and operate live apps.', 'Cloudflare', 'Production', 7),
  ('CLOUD & HOSTING', 'ENV-03', 'Platforms used to ship and operate live apps.', 'Vercel', 'Production', 8),
  ('CLOUD & HOSTING', 'ENV-03', 'Platforms used to ship and operate live apps.', 'Netlify', 'Production', 9),
  ('CLOUD & HOSTING', 'ENV-03', 'Platforms used to ship and operate live apps.', 'Heroku', 'Production', 10),
  ('CLOUD & HOSTING', 'ENV-03', 'Platforms used to ship and operate live apps.', 'Linux VPS', 'Production', 11),
  ('LANGUAGES & DATABASES', 'LANG-01', 'Core programming languages and relational data stores.', 'Go', 'Primary', 12),
  ('LANGUAGES & DATABASES', 'LANG-01', 'Core programming languages and relational data stores.', 'Python', 'Primary', 13),
  ('LANGUAGES & DATABASES', 'LANG-01', 'Core programming languages and relational data stores.', 'PHP', 'Production', 14),
  ('LANGUAGES & DATABASES', 'LANG-01', 'Core programming languages and relational data stores.', 'JavaScript', 'Primary', 15),
  ('LANGUAGES & DATABASES', 'LANG-01', 'Core programming languages and relational data stores.', 'Rust', 'Production', 16),
  ('LANGUAGES & DATABASES', 'LANG-01', 'Core programming languages and relational data stores.', 'PostgreSQL', 'Primary', 17),
  ('LANGUAGES & DATABASES', 'LANG-01', 'Core programming languages and relational data stores.', 'MySQL', 'Production', 18),
  ('FRAMEWORKS & LIBRARIES', 'FWK-02', 'Backend, web, desktop, and ML runtimes.', 'Gin', 'Production', 19),
  ('FRAMEWORKS & LIBRARIES', 'FWK-02', 'Backend, web, desktop, and ML runtimes.', 'Fiber', 'Production', 20),
  ('FRAMEWORKS & LIBRARIES', 'FWK-02', 'Backend, web, desktop, and ML runtimes.', 'FastAPI', 'Primary', 21),
  ('FRAMEWORKS & LIBRARIES', 'FWK-02', 'Backend, web, desktop, and ML runtimes.', 'Express.js', 'Production', 22),
  ('FRAMEWORKS & LIBRARIES', 'FWK-02', 'Backend, web, desktop, and ML runtimes.', 'Laravel', 'Production', 23),
  ('FRAMEWORKS & LIBRARIES', 'FWK-02', 'Backend, web, desktop, and ML runtimes.', 'Filament', 'Production', 24),
  ('FRAMEWORKS & LIBRARIES', 'FWK-02', 'Backend, web, desktop, and ML runtimes.', 'Astro.js', 'Production', 25),
  ('FRAMEWORKS & LIBRARIES', 'FWK-02', 'Backend, web, desktop, and ML runtimes.', 'React.js', 'Primary', 26),
  ('FRAMEWORKS & LIBRARIES', 'FWK-02', 'Backend, web, desktop, and ML runtimes.', 'Next.js', 'Primary', 27),
  ('FRAMEWORKS & LIBRARIES', 'FWK-02', 'Backend, web, desktop, and ML runtimes.', 'Tauri', 'Production', 28),
  ('FRAMEWORKS & LIBRARIES', 'FWK-02', 'Backend, web, desktop, and ML runtimes.', 'Wails', 'Production', 29),
  ('FRAMEWORKS & LIBRARIES', 'FWK-02', 'Backend, web, desktop, and ML runtimes.', 'PyTorch', 'Working', 30),
  ('TOOLS & WORKSPACE', 'TLS-03', 'Containers, API testing, BaaS, and design workflow.', 'Docker Desktop', 'Production', 31),
  ('TOOLS & WORKSPACE', 'TLS-03', 'Containers, API testing, BaaS, and design workflow.', 'Postman', 'Primary', 32),
  ('TOOLS & WORKSPACE', 'TLS-03', 'Containers, API testing, BaaS, and design workflow.', 'Supabase', 'Production', 33),
  ('TOOLS & WORKSPACE', 'TLS-03', 'Containers, API testing, BaaS, and design workflow.', 'Neon', 'Production', 34),
  ('TOOLS & WORKSPACE', 'TLS-03', 'Containers, API testing, BaaS, and design workflow.', 'Langflow', 'Working', 35),
  ('TOOLS & WORKSPACE', 'TLS-03', 'Containers, API testing, BaaS, and design workflow.', 'Figma', 'Production', 36),
  ('TOOLS & WORKSPACE', 'TLS-03', 'Containers, API testing, BaaS, and design workflow.', 'Obsidian', 'Daily', 37),
  ('TOOLS & WORKSPACE', 'TLS-03', 'Containers, API testing, BaaS, and design workflow.', 'Antigravity IDE', 'Daily', 38),
  ('SYSTEM ARCHITECTURE', 'ARC-04', 'Architectural patterns proven across shipped software.', 'REST API & Rate-Limiting', 'Backend', 39),
  ('SYSTEM ARCHITECTURE', 'ARC-04', 'Architectural patterns proven across shipped software.', 'Decoupled Cloud & Load Balancing', 'Distributed', 40),
  ('SYSTEM ARCHITECTURE', 'ARC-04', 'Architectural patterns proven across shipped software.', 'Local-First & Zero-Knowledge Desktop', 'Desktop', 41),
  ('SYSTEM ARCHITECTURE', 'ARC-04', 'Architectural patterns proven across shipped software.', 'RAG Pipeline & Gemini Integration', 'Applied AI', 42)
) as v(category, category_code, subtitle, name, level, sort_order)
where not exists (select 1 from public.skills);
