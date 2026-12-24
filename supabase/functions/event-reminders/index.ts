// Emails everyone who is going to, hosting or interested in an event happening today. Runs once a day (see supabase/reminders.sql).
const url = Deno.env.get('SUPABASE_URL')!;
const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const brevo = Deno.env.get('BREVO_API_KEY') ?? '';

const db = async (fn: string, args: Record<string, unknown> = {}) => {
  const r = await fetch(`${url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(`${fn}: ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : await r.json();
};
const safe = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

Deno.serve(async (req) => {
  const set = await db('bg_reminder_settings');
  if (!set?.key || req.headers.get('x-reminder-key') !== set.key) return reply(401, { error: 'not allowed' });
  if (!brevo || !set.sender) return reply(500, { error: 'Add the BREVO_API_KEY secret and the sender address first' });
  const due = await db('bg_reminders_due');
  let sent = 0;
  const failed: string[] = [];
  for (const d of due) {
    const lead = d.host === d.name ? 'You are hosting' : d.answer === 'going' ? 'You said you are going to' : 'You said you are interested in';
    const facts = [d.time_text, d.place, d.host === d.name ? '' : `Hosted by ${d.host}`].filter(Boolean);
    const link = `${set.site}community.html`;
    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': brevo, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        sender: { name: 'Boardgamr', email: set.sender }, to: [{ email: d.email }], subject: `Today: ${d.title}`,
        textContent: `Hi ${d.name},\n\n${lead} ${d.title} today.\n${facts.join('\n')}\n\nSee the event: ${link}\n\nYou can turn these reminders off in your profile settings.`,
        htmlContent: `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#262033;max-width:520px"><p>Hi ${safe(d.name)},</p><p>${lead} <strong>${safe(d.title)}</strong> today.</p><p>${facts.map(safe).join('<br>')}</p><p><a href="${link}" style="color:#A83C29;font-weight:bold">See the event</a></p><p style="font-size:13px;color:#5C5566">You can turn these reminders off in your profile settings.</p></div>`,
      }),
    });
    if (r.ok) { await db('bg_reminder_sent', { p_event: d.event, p_player: d.player }); sent += 1; } else failed.push(`${r.status} ${(await r.text()).slice(0, 200)}`);
  }
  return reply(failed.length ? 502 : 200, { due: due.length, sent, failed: failed.slice(0, 5) });
});
