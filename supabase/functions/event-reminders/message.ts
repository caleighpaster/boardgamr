// The words of the event reminder, in English and French. What the host wrote (title, place) stays as it is.
const safe = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
type Due = { name: string; title: string; time_text: string; place: string; host: string; answer: string; lang?: string };

// "7:30 PM" is written "19 h 30" in French
const frenchTime = (t: string) => {
  const m = /^(\d{1,2})(?::(\d\d))? ?([AP])\.?M\.?$/i.exec(t ?? '');
  if (m) return `${(Number(m[1]) % 12) + (/p/i.test(m[3]) ? 12 : 0)}\u00a0h${m[2] && m[2] !== '00' ? `\u00a0${m[2]}` : ''}`;
  return t === 'Time to be set' ? 'Heure à confirmer' : t;
};
const WORDS = {
  en: {
    subject: (t: string) => `Today: ${t}`, hi: (n: string) => `Hi ${n},`,
    host: 'You are hosting', going: 'You said you are going to', interested: 'You said you are interested in', today: ' today.',
    time: (t: string) => t, place: (p: string) => p, by: (h: string) => `Hosted by ${h}`,
    see: 'See the event', colon: ': ', off: 'You can turn these reminders off in your profile settings.',
  },
  fr: {
    subject: (t: string) => `Aujourd’hui\u00a0: ${t}`, hi: (n: string) => `Bonjour ${n},`,
    host: 'C’est aujourd’hui que tu organises\u00a0:', going: 'C’est aujourd’hui, et tu as dit que tu y vas\u00a0:', interested: 'C’est aujourd’hui, et tu as dit que ça t’intéresse\u00a0:', today: '',
    time: frenchTime, place: (p: string) => (p === 'Place to be set' ? 'Lieu à confirmer' : p), by: (h: string) => `Organisé par ${h}`,
    see: 'Voir l’événement', colon: '\u00a0: ', off: 'Tu peux désactiver ces rappels dans les réglages de ton profil.',
  },
};

export const reminder = (d: Due, site: string) => {
  const fr = d.lang === 'fr';
  const w = fr ? WORDS.fr : WORDS.en;
  const lead = d.host === d.name ? w.host : d.answer === 'going' ? w.going : w.interested;
  const facts = [w.time(d.time_text), w.place(d.place), d.host === d.name ? '' : w.by(d.host)].filter(Boolean);
  const link = `${site}community.html`;
  return {
    subject: w.subject(d.title),
    text: `${w.hi(d.name)}\n\n${lead} ${d.title}${w.today}\n${facts.join('\n')}\n\n${w.see}${w.colon}${link}\n\n${w.off}`,
    html: `<div lang="${fr ? 'fr-CA' : 'en'}" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#262033;max-width:520px"><p>${safe(w.hi(d.name))}</p><p>${lead} <strong>${safe(d.title)}</strong>${w.today}</p><p>${facts.map(safe).join('<br>')}</p><p><a href="${link}" style="color:#A83C29;font-weight:bold">${w.see}</a></p><p style="font-size:13px;color:#5C5566">${w.off}</p></div>`,
  };
};
