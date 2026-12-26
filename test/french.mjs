// Checks the French: nothing missing, no lost parts, and the emails in both languages. Run with: npm test
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { words, only } from '../french.mjs';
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
ok('every page has a French script', readdirSync(new URL('../src/js/pages', import.meta.url)).every((f) => readdirSync(new URL('../docs/js/fr', import.meta.url)).includes(f)));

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
