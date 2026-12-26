// Turns src/ into the finished site in docs/, which is the folder GitHub Pages serves.
//   npm install && npm run build
// With --app it makes the copy that goes inside the iPhone app, in ios-web/, using src/app/ on top.
import { readFileSync as read, writeFileSync, mkdirSync, cpSync, readdirSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Parser } from 'htmlparser2';
import { transformSync, buildSync } from 'esbuild';
import { french, frenchCode, frenchHead, joined, missing, sayVous } from './french.mjs';

const app = process.argv.includes('--app');
const out = app ? 'ios-web' : 'docs';
rmSync(out, { recursive: true, force: true });
mkdirSync(out + '/js', { recursive: true });
cpSync('static', out, { recursive: true });
const configFile = app ? 'src/app/config.js' : 'src/config.js';
const set = {};
new Function('window', read(configFile, 'utf8'))(set);
const boxPictures = set.BOARDGAMR.boxPictures !== false;
if (app) {
  rmSync(out + '/CNAME', { force: true });   // the website's address, for GitHub
  if (!set.BOARDGAMR.outsideScores) rmSync(out + '/data/bgg-ratings.json');
  if (!boxPictures) rmSync(out + '/img/games', { recursive: true });
}

const VOID = new Set(['input', 'img', 'br', 'hr', 'meta', 'link', 'source', 'wbr']);
const HOLE = /\{\{\s*([\w.$]+)\s*\}\}/g;

// The app has its own frame: a top bar and a tab bar instead of the site's header and footer. Pages under a tab have a big title, the others a way back
const TOP = { index: 'Home', explore: 'Explore', community: 'Community', collection: 'Shelf', profile: 'Profile' };
const SUB = { store: 'Store', guides: 'Expert guides', rankings: 'Rankings' };
// Parts of a page that the app lays out its own way: the tag as the page has it, and the class app.css knows it by
const PARTS = {
  index: [['<a href="explore.html" style="display:inline-flex', 'app-all']],
  community: [
    ['<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">\n            <div style="flex:1 1 240px;position:relative">', 'app-find'],
    ['<div style="display:flex;flex-wrap:wrap;gap:8px">\n            <sc-for list="{{scopes}}"', 'app-row'],
  ],
  collection: [['<div style="display:flex;gap:10px;flex-wrap:wrap">\n        <sc-for list="{{stats}}"', 'app-stats']],
  game: [
    ['<div style="display:flex;flex-wrap:wrap;gap:32px;align-items:center;background:#FFFFFF;border-radius:26px;padding:28px">', 'app-hero'],
    ['<div style="display:flex;flex-wrap:wrap;gap:10px">\n            <div style="flex:1 1 150px', 'app-scores'],
  ],
  guides: [['<div role="group" aria-label="Show guides for"', 'app-row']],
  store: [['<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(204px,1fr));gap:18px">\n          <sc-for list="{{games}}"', 'app-goods']],
};
const named = (html, name) => (PARTS[name] || []).reduce((h, [tag, cls]) => {
  if (h.split(tag).length !== 2) throw new Error(`The app lays out "${tag.slice(0, 90)}" on ${name}.html its own way, but the page no longer has it once. Update PARTS in build.mjs`);
  return h.replace(tag, tag.replace(/^<(\w+) /, `<$1 class="${cls}" `));
}, html);
const inApp = (html, file) => {
  const name = file.slice(0, -5);
  html = named(html, name);
  const bar = read('src/app/top-bar.html', 'utf8').replace('[title]', TOP[name] || SUB[name] || '{{gd.name}}{{who.name}}').replace('[kind]', TOP[name] ? 'app-root' : name === 'store' ? 'app-sub is-titled' : 'app-sub');
  const more = read('src/app/more.html', 'utf8').replace('[copyright]', /© \d{4}[^<]*/.exec(read('src/partials/footer.html', 'utf8'))[0]);
  return html
    .replace(/<!-- include: (test-bar|sample-peek) -->/g, '')
    .replace(/<!-- include: nav -->|<!-- NAV -->[\s\S]*?(?=<!-- MAIN -->)/, () => bar)
    .replace('<!-- include: footer -->', () => (name === 'profile' ? more : ''))
    // the top bar already says where you are
    .replace(/<div [^>]*>\s*<h1 [^>]*font-size:32px[^>]*>[^<]*<\/h1>\s*<p [^>]*>[^<]*<\/p>\s*<\/div>/, (m) => (TOP[name] || name === 'store' ? '' : m))
    .replace(/<(a|button) ([^>]*align-self:flex-start[^>]*>\s*<svg[^>]*>\s*<path d="M15 5l-7 7 7 7")/g, '<$1 data-app-back="" $2')
    .replace('<button onClick="{{ev.open}}"', '<button data-app-main="" onClick="{{ev.open}}"')
    .replace(/<sc-if value="\{\{feedAd\}\}"[\s\S]*?<\/sc-if>/, '')
    .replace(/<aside aria-label="Advertisement"[\s\S]*?<\/aside>/g, '')
    .replace(/<img class="sb-art-fill"[^>]*>/g, (m) => (boxPictures ? m : ''));
};

const SPOKEN = /^(aria-label|placeholder|title|alt)$/;   // attributes people read or hear

function compile(html, file, fr) {
  if (app) html = inApp(html, file);
  for (let i = 0; i < 2; i++) html = html.replace(/<!-- include: ([\w-]+) -->/g, (m, n) => read(`src/partials/${n}.html`, 'utf8'));   // a part can include another part
  html = html.replace(/ *<!-- app: ([\w-]+) -->\n?/g, (m, n) => (app && (n !== 'dice' || file === 'index.html') ? read(`src/app/${n}.html`, 'utf8') : ''));   // small parts only the app has
  let fresh = 0;
  const root = { kids: [], scope: [] };
  const stack = [root];
  const top = () => stack[stack.length - 1];
  const expr = (path, scope) => {
    const keys = path.split('.');
    if (/^(true|false|null)$/.test(path)) return path;
    const known = scope.find((s) => s.name === keys[0]);
    const base = known ? known.js : 'v';
    const rest = known ? keys.slice(1) : keys;
    return rest.length ? `g(${base},${JSON.stringify(rest)})` : base;
  };
  const mixed = (text, scope, isText) => {
    const whole = (isText ? /^\{\{\s*([\w.$]+)\s*\}\}$/ : /^\s*\{\{\s*([\w.$]+)\s*\}\}\s*$/).exec(text);
    if (whole) return expr(whole[1], scope);
    const parts = [];
    let at = 0;
    for (const m of text.matchAll(HOLE)) { if (m.index > at) parts.push(JSON.stringify(text.slice(at, m.index))); parts.push(`t(${expr(m[1], scope)})`); at = m.index + m[0].length; }
    if (at < text.length) parts.push(JSON.stringify(text.slice(at)));
    return parts.length ? (parts[0][0] === '"' ? parts.join('+') : '""+' + parts.join('+')) : '""';
  };
  // French words for a piece of the page. The changing parts are {0}, {1}… in src/fr/words.json
  const words = (text, scope) => {
    const holes = [];
    const key = text.replace(HOLE, (m, path) => { holes.push(expr(path, scope)); return `{${holes.length - 1}}`; });
    if (!key) return '""';
    const found = french(key, file, []);
    if (found !== null) return joined(found, holes);
    return '(""+' + key.split(/(\{\d+\})/).filter(Boolean).map((p) => (/^\{\d+\}$/.test(p) ? `t(sayFr(${holes[p.slice(1, -1)]}))` : JSON.stringify(p))).join('+') + ')';
  };
  const props = (attrs, scope) => {
    const o = [];
    for (const [k, val] of Object.entries(attrs)) {
      if (k.startsWith('hint-') || k.startsWith('data-picture-slot')) continue;
      const code = val === '' && !/^(value|alt|aria-label|href|placeholder)$/.test(k) ? 'true' : !fr || !SPOKEN.test(k) ? mixed(val, scope) : /^\s*\{\{[^}]*\}\}\s*$/.test(val) ? `sayFr(${mixed(val, scope)})` : words(val, scope);
      o.push(`${JSON.stringify(k)}:${code}`);
    }
    return o.length ? `{${o.join(',')}}` : 'null';
  };
  const kids = (n) => (n.kids.length ? ',' + n.kids.join(',') : '');
  const p = new Parser({
    onopentag(name, attrs) {
      const scope = top().scope;
      const n = { name, attrs, kids: [], scope };
      if (name === 'sc-for') {
        const js = '_' + (attrs.as || 'item').replace(/\W/g, '') + fresh++;
        n.js = js;
        n.scope = [{ name: attrs.as || 'item', js }, { name: '$index', js: js + 'i' }].concat(scope);
      }
      stack.push(n);
    },
    ontext(text) {
      const n = top();
      const s = text.replace(/\s+/g, ' ');
      if (!s) return;
      if (n.name === 'textarea' || n.name === 'option') { if (!s.trim()) return; }
      if (/^ ?$/.test(s) && !n.kids.length && text.includes('\n')) return;
      if (fr) { n.kids.push(/^\{\{[^}]*\}\}$/.test(s) ? `t(sayFr(${mixed(s, n.scope)}))` : words(s, n.scope)); HOLE.lastIndex = 0; return; }
      n.kids.push(/^\{\{[^}]*\}\}$/.test(s) ? `t(${mixed(s, n.scope)})` : s.includes('{{') ? mixed(s, n.scope, true) : JSON.stringify(s));
      HOLE.lastIndex = 0;
    },
    onclosetag() {
      const n = stack.pop();
      const up = top();
      if (n.name === 'sc-if') { up.kids.push(`(${mixed(n.attrs.value, up.scope)})?h(F,null${kids(n)}):null`); return; }
      if (n.name === 'sc-for') { up.kids.push(`l(${mixed(n.attrs.list, up.scope)}).map((${n.js},${n.js}i)=>h(F,null${kids(n)}))`); return; }
      up.kids.push(`h(${JSON.stringify(n.name)},${props(n.attrs, up.scope)}${VOID.has(n.name) ? '' : kids(n)})`);
    },
    onerror(e) { throw e; },
  }, { lowerCaseTags: false, lowerCaseAttributeNames: false, recognizeSelfClosing: true, decodeEntities: true });
  p.write(html);
  p.end();
  if (stack.length !== 1) throw new Error(file + ': unclosed <' + top().name + '>');
  return `const View=(v,h,F)=>{const g=get,t=txt,l=list;return h(F,null${kids(root)});};`;
}

// French comes in two copies: one that says "vous" to visitors, and one that says "tu" to people who have joined
const VOICES = [['fr', false], ['fr-vous', true]];
const min = (code, fr, vous) => transformSync(code, { minify: true, target: 'es2019', charset: 'utf8', define: { FR: String(!!fr), VOUS: String(!!vous) } }).code;
const minCss = (code) => transformSync(code, { loader: 'css', minify: true }).code;
const stamp = (s) => createHash('sha1').update(s).digest('hex').slice(0, 8);

const vendor = buildSync({ stdin: { contents: "import { h, Component, Fragment, render } from 'preact'; window.preact = { h, Component, Fragment, render };", resolveDir: '.' }, bundle: true, minify: true, write: false, format: 'iife', target: 'es2019' }).outputFiles[0].text;
const supa = read('node_modules/@supabase/supabase-js/dist/umd/supabase.js', 'utf8').replace(/\/\/# sourceMappingURL.*$/m, '');
const parts = ['runtime', 'live', 'core', 'site'].map((f) => [f, read(`src/js/${f}.js`, 'utf8')]);
const shared = min(parts.map((p) => p[1]).join('\n'));
const sharedFr = {};
for (const [folder, vous] of VOICES) { sayVous(vous); sharedFr[folder] = min(frenchHead() + parts.map((p) => frenchCode(p[1], p[0])).join('\n'), true, vous); }
// Box pictures go in a sheet of their own that loads last, so a page's own rules never win over them
const BOX = /^\.sb-(?:art|side)-(?!name|rank|fill|has)[a-z0-9-]+\s*\{\s*background-[^}]*\}\s*$/gm;
let boxes = '';
const noBoxes = (code) => code.replace(BOX, (m) => { boxes += m.trim() + '\n'; return ''; });
const pageCss = {};
const css = minCss(noBoxes(read('src/site.css', 'utf8')));
for (const f of readdirSync('src/pages').filter((n) => n.endsWith('.css'))) pageCss[f.slice(0, -4)] = minCss(noBoxes(read('src/pages/' + f, 'utf8')));
// With no box pictures, every game gets its drawn box
boxes = boxPictures ? minCss(boxes) : '';
writeFileSync(out + '/boxes.css', boxes);
const config = read(configFile, 'utf8');
writeFileSync(out + '/js/vendor.js', vendor + '\n' + supa);
writeFileSync(out + '/js/site.js', shared);
for (const [folder] of VOICES) { mkdirSync(`${out}/js/${folder}`); writeFileSync(`${out}/js/${folder}/site.js`, sharedFr[folder]); }
writeFileSync(out + '/site.css', css);

// Runs before anything shows: the language you chose, or else the browser's. Both languages live at the same address.
// In French, BG_JS is the copy to load: "tu" once you have joined and are signed in, "vous" until then
const about = 'Rank the board games you play, find your next one, and meet other players.';
const pickLanguage = (title, text) => `(function(d){var c='';try{c=localStorage.getItem('bg_lang')}catch(e){}var fr=c?c==='fr':/^fr/i.test(navigator.language||'');window.BG_LANG=fr?'fr':'en';if(!fr)return;var w=null;try{w=JSON.parse(localStorage.getItem('bg_who'))}catch(e){}window.BG_JS=w&&w.member?'fr':'fr-vous';d.documentElement.lang='fr';d.title=${JSON.stringify(title)};d.querySelector('meta[name=description]').content=${JSON.stringify(text)}})(document)`;
const v = { vendor: stamp(vendor + supa), site: stamp(shared), siteFr: Object.fromEntries(VOICES.map(([f]) => [f, stamp(sharedFr[f])])), css: stamp(css), boxes: stamp(boxes) };
writeFileSync(out + '/config.js', config);
if (app) {
  writeFileSync(out + '/js/app.js', buildSync({ entryPoints: ['src/app/app.js'], bundle: true, minify: true, write: false, format: 'iife', target: 'es2020' }).outputFiles[0].text);
  writeFileSync(out + '/app.css', minCss(read('src/app/app.css', 'utf8')));
  mkdirSync(out + '/fonts');
  for (const f of ['fraunces-latin-wght-normal', 'fraunces-latin-wght-italic', 'fraunces-latin-ext-wght-normal', 'inter-latin-wght-normal', 'inter-latin-ext-wght-normal', 'nunito-latin-wght-normal']) cpSync(`node_modules/@fontsource-variable/${f.split('-')[0]}/files/${f}.woff2`, `${out}/fonts/${f}.woff2`);
} else writeFileSync(out + '/.nojekyll', '');

// The tab bar and the opening logo are part of the app's pages themselves, so they are there before anything else has loaded
const TABS = [
  ['index', 'Home', 'Accueil', '<path d="M4 11l8-7 8 7v8.500a.5.500 0 0 1-.5.500H15v-6H9v6H4.500a.5.500 0 0 1-.5-.5z"/>'],
  ['explore', 'Explore', 'Explorer', '<circle cx="11" cy="11" r="6.500"/><path d="M20 20l-4.300-4.300"/>'],
  ['community', 'Community', 'Communauté', '<path d="M12 21s7-7.500 7-12a7 7 0 1 0-14 0c0 4.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.600"/>'],
  ['collection', 'Shelf', 'Étagère', '<rect x="6" y="3.500" width="13" height="5.500" rx="1.200"/><rect x="3" y="9" width="15" height="5.500" rx="1.200"/><rect x="4.500" y="14.500" width="16.500" height="6" rx="1.200"/>'],
  ['profile', 'Profile', 'Profil', ''],
];
const MEEPLE = /<path d="(M46 43[^"]*)"/.exec(read('src/partials/nav.html', 'utf8'))[1];
const UNDER = { game: 'explore', guides: 'explore', rankings: 'profile', player: 'community', store: 'explore' };   // pages without a tab of their own
const both = (en, fr) => `<span lang="en">${en}</span><span lang="fr">${fr}</span>`;
const tabBar = (name) => `<nav id="app-tabs" aria-label="Boardgamr">${TABS.map(([page, en, fr, d]) => `<a href="${page}.html"${(UNDER[name] || name) === page ? ` aria-current="${name === page ? 'page' : 'true'}"` : ''}>${d ? `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>` : `<svg class="app-meeple" width="26" height="26" viewBox="-5 -3 143 144" aria-hidden="true"><path d="${MEEPLE}"/></svg>`}${both(en, fr)}</a>`).join('')}</nav>`;
const opening = `<div id="app-open" role="img" aria-label="Boardgamr">${/<svg class="bg-logo"[\s\S]*?<\/svg>/.exec(read('src/partials/nav.html', 'utf8'))[0].replace(/\s+/g, ' ')}</div><script>try{if(sessionStorage.getItem('app_open'))document.getElementById('app-open').remove();sessionStorage.setItem('app_open','1')}catch(e){document.getElementById('app-open').remove()}</script>`;

for (const f of readdirSync('src/pages').filter((n) => n.endsWith('.html'))) {
  const name = f.slice(0, -5);
  const src = read(`src/pages/${f}`, 'utf8');
  const title = /<!-- title: (.*?) -->/.exec(src)[1];
  const code = read(`src/js/pages/${name}.js`, 'utf8');
  const page = min(`(()=>{${code}\n${compile(src, f)}\nstart(Page,View);})();`);
  const fr = {};
  for (const [folder, vous] of VOICES) {
    sayVous(vous);
    const pageFr = min(`(()=>{${frenchCode(code, name)}\n${compile(src, f, true)}\nstart(Page,View);})();`, true, vous);
    writeFileSync(`${out}/js/${folder}/${name}.js`, pageFr);
    fr[folder] = [`${folder}/site.js?${v.siteFr[folder]}`, `${folder}/${name}.js?${stamp(pageFr)}`];
  }
  writeFileSync(`${out}/js/${name}.js`, page);
  sayVous(true);   // the page's title and description are the same for everyone
  const own = pageCss[name] || '';
  const fonts = app ? '' : `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,500;0,600;0,700;1,500&family=Inter:wght@400;500;600;700&family=Nunito:wght@900&display=swap">
`;
  writeFileSync(`${out}/${name}.html`, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1${app ? ', viewport-fit=cover' : ''}">
<title>${title}</title>
<meta name="description" content="${about}">
<script>${pickLanguage(french(title, f, []) || title, french(about, f, []) || about)}</script>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#FBF1EC">
<link rel="icon" href="icon.svg" type="image/svg+xml">
${fonts}<link rel="stylesheet" href="site.css?${v.css}">
<style>${own}</style>
<link rel="stylesheet" href="boxes.css?${v.boxes}">${app ? '\n<link rel="stylesheet" href="app.css">' : ''}
</head>
<body>
${app ? opening + tabBar(name) + '\n<div id="app"></div>' : `<div id="app"><p style="padding:40px 24px;font-family:sans-serif;color:#5C5566"><script>document.write(window.BG_LANG==='fr'?'Chargement de Boardgamr\u2026':'Loading Boardgamr\u2026')</script></p></div>`}
<noscript><p style="padding:0 24px;font-family:sans-serif">Boardgamr needs JavaScript to run. <span lang="fr">Boardgamr a besoin de JavaScript pour fonctionner.</span></p></noscript>
<script src="config.js"></script>
<script src="js/vendor.js?${v.vendor}"></script>
<script>(window.BG_LANG==='fr'?${JSON.stringify(fr)}[window.BG_JS]:['site.js?${v.site}','${name}.js?${stamp(page)}'])${app ? ".concat('app.js')" : ''}.forEach(function(u){var s=document.createElement('script');s.src='js/'+u;s.async=false;document.body.appendChild(s)})</script>
</body>
</html>
`);
}
console.log('Built ' + readdirSync(out).filter((n) => n.endsWith('.html')).length + ' pages into ' + out + '/');
if (missing.size) console.log(missing.size + ' pieces of text have no French yet, so they show in English. Add them to src/fr/words.json:\n' + [...missing].map(([t, at]) => '  ' + JSON.stringify(t) + '  (' + at + ')').join('\n'));
