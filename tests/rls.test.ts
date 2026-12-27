import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('schema and upgrade enforce owner-only writes on CMS and storage', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql as $$
        select current_setting('test.uid', true)::uuid
      $$;
      create schema storage;
      create table storage.objects(bucket_id text);
      create table storage.buckets(id text primary key, name text, public boolean,
        file_size_limit bigint, allowed_mime_types text[]);
      alter table storage.objects enable row level security;
      grant usage on schema auth, storage to anon, authenticated;
      grant select, insert, delete on storage.objects to authenticated;
    `);
    await db.exec(await readFile('supabase/schema.sql', 'utf8'));
    const migration = await readFile('supabase/upgrade_v5_owner.sql', 'utf8');
    await db.exec(migration);
    await db.exec(migration);
    const archive = await readFile('supabase/upgrade_v6_certifications.sql', 'utf8');
    await db.exec(archive);
    await db.exec(archive);
    const insertCertificate = "insert into certifications (title, issuer, category, issued_on, file_path) values ('Test','Test','Course','2026-01-02','certificates/00000000-0000-0000-0000-000000000003.pdf')";
    await db.exec(`
      insert into auth.users values ('00000000-0000-0000-0000-000000000001');
      insert into portfolio_admins select id from auth.users;
      set role anon;
    `);
    assert.ok((await db.query('select * from projects')).rows.length);
    await assert.rejects(db.query(insertCertificate), /permission denied/);
    await assert.rejects(db.query('delete from projects'), /permission denied/);
    await db.exec("set role authenticated; set test.uid = '00000000-0000-0000-0000-000000000002'");
    await assert.rejects(db.query('insert into portfolio_admins values (auth.uid())'), /permission denied/);
    assert.equal((await db.query('select * from portfolio_admins')).rows.length, 0);
    await assert.rejects(db.query(insertCertificate), /row-level/);
    for (const table of ['profile', 'skills', 'projects', 'organizations']) {
      const result = await db.query('delete from ' + table + ' returning id');
      assert.equal(result.rows.length, 0);
    }
    await assert.rejects(db.query("insert into projects (slug,title) values ('test','Test')"), /row-level/);
    await assert.rejects(db.query("insert into storage.objects values ('portfolio-media')"), /row-level/);
    await db.exec("set test.uid = '00000000-0000-0000-0000-000000000001'");
    assert.equal((await db.query('select * from portfolio_admins')).rows.length, 1);
    await db.exec(insertCertificate);
    await db.exec("update certifications set title = 'Updated'");
    await db.exec('set role anon');
    assert.deepEqual((await db.query('select title from certifications')).rows, [{ title: 'Updated' }]);
    await db.exec('set role authenticated');
    assert.equal((await db.query('delete from certifications returning id')).rows.length, 1);
    await db.exec("insert into projects (slug,title) values ('test','Test')");
    await db.exec("insert into storage.objects values ('portfolio-media')");
    await assert.rejects(db.query("insert into storage.objects values ('other')"), /row-level/);
    assert.equal((await db.query('delete from storage.objects returning *')).rows.length, 1);
    assert.equal((await db.query("delete from projects where slug='test' returning id")).rows.length, 1);
  } finally {
    await db.close();
  }
});
