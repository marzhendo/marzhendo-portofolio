import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { AstroCookies } from 'astro';

const SUPABASE_URL = import.meta.env?.PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env?.PUBLIC_SUPABASE_ANON_KEY || '';

export const ACCESS_TOKEN_COOKIE = 'sb-access-token';
export const REFRESH_TOKEN_COOKIE = 'sb-refresh-token';

export function isSupabaseConfigured(): boolean {
  return Boolean(
    SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    SUPABASE_URL.startsWith('http') &&
    !SUPABASE_URL.includes('your-project-id')
  );
}

export function createPublicClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function createAuthedClient(accessToken: string): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function setAuthCookies(
  cookies: AstroCookies,
  accessToken: string,
  refreshToken: string
) {
  const isProd = import.meta.env.PROD;
  cookies.set(ACCESS_TOKEN_COOKIE, accessToken, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    maxAge: 60 * 60 * 24 * 7,
  });
  cookies.set(REFRESH_TOKEN_COOKIE, refreshToken, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function clearAuthCookies(cookies: AstroCookies) {
  cookies.delete(ACCESS_TOKEN_COOKIE, { path: '/' });
  cookies.delete(REFRESH_TOKEN_COOKIE, { path: '/' });
}

export async function isOwner(accessToken: string, userId: string, db = createAuthedClient(accessToken)): Promise<boolean> {
  if (!db) return false;
  const { data, error } = await db.from('portfolio_admins')
    .select('user_id').eq('user_id', userId).maybeSingle();
  return !error && data?.user_id === userId;
}

export async function getAdminSession(
  cookies: AstroCookies
): Promise<{ user: User; accessToken: string } | null> {
  const client = createPublicClient();
  if (!client) return null;
  const token = cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refresh = cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  if (token) {
    const { data } = await client.auth.getUser(token);
    if (data.user) {
      return await isOwner(token, data.user.id) ? { user: data.user, accessToken: token } : null;
    }
  }
  if (refresh) {
    const { data } = await client.auth.refreshSession({ refresh_token: refresh });
    if (data.session && data.user && await isOwner(data.session.access_token, data.user.id)) {
      setAuthCookies(cookies, data.session.access_token, data.session.refresh_token);
      return { user: data.user, accessToken: data.session.access_token };
    }
  }
  if (token || refresh) clearAuthCookies(cookies);
  return null;
}
