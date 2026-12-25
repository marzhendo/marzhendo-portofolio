import { extensionFor } from '../../../lib/validation';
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

    const arrayBuffer = await file.arrayBuffer();
    const ext = extensionFor(new Uint8Array(arrayBuffer), file.type);
    if (!ext) return json({ error: 'File signature does not match its type.' }, 400);
    const filePath = `${folder}/${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await client.storage
      .from('portfolio-media')
      .upload(filePath, arrayBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return json({ error: 'Database or storage request failed.' }, 400);
    }

    const { data: publicUrlData } = client.storage.from('portfolio-media').getPublicUrl(filePath);
    return json({ ok: true, url: publicUrlData.publicUrl });
  } catch {
    return json({ error: 'Upload failed' }, 500);
  }
};
