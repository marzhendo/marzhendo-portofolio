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
    const organization = String(body.organization || '').trim();
    const role = String(body.role || '').trim();

    if (!organization || !role) {
      return json({ error: 'Organization and role are required.' }, 400);
    }

    const rawType = String(body.entry_type || 'organization').trim().toLowerCase();
    const entry_type =
      rawType === 'internship' || rawType === 'academic' ? rawType : 'organization';

    const payload = {
      organization,
      role,
      division: String(body.division || '').trim(),
      period: String(body.period || '').trim(),
      location: String(body.location || '').trim(),
      summary: String(body.summary || '').trim(),
      highlights: Array.isArray(body.highlights)
        ? body.highlights.map((h: unknown) => String(h).trim()).filter(Boolean)
        : String(body.highlights || '').split('\n').map((h) => h.trim()).filter(Boolean),
      entry_type,
      sort_order: Number(body.sort_order ?? 0),
    };

    if (!Number.isSafeInteger(payload.sort_order)) return json({ error: 'Invalid sort order.' }, 400);

    const query = id
      ? client.from('organizations').update(payload).eq('id', id).select().single()
      : client.from('organizations').insert(payload).select().single();

    const { data, error } = await query;
    if (error) return json({ error: 'Database or storage request failed.' }, 400);

    return json({ ok: true, organization: data });
  } catch {
    return json({ error: 'Failed to save organization' }, 500);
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
    if (!id) return json({ error: 'Organization id is required.' }, 400);

    const { error } = await client.from('organizations').delete().eq('id', id);
    if (error) return json({ error: 'Database or storage request failed.' }, 400);

    return json({ ok: true });
  } catch {
    return json({ error: 'Failed to delete organization' }, 500);
  }
};
