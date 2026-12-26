// The words and look of the welcome email, in English and French. The logo's letters are table cells, so they show even when a mail app blocks pictures.
// The meeple is a picture from the site (static/img/meeple-white.png); without it, its red tile still shows.
const safe = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const FONT = "font-family:Nunito,'Trebuchet MS',Arial,sans-serif";
const tile = ([letter, color, ink = '#FFFFFF']: string[]) => `<td width="36" height="36" align="center" valign="middle" style="width:36px;height:36px;background:${color};border-radius:6px;${FONT};font-size:21px;font-weight:900;color:${ink}">${letter}</td>`;
const row = (tiles: string[][]) => `<table role="presentation" cellpadding="0" cellspacing="4" border="0"><tr>${tiles.map(tile).join('')}</tr></table>`;
const logo = (site: string) => row([['B', '#E35D45'], ['O', '#E9A93F', '#262033'], ['A', '#4C8B67'], ['R', '#4B7FAB'], ['D', '#6F5A8E']])
  + row([['G', '#4B7FAB'], ['A', '#4C8B67'], ['M', '#E9A93F', '#262033'], ['R', '#6F5A8E'], [`<img src="${safe(site)}img/meeple-white.png" width="26" height="26" alt="" style="display:block;border:0">`, '#E35D45']]);

const WORDS = {
  en: {
    subject: 'Welcome to Boardgamr', hi: (n: string) => `Welcome to the table, ${n}!`, tu: '', ready: 'Your Boardgamr account is ready. Here are three good first moves:',
    steps: [
      ['Rank the games you know', 'Start with a few favourites. Your ranks shape your player type and the site-wide ratings.', 'explore.html', 'Find your games'],
      ['Fill your shelf', 'Keep the games you own in one place, save a wishlist and log your plays.', 'collection.html', 'Open your collection'],
      ['Find people to play with', 'See what is on, host a game night or say hello in the forum.', 'community.html', 'Visit the community'],
    ],
    beta: 'Boardgamr is still in beta, so your ideas really help. If something is broken or missing, just reply to this email.', bye: 'See you at the table,', team: 'The Boardgamr team',
    why: 'You are getting this one-time email because you created an account at', not: 'If that was not you, reply and we will remove it.',
  },
  fr: {
    subject: 'Bienvenue sur Boardgamr', hi: (n: string) => `Bienvenue sur Boardgamr, ${n}!`,
    tu: "Maintenant qu'on est entre amis, on se tutoie!",   // the site says "vous" until you sign up, and "tu" from here on
    ready: 'Ton compte Boardgamr est prêt. Voici trois bons premiers coups à jouer\u00a0:',
    steps: [
      ['Classe les jeux que tu connais', 'Commence par quelques favoris. Ton classement détermine ton type de joueur et compte dans les notes du site.', 'explore.html', 'Trouver tes jeux'],
      ['Remplis ton étagère', 'Garde tous tes jeux au même endroit, crée ta liste de souhaits et note tes parties.', 'collection.html', 'Ouvrir ta collection'],
      ['Trouve des gens avec qui jouer', 'Découvre les événements à venir, organise une soirée de jeux ou viens dire bonjour sur le forum.', 'community.html', 'Voir la communauté'],
    ],
    beta: 'Boardgamr est encore en version bêta, alors tes idées nous aident vraiment. Si quelque chose ne marche pas ou manque, réponds simplement à ce courriel.', bye: 'À bientôt autour de la table,', team: "L'équipe Boardgamr",
    why: 'Tu reçois ce courriel, envoyé une seule fois, parce que tu as créé un compte sur', not: "Si ce n'était pas toi, réponds-nous et nous le supprimerons.",
  },
};

export const welcome = (name: string, site: string, lang = 'en') => {
  const fr = lang === 'fr';
  const w = fr ? WORDS.fr : WORDS.en;
  const text = `${w.hi(name)}\n\n${w.tu ? `${w.tu}\n\n` : ''}${w.ready}\n\n`
    + w.steps.map(([title, line, page], i) => `${i + 1}. ${title}\n${line}\n${site}${page}`).join('\n\n')
    + `\n\n${w.beta}\n\n${w.bye}\n${w.team}\n\n${w.why} boardgamr.co. ${w.not}`;
  const html = `<!doctype html><html lang="${fr ? 'fr-CA' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${w.subject}</title></head>
<body style="margin:0;padding:0;background:#FBF1EC">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FBF1EC"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:540px;background:#FFFFFF;border-radius:14px">
<tr><td style="padding:28px 26px 0 22px">${logo(site)}</td></tr>
<tr><td style="padding:20px 26px 6px;${FONT};font-size:16px;line-height:1.55;color:#262033">
<h1 style="margin:0 0 12px;font-family:Fraunces,Georgia,serif;font-size:27px;line-height:1.2;color:#262033">${safe(w.hi(name))}</h1>
${w.tu ? `<p style="margin:0 0 14px"><strong>${w.tu}</strong></p>
` : ''}<p style="margin:0">${w.ready}</p></td></tr>
${w.steps.map(([title, line, page, link], i) => `<tr><td style="padding:14px 26px 0;${FONT};font-size:16px;line-height:1.5;color:#262033"><strong style="font-size:17px">${i + 1}. ${title}</strong><br>${line}<br><a href="${safe(site)}${page}" style="color:#A83C29;font-weight:bold">${link}</a></td></tr>`).join('\n')}
<tr><td style="padding:22px 26px 28px;${FONT};font-size:16px;line-height:1.55;color:#262033"><p style="margin:0 0 14px">${w.beta}</p><p style="margin:0">${w.bye}<br><strong>${w.team}</strong></p></td></tr>
</table>
<p style="max-width:500px;margin:18px auto 0;${FONT};font-size:13px;line-height:1.5;color:#5C5566">${w.why} <a href="${safe(site)}" style="color:#5C5566">boardgamr.co</a>. ${w.not}</p>
</td></tr></table></body></html>`;
  return { subject: w.subject, text, html };
};
