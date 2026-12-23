import { createPublicClient } from './supabase';
import { seedOrganizations, seedProfile, seedProjects, seedSkills } from './seed';
import type {
  CaseStudy,
  EducationInfo,
  Organization,
  PortfolioData,
  Profile,
  Project,
  SkillGroup,
  SkillItem,
  TimelineEntryType,
} from './types';

const SCREENSHOT_REV = '20261207';

/** Appends a cache-busting revision token to local static screenshot URLs. */
export function assetUrl(src: string): string {
  if (!src.startsWith('/screenshots/') || src.includes('?')) return src;
  return `${src}?v=${SCREENSHOT_REV}`;
}

function normalizeEducation(raw: unknown): EducationInfo {
  if (raw && typeof raw === 'object') {
    const e = raw as Record<string, unknown>;
    const university = typeof e.university === 'string' && e.university.trim() ? e.university.trim() : seedProfile.education.university;
    const degree = typeof e.degree === 'string' && e.degree.trim() ? e.degree.trim() : seedProfile.education.degree;
    const semester = typeof e.semester === 'string' && e.semester.trim() ? e.semester.trim() : seedProfile.education.semester;
    const period = typeof e.period === 'string' && e.period.trim() ? e.period.trim() : seedProfile.education.period;
    const location = typeof e.location === 'string' && e.location.trim() ? e.location.trim() : seedProfile.education.location;
    const focus_areas = Array.isArray(e.focus_areas) && e.focus_areas.length > 0
      ? e.focus_areas.map((f) => String(f).trim()).filter(Boolean)
      : seedProfile.education.focus_areas;
    return { university, degree, semester, period, location, focus_areas };
  }
  return seedProfile.education;
}

function normalizeCaseStudy(raw: unknown, fallback?: CaseStudy | null): CaseStudy | null {
  if (raw && typeof raw === 'object') {
    const c = raw as Record<string, unknown>;
    const star = c.star && typeof c.star === 'object' ? (c.star as Record<string, unknown>) : null;
    if (star && typeof star.situation === 'string' && star.situation.trim()) {
      return {
        role: String(c.role || fallback?.role || 'Lead Engineer'),
        timeline: String(c.timeline || fallback?.timeline || '2026'),
        outcome: String(c.outcome || fallback?.outcome || 'Production Build'),
        star: {
          situation: String(star.situation || ''),
          task: String(star.task || ''),
          action: String(star.action || ''),
          result: String(star.result || ''),
          metrics: Array.isArray(star.metrics)
            ? star.metrics.map((m) => String(m).trim()).filter(Boolean)
            : fallback?.star.metrics ?? [],
        },
        stack_rationale: Array.isArray(c.stack_rationale)
          ? c.stack_rationale
              .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
              .map((item) => ({
                tech: String(item.tech || '').trim(),
                role: String(item.role || '').trim(),
              }))
              .filter((item) => item.tech && item.role)
          : fallback?.stack_rationale ?? [],
        architecture_nodes: Array.isArray(c.architecture_nodes)
          ? c.architecture_nodes
              .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
              .map((item, idx) => ({
                id: String(item.id || `N-0${idx + 1}`).trim(),
                label: String(item.label || '').trim(),
                layer: String(item.layer || 'MODULE').trim(),
                detail: String(item.detail || '').trim(),
              }))
              .filter((item) => item.label)
          : fallback?.architecture_nodes ?? [],
        system_flow: Array.isArray(c.system_flow)
          ? c.system_flow
              .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
              .map((item, idx) => ({
                step: String(item.step || String(idx + 1).padStart(2, '0')).trim(),
                title: String(item.title || '').trim(),
                detail: String(item.detail || '').trim(),
              }))
              .filter((item) => item.title)
          : fallback?.system_flow ?? [],
      };
    }
  }
  return fallback ?? null;
}

function inferEntryType(raw: unknown, division: string, role: string): TimelineEntryType {
  if (raw === 'internship' || raw === 'organization' || raw === 'academic') return raw;
  const hay = `${division} ${role}`.toLowerCase();
  if (hay.includes('intern')) return 'internship';
  const roleLower = role.toLowerCase();
  if (roleLower.includes('b.sc') || roleLower.includes('undergraduate') || roleLower.includes('academic')) return 'academic';
  return 'organization';
}

const MONTH_INDEX: Record<string, number> = {
  JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5,
  JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11,
};

/** Formats a compact tabular duration badge from a period string like "JAN 2025 — JAN 2026" or "2026 — 2027". */
export function computeDurationLabel(period: string): string {
  const clean = period.trim().toUpperCase();
  if (!clean) return 'RECORD';
  const parts = clean.split(/\s*[—–-]\s*/).filter(Boolean);
  if (parts.length < 2) return clean;

  const [startRaw, endRaw] = parts;
  if (endRaw.includes('PRESENT') || endRaw.includes('NOW')) {
    return 'ACTIVE';
  }

  const parseToken = (token: string): { year: number; month: number | null } | null => {
    const m = token.match(/^([A-Z]{3})\s+(\d{4})$/);
    if (m && m[1] in MONTH_INDEX) {
      return { year: Number(m[2]), month: MONTH_INDEX[m[1]] };
    }
    const y = token.match(/^(\d{4})$/);
    if (y) return { year: Number(y[1]), month: null };
    return null;
  };

  const s = parseToken(startRaw);
  const e = parseToken(endRaw);
  if (!s || !e) return 'TERM';

  if (s.month !== null && e.month !== null) {
    const totalMonths = Math.max(1, (e.year - s.year) * 12 + (e.month - s.month));
    const yrs = Math.floor(totalMonths / 12);
    const mos = totalMonths % 12;
    if (yrs > 0 && mos > 0) return `${yrs} YR ${mos} MO`;
    if (yrs > 0) return `${yrs} YR`;
    return `${mos} MOS`;
  }

  const diffYrs = Math.max(1, e.year - s.year);
  return `${diffYrs} YR TERM`;
}

export async function getPortfolioData(): Promise<PortfolioData> {
  const client = createPublicClient();
  if (!client) {
    return {
      profile: seedProfile,
      projects: seedProjects,
      organizations: seedOrganizations,
      skills: seedSkills,
      source: 'seed',
    };
  }

  try {
    const [profileRes, projectsRes, orgsRes, skillsRes] = await Promise.all([
      client.from('profile').select('*').eq('id', 1).maybeSingle(),
      client.from('projects').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: false }),
      client.from('organizations').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: false }),
      client.from('skills').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
    ]);

    const anyError = profileRes.error || projectsRes.error || orgsRes.error || skillsRes.error;
    if (anyError) {
      console.warn('[CMS] Falling back to local seed data:', anyError.message);
      return {
        profile: seedProfile,
        projects: seedProjects,
        organizations: seedOrganizations,
        skills: seedSkills,
        source: 'seed',
      };
    }

    const rawProfile = profileRes.data ? { ...seedProfile, ...profileRes.data } : seedProfile;
    const profile: Profile = {
      ...rawProfile,
      codename:
        !rawProfile.codename || rawProfile.codename === 'MARZHENDO.DEV'
          ? 'MARZHENDO // 01'
          : rawProfile.codename,
      motto_quote: rawProfile.motto_quote || seedProfile.motto_quote,
      motto_author: rawProfile.motto_author || seedProfile.motto_author,
      photo_url:
        !rawProfile.photo_url || rawProfile.photo_url === '/src/photo.jpg'
          ? '/src/marzhendo-cutout.png'
          : rawProfile.photo_url,
      education: normalizeEducation((profileRes.data as Record<string, unknown> | null)?.education),
    };

    const seedBySlug = new Map(seedProjects.map((sp) => [sp.slug, sp]));
    const projects: Project[] = (projectsRes.data && projectsRes.data.length > 0)
      ? projectsRes.data.map((p: Record<string, unknown>) => {
          const slug = String(p.slug);
          const seedFallback = seedBySlug.get(slug);
          return {
            id: String(p.id),
            slug,
            title: String(p.title),
            year: String(p.year || '2026'),
            category: String(p.category || 'SOFTWARE'),
            description: String(p.description || ''),
            stack: Array.isArray(p.stack) ? (p.stack as string[]) : [],
            demo_type: p.demo_type === 'live-embed' ? 'live-embed' : 'showcase-only',
            demo_url: p.demo_url ? String(p.demo_url) : null,
            screenshots: Array.isArray(p.screenshots) ? (p.screenshots as string[]) : [],
            repo_url: String(p.repo_url || ''),
            featured: Boolean(p.featured ?? true),
            sort_order: Number(p.sort_order ?? 0),
            case_study: normalizeCaseStudy(p.case_study, seedFallback?.case_study),
          };
        })
      : seedProjects;

    const organizations: Organization[] = (orgsRes.data && orgsRes.data.length > 0)
      ? orgsRes.data.map((o: Record<string, unknown>) => {
          const division = String(o.division || '');
          const role = String(o.role);
          return {
            id: String(o.id),
            organization: String(o.organization),
            role,
            division,
            period: String(o.period || ''),
            location: String(o.location || ''),
            summary: String(o.summary || ''),
            highlights: Array.isArray(o.highlights) ? (o.highlights as string[]) : [],
            sort_order: Number(o.sort_order ?? 0),
            entry_type: inferEntryType(o.entry_type, division, role),
          };
        })
      : seedOrganizations;

    const LEGACY_CODES = new Set(['SYS-01', 'UI-02', 'OPS-03', 'ML-04']);
    const fetchedSkills: SkillItem[] = (skillsRes.data && skillsRes.data.length > 0)
      ? skillsRes.data.map((s: Record<string, unknown>) => ({
          id: String(s.id),
          category: String(s.category),
          category_code: String(s.category_code || 'LANG-01'),
          subtitle: String(s.subtitle || ''),
          name: String(s.name),
          level: String(s.level || 'Production'),
          sort_order: Number(s.sort_order ?? 0),
        }))
      : seedSkills;

    const isUntouchedLegacyMatrix =
      fetchedSkills.length > 0 &&
      fetchedSkills.every((s) => LEGACY_CODES.has(s.category_code));

    const skills: SkillItem[] = isUntouchedLegacyMatrix ? seedSkills : fetchedSkills;

    return {
      profile,
      projects,
      organizations,
      skills,
      source: 'supabase',
    };
  } catch (err) {
    console.warn('[CMS] Unexpected error reading Supabase, using seed data:', err);
    return {
      profile: seedProfile,
      projects: seedProjects,
      organizations: seedOrganizations,
      skills: seedSkills,
      source: 'seed',
    };
  }
}

export async function getProjectBySlug(slug: string): Promise<{
  project: Project | null;
  prevProject: Project | null;
  nextProject: Project | null;
  profile: Profile;
}> {
  const data = await getPortfolioData();
  const idx = data.projects.findIndex((p) => p.slug === slug);
  if (idx === -1) {
    return { project: null, prevProject: null, nextProject: null, profile: data.profile };
  }
  const prevProject = data.projects[(idx - 1 + data.projects.length) % data.projects.length] ?? null;
  const nextProject = data.projects[(idx + 1) % data.projects.length] ?? null;
  return {
    project: data.projects[idx],
    prevProject: data.projects.length > 1 ? prevProject : null,
    nextProject: data.projects.length > 1 ? nextProject : null,
    profile: data.profile,
  };
}

export function groupSkillsByCategory(skills: SkillItem[]): SkillGroup[] {
  const map = new Map<string, SkillGroup>();
  for (const item of skills) {
    const existing = map.get(item.category);
    if (existing) {
      existing.items.push(item);
    } else {
      map.set(item.category, {
        category: item.category,
        category_code: item.category_code,
        subtitle: item.subtitle,
        items: [item],
      });
    }
  }
  return Array.from(map.values());
}

export function partitionSkillGroups(skills: SkillItem[]): {
  envGroups: SkillGroup[];
  specGroups: SkillGroup[];
} {
  const all = groupSkillsByCategory(skills);
  return {
    envGroups: all.filter((g) => g.category_code.startsWith('ENV-')),
    specGroups: all.filter((g) => !g.category_code.startsWith('ENV-')),
  };
}
