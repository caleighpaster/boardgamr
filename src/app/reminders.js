// Which reminders to set for the events you are going to: three hours before, or 10 AM that day when the time is not clear.
const HOUR = 3600000;

// "7 PM", "6:30 pm", "19:30" or "5 and 7 PM" (the first one). Anything else gives null
export function clock(text) {
  const s = String(text || '').toLowerCase();
  const m = /(\d{1,2})(?:[:h](\d{2}))?\s*(am|pm)?/.exec(s);
  if (!m) return null;
  const half = m[3] || (/\b\d{1,2}(?::\d{2})?\s*(am|pm)/.exec(s) || [])[1];
  let hour = Number(m[1]);
  const minute = Number(m[2] || 0);
  if (!half && !m[2]) return null;
  if (half) { if (hour < 1 || hour > 12) return null; hour = (hour % 12) + (half === 'pm' ? 12 : 0); }
  return hour < 24 && minute < 60 ? [hour, minute] : null;
}

const number = (id) => { let n = 7; for (const c of String(id)) n = (n * 31 + c.charCodeAt(0)) % 2147483647; return n || 1; };

// inFrench turns a time such as "7 PM" into "19 h"; leave it out for English
export function eventReminders(events, now, inFrench) {
  return (events || []).filter((e) => e.mine === 'going' && /^\d{4}-\d{2}-\d{2}/.test(e.date || '')).map((e) => {
    const [y, m, d] = e.date.slice(0, 10).split('-').map(Number);
    const t = clock(e.time);
    const at = t ? new Date(y, m - 1, d, t[0], t[1]).getTime() - 3 * HOUR : new Date(y, m - 1, d, 10).getTime();
    return { id: number(e.id), at, title: e.title, body: [inFrench ? 'Aujourd\u2019hui' : 'Today', inFrench ? inFrench(e.time) : e.time, e.place].filter(Boolean).join(' \u00b7 ') };
  }).filter((n) => n.at > now).sort((a, b) => a.at - b.at).slice(0, 60);   // iPhone keeps at most 64
}
