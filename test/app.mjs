// Checks the iPhone app's event reminders and its built copy of the site. Run with: node build.mjs --app && npm run test:app
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { clock, eventReminders } from '../src/app/reminders.js';

let bad = 0;
const ok = (name, v) => { if (!v) bad++; console.log((v ? '  ok   ' : '  FAIL ') + name); };
const is = (text, want) => ok(`"${text}" is ${want ? want.join(':') : 'not a clear time'}`, JSON.stringify(clock(text)) === JSON.stringify(want));

console.log('Times');
is('7 PM', [19, 0]); is('6:30 pm', [18, 30]); is('19:30', [19, 30]); is('19h30', [19, 30]); is('5 and 7 PM', [17, 0]); is('12 AM', [0, 0]); is('12 PM', [12, 0]); is('Evening', null); is('', null); is('7', null); is('25:00', null);

console.log('Reminders');
const now = new Date(2027, 0, 10, 12).getTime();
const ev = (id, o = {}) => ({ id, title: 'Catan night', date: '2027-01-12', time: '7 PM', place: 'Randolph', mine: 'going', ...o });
const at = (o) => (eventReminders([ev('e1', o)], now)[0] || {}).at;
ok('three hours before', at() === new Date(2027, 0, 12, 16).getTime());
ok('10 AM when the time is not clear', at({ time: 'Evening' }) === new Date(2027, 0, 12, 10).getTime());
ok('none if you are only interested', at({ mine: 'interested' }) === undefined);
ok('none for the past or for events without a date', at({ date: '2027-01-09' }) === undefined && at({ date: '' }) === undefined && at({ date: null }) === undefined);
const many = eventReminders(Array.from({ length: 80 }, (x, i) => ev('e10000' + i)), now);
const said = (say) => eventReminders([ev('e1')], now, say)[0].body;
ok('in English or French', said() === 'Today \u00b7 7 PM \u00b7 Randolph' && said(() => '19\u00a0h') === 'Aujourd\u2019hui \u00b7 19\u00a0h \u00b7 Randolph');
ok('never more than iPhone keeps, each with its own number', many.length === 60 && new Set(many.map((n) => n.id)).size === 60);

console.log('The app\u2019s copy of the site');
const pages = readdirSync('ios-web').filter((f) => f.endsWith('.html')).map((f) => readFileSync('ios-web/' + f, 'utf8'));
ok('every page has the app\u2019s parts and no Google fonts', pages.length > 5 && pages.every((p) => p.includes("concat('app.js')") && p.includes('app.css') && !p.includes('googleapis')));
const scripts = (dir) => readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'vendor.js').map((f) => readFileSync(dir + '/' + f, 'utf8')).join('');
const code = scripts('ios-web/js') + scripts('ios-web/js/fr') + scripts('ios-web/js/fr-vous');
ok('no beta bar and no empty ads', !code.includes('Beta version') && !/version b\u00eata/i.test(code) && !code.includes('Advertise here') && !code.includes('Your ad here'));
const pageCode = readdirSync('ios-web/js').filter((f) => existsSync('ios-web/' + f.replace('.js', '.html'))).map((f) => [f, readFileSync('ios-web/js/' + f, 'utf8')]);
ok('every page has the app\u2019s tab bar, and its top bar in place of the site\u2019s menu', pages.every((p) => p.includes('id="app-tabs"')) && pageCode.length > 5 && pageCode.every(([f, c]) => f === '404.js' || c.includes('app-top')) && !code.includes('[title]'));
const config = {};
new Function('window', readFileSync('ios-web/config.js', 'utf8'))(config);
if (!config.BOARDGAMR.boxPictures) ok('no publishers\u2019 box pictures', !existsSync('ios-web/img/games') && readFileSync('ios-web/boxes.css', 'utf8') === '');
if (!config.BOARDGAMR.outsideScores) ok('no BoardGameGeek ratings', !existsSync('ios-web/data/bgg-ratings.json'));

console.log(bad ? bad + ' failed' : 'All good');
process.exit(bad ? 1 : 0);
