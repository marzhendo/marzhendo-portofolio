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
    const payload = {
      id: 1,
      full_name: String(body.full_name || '').trim(),
      codename: String(body.codename || 'MARZHENDO.DEV').trim(),
      eyebrow: String(body.eyebrow || '').trim(),
      headline: String(body.headline || '').trim(),
      bio: String(body.bio || '').trim(),
      location: String(body.location || '').trim(),
      timezone: String(body.timezone || 'UTC+7').trim(),
      status_badge: String(body.status_badge || 'OPEN TO INTERNSHIP').trim(),
      availability_note: String(body.availability_note || '').trim(),
      motto_quote: String(body.motto_quote || '').trim(),
      motto_author: String(body.motto_author || '').trim(),
      photo_url: String(body.photo_url || '/src/marzhendo-cutout.png').trim(),
      cv_url: String(body.cv_url || '/src/cv.pdf').trim(),
      email: String(body.email || '').trim(),
      github_url: String(body.github_url || '').trim(),
      linkedin_url: String(body.linkedin_url || '').trim(),
      whatsapp_number: String(body.whatsapp_number || '').trim(),
      updated_at: new Date().toISOString(),
    };

    if (!payload.full_name) {
      return json({ error: 'Full name is required.' }, 400);
    }

    const { data, error } = await client
      .from('profile')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();

    if (error) return json({ error: error.message }, 400);
    return json({ ok: true, profile: data });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Failed to update profile' }, 500);
  }
};
