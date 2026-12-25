import { safeUrl } from '../../../lib/validation';
import type { APIRoute } from 'astro';
import { createAuthedClient, getAdminSession } from '../../../lib/supabase';
import type { CaseStudy } from '../../../lib/types';

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function parseLines(raw: unknown): string[] {
  return String(raw || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function buildCaseStudy(body: Record<string, unknown>): CaseStudy | null {
  if (body.case_study && typeof body.case_study === 'object') {
    return body.case_study as CaseStudy;
  }

  const situation = String(body.cs_situation || '').trim();
  const task = String(body.cs_task || '').trim();
  const action = String(body.cs_action || '').trim();
  const result = String(body.cs_result || '').trim();

  if (!situation && !task && !action && !result) {
    return null;
  }

  const metrics = parseLines(body.cs_metrics);

  const stack_rationale = parseLines(body.cs_stack_rationale)
    .map((line) => {
      const [tech, ...rest] = line.split('|');
      return {
        tech: (tech || '').trim(),
        role: rest.join('|').trim(),
      };
    })
    .filter((item) => item.tech && item.role);

  const architecture_nodes = parseLines(body.cs_arch_nodes)
    .map((line, idx) => {
      const parts = line.split('|').map((p) => p.trim());
      if (parts.length >= 4) {
        return { id: parts[0], layer: parts[1], label: parts[2], detail: parts.slice(3).join(' | ') };
      }
      if (parts.length === 3) {
        return { id: `N-0${idx + 1}`, layer: parts[0], label: parts[1], detail: parts[2] };
      }
      return { id: `N-0${idx + 1}`, layer: 'MODULE', label: parts[0] || '', detail: parts[1] || '' };
    })
    .filter((n) => n.label);

  const system_flow = parseLines(body.cs_flow_steps)
    .map((line, idx) => {
      const parts = line.split('|').map((p) => p.trim());
      if (parts.length >= 3) {
        return { step: parts[0], title: parts[1], detail: parts.slice(2).join(' | ') };
      }
      return {
        step: String(idx + 1).padStart(2, '0'),
        title: parts[0] || '',
        detail: parts[1] || '',
      };
    })
    .filter((s) => s.title);

  return {
    role: String(body.cs_role || 'Lead Engineer').trim(),
    timeline: String(body.cs_timeline || body.year || '2026').trim(),
    outcome: String(body.cs_outcome || '').trim(),
    star: { situation, task, action, result, metrics },
    stack_rationale,
    architecture_nodes,
    system_flow,
  };
}

export const POST: APIRoute = async ({ request, cookies }) => {
  const session = await getAdminSession(cookies);
  if (!session) return json({ error: 'Unauthorized' }, 401);

  const client = createAuthedClient(session.accessToken);
  if (!client) return json({ error: 'Supabase unavailable' }, 503);

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const id = body.id ? String(body.id) : undefined;
    const title = String(body.title || '').trim();
    const rawSlug = String(body.slug || title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    if (!title || !rawSlug) {
      return json({ error: 'Title and slug are required.' }, 400);
    }

    const case_study = buildCaseStudy(body);

    const payload = {
      ...((case_study !== null || "cs_situation" in body || "case_study" in body) ? { case_study } : {}),
      slug: rawSlug,
      title,
      year: String(body.year || new Date().getFullYear()).trim(),
      category: String(body.category || 'SOFTWARE').trim().toUpperCase(),
      description: String(body.description || '').trim(),
      stack: Array.isArray(body.stack)
        ? body.stack.map((s: unknown) => String(s).trim()).filter(Boolean)
        : String(body.stack || '').split(',').map((s) => s.trim()).filter(Boolean),
      demo_type: body.demo_type === 'live-embed' ? 'live-embed' : 'showcase-only',
      demo_url: body.demo_url ? String(body.demo_url).trim() : null,
      screenshots: Array.isArray(body.screenshots)
        ? body.screenshots.map((s: unknown) => String(s).trim()).filter(Boolean)
        : String(body.screenshots || '').split('\n').map((s) => s.trim()).filter(Boolean),
      repo_url: String(body.repo_url || '').trim(),
      featured: Boolean(body.featured ?? true),
      sort_order: Number(body.sort_order ?? 0),
      updated_at: new Date().toISOString(),
    };

    if ((payload.demo_url && !safeUrl(payload.demo_url)) ||
        (payload.repo_url && !safeUrl(payload.repo_url)) ||
        payload.screenshots.some((src: string) => !safeUrl(src, true))) {
      return json({ error: 'Use HTTPS URLs or local screenshot paths.' }, 400);
    }
    if (case_study && (typeof case_study.star?.situation !== 'string' || !case_study.star.situation.trim())) {
      return json({ error: 'Provide a situation for the case study.' }, 400);
    }

    if (!Number.isSafeInteger(payload.sort_order)) return json({ error: 'Invalid sort order.' }, 400);

    const query = id
      ? client.from('projects').update(payload).eq('id', id).select().single()
      : client.from('projects').insert(payload).select().single();

    const { data, error } = await query;
    if (error) return json({ error: 'Database or storage request failed.' }, 400);

    return json({ ok: true, project: data });
  } catch {
    return json({ error: 'Failed to save project' }, 500);
  }
};

export const DELETE: APIRoute = async ({ request, cookies }) => {
  const session = await getAdminSession(cookies);
  if (!session) return json({ error: 'Unauthorized' }, 401);

  const client = createAuthedClient(session.accessToken);
  if (!client) return json({ error: 'Supabase unavailable' }, 503);

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'Invalid JSON body.' }, 400);
    const id = String(body.id || '').trim();
    if (!id) return json({ error: 'Project id is required.' }, 400);

    const { error } = await client.from('projects').delete().eq('id', id);
    if (error) return json({ error: 'Database or storage request failed.' }, 400);

    return json({ ok: true });
  } catch {
    return json({ error: 'Failed to delete project' }, 500);
  }
};
