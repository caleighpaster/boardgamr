// Checks the French: nothing missing, no lost parts, and the emails in both languages. Run with: npm test
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { words, only, titles, vous, games } from '../french.mjs';
import { reminder } from '../supabase/functions/event-reminders/message.ts';
let bad = 0;
const ok = (name, v, why) => { if (!v) bad++; console.log((v ? '  ok   ' : '  FAIL ') + name + (v || !why ? '' : '\n         ' + why)); };
const holes = (s) => [...s.matchAll(/\{(?:de )?(\d+)\}/g)].map((m) => m[1]);

console.log('The site in French');
const built = spawnSync(process.execPath, ['build.mjs'], { cwd: new URL('..', import.meta.url), encoding: 'utf8' });
ok('the site builds', built.status === 0, built.stderr);
ok('all text has French', !/no French yet/.test(built.stdout), built.stdout);
// a part can be dropped when French words it another way, but never made up
const all = Object.entries(words).concat(Object.values(only).flatMap((o) => Object.entries(o))).filter(([, fr]) => fr !== null);
const extra = all.filter(([en, fr]) => holes(fr).some((n) => !holes(en).includes(n)));
ok('no French uses a part its English does not have', !extra.length, JSON.stringify(extra));
const lost = all.filter(([en, fr]) => holes(en).some((n) => !holes(fr).includes(n)) && en !== '{0} has the highest score, so {1} is');
ok('no French loses a name or a number', !lost.length, JSON.stringify(lost));
const files = (dir) => readdirSync(new URL(dir, import.meta.url));
ok('every page has a script for members and one for visitors', files('../src/js/pages').every((f) => files('../docs/js/fr').includes(f) && files('../docs/js/fr-vous').includes(f)));

console.log('"Vous" for visitors, "tu" for members');
const shown = JSON.parse(readFileSync(new URL('../src/fr/shown.json', import.meta.url), 'utf8'));
const every = [...new Set(all.map(([, f]) => f).concat(Object.values(shown), Object.values(games.moves), Object.values(games.about)))];
const TU = /(^|[^\p{L}])(tu|toi|ton|ta|tes|te|tien|tienne|tiens|tiennes)(?![\p{L}])|(^|[^\p{L}])t\u2019/iu;
const rude = every.filter((f) => TU.test(vous[f] || f));
ok('everything that says "tu" has a "vous" in vous.json', !rude.length, rude.join('\n         '));
const old = Object.keys(vous).filter((f) => !every.includes(f));
ok('vous.json has nothing that is no longer on the site', !old.length, old.join('\n         '));
ok('"vous" keeps every name and number', Object.entries(vous).every(([a, b]) => holes(a).join() === holes(b).join()));
const script = (f) => readFileSync(new URL('../docs/js/' + f, import.meta.url), 'utf8');
ok('the policy pages say "vous" to members too', script('fr/site.js').includes('Gardez votre connexion') && !script('fr/site.js').includes('Garde ta connexion'));

console.log('French names of games');
const { games: listed } = JSON.parse(readFileSync(new URL('../static/data/catalogue.json', import.meta.url), 'utf8'));
const core = readFileSync(new URL('../src/js/core.js', import.meta.url), 'utf8');
const known = new Set(listed.map((g) => g[0]).concat([...core.matchAll(/\{ n: '([^']+)', c:/g)].map((m) => m[1])));
const unknown = Object.keys(titles).filter((n) => !known.has(n));
ok('every one is in the catalogue', !unknown.length, unknown.join(', '));
ok('no two games share a French name', new Set(Object.values(titles)).size === Object.keys(titles).length);

console.log('Reminder emails');
const due = { name: 'Zoé', title: 'Soirée <Catan>', time_text: '7:30 PM', place: 'Chez Ana', host: 'Ana', answer: 'going', lang: 'fr' };
const fr = reminder(due, 'https://x.co/'); const en = reminder({ ...due, lang: 'en' }, 'https://x.co/');
ok('French for someone who uses the site in French', /^Aujourd’hui/.test(fr.subject) && fr.text.includes('19\u00a0h\u00a030') && fr.text.includes('Organisé par Ana'));
ok('English for everyone else', en.subject === 'Today: Soirée <Catan>' && en.text.includes('You said you are going to Soirée <Catan> today.\n7:30 PM\nChez Ana\nHosted by Ana') && reminder({ ...due, lang: undefined }, 'https://x.co/').text === en.text);
ok('a title cannot add code to the email', !fr.html.includes('<Catan>') && !en.html.includes('<Catan>'));
const mail = readFileSync(new URL('../supabase/templates/sign-in-code.html', import.meta.url), 'utf8');
ok('the sign-in email has the code and the link in both languages', mail.split('{{ .Token }}').length === 3 && mail.split('{{ .ConfirmationURL }}').length === 3);

console.log(bad ? `\n${bad} failed` : '\nEvery check passed');
process.exit(bad ? 1 : 0);
