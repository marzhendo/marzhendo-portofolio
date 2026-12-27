import { certificationFields } from '../src/lib/certifications';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { getPortfolioData, getProjectLinks, previewUrl } from '../src/lib/cms';
import { seedProfile, seedProjects } from '../src/lib/seed';
import { extensionFor, safeUrl } from '../src/lib/validation';
import { isOwner } from '../src/lib/supabase';

function database(rows: Record<string, unknown>, requests: URL[] = []) {
  return createClient('https://portfolio.invalid', 'test', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: async input => {
      const url = new URL(String(input));
      requests.push(url);
      const table = url.pathname.split('/').pop()!;
      if (rows[table] instanceof Error) return Response.json({message: 'failure'}, {status: 400});
      return Response.json(rows[table] ?? (table === 'profile' ? [seedProfile] : []));
    }},
  });
}

test('empty tables remain empty', async () => {
  const data = await getPortfolioData(database({}));
  assert.equal(data.source, 'supabase');
  assert.deepEqual([data.projects, data.organizations, data.skills], [[], [], []]);
});

test('default skill code preserves CMS edits', async () => {
  const data = await getPortfolioData(database({ skills: [{ name: 'Custom', category_code: 'SYS-01' }] }));
  assert.deepEqual(data.skills.map(s => s.name), ['Custom']);
});

test('failure of one table keeps other CMS data', async () => {
  const data = await getPortfolioData(database({ skills: new Error(), projects: [{ slug: 'current' }] }));
  assert.equal(data.source, 'partial');
  assert.ok(data.skills.length > 0);
  assert.deepEqual(data.projects.map(p => p.slug), ['current']);
  assert.deepEqual(data.organizations, []);
});

test('detail filters slug and navigation selects only required fields', async () => {
  const requests: URL[] = [];
  const client = database({}, requests);
  await getPortfolioData(client, 'vaultkey');
  await getProjectLinks(client);
  assert.equal(requests.length, 3);
  assert.ok(requests.some(url => url.searchParams.get('slug') === 'eq.vaultkey'));
  assert.ok(requests.some(url => url.searchParams.get('select') === 'slug,title'));
});

test('owner access requires a matching membership and fails closed', async () => {
  for (const [row, expected] of [[[], false], [[{user_id:'other'}], false], [[{user_id:'owner'}], true], [new Error(), false]] as const) {
    assert.equal(await isOwner('token', 'owner', database({ portfolio_admins: row })), expected);
  }
});

test('reject unsafe links and mismatched media', () => {
  for (const url of ['javascript:alert(1)', '//external.example', '/\\external', 'http://example.org']) {
    assert.equal(safeUrl(url, true), '');
  }
  assert.equal(safeUrl('/src/cv.pdf', true), '/src/cv.pdf');
  assert.equal(safeUrl('https://example.org'), 'https://example.org');
  const pdf = new TextEncoder().encode('%PDF-1.7');
  assert.equal(extensionFor(pdf, 'application/pdf'), 'pdf');
  assert.equal(extensionFor(pdf, 'image/png'), undefined);
});

test('preview paths only for known local screenshots', () => {
  assert.ok(previewUrl(seedProjects[0].screenshots[0], 'thumb').startsWith('/previews/thumb/'));
  assert.equal(previewUrl('https://example.org/image.png', 'card'), 'https://example.org/image.png');
});

test('certificates validate dates, verification URLs and sort order', () => {
  const form = new FormData();
  for (const [key, value] of Object.entries({ title: 'Course', issuer: 'School', category: 'Training', issued_on: '2026-01-01' })) form.set(key, value);
  assert.equal(certificationFields(form)?.expires_on, null);
  for (const [key, value] of Object.entries({ expires_on: '2025-01-01', verify_url: 'javascript:alert(1)', sort_order: '3.2' })) {
    form.set(key, value);
    assert.equal(certificationFields(form), null);
    form.delete(key);
  }
  form.set('issued_on', '2026-02-29');
  assert.equal(certificationFields(form), null);
});
