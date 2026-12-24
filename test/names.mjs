// Which display names are free once "Ana Test" exists.   node test/names.mjs
import { database } from './fake-supabase.mjs';
const d = await database();
const a = await d.user('a@x.com');
const b = await d.user('b@x.com');
await d.call(a, 'bg_save', { p_state: {}, p_card: { name: 'Ana Test' }, p_rev: 0 });
const no = ['ana test', 'ANA TEST', 'Ána Tést', 'AnaTest', 'Ana-Test', 'ana_test', 'Ana  Test.', 'Ana\u200b Test', 'Аna Test', 'Ａｎａ Test', 'Boardgamr', 'Boardgamr Official', 'board_gamr99', 'xBoardgamrx', 'B0ardgamr', 'The Boardgamr Team', 'ADMIN', 'Adm1n', 'Moderator', 'shit head', 'Sh1t', 'You', '', '   ', '---', 'a', 'Jo', '李', 'J.', 'x'.repeat(41), 'Ana\u202eTest2'];
const yes = ['Ana Test 2', 'Anna Test', 'Ana T', 'Yoshitomo', 'Scunthorpe Sam', 'Élodie', 'Zoë', 'Bo1', '김민준', 'Марина', 'Max 1', 'Meeple Queen', 'Boardgamer Bob', "O'Brien", 'Cal & Max', 'dice_lover.99', '4EverGames', '2048', '_max_', 'Meeple#1', 'xX-Cleo-Xx'];
let bad = 0;
for (const [list, want] of [[no, false], [yes, true]]) for (const n of list) { const got = await d.call(b, 'bg_name_free', { p_name: n }); if (got !== want) { bad += 1; console.log('WRONG', JSON.stringify(n), got); } }
if (!(await d.call(a, 'bg_name_free', { p_name: 'ANA TEST' }))) { bad += 1; console.log('WRONG: you cannot keep your own name'); }
const err = await d.call(b, 'bg_save', { p_state: {}, p_card: { name: 'ana.test' }, p_rev: 0 }).then(() => 'saved', (e) => e.message);
if (err !== 'name_taken') { bad += 1; console.log('WRONG save:', err); }
console.log(bad ? bad + ' wrong' : 'All ' + (no.length + yes.length + 2) + ' name checks passed');
process.exit(bad ? 1 : 0);
