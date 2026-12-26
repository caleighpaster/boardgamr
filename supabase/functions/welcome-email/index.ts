// Sends each new player one welcome email, right after they pick a display name (see supabase/welcome.sql).
// {"setup": true} instead prepares the sender's domain in Brevo and lists the DNS records it still needs.
// {"test": "you@example.com"} instead sends a sample to that address.
import { welcome } from './message.ts';

const url = Deno.env.get('SUPABASE_URL')!;
const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const brevo = Deno.env.get('BREVO_API_KEY') ?? '';

const db = async (fn: string, args: Record<string, unknown> = {}) => {
  const r = await fetch(`${url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(`${fn}: ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : await r.json();
};
const mail = async (method: string, path: string, body?: unknown) => {
  const r = await fetch(`https://api.brevo.com/v3/${path}`, { method, headers: { 'api-key': brevo, 'content-type': 'application/json', accept: 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let data: any = {};
  try { data = JSON.parse(text); } catch { /* an empty or plain answer */ }
  return { ok: r.ok, status: r.status, text, data };
};
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

const setup = async (from: string) => {
  const domain = from.split('@')[1];
  let d = await mail('GET', `senders/domains/${domain}`);
  if (d.status === 404) { await mail('POST', 'senders/domains', { name: domain }); d = await mail('GET', `senders/domains/${domain}`); }
  if (d.ok && !d.data.authenticated) { await mail('PUT', `senders/domains/${domain}/authenticate`); d = await mail('GET', `senders/domains/${domain}`); }
  const list = await mail('GET', 'senders');
  let sender = (list.data.senders ?? []).find((s: any) => s.email === from);
  if (!sender && d.data.authenticated) { const made = await mail('POST', 'senders', { name: 'Boardgamr', email: from }); sender = made.ok ? { active: 'just added' } : { active: false, error: made.text.slice(0, 200) }; }
  return { from, status: d.status, verified: d.data.verified, authenticated: d.data.authenticated, records: d.data.dns_records, sender: sender ? { active: sender.active, error: sender.error } : null, note: d.ok ? '' : d.text.slice(0, 300) };
};

Deno.serve(async (req) => {
  const set = await db('bg_reminder_settings');
  if (!set?.key || req.headers.get('x-reminder-key') !== set.key) return reply(401, { error: 'not allowed' });
  if (!brevo || !set.welcome_sender) return reply(500, { error: 'Add the BREVO_API_KEY secret and the welcome_sender setting first' });
  const ask = await req.json().catch(() => ({}));
  if (ask.setup) return reply(200, await setup(set.welcome_sender));

  const from = { name: 'Boardgamr', email: set.welcome_sender };
  const send = (email: string, name: string) => { const m = welcome(name, set.site); return mail('POST', 'smtp/email', { sender: from, replyTo: from, to: [{ email }], subject: m.subject, textContent: m.text, htmlContent: m.html }); };
  if (ask.test) { const r = await send(ask.test, 'Alex'); return reply(r.ok ? 200 : 502, { status: r.status, answer: r.text.slice(0, 300) }); }

  const due = await db('bg_welcome_claim');
  let sent = 0;
  const failed: string[] = [];
  for (const d of due) {
    const r = await send(d.email, d.name);
    if (r.ok) { await db('bg_welcome_sent', { p_player: d.player }); sent += 1; } else failed.push(`${r.status} ${r.text.slice(0, 200)}`);
  }
  return reply(failed.length ? 502 : 200, { due: due.length, sent, failed: failed.slice(0, 5) });
});
