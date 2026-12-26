// Adds the games in src/games to the catalogue while the site is being built. README, "Games", says how to add one
import { readFileSync } from 'node:fs';

const lines = (f) => readFileSync(new URL('./src/games/' + f, import.meta.url), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && l[0] !== '#');
const TAGS = {
  AB: 'Abstract', AD: 'Adventure', AN: 'Animals', BL: 'Bluffing', BG: 'Board game', CG: 'Card game', CB: 'City-building', CV: 'Civilization', DE: 'Deduction', DX: 'Dexterity', DI: 'Dice', EC: 'Economic', EX: 'Exploration', FA: 'Fantasy',
  FR: 'Farming', HO: 'Horror', KI: 'Kids', ME: 'Memory', MI: 'Miniatures', NE: 'Negotiation', PA: 'Party', PU: 'Puzzle', RA: 'Racing', RT: 'Real-time', SF: 'Sci-fi', SP: 'Sports', TR: 'Trains', TV: 'Trivia', WG: 'Wargame', WO: 'Word',
};
const KINDS = {
  Wargame: 'war game', Kids: 'children\u2019s game', Trivia: 'trivia game', Word: 'word game', Party: 'party game', Abstract: 'abstract strategy game', Racing: 'racing game', Dexterity: 'dexterity game', Memory: 'memory game', Trains: 'train game',
  'City-building': 'city-building game', Civilization: 'civilization game', Economic: 'economic game', Deduction: 'deduction game', Bluffing: 'bluffing game', Negotiation: 'negotiation game', Puzzle: 'puzzle game', Miniatures: 'miniatures game', 'Card game': 'card game',
  Dice: 'dice game', Adventure: 'adventure game', Exploration: 'exploration game',
};
const range = (s, what, line) => {
  const m = /^(\d+)-(\d+)$/.exec(s || '');
  if (!m || +m[1] > +m[2]) throw new Error('src/games: cannot read the ' + what + ' in "' + line + '"');
  return [+m[1], +m[2]];
};

// The ranked games written in src/js/core.js, in the catalogue's form: name to [name, year, players, minutes, format, mode, party]
export function rankedGames(core) {
  const all = new Map();
  for (const m of core.matchAll(/\{ n: '([^']+)', c:.*?p: \[(\d+), (\d+)\], m: \[(\d+), (\d+)\].*?f: '(\w+)', md: '(\w+)',( pty)?/g)) {
    all.set(m[1], [m[1], 0, +m[2], +m[3], +m[4], +m[5], ['board', 'tiles', 'mixed', 'card'].indexOf(m[6]), ['comp', 'coop', 'team'].indexOf(m[7]), m[8] ? 1 : 0]);
  }
  return all;
}

// raw is static/data/catalogue.json, listed the ranked games, votes how many people rated each game elsewhere
export function addGames(raw, listed, votes) {
  const tag = (name) => { if (raw.tags.indexOf(name) < 0) raw.tags.push(name); return raw.tags.indexOf(name); };
  const byName = new Map(raw.games.map((g) => [g[0], g]));
  const known = (n) => byName.has(n) || listed.has(n);
  const add = (game) => { if (known(game[0])) throw new Error('src/games: ' + game[0] + ' is listed twice'); byName.set(game[0], game); };

  // The usual price of games from the last 15 years in the same format and about as long
  const slot = (g) => g[6] + ':' + [25, 50, 90, 150].filter((m) => (g[4] + g[5]) / 2 > m).length;
  const seen = {};
  raw.games.forEach((g, i) => { if (g[1] >= 2010 && g[5] && raw.more[i][0]) (seen[slot(g)] = seen[slot(g)] || []).push(raw.more[i][0]); });
  const price = (g) => { const all = (seen[slot(g)] || []).sort((a, b) => a - b); return all.length ? all[Math.floor(all.length / 2)] : 0; };

  const fresh = lines('new.txt').map((line) => {
    const [name, year, players, time, how, tags] = line.split(' | ');
    if (!/^\d{4}$/.test(year)) throw new Error('src/games: no year in "' + line + '"');
    if (!players) { const g = [name, +year, 0, 0, 0, 0, 0, 0, 0, tag('Board game')]; add(g); return { g, more: [0, -1, -1, -1, 0] }; }
    const format = 'btxc'.indexOf((how || '')[0]);
    const mode = 'vct'.indexOf((how || '')[1]);
    const names = (tags || '').split(' ').map((t) => TAGS[t]);
    if (format < 0 || mode < 0 || names.includes(undefined)) throw new Error('src/games: cannot read "' + line + '"');
    const g = [name, +year, ...range(players, 'players', line), ...range(time, 'time', line), format, mode, how[2] === 'p' ? 1 : 0, ...names.map(tag)];
    add(g);
    return { g, more: [price(g), raw.kinds.indexOf(KINDS[names[0]]), -1, -1, 0] };
  });

  // The catalogue goes from most to least widely owned, so a new game goes among those with about as many ratings
  const ranks = raw.games.map((g) => votes[g[0]] || 0).sort((a, b) => b - a);
  const place = (n) => { let a = 0, b = ranks.length; while (a < b) { const m = (a + b) >> 1; if (ranks[m] > n) a = m + 1; else b = m; } return a; };
  const all = raw.games.map((g, i) => ({ g, more: raw.more[i], at: i }));
  fresh.forEach((x) => all.push({ ...x, at: Math.max(x.g[3] ? 0 : 1500, place(votes[x.g[0]] || 0)) - 0.5 }));   // nor does it suggest a game without details

  // Expansions come after the 1,500 best-known games, which are the ones the site suggests by itself
  raw.bases = {};
  lines('expansions.txt').forEach((line, i) => {
    const [base, rest] = line.split(' > ');
    const [title, year, players] = rest.split(' | ');
    if (!known(base)) throw new Error('src/games: no game called ' + base);
    if (title.startsWith('= ')) { if (!known(title.slice(2))) throw new Error('src/games: no game called ' + title.slice(2)); raw.bases[title.slice(2)] = [base, 1]; return; }
    const b = byName.get(base) || listed.get(base);
    const g = [title, +year, ...(players ? range(players, 'players', line) : b.slice(2, 4)), ...b.slice(4, 9), tag('Expansion'), ...b.slice(9)];
    add(g);
    raw.bases[title] = [base, 0];
    all.push({ g, more: [0, -1, -1, -1, 0], at: 1500 + i / 1000 });
  });
  Object.entries(JSON.parse(readFileSync(new URL('./src/games/about.json', import.meta.url), 'utf8'))).forEach(([n, text]) => {
    const x = all.find((y) => y.g[0] === n);
    if (!x) throw new Error('src/games/about.json: no game called ' + n);
    x.more[1] = text;
  });
  raw.kin = {};
  lines('relatives.txt').forEach((line) => {
    const [a, b] = line.split(' > ');
    if (!known(a) || !known(b)) throw new Error('src/games: cannot match "' + line + '"');
    raw.kin[b] = a;
  });

  all.sort((a, b) => a.at - b.at);
  raw.games = all.map((x) => x.g);
  raw.more = all.map((x) => x.more);
  return raw;
}
