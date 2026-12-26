-- ============================================================
-- Add VISCO Information System & VISCO Company Profile
-- Run this once in Supabase Dashboard > SQL Editor
-- ============================================================

insert into public.projects (slug, title, year, category, description, stack, demo_type, demo_url, screenshots, repo_url, featured, sort_order, case_study)
values (
  'visco-informationsys',
  'VISCO Information System',
  '2026',
  'FULLSTACK SYSTEM',
  'Internal recruitment and selection platform for VISCO Telkom University Purwokerto on Cloudflare Workers, Hono, and D1—featuring whitelist Google OAuth, bidirectional Google Sheets sync, parallel interview auto-scheduling, collaborative rubric scoring, and atomic Gmail API blasts.',
  array['Cloudflare Workers', 'Hono', 'Cloudflare D1', 'Drizzle ORM', 'React 19', 'TypeScript'],
  'showcase-only',
  'https://si.viscotup.my.id',
  array['/screenshots/visco-informationsys/01_login.png', '/screenshots/visco-informationsys/02_data_berkas.png', '/screenshots/visco-informationsys/03_jadwal_interview.png', '/screenshots/visco-informationsys/04_penilaian_peringkat.png', '/screenshots/visco-informationsys/05_kirim_email.png', '/screenshots/visco-informationsys/06_batch_tim.png'],
  'https://github.com/ViscoTUP/visco-informationsys',
  true,
  2,
  $${"role":"Lead Fullstack & Edge Architect","timeline":"2026 · 5 WEEKS","outcome":"Production Cloudflare D1 + Hono recruitment panel with atomic email & Sheets write-back","star":{"situation":"Managing officer and member recruitment across spreadsheets, manual interview scheduling, disconnected scoring sheets, and ad-hoc Gmail blasts caused scheduling clashes, inconsistent rubrics, and high risk of duplicate or missed applicant emails.","task":"Build a secure, multi-user internal information system on the Cloudflare edge that unifies Google Sheets intake sync, document screening, parallel interview auto-scheduling, collaborative rubric scoring, Gmail API announcements, and safe status write-back.","action":"Engineered a Cloudflare Workers + Hono + D1 (SQLite) + Drizzle ORM backend paired with a React 19 + Tailwind CSS 4 panel featuring whitelist Google OAuth + HMAC-SHA256 sessions, 4-second smart `data_version` polling, optimistic concurrency checks (`HTTP 409`) on interview slots, normalized 3-vs-4 criteria scoring leaderboards, atomic row-claimed Gmail API campaigns preventing double-blasts, and preview-confirmed Google Sheets status write-back.","result":"Deployed live in production at `si.viscotup.my.id`, running VISCO’s active recruitment batch end-to-end with zero scheduling collisions, full RBAC isolation between Admins and Interviewers, and auditable email/sheet synchronization.","metrics":["Live at si.viscotup.my.id (Cloudflare D1)","Optimistic concurrency interview scheduler","Atomic claimed_at Gmail API email blasts","Bidirectional Google Sheets sync & write-back"]},"stack_rationale":[{"tech":"Cloudflare Workers","role":"Serverless edge runtime serving both the Hono REST API and SPA assets at low latency."},{"tech":"Hono","role":"Typed edge router powering auth, batch isolation, Sheets sync, scheduler, scoring, and email APIs."},{"tech":"Cloudflare D1","role":"Edge SQLite database storing batches, applicants, slots, rubric scores, and email queues."},{"tech":"Drizzle ORM","role":"Type-safe SQL schema definitions, versioned migrations, and atomic conditional updates."},{"tech":"React 19","role":"Multi-module selection workspace with 4s smart polling that pauses automatically on dirty forms."},{"tech":"TypeScript","role":"Strict end-to-end type contracts shared between Worker handlers, Zod schemas, and client UI."}],"architecture_nodes":[{"id":"N-01","label":"React 19 Selection Panel","layer":"CLIENT","detail":"Data & Berkas, Jadwal Interview, Penilaian & Peringkat, Kirim Email, and Batch & Tim."},{"id":"N-02","label":"Hono Edge API & RBAC","layer":"WORKER","detail":"Google OAuth whitelist, HMAC-SHA256 sessions, Admin/Interviewer guards, and Zod validation."},{"id":"N-03","label":"Cloudflare D1 + Drizzle","layer":"STORAGE","detail":"Batch-scoped SQLite state with data_version polling, optimistic locks, and atomic email claims."},{"id":"N-04","label":"Sheets & Gmail Gateways","layer":"INTEGRATIONS","detail":"Google Sheets v4 bidirectional sync/write-back and Gmail API templated email delivery."}],"system_flow":[{"step":"01","title":"Sheets Sync & Screening","detail":"Admin pulls applicants from visco-compro Google Sheets (or CSV/XLSX) and screens documents."},{"step":"02","title":"Parallel Auto-Scheduling","detail":"Passed candidates are auto-assigned into conflict-free online interview slots with optimistic locking."},{"step":"03","title":"Collaborative Rubric Scoring","detail":"Interviewers score candidates on normalized 0–100 rubrics (4 technical vs 3 operational criteria)."},{"step":"04","title":"Atomic Email & Write-Back","detail":"Gmail API dispatches templated notices via atomic row claims, then verified statuses write back to Sheets."}]}$$::jsonb
)
on conflict (slug) do update set
  title = excluded.title,
  year = excluded.year,
  category = excluded.category,
  description = excluded.description,
  stack = excluded.stack,
  demo_type = excluded.demo_type,
  demo_url = excluded.demo_url,
  screenshots = excluded.screenshots,
  repo_url = excluded.repo_url,
  featured = excluded.featured,
  sort_order = excluded.sort_order,
  case_study = excluded.case_study,
  updated_at = now();

insert into public.projects (slug, title, year, category, description, stack, demo_type, demo_url, screenshots, repo_url, featured, sort_order, case_study)
values (
  'visco-compro',
  'VISCO Company Profile',
  '2026',
  'WEB APPLICATION',
  'Public community portal for VISCO (Vibecoding Informatics) Telkom University Purwokerto built with Astro 6, Tailwind CSS 4, Three.js 4-Path solar orbit explorer, GSAP learning chapters, Turnstile-protected Cloudflare Worker registration, and self-service status tracking.',
  array['Astro 6', 'Tailwind CSS 4', 'Three.js', 'GSAP', 'Cloudflare Workers', 'TypeScript'],
  'showcase-only',
  'https://viscotup.my.id',
  array['/screenshots/visco-compro/01_landing.png', '/screenshots/visco-compro/02_paths_orbit.png', '/screenshots/visco-compro/03_pengurus.png', '/screenshots/visco-compro/04_path_ai.png', '/screenshots/visco-compro/05_daftar.png', '/screenshots/visco-compro/06_status.png'],
  'https://github.com/ViscoTUP/visco-compro',
  true,
  3,
  $${"role":"Project Officer of Tech & Product Craft","timeline":"2026 · 4 WEEKS","outcome":"Live Astro 6 + Three.js community portal & Turnstile Worker registration","star":{"situation":"VISCO (Vibecoding Informatics) at Telkom University Purwokerto needed a high-craft public home to explain its 4 learning paths (UI/UX, Web Dev, Mobile Dev, Applied AI), showcase officers, and handle student open recruitment without exposing raw Google Forms or database infrastructure.","task":"Architect and ship a fast static-first community portal with interactive 3D path exploration, schema-validated content, dual-mode officer/member registration, and self-service application status tracking.","action":"Built an Astro 6 + Tailwind CSS 4 static site deployed on Cloudflare Workers Static Assets with a Three.js 4-Path solar orbit visualizer, GSAP ScrollTrigger learning chapters, a Cloudflare Worker registration gateway (`POST /api/daftar`) protected by Cloudflare Turnstile that uploads files to Google Drive and appends rows to Google Sheets, plus an Orbit Tracker `/status` lookup.","result":"Launched live at `viscotup.my.id` with strict CSP headers, zero-cookie privacy, sub-55 KB client JS budget, automated Vitest/Knip/Astro release gates, and end-to-end recruitment intake directly feeding VISCO Information System.","metrics":["Live at viscotup.my.id on Cloudflare","3D Three.js 4-Path orbit explorer","Worker + Turnstile + Drive/Sheets gateway","Self-service /status reference tracker"]},"stack_rationale":[{"tech":"Astro 6","role":"Static-first content layer with Zod schema validation for paths, team, and FAQ collections."},{"tech":"Tailwind CSS 4","role":"Design-token-driven Tactile Campus Builder UI tuned for 390px mobile and desktop."},{"tech":"Three.js","role":"Interactive 3D solar-system orbit visualizing VISCO’s four technical specialization paths."},{"tech":"GSAP","role":"Pinned desktop learning chapters and selective entrance motion gated by reduced-motion."},{"tech":"Cloudflare Workers","role":"Edge Static Assets hosting plus Turnstile-verified `/api/daftar` and `/status` endpoints."}],"architecture_nodes":[{"id":"N-01","label":"Astro 6 Static Portal","layer":"FRONTEND","detail":"Home, Three.js Path Orbit, /path/* syllabi, /pengurus directory, /daftar, and /status."},{"id":"N-02","label":"Cloudflare Worker Edge","layer":"GATEWAY","detail":"Validates Turnstile tokens, NIM/email format, file size limits, and duplicate checks."},{"id":"N-03","label":"Google Drive & Sheets","layer":"INTAKE STORE","detail":"Stores uploaded KTM/CV artifacts in private Drive folders and appends Pending rows."},{"id":"N-04","label":"Orbit Status Tracker","layer":"FEEDBACK","detail":"Allows applicants to check live selection progress via reference code and TUP email."}],"system_flow":[{"step":"01","title":"Path & Division Discovery","detail":"Prospective students explore the 3D 4-Path orbit, read 3-layer curricula, and browse /pengurus."},{"step":"02","title":"Turnstile-Gated Submission","detail":"Applicant submits TUP email, NIM, KTM photo, follow proof, and CV PDF on /daftar."},{"step":"03","title":"Edge Validation & Storage","detail":"Cloudflare Worker verifies Turnstile, checks duplicates, uploads files to Drive, and writes to Sheets."},{"step":"04","title":"Reference Code Tracking","detail":"Applicant receives a VSC-* reference code to track live recruitment status on /status."}]}$$::jsonb
)
on conflict (slug) do update set
  title = excluded.title,
  year = excluded.year,
  category = excluded.category,
  description = excluded.description,
  stack = excluded.stack,
  demo_type = excluded.demo_type,
  demo_url = excluded.demo_url,
  screenshots = excluded.screenshots,
  repo_url = excluded.repo_url,
  featured = excluded.featured,
  sort_order = excluded.sort_order,
  case_study = excluded.case_study,
  updated_at = now();
