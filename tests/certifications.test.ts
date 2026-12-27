import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { getCertifications } from '../src/lib/certifications';
import { manageCertification } from '../src/lib/manage-certification';

test('upload, edit without replacement, replace and delete a certificate', async () => {
  const stored = new Set<string>();
  const row: Record<string, string> = {};
  let rejectInsert = false;
  const db = createClient('https://portfolio.invalid', 'test', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: async (input, init) => {
      const url = new URL(String(input));
      const method = init?.method || 'GET';
      if (url.pathname.includes('/storage/v1/object/portfolio-media')) {
        if (method === 'POST') {
          const path = url.pathname.split('portfolio-media/')[1];
          stored.add(path);
          return Response.json({ Key: path });
        }
        if (method === 'DELETE') {
          const { prefixes } = JSON.parse(String(init?.body));
          return Response.json(prefixes.filter((key: string) => stored.delete(key)));
        }
      }
      if (url.pathname === '/rest/v1/certifications') {
        if (method === 'GET') return Response.json(url.searchParams.has('id') ? row : [row]);
        if (rejectInsert) return Response.json({ message: 'Conflict' }, { status: 409 });
        if (method !== 'DELETE') Object.assign(row, JSON.parse(String(init?.body)));
        return Response.json({ id: 'demo' });
      }
      return Response.json({}, { status: 400 });
    }},
  });
  const form = new FormData();
  for (const [key, value] of Object.entries({ title: 'Course', issuer: 'School', category: 'Training', issued_on: '2026-01-01' })) form.set(key, value);
  const save = () => manageCertification(db, form, false);
  assert.equal((await save()).status, 400);
  form.set('file', new File(['invalid'], 'demo.jpg', { type: 'image/jpeg' }));
  assert.equal((await save()).status, 400);
  const pdf = new File(['%PDF-1.7'], 'demo.pdf', { type: 'application/pdf' });
  form.set('file', pdf);
  rejectInsert = true;
  assert.equal((await save()).status, 409);
  assert.equal(stored.size, 0);
  rejectInsert = false;
  assert.equal((await save()).status, 200);
  const original = row.file_path;
  assert.match(original, /^certificates\/.+\.pdf$/);
  assert.ok(stored.has(original));
  form.set('id', 'demo');
  form.delete('file');
  form.set('title', 'Updated');
  assert.equal((await save()).status, 200);
  assert.equal(row.file_path, original);
  assert.equal((await getCertifications(db))?.[0].title, 'Updated');
  form.set('file', pdf);
  assert.equal((await save()).status, 200);
  assert.notEqual(row.file_path, original);
  assert.deepEqual([...stored], [row.file_path]);
  assert.deepEqual(await (await manageCertification(db, form, true)).json(), { ok: true });
  assert.equal(stored.size, 0);
});
