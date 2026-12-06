import { createPublicClient } from './supabase';
import { seedOrganizations, seedProfile, seedProjects, seedSkills } from './seed';
import type { Organization, PortfolioData, Profile, Project, SkillGroup, SkillItem } from './types';

const SCREENSHOT_REV = '20261207';

/** Appends a cache-busting revision token to local static screenshot URLs. */
export function assetUrl(src: string): string {
  if (!src.startsWith('/screenshots/') || src.includes('?')) return src;
  return `${src}?v=${SCREENSHOT_REV}`;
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

    const rawProfile: Profile = profileRes.data ? { ...seedProfile, ...profileRes.data } : seedProfile;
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
    };
    const projects: Project[] = (projectsRes.data && projectsRes.data.length > 0)
      ? projectsRes.data.map((p: Record<string, unknown>) => ({
          id: String(p.id),
          slug: String(p.slug),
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
        }))
      : seedProjects;

    const organizations: Organization[] = (orgsRes.data && orgsRes.data.length > 0)
      ? orgsRes.data.map((o: Record<string, unknown>) => ({
          id: String(o.id),
          organization: String(o.organization),
          role: String(o.role),
          division: String(o.division || ''),
          period: String(o.period || ''),
          location: String(o.location || ''),
          summary: String(o.summary || ''),
          highlights: Array.isArray(o.highlights) ? (o.highlights as string[]) : [],
          sort_order: Number(o.sort_order ?? 0),
        }))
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

export async function getProjectBySlug(slug: string): Promise<{ project: Project | null; profile: Profile }> {
  const data = await getPortfolioData();
  const project = data.projects.find((p) => p.slug === slug) ?? null;
  return { project, profile: data.profile };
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
