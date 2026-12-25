import { safeUrl } from '../../../lib/validation';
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
    const focusRaw = body.edu_focus_areas ?? body.education?.focus_areas;
    const focus_areas = Array.isArray(focusRaw)
      ? focusRaw.map((f: unknown) => String(f).trim()).filter(Boolean)
      : String(focusRaw || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const education = {
      university: String(body.edu_university ?? body.education?.university ?? 'Telkom University Purwokerto').trim(),
      degree: String(body.edu_degree ?? body.education?.degree ?? 'B.Sc. Informatics Engineering').trim(),
      semester: String(body.edu_semester ?? body.education?.semester ?? 'Semester 5').trim(),
      period: String(body.edu_period ?? body.education?.period ?? '2024 — PRESENT').trim(),
      location: String(body.edu_location ?? body.education?.location ?? 'Purwokerto, Central Java').trim(),
      focus_areas: focus_areas.length > 0 ? focus_areas : ['Backend', 'Cloud Engineering', 'AI'],
    };

    const payload = {
      id: 1,
      full_name: String(body.full_name || '').trim(),
      codename: String(body.codename || 'MARZHENDO // 01').trim(),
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
      education,
      updated_at: new Date().toISOString(),
    };

    if (![payload.photo_url, payload.cv_url].every(url => safeUrl(url, true)) ||
        [payload.linkedin_url, payload.github_url].some(url => url && !safeUrl(url)) ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email) ||
        !/^\d{7,15}$/.test(payload.whatsapp_number)) {
      return json({ error: 'Check the HTTPS links, local media paths, email and WhatsApp digits.' }, 400);
    }
    if (!payload.full_name) {
      return json({ error: 'Full name is required.' }, 400);
    }

    const { data, error } = await client
      .from('profile')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();

    if (error) return json({ error: 'Database or storage request failed.' }, 400);
    return json({ ok: true, profile: data });
  } catch {
    return json({ error: 'Failed to update profile' }, 500);
  }
};
