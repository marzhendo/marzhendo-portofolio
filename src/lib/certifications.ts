import { createPublicClient } from './supabase';
import { safeUrl } from './validation';

export const bucket = 'portfolio-media';

function validDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value))
    && new Date(value).toISOString().slice(0, 10) === value;
}

export function certificationFields(form: FormData) {
  const field = (key: string) => String(form.get(key) ?? '').trim();
  const title = field('title');
  const issuer = field('issuer');
  const category = field('category');
  const issued_on = field('issued_on');
  const expires_on = field('expires_on') || null;
  const credential_id = field('credential_id');
  const verify_url = field('verify_url');
  const sort_order = Number(field('sort_order'));
  if (!title || !issuer || !category || category.length > 60 ||
      [title, issuer, credential_id].some(s => s.length > 160) ||
      !validDate(issued_on) || (expires_on && (!validDate(expires_on) || expires_on < issued_on)) ||
      (verify_url && (!safeUrl(verify_url) || !verify_url.startsWith('https://'))) ||
      !Number.isInteger(sort_order) || Math.abs(sort_order) > 2147483647) return null;
  return { title, issuer, category, issued_on, expires_on, credential_id, verify_url, sort_order };
}

export type Certification = NonNullable<ReturnType<typeof certificationFields>> & {
  id: string;
  file_path: string;
  url: string;
};

export async function getCertifications(client = createPublicClient()): Promise<Certification[] | null> {
  if (!client) return null;
  try {
    const { data, error } = await client.from('certifications').select('*')
      .order('sort_order').order('issued_on', { ascending: false }).order('id');
    if (error) {
      console.warn('[certifications] Read failed', error.code);
      return null;
    }
    return data.map(row => ({
      ...row,
      verify_url: safeUrl(row.verify_url),
      url: client.storage.from(bucket).getPublicUrl(row.file_path).data.publicUrl,
    }));
  } catch {
    console.warn('[certifications] Archive unavailable');
    return null;
  }
}
