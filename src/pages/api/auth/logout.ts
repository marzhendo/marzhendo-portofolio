import type { APIRoute } from 'astro';
import { clearAuthCookies, createPublicClient, ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from '../../../lib/supabase';

export const POST: APIRoute = async ({ cookies }) => {
  const client = createPublicClient();
  const access_token = cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refresh_token = cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  clearAuthCookies(cookies);
  if (!refresh_token && !access_token) return Response.json({ ok: true });
  if (client && refresh_token) {
    const { data } = access_token
      ? await client.auth.setSession({ access_token, refresh_token })
      : await client.auth.refreshSession({ refresh_token });
    if (data.session && !(await client.auth.signOut({ scope: 'local' })).error) {
      return Response.json({ ok: true });
    }
  }
  return Response.json({ error: 'Cookies cleared. Remote logout could not be confirmed.' }, { status: 503 });
};
