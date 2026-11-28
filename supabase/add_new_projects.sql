-- ============================================================
-- Add 4 New Projects from /project into Supabase Live Database
-- Run this once in Supabase Dashboard > SQL Editor
-- ============================================================

insert into public.projects (
  slug, title, year, category, description, stack, demo_type, demo_url, screenshots, repo_url, featured, sort_order
) values
  (
    'e-voting-pemira',
    'E-Voting Pemira HMIF',
    '2026',
    'FULLSTACK SYSTEM',
    'Online election system for HMIF Telkom University Purwokerto with anonymous ballot separation, atomic one-student-one-vote transactions, QR-verified SHA-256 tally certificates (BAST), and KPR admin controls.',
    array['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS', 'Playwright'],
    'showcase-only',
    'https://pemirahmif.com',
    array[
      '/screenshots/e-voting-pemira/01-landing-page.png',
      '/screenshots/e-voting-pemira/01b-landing-page-dark.png',
      '/screenshots/e-voting-pemira/03-voting-chamber.png',
      '/screenshots/e-voting-pemira/04-voting-confirmation-modal.png',
      '/screenshots/e-voting-pemira/05-digital-receipt.png',
      '/screenshots/e-voting-pemira/15-rekapitulasi.png',
      '/screenshots/e-voting-pemira/14-bast-verify.png',
      '/screenshots/e-voting-pemira/06-admin-dashboard-overview.png'
    ],
    'https://github.com/marzhendo/e-voting-pemira',
    true,
    0
  ),
  (
    'fintel',
    'Fintel',
    '2026',
    'DESKTOP / AI',
    'Offline-first personal finance desktop app combining a Rust integer basis-point envelope budgeting engine, SQLite storage, linked saving goals, and local Ollama LLM natural-language expense logging.',
    array['Tauri v2', 'Rust', 'React 19', 'SQLite', 'Ollama'],
    'showcase-only',
    null,
    array[
      '/screenshots/fintel/screenshot_dashboard.png',
      '/screenshots/fintel/screenshot_transactions.png',
      '/screenshots/fintel/screenshot_accounts.png',
      '/screenshots/fintel/screenshot_budget.png',
      '/screenshots/fintel/screenshot_debts.png',
      '/screenshots/fintel/screenshot_aichat.png',
      '/screenshots/fintel/screenshot_settings.png'
    ],
    'https://github.com/marzhendo/Fintel',
    true,
    0
  ),
  (
    'motorent-cloud',
    'MotoRent Cloud',
    '2026',
    'DISTRIBUTED CLOUD',
    'Decoupled vehicle rental platform built for multi-node Round-Robin load balancing on AWS ALB and Nginx, featuring thread-safe in-memory state with RLock, atomic booking lifecycle, and live X-Instance-Id node telemetry.',
    array['FastAPI', 'Python', 'React', 'TypeScript', 'Docker', 'Nginx'],
    'showcase-only',
    null,
    array[
      '/screenshots/motorent-cloud/live_landing_clean.png',
      '/screenshots/motorent-cloud/live_customer_portal.png',
      '/screenshots/motorent-cloud/live_admin_dashboard.png',
      '/screenshots/motorent-cloud/live_admin_catalog.png',
      '/screenshots/motorent-cloud/live_admin_rentals.png',
      '/screenshots/motorent-cloud/live_admin_diagnostics.png',
      '/screenshots/motorent-cloud/live_login_clean.png'
    ],
    'https://github.com/marzhendo/MotoRent-Cloud',
    true,
    0
  ),
  (
    'mini-ctf-generatics',
    'Generatics Mini-CTF',
    '2026',
    'WEB APPLICATION',
    'Real-time survival Capture-the-Flag arena for HMIF Generatics with sequential 10-level one-shot attempts, live Supabase scoreboard sync, and a dedicated projector tracker view for event admins.',
    array['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS'],
    'showcase-only',
    null,
    array[
      '/screenshots/mini-ctf-generatics/screen_01_landing.png',
      '/screenshots/mini-ctf-generatics/screen_02_arena.png',
      '/screenshots/mini-ctf-generatics/screen_03_feedback.png',
      '/screenshots/mini-ctf-generatics/screen_04_airdrop.png',
      '/screenshots/mini-ctf-generatics/screen_05_frozen.png',
      '/screenshots/mini-ctf-generatics/screen_06_endgame.png',
      '/screenshots/mini-ctf-generatics/screen_07_projector.png'
    ],
    'https://github.com/marzhendo/mini-ctf-generatics',
    true,
    0
  )
on conflict (slug) do update set
  title = excluded.title,
  category = excluded.category,
  description = excluded.description,
  stack = excluded.stack,
  demo_type = excluded.demo_type,
  demo_url = excluded.demo_url,
  screenshots = excluded.screenshots,
  repo_url = excluded.repo_url,
  updated_at = now();
