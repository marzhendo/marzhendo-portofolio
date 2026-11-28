import type { APIRoute } from 'astro';
import { createAuthedClient, getAdminSession } from '../../../lib/supabase';

const ALLOWED_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
]);
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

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
    const formData = await request.formData();
    const file = formData.get('file');
    const folder = String(formData.get('folder') || 'projects').replace(/[^a-z0-9-_]/gi, '');

    if (!(file instanceof File)) {
      return json({ error: 'No file provided.' }, 400);
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return json({ error: 'Unsupported file type. Allowed: PNG, JPG, WEBP, GIF, PDF.' }, 400);
    }
    if (file.size > MAX_BYTES) {
      return json({ error: 'File exceeds 5 MB limit.' }, 400);
    }

    const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const arrayBuffer = await file.arrayBuffer();

    const { error: uploadError } = await client.storage
      .from('portfolio-media')
      .upload(filePath, arrayBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return json({ error: uploadError.message }, 400);
    }

    const { data: publicUrlData } = client.storage.from('portfolio-media').getPublicUrl(filePath);
    return json({ ok: true, url: publicUrlData.publicUrl });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Upload failed' }, 500);
  }
};
