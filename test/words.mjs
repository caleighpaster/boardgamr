// Checks the bad-language filter on a database in memory. Run with: npm run test:words
import { readFileSync } from 'node:fs';
import { database } from './fake-supabase.mjs';
const { db, user, call } = await database();
let bad = 0;
const ok = (name, v) => { if (!v) bad++; console.log((v ? '  ok   ' : '  FAIL ') + name); };
const one = async (sql, args) => Object.values((await db.query(sql, args)).rows[0])[0];
const [a, b] = await Promise.all(['a@x.co', 'b@x.co'].map(user));
const card = (name, o = {}) => ({ name, color: '#4C8B67', bio: 'Hello', city: 'Montréal', public: true, scores: [0, 0, 0, 0, 0], ranked: [['Shit Happens', 4, 4.0]], points: 100, plays: 3, ...o });
await call(a, 'bg_save', { p_state: {}, p_card: card('Ana'), p_rev: 0 });
await call(b, 'bg_save', { p_state: {}, p_card: card('Ben'), p_rev: 0 });
await call(a, 'bg_thread_save', { p_id: 't0000001', p_title: 'Old post', p_body: 'This is shit' });

const sql = readFileSync(new URL('../supabase/word-filter.sql', import.meta.url), 'utf8');
await db.exec(sql); await db.exec(sql);   // running it twice must be safe

console.log('Hidden');
for (const [said, saved] of [
  ['What the fuck', 'What the ****'], ['FUCKING dice!', '**** dice!'], ['sh1t, $hit and shiiit', '****, **** and ****'], ['s.h.i.t', '****'], ['bitches', '****'], ['You (cunt).', 'You (****).'],
  ['Enculé !', '**** !'], ['quelle pute', 'quelle ****'], ['fuck\u200bing', '****'], ['shit shit', '**** ****'],
]) { const got = await one('select bg.clean($1)', [said]); ok(`${JSON.stringify(said)} becomes ${JSON.stringify(got)}`, got === saved); }

console.log('Left alone');
for (const said of ['Secret Hitler tonight', 'Je suis en retard', 'Shitenno is lovely', 'We played in Scunthorpe', 'Niger and Nigeria', 'computer, dispute, députe', 'Shiitake mushrooms', 'Memoir 44: the Nazi side', 'a night at 7:45, $15', 'Matsushita', 'Une partie réputée', 'Ça fait 4 points', 'line one\nline two', '']) {
  const got = await one('select bg.clean($1)', [said]); ok(JSON.stringify(said), got === said);
}

console.log('Everywhere people write');
const has = async (u) => JSON.stringify(await call(u, 'bg_world'));
await call(a, 'bg_friend', { p_id: b, p_on: true }); await call(b, 'bg_friend_accept', { p_id: a });
await call(a, 'bg_thread_save', { p_id: 't0000002', p_title: 'fuck T', p_body: 'fuck B' });
await call(a, 'bg_comment_save', { p_id: 'c0000001', p_key: 'thread-t0000002', p_body: 'fuck C' });
await call(a, 'bg_message', { p_id: 'm0000001', p_chat: 'pm-' + b, p_body: 'fuck M' });
await call(a, 'bg_play_save', { p: { id: 'p0000001', game: 'Shit Happens', review: 'fuck R', players: ['Ana'], stars: 4 } });
await call(a, 'bg_event_save', { p: { id: 'e0000001', title: 'fuck E', scope: 'local', vis: 'public', date: '2099-01-01', place: 'fuck P' } });
await call(a, 'bg_guide_save', { p: { id: 'u0000001', pole: 'party', title: 'fuck G', intro: 'fuck I', picks: [['Shit Happens', 'fuck W'], ['Catan', '']] } });
await db.query("select bg.make_expert('Ana')"); await call(a, 'bg_update_post', { p_id: 'n0000001', p_body: 'fuck U' });
await call(a, 'bg_save', { p_state: { mine: 'fuck' }, p_card: card('Ana', { bio: 'fuck bio', lists: [['fuck list', ['Shit Happens'], 'fuck about']], customs: [{ raw: ['My game'], blurb: 'fuck blurb', maker: 'fuck maker' }] }), p_rev: 1 });
const seen = await has(b);
ok('nobody sees the word', !/fuck/i.test(seen));
for (const x of ['T', 'B', 'C', 'M', 'R', 'E', 'P', 'G', 'I', 'W', 'U', 'bio', 'list', 'blurb', 'maker']) ok('the rest of the text is there: ' + x, seen.includes('**** ' + x));
ok('game names stay, so their links work', (seen.match(/Shit Happens/g) || []).length >= 4);
ok('a pick without a line is unchanged', (await call(b, 'bg_world')).guides[0].picks[1][1] === '');
ok('your private data is unchanged', (await one('select state from bg.players where id = $1', [a])).mine === 'fuck');

console.log('Older posts, adding a word, turning it off');
await db.query("update bg.threads set at = at where id = 't0000001'");
ok('older posts stay until asked', (await has(b)).includes('This is shit'));
ok('then they are cleaned', (await one('select bg.clean_old()')).endsWith('clean') && !(await has(b)).includes('This is shit'));
await db.query("insert into bg.blocked_words values ('meeple')"); ok('a new word works at once', await one("select bg.clean('Meeples!')") === '****!');
await db.query('select bg.word_filter(false)'); await call(a, 'bg_comment_save', { p_id: 'c0000002', p_key: 'thread-t0000002', p_body: 'fuck off-switch' });
ok('off means off', (await has(b)).includes('fuck off-switch'));
await db.query('select bg.word_filter(true)');
const t0 = performance.now(); await one('select bg.clean($1)', ['A long review. '.repeat(260)]); const ms = performance.now() - t0;
ok(`a 4,000-letter post takes ${Math.round(ms)} ms`, ms < 250);
let err = ''; try { await db.transaction(async (tx) => { await tx.exec('set local role authenticated'); await tx.query('select bg.word_filter(false)'); }); } catch (e) { err = e.code; } ok('players cannot turn it off', err === '42501');

console.log(bad ? `\n${bad} checks failed` : '\nEvery check passed'); process.exit(bad ? 1 : 0);
