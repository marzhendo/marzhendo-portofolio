import type { APIRoute } from 'astro';
import { createPublicClient, setAuthCookies } from '../../../lib/supabase';

export const POST: APIRoute = async ({ request, cookies }) => {
  const client = createPublicClient();
  if (!client) {
    return new Response(
      JSON.stringify({ error: 'Supabase is not configured. Add PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY in .env.' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const email = (body.email || '').trim();
  const password = body.password || '';

  if (!email || !password) {
    return new Response(JSON.stringify({ error: 'Email and password are required.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { data, error } = await client.auth.signInWithPassword({ email, password });

  if (error || !data.session) {
    return new Response(JSON.stringify({ error: error?.message || 'Invalid credentials.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  setAuthCookies(cookies, data.session.access_token, data.session.refresh_token);

  return new Response(JSON.stringify({ ok: true, email: data.user.email }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};
