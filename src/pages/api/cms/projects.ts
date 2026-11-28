import type { APIRoute } from 'astro';
import { createAuthedClient, getAdminSession } from '../../../lib/supabase';

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export const POST: APIRoute = async ({ request, cookies }) => {
  const session = await getAdminSession(cookies);
  if (!session) return json({ error: 'Unauthorized' }, 401);

  const client = createAuthedClient(session.accessToken);
  if (!client) return json({ error: 'Supabase unavailable' }, 503);

  try {
    const body = await request.json();
    const id = body.id ? String(body.id) : undefined;
    const title = String(body.title || '').trim();
    const rawSlug = String(body.slug || title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    if (!title || !rawSlug) {
      return json({ error: 'Title and slug are required.' }, 400);
    }

    const payload = {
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

    const query = id
      ? client.from('projects').update(payload).eq('id', id).select().single()
      : client.from('projects').insert(payload).select().single();

    const { data, error } = await query;
    if (error) return json({ error: error.message }, 400);

    return json({ ok: true, project: data });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Failed to save project' }, 500);
  }
};

export const DELETE: APIRoute = async ({ request, cookies }) => {
  const session = await getAdminSession(cookies);
  if (!session) return json({ error: 'Unauthorized' }, 401);

  const client = createAuthedClient(session.accessToken);
  if (!client) return json({ error: 'Supabase unavailable' }, 503);

  try {
    const body = await request.json();
    const id = String(body.id || '').trim();
    if (!id) return json({ error: 'Project id is required.' }, 400);

    const { error } = await client.from('projects').delete().eq('id', id);
    if (error) return json({ error: error.message }, 400);

    return json({ ok: true });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Failed to delete project' }, 500);
  }
};
