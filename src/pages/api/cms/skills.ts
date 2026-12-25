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
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'Invalid JSON body.' }, 400);
    const id = body.id ? String(body.id) : undefined;
    const category = String(body.category || '').trim().toUpperCase();
    const name = String(body.name || '').trim();

    if (!category || !name) {
      return json({ error: 'Category and skill name are required.' }, 400);
    }

    const payload = {
      category,
      category_code: String(body.category_code || 'SYS-01').trim().toUpperCase(),
      subtitle: String(body.subtitle || '').trim(),
      name,
      level: String(body.level || 'Production').trim(),
      sort_order: Number(body.sort_order ?? 0),
    };

    if (!Number.isSafeInteger(payload.sort_order)) return json({ error: 'Invalid sort order.' }, 400);

    const query = id
      ? client.from('skills').update(payload).eq('id', id).select().single()
      : client.from('skills').insert(payload).select().single();

    const { data, error } = await query;
    if (error) return json({ error: 'Database or storage request failed.' }, 400);

    return json({ ok: true, skill: data });
  } catch {
    return json({ error: 'Failed to save skill' }, 500);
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
    if (!id) return json({ error: 'Skill id is required.' }, 400);

    const { error } = await client.from('skills').delete().eq('id', id);
    if (error) return json({ error: 'Database or storage request failed.' }, 400);

    return json({ ok: true });
  } catch {
    return json({ error: 'Failed to delete skill' }, 500);
  }
};
