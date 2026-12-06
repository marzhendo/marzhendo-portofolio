-- ============================================================
-- Migration v2: Add Dossier Log Motto & Upgrade Technical Matrix
-- Run this once in Supabase Dashboard > SQL Editor
-- ============================================================

alter table public.profile
  add column if not exists motto_quote text not null default 'We all have two lives. The second one starts when we realize that we only have one.',
  add column if not exists motto_author text not null default 'Tom Hiddleston';

update public.profile
set
  codename = 'MARZHENDO // 01',
  photo_url = case when photo_url = '/src/photo.jpg' then '/src/marzhendo-cutout.png' else photo_url end,
  motto_quote = coalesce(nullif(motto_quote, ''), 'We all have two lives. The second one starts when we realize that we only have one.'),
  motto_author = coalesce(nullif(motto_author, ''), 'Tom Hiddleston')
where id = 1;

delete from public.skills;

insert into public.skills (category, category_code, subtitle, name, level, sort_order) values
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
  ('SYSTEM ARCHITECTURE', 'ARC-04', 'Architectural patterns proven across shipped software.', 'RAG Pipeline & Gemini Integration', 'Applied AI', 42);
