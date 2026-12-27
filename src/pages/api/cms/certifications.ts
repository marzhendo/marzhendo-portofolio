import type { APIRoute } from 'astro';
import { createAuthedClient, getAdminSession } from '../../../lib/supabase';
import { manageCertification } from '../../../lib/manage-certification';

const manage: APIRoute = async ({ cookies, request }) => {
  const session = await getAdminSession(cookies);
  if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const db = createAuthedClient(session.accessToken);
  if (!db) return Response.json({ error: 'Database unavailable' }, { status: 503 });
  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ error: 'Invalid form.' }, { status: 400 });
  return manageCertification(db, form, request.method === 'DELETE');
};

export const POST = manage;
export const DELETE = manage;
