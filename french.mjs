// Puts the French words into the site's code while it is being built. The English in src/ is the original:
// src/fr/words.json holds the French for each English sentence, and build.mjs makes a French copy of every script with it.
//   {0}, {1}… stand for the parts of a sentence that change, such as a name or a number.
//   {de 0} is the same part after "de", which becomes "d’" before a vowel.
import { readFileSync as read } from 'node:fs';
import { parse } from 'acorn';

const load = (f) => JSON.parse(read(new URL('./src/fr/' + f, import.meta.url), 'utf8'));
export const words = load('words.json');     // English: French
export const only = load('only.json');       // the same, for one function or property name only: { name: { English: French } }
const keep = load('keep.json');              // left in English on purpose, because the code compares or stores it
const same = new Set(keep.same);
export const titles = load('titles.json');  // the French names of games. The code keeps the original name and shows this one
export const vous = load('vous.json');      // French that says "tu": the same with "vous", for visitors and the legal pages

// The French is written with "tu". People who have not joined yet, and everyone on the policy pages, get "vous"
let polite = false;
export const sayVous = (on) => { polite = on; };
const voice = (fr, names) => (fr in vous && (polite || (names.includes('sbFooter') && names.includes('pages'))) ? vous[fr] : fr);
const skip = new Set(keep.functions);

export const missing = new Map();            // English that has no French yet, and where it is
const letters = (s) => s.replace(/\{\d+\}/g, '');
const isWords = (s) => {
  const t = letters(s);
  if (!/[A-Za-z\u00c0-\u00ff]{2}/.test(t)) return false;
  if (/^\s*(<|#[0-9A-Fa-f]{3,8}\b)|^(M-?\d|data:|https?:|\[|\.)|^\d+px |=\\?"|[{};]|^[a-z-]+\(/.test(t)) return false;   // drawings, styles, addresses
  return /[A-Z\u00c0-\u00dd]/.test(t) ? !/^[a-z]+[A-Z]\w*$/.test(t.trim()) : /[a-z\u2019']+,? [a-z]|^ [a-z]|[a-z] $/.test(t) && !/[-_=/|]/.test(t.trim());
};

// Every whole sentence in here is French already: tags, settings, descriptions and other words that are kept as data
export const games = load('games.json');
const listed = load('shown.json');          // words the site stores or compares in English, and the French to show for them

// What a French script needs at the top: the words for data, which L() and sayFr() in runtime.js look up while the page runs
const spoken = (o) => (Array.isArray(o) ? o.map((x) => voice(x, [])) : Object.fromEntries(Object.entries(o).map(([k, x]) => [k, voice(x, [])])));
export const frenchHead = () => `const FR_WORDS=${JSON.stringify(spoken(Object.assign({}, titles, listed, games.tags)))};\nconst FR_GAMES=${JSON.stringify({ kinds: Object.values(games.kinds), sets: Object.values(games.sets), moves: spoken(Object.values(games.moves)), about: spoken(games.about) })};\n`;

// {0} is a changing part, {de 0} the same after "de" or "d\u2019"
export const joined = (t, code) => '(""+' + t.split(/(\{(?:de )?\d+\})/).filter(Boolean).map((p) => {
  const m = /^\{(de )?(\d+)\}$/.exec(p);
  return m ? (m[1] ? 'deFr(' : 'sayFr(') + code[m[2]] + ')' : JSON.stringify(p);
}).join('+') + ')';

// The French for some English, keeping the spaces around it. null when there is none
export function french(text, where, names) {
  const [, before, body, after] = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
  if (!body) return null;
  for (const n of names) {
    if (only[n] && body in only[n]) return only[n][body] === null ? null : before + voice(only[n][body], names) + after;
  }
  if (names.length && /^[a-z]+$/.test(text)) return null;   // one small word on its own is nearly always a name in the code, so those that show go in only.json
  if (body in words && !(names.length && same.has(body))) return before + voice(words[body], names) + after;
  if (isWords(text) && !same.has(body) && !missing.has(body)) missing.set(body, where + ' ' + names.filter(Boolean).slice(0, 2).join(' < '));
  return null;
}

const isText = (n) => n.type === 'Literal' && typeof n.value === 'string';
const isPlus = (n) => n.type === 'BinaryExpression' && n.operator === '+';
const isString = (n) => isText(n) || n.type === 'TemplateLiteral' || (isPlus(n) && (isString(n.left) || isString(n.right)));
const parts = (n) => (isPlus(n) && isString(n) ? parts(n.left).concat(parts(n.right)) : [n]);

export function frenchCode(code, file) {
  const tree = parse(code, { ecmaVersion: 2022, sourceType: 'script' });
  const visit = (n, names) => {
    // gives [start, end, new code] for everything under n that changes
    if (!n || typeof n !== 'object') return [];
    if (Array.isArray(n)) return n.flatMap((x) => visit(x, names));
    const inside = (x, more) => visit(x, more ? [more].concat(names) : names);
    const written = (x) => { let s = code.slice(x.start, x.end); for (const [a, b, t] of inside(x).sort((p, q) => q[0] - p[0])) s = s.slice(0, a - x.start) + t + s.slice(b - x.start); return s; };
    switch (n.type) {
      case 'MethodDefinition': return skip.has(n.key.name) ? [] : inside(n.value, n.key.name);
      case 'VariableDeclarator': return inside(n.init, n.id.name);
      case 'AssignmentExpression': return inside(n.left).concat(inside(n.right, n.left.type === 'MemberExpression' && !n.left.computed ? n.left.property.name : n.left.name));
      case 'Property': return (n.computed ? inside(n.key) : []).concat(inside(n.value, n.key.name || n.key.value));
      case 'ConditionalExpression': {
        if (n.test.name === 'FR' || n.test.name === 'VOUS') return [];   // written in French already
        const one = n.test.type === 'BinaryExpression' && n.test.operator === '===' && n.test.right.value === 1;
        const all = inside(n.test).concat(...[n.consequent, n.alternate].map((x) => {
          const counted = one && isText(x) && /^[a-z]+$/.test(x.value) && !names.some((k) => only[k] && x.value in only[k]) && words[x.value] && voice(words[x.value], names);   // n === 1 ? 'game' : 'games'
          return counted ? [[x.start, x.end, JSON.stringify(counted)]] : inside(x);
        }));
        // French counts zero as one: "0 partie"
        if (one && isText(n.consequent) && isText(n.alternate) && !/1/.test(n.consequent.value) && all.length) { const at = n.test.left.end + code.slice(n.test.left.end).indexOf('==='); all.push([at, n.test.right.end, '< 2']); }
        return all;
      }
      case 'Literal': {
        if (!isText(n)) return [];
        const t = french(n.value, file, names);
        return t === null ? [] : [[n.start, n.end, JSON.stringify(t)]];
      }
      case 'BinaryExpression': {
        if (!isPlus(n) || !isString(n)) return inside([n.left, n.right]);
        const all = parts(n);
        const holes = all.filter((x) => !isText(x));
        let i = 0;
        const t = french(all.map((x) => (isText(x) ? x.value : `{${i++}}`)).join(''), file, names);
        if (t === null) return holes.flatMap((x) => inside(x));
        return [[n.start, n.end, joined(t, holes.map(written))]];
      }
      default: return Object.keys(n).filter((k) => k !== 'type').flatMap((k) => (n[k] && typeof n[k] === 'object' && !(n[k] instanceof RegExp) ? inside(n[k]) : []));
    }
  };
  let out = code;
  for (const [a, b, t] of visit(tree, []).sort((p, q) => q[0] - p[0])) out = out.slice(0, a) + t + out.slice(b);
  return out;
}
