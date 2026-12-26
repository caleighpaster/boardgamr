// The words and look of the welcome email. The logo is drawn with table cells, so it shows even when a mail app blocks pictures.
const safe = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const FONT = "font-family:Nunito,'Trebuchet MS',Arial,sans-serif";
const tile = ([letter, color, ink = '#FFFFFF']: string[]) => `<td width="36" height="36" align="center" valign="middle" style="width:36px;height:36px;background:${color};border-radius:6px;${FONT};font-size:21px;font-weight:900;color:${ink}">${letter}</td>`;
const row = (tiles: string[][]) => `<table role="presentation" cellpadding="0" cellspacing="4" border="0"><tr>${tiles.map(tile).join('')}</tr></table>`;
const LOGO = row([['B', '#E35D45'], ['O', '#E9A93F', '#262033'], ['A', '#4C8B67'], ['R', '#4B7FAB'], ['D', '#6F5A8E']])
  + row([['G', '#4B7FAB'], ['A', '#4C8B67'], ['M', '#E9A93F', '#262033'], ['R', '#6F5A8E']]);

export const welcome = (name: string, site: string) => {
  const steps = [
    ['Rank the games you know', 'Start with a few favourites. Your ranks shape your player type and the site-wide ratings.', 'explore.html', 'Find your games'],
    ['Fill your shelf', 'Keep the games you own in one place, save a wishlist and log your plays.', 'collection.html', 'Open your collection'],
    ['Find people to play with', 'See what is on, host a game night or say hello in the forum.', 'community.html', 'Visit the community'],
  ];
  const subject = 'Welcome to Boardgamr';
  const text = `Hi ${name},\n\nWelcome to Boardgamr! Your account is ready. Here are three good first moves:\n\n`
    + steps.map(([title, line, page], i) => `${i + 1}. ${title}\n${line}\n${site}${page}`).join('\n\n')
    + '\n\nBoardgamr is still in beta, so your ideas really help. If something is broken or missing, just reply to this email.\n\nSee you at the table,\nThe Boardgamr team\n\n'
    + 'You are getting this one-time email because you created an account at boardgamr.co. If that was not you, reply and we will remove it.';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#FBF1EC">
<div style="display:none;max-height:0;overflow:hidden">Your account is ready. Here are three good first moves.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FBF1EC"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:540px;background:#FFFFFF;border-radius:14px">
<tr><td style="padding:28px 26px 0 22px">${LOGO}</td></tr>
<tr><td style="padding:20px 26px 6px;${FONT};font-size:16px;line-height:1.55;color:#262033">
<h1 style="margin:0 0 12px;font-family:Fraunces,Georgia,serif;font-size:27px;line-height:1.2;color:#262033">Welcome to the table, ${safe(name)}!</h1>
<p style="margin:0">Your Boardgamr account is ready. Here are three good first moves:</p></td></tr>
${steps.map(([title, line, page, link], i) => `<tr><td style="padding:14px 26px 0;${FONT};font-size:16px;line-height:1.5;color:#262033"><strong style="font-size:17px">${i + 1}. ${title}</strong><br>${line}<br><a href="${safe(site)}${page}" style="color:#A83C29;font-weight:bold">${link}</a></td></tr>`).join('\n')}
<tr><td style="padding:22px 26px 28px;${FONT};font-size:16px;line-height:1.55;color:#262033"><p style="margin:0 0 14px">Boardgamr is still in beta, so your ideas really help. If something is broken or missing, just reply to this email.</p><p style="margin:0">See you at the table,<br><strong>The Boardgamr team</strong></p></td></tr>
</table>
<p style="max-width:500px;margin:18px auto 0;${FONT};font-size:13px;line-height:1.5;color:#5C5566">You are getting this one-time email because you created an account at <a href="${safe(site)}" style="color:#5C5566">boardgamr.co</a>. If that was not you, reply and we will remove it.</p>
</td></tr></table></body></html>`;
  return { subject, text, html };
};
