import type { SupabaseClient } from '@supabase/supabase-js';
import { bucket, certificationFields } from './certifications';
import { extensionFor } from './validation';

const error = (message: string, status = 400) => Response.json({ error: message }, { status });

export async function manageCertification(db: SupabaseClient, form: FormData, deleting: boolean) {
  const id = String(form.get('id') || '');
  if (deleting && !id) return error('Missing certificate ID.');
  const table = () => db.from('certifications');
  const storage = db.storage.from(bucket);
  let previous: string | undefined;
  if (id) {
    const { data, error: readError } = await table().select('file_path').eq('id', id).single();
    if (readError || !data) return error('Certificate unavailable. Reload and retry.', 404);
    previous = data.file_path;
  }
  let uploaded: string | undefined;
  let mutation;
  if (deleting) {
    mutation = table().delete().eq('id', id).eq('file_path', previous!);
  } else {
    const fields = certificationFields(form);
    if (!fields) return error('Check required fields, dates, sort order and HTTPS verification link.');
    const file = form.get('file');
    if (file instanceof File && file.name) {
      if (file.size > 5242880) return error('Maximum file size is 5 MB.', 413);
      const bytes = await file.arrayBuffer();
      const ext = extensionFor(new Uint8Array(bytes), file.type);
      if (!ext || ext === 'gif') return error('Select a valid JPG, PNG, WebP or PDF.');
      uploaded = 'certificates/' + crypto.randomUUID() + '.' + ext;
      const result = await storage.upload(uploaded, bytes, { contentType: file.type, upsert: false });
      if (result.error) return error('Upload failed. Check storage access.', 502);
    }
    const file_path = uploaded || previous;
    if (!file_path) return error('Select a certificate file.');
    const payload = { ...fields, file_path };
    mutation = id ? table().update(payload).eq('id', id).eq('file_path', previous!)
      : table().insert(payload);
  }
  const { error: failed, status } = await mutation.select('id').single();
  if (failed) {
    // A connection failure can leave commit status unknown. Never remove a potentially live document.
    if (uploaded && status >= 400 && status < 500) await storage.remove([uploaded]);
    return error('Could not save changes. Reload and check the certificate list.', 409);
  }
  if (previous && (deleting || uploaded)) {
    const removed = await storage.remove([previous]);
    if (removed.error || !removed.data?.length) {
      return Response.json({ warning: 'Record updated. Check the old public file in Storage: ' + previous });
    }
  }
  return Response.json({ ok: true });
}
