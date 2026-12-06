-- ============================================================
-- Migration v3: Refresh MotoRent Cloud & Generatics Mini-CTF screenshots
-- Run this once in Supabase Dashboard > SQL Editor
-- ============================================================

update public.projects
set screenshots = array[
  '/screenshots/motorent-cloud/live_landing_clean.png',
  '/screenshots/motorent-cloud/live_customer_portal.png',
  '/screenshots/motorent-cloud/live_team_profile.png',
  '/screenshots/motorent-cloud/live_admin_dashboard.png',
  '/screenshots/motorent-cloud/live_admin_catalog.png',
  '/screenshots/motorent-cloud/live_admin_rentals.png',
  '/screenshots/motorent-cloud/live_admin_diagnostics.png',
  '/screenshots/motorent-cloud/live_login_clean.png'
]
where slug = 'motorent-cloud';

update public.projects
set screenshots = array[
  '/screenshots/mini-ctf-generatics/screen_01_landing.png',
  '/screenshots/mini-ctf-generatics/screen_02_history.png',
  '/screenshots/mini-ctf-generatics/screen_03_admin_gate.png',
  '/screenshots/mini-ctf-generatics/screen_04_rules_modal.png'
]
where slug = 'mini-ctf-generatics';
