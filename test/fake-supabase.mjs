// A small stand-in for Supabase, for tests only: real Postgres (in memory), the same roles, and the sign-in calls the site uses.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import http from 'node:http';

export async function database() {
  const db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid(), email text unique);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated, service_role; grant usage on schema public to anon, authenticated, service_role;
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;`);
  const sql = readFileSync(new URL('../supabase/setup.sql', import.meta.url), 'utf8');
  await db.exec(sql);
  await db.exec(sql);   // running it twice must be safe
  const user = async (email) => (await db.query('insert into auth.users (email) values ($1) on conflict (email) do update set email = excluded.email returning id', [email])).rows[0].id;
  // call a function the way the website would: as the visitor's own role
  const call = (uid, fn, args = {}, role) => db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [uid || '']);
    await tx.exec(`set local role ${role || (uid ? 'authenticated' : 'anon')}`);
    const keys = Object.keys(args);
    const r = await tx.query(`select public.${fn}(${keys.map((k, i) => `${k} => $${i + 1}`).join(', ')}) as v`, keys.map((k) => (args[k] !== null && typeof args[k] === 'object' ? JSON.stringify(args[k]) : args[k])));
    return r.rows.length ? r.rows[0].v : null;
  });
  return { db, user, call };
}

export async function server(port) {
  const d = await database();
  const code = '123456';
  const jwt = (uid, email) => [{ alg: 'none' }, { sub: uid, email, role: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600 }].map((x) => Buffer.from(JSON.stringify(x)).toString('base64url')).join('.') + '.x';
  const session = async (email) => { const id = await d.user(email); const user = { id, email, aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() }; return { access_token: jwt(id, email), token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: Buffer.from(email).toString('base64url'), user }; };
  const s = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', async () => {
      const head = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json' };
      const send = (n, v) => { res.writeHead(n, head); res.end(v === undefined ? '' : JSON.stringify(v)); };
      if (req.method === 'OPTIONS') return send(200);
      const p = new URL(req.url, 'http://x');
      const data = body ? JSON.parse(body) : {};
      const token = (req.headers.authorization || '').replace('Bearer ', '');
      let uid = '';
      try { uid = JSON.parse(Buffer.from(token.split('.')[1], 'base64url')).sub || ''; } catch { uid = ''; }
      try {
        if (p.pathname === '/auth/v1/otp') return send(200, {});
        if (p.pathname === '/auth/v1/verify') return data.token === code ? send(200, await session(data.email)) : send(403, { code: 403, error_code: 'otp_expired', msg: 'Token has expired or is invalid' });
        if (p.pathname === '/auth/v1/token') return send(200, await session(Buffer.from(data.refresh_token, 'base64url').toString()));
        if (p.pathname === '/auth/v1/logout') return send(204);
        if (p.pathname === '/test/expert') return send(200, (await d.db.query(`select bg.${p.searchParams.get('team') ? 'make_team' : 'make_expert'}($1)`, [p.searchParams.get('name')])).rows);
        if (p.pathname === '/auth/v1/user') return send(200, { id: uid });
        const m = /^\/rest\/v1\/rpc\/(\w+)$/.exec(p.pathname);
        if (m) { const v = await d.call(uid, m[1], data); return send(200, v); }
        return send(404, { message: 'no such page' });
      } catch (e) { return send(e.code === '42501' ? 403 : 400, { code: e.code, message: e.message }); }
    });
  });
  await new Promise((r) => { s.listen(port, '127.0.0.1', r); });
  return Object.assign(d, { close: () => s.close() });
}
if (process.argv[2]) { await server(Number(process.argv[2])); console.log('ready'); }
