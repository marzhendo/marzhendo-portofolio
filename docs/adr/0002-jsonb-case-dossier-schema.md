---
status: accepted
---

# Store Case Dossier and Academic Header Data as Additive JSONB Columns

We extended `public.projects` with an additive `case_study jsonb` column (**STAR Briefing**, **Stack Rationale**, and **Architecture Flow**) and `public.profile` with an additive `education jsonb` column (**Academic Header**), instead of creating normalized child tables or rendering Mermaid diagrams client-side.

## Considered Options

- **Normalized child tables + Mermaid.js**: Requires multi-table joins across CMS endpoints and ships a heavy diagram parser whose SVG layouts degrade on narrow 390px viewports.
- **Additive JSONB columns + Structured Endfield Schematic (Chosen)**: Keeps existing Supabase reads backward-compatible (falling back to local seed data per slug before migration runs), renders crisp responsive HTML/CSS/SVG architecture diagrams in the exact Endfield aesthetic, and allows single-request CMS edits in `/admin`.

## Consequences

- `src/lib/cms.ts` merges missing `education` and `case_study` payloads from `src/lib/seed.ts` so production never displays blank dossiers if database migration lags behind deployment.
- Architecture diagrams stay constrained to structured nodes and numbered flow steps rather than freeform graph syntax.
