// Sends each new player one welcome email, right after they pick a display name (see supabase/welcome.sql).
// {"test": "you@example.com", "lang": "fr"} instead sends a sample to that address.
import { welcome } from './message.ts';

const url = Deno.env.get('SUPABASE_URL')!;
const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const brevo = Deno.env.get('BREVO_API_KEY') ?? '';

const db = async (fn: string, args: Record<string, unknown> = {}) => {
  const r = await fetch(`${url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(`${fn}: ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : await r.json();
};
const mail = async (body: unknown) => {
  const r = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': brevo, 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(body) });
  return { ok: r.ok, status: r.status, text: await r.text() };
};
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

Deno.serve(async (req) => {
  const set = await db('bg_reminder_settings');
  if (!set?.key || req.headers.get('x-reminder-key') !== set.key) return reply(401, { error: 'not allowed' });
  if (!brevo || !set.welcome_sender) return reply(500, { error: 'Add the BREVO_API_KEY secret and the welcome_sender setting first' });
  const ask = await req.json().catch(() => ({}));

  const from = { name: 'Boardgamr', email: set.welcome_sender };
  const send = (email: string, name: string, lang: string) => { const m = welcome(name, set.site, lang); return mail({ sender: from, replyTo: from, to: [{ email }], subject: m.subject, textContent: m.text, htmlContent: m.html }); };
  if (ask.test) { const r = await send(ask.test, 'Alex', ask.lang); return reply(r.ok ? 200 : 502, { status: r.status, answer: r.text.slice(0, 300) }); }

  const due = await db('bg_welcome_claim');
  let sent = 0;
  const failed: string[] = [];
  for (const d of due) {
    const r = await send(d.email, d.name, d.lang);
    if (r.ok) { await db('bg_welcome_sent', { p_player: d.player }); sent += 1; } else failed.push(`${r.status} ${r.text.slice(0, 200)}`);
  }
  return reply(failed.length ? 502 : 200, { due: due.length, sent, failed: failed.slice(0, 5) });
});
