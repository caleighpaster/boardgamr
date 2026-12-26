// A page = a template (compiled by build.mjs into View) + a Page class whose renderVals() supplies every {{hole}}.
const { h, Component, Fragment, render } = window.preact;

class DCLogic extends Component {
  constructor(props) { super(props); this.state = {}; }
  renderVals() { return {}; }
  render() { return this.constructor.View(this.renderVals(), h, Fragment); }
}

// {{a.b.c}} never throws: a missing part gives undefined
const get = (o, path) => { let v = o; for (const k of path) { if (v === null || v === undefined) return undefined; v = v[k]; } return v; };
const txt = (v) => (v === null || v === undefined || v === false || v === true ? '' : typeof v === 'object' ? '' : String(v));
const list = (v) => (Array.isArray(v) ? v : []);

// ───────── French ─────────
// build.mjs makes a French copy of every script, with the words from src/fr/. FR is true in that copy, and false in the English one.
// L() is for words the site keeps in English as data, such as a game's tags: it gives the word to show.
const L = (x) => (FR && typeof x === 'string' && Object.prototype.hasOwnProperty.call(FR_WORDS, x) ? FR_WORDS[x] : x);
// The parts of a French sentence that change go through sayFr(): a stored word, a time or a number as it is written in French
const sayFr = (v) => {
  if (!FR || typeof v !== 'string') return v;
  const w = L(v);
  if (w !== v || v.length > 60 || !/\d/.test(v)) return w;
  const hour = (h, m, half) => (Number(h) % 12) + (/p/i.test(half) ? 12 : 0) + '\u00a0h' + (m && m !== '00' ? '\u00a0' + m : '');
  const time = /^(\d{1,2})(?::(\d\d))? ?([AP])\.?M\.?$/i.exec(v);
  if (time) return hour(time[1], time[2], time[3]);
  const price = /^\$(\d[\d,]*)(\.\d\d)?$/.exec(v);
  if (price) return price[1].replace(/,/g, '\u00a0') + (price[2] || '').replace('.', ',') + '\u00a0$';
  if (/^\d+%$/.test(v)) return v.replace('%', '\u00a0%');
  if (v.indexOf('\u2605') >= 0 || /^\d+\.\d+\*?$/.test(v)) return v.replace(/(\d)\.(\d)/g, '$1,$2');
  return v;
};
// "de" before a name: d\u2019Azul, and for a French title des Aventuriers du Rail, du Poker des cafards
const deFr = (v) => {
  const w = String(txt(sayFr(v)));
  if (w !== v && /^Les? [A-Z\u00c0-\u00dd]/.test(w)) return FR ? w.replace(/^Les /, 'des ').replace(/^Le /, 'du ') : w;
  return (/^[aeiou\u00e0-\u00ef\u00f2-\u00fc\u0153h\u00c0-\u00cf\u00d2-\u00dc]/i.test(w) && !/^h/i.test(w) ? 'd\u2019' : 'de ') + w;
};
// Text as search compares it: no accents, no capitals, one kind of apostrophe
const flat = (v) => { let s = String(v); try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { /* plain search */ } return s.toLowerCase().replace(/\u2019/g, '\'').replace(/\u00a0/g, ' '); };

function start(Page, View) {
  Page.View = View;
  const root = document.getElementById('app');
  root.textContent = '';
  render(h(Page), root);
}
