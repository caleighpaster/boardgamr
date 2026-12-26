// BG: accounts and shared data. Pages read BG.world and never talk to the database themselves.
//  - Your own data is kept in this browser and copied to your account (BG.push).
//  - Things other people see are sent one by one from a queue that survives closing the page (BG.send).
//  - BG.pull fetches everything you are allowed to see.
const BG = (() => {
  const cfg = window.BOARDGAMR || {};
  const on = !!(cfg.supabaseUrl && cfg.supabaseKey);
  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } };
  const write = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const nothing = () => ({
    me: null, players: [], hidden: [], houseFollowers: 0, ratings: {}, facets: {}, week: {}, events: [], threads: [], comments: [], likes: {}, liked: [], plays: [], tagged: [], guides: [], updates: [],
    friends: [], asksIn: [], asksOut: [], follows: [], blocked: [], referrals: [], messages: [],
  });
  const who = read('bg_who', {});
  const B = {
    app: !!cfg.app, share: null,   // the iPhone app: src/app/app.js fills in share
    on, google: !!cfg.google, uid: on ? who.uid || '' : '', email: on ? who.email || '' : '', member: on && !!who.member, ready: !on,
    world: Object.assign(nothing(), on ? read('bg_world', {}) : {}), page: null, errors: [], read, write,
  };
  let sb = null;
  let timer = null;
  let busy = false;
  let pushing = false;

  // ───────── small helpers ─────────
  B.id = (letter) => letter + Date.now() + String(Math.floor(1000 + Math.random() * 9000));
  B.ago = (at) => {
    const m = Math.max(0, Math.round((Date.now() - at) / 60000));
    if (m < 2) return 'Just now';
    if (m < 60) return m + 'm';
    if (m < 60 * 24) return Math.round(m / 60) + 'h';
    if (m < 60 * 24 * 7) return Math.round(m / 1440) + 'd';
    return new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };
  B.day = (at) => { const d = new Date(at); const two = (n) => ('0' + n).slice(-2); return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); };
  B.toast = (text) => {
    let el = document.getElementById('bg-toast');
    if (!el) { el = document.createElement('div'); el.id = 'bg-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = text;
    el.className = 'is-on';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.className = ''; }, 6000);
  };
  const words = {
    too_fast: 'That is a lot at once. Wait a moment, then try again.', not_friends: 'You can only message friends.', not_going: 'Choose Going to write in this group chat.',
    not_found: 'That is no longer there.', signed_out: 'You are signed out. Sign in and try again.', one_a_day: 'You can send one update a day.', not_expert: 'Only experts can send updates.', not_team: 'Only the Boardgamr team can post as Boardgamr.', three_a_day: 'Boardgamr can send three updates a day.',
    name_taken: 'That display name is not available. Choose another one.', players_name_key: 'That display name is not available. Choose another one.', bad_name: 'That display name does not work. Choose another one.', too_big: 'That is too large to save.',
  };
  const say = (e) => { const m = String((e && e.message) || ''); const k = Object.keys(words).find((x) => m.indexOf(x) >= 0); return k ? words[k] : ''; };
  const offline = (e) => !e.code && (!e.status || e.status >= 500) && /fetch|network|load failed|timeout/i.test(String(e.message));
  const redraw = () => { if (B.page && B.page._sbAlive !== false) B.page.forceUpdate(); };
  const keepWho = () => write('bg_who', B.uid ? { uid: B.uid, email: B.email, member: B.member } : null);
  const keepWorld = () => { const w = Object.assign({}, B.world, { state: null }); w.guides = w.guides.map((g) => Object.assign({}, g, { photo: '' })); write('bg_world', w); };
  const call = async (fn, args) => {
    const r = await sb.rpc(fn, args || {});
    if (r.error) throw Object.assign(new Error(r.error.message || 'failed'), { code: r.error.code, status: r.status });
    return r.data;
  };
  B.call = call;
  // the Boardgamr team can switch to posting as Boardgamr. Remembered in this browser only
  B.isHouse = () => !!(B.world.me && B.world.me.team) && read('bg_house', false) === true;
  B.setHouse = (v) => { write('bg_house', v ? true : null); redraw(); };

  // ───────── the queue: each change to shared things ─────────
  // what a change does to the page right away, before the database has answered
  const now = {
    bg_message: (w, a, x) => { w.messages = w.messages.filter((m) => m.id !== a.p_id).concat([{ id: a.p_id, chat: a.p_chat, by: B.uid, name: '', text: a.p_body, at: x.at }]); },
    bg_friend: (w, a) => {
      if (!a.p_on) { w.friends = w.friends.filter((i) => i !== a.p_id); w.asksOut = w.asksOut.filter((i) => i !== a.p_id); w.asksIn = w.asksIn.filter((i) => i !== a.p_id); return; }
      if (w.asksIn.indexOf(a.p_id) >= 0) { now.bg_friend_accept(w, a); return; }
      if (w.asksOut.indexOf(a.p_id) < 0) w.asksOut = w.asksOut.concat([a.p_id]);
    },
    bg_friend_accept: (w, a) => { w.asksIn = w.asksIn.filter((i) => i !== a.p_id); if (w.friends.indexOf(a.p_id) < 0) w.friends = w.friends.concat([a.p_id]); },
    bg_follow: (w, a) => { w.follows = w.follows.filter((i) => i !== a.p_expert).concat(a.p_on ? [a.p_expert] : []); },
    bg_event_save: (w, a) => { const e = a.p; w.events = w.events.filter((y) => y.id !== e.id).concat([Object.assign({ host: B.uid, hostName: '', mine: 'going', going: 0, interested: 0, who: [] }, e)]); },
    bg_event_delete: (w, a) => { w.events = w.events.filter((e) => e.id !== a.p_id); },
    bg_event_answer: (w, a) => { w.events = w.events.map((e) => (e.id === a.p_id ? Object.assign({}, e, { mine: a.p_answer || null }) : e)); },
    bg_thread_save: (w, a, x) => { w.threads = [{ id: a.p_id, by: B.uid, name: '', color: '', title: a.p_title, text: a.p_body, at: x.at }].concat(w.threads.filter((t) => t.id !== a.p_id)); },
    bg_thread_delete: (w, a) => { w.threads = w.threads.filter((t) => t.id !== a.p_id); },
    bg_comment_save: (w, a, x) => { w.comments = w.comments.filter((c) => c.id !== a.p_id).concat([{ id: a.p_id, key: a.p_key, by: B.uid, name: '', color: '', text: a.p_body, at: x.at }]); },
    bg_comment_delete: (w, a) => { w.comments = w.comments.filter((c) => c.id !== a.p_id); },
    bg_play_untag: (w, a) => { w.tagged = (w.tagged || []).filter((p) => p.id !== a.p_id); },
    bg_like: (w, a) => { w.liked = w.liked.filter((k) => k !== a.p_key).concat(a.p_on ? [a.p_key] : []); },
    bg_guide_save: (w, a, x) => { w.guides = [Object.assign({ by: a.p.house ? 'scoreboard' : B.uid, name: '', color: '', at: x.at }, a.p)].concat(w.guides.filter((g) => g.id !== a.p.id)); },
    bg_guide_delete: (w, a) => { w.guides = w.guides.filter((g) => g.id !== a.p_id); },
    bg_update_post: (w, a, x) => { w.updates = [{ id: a.p_id, by: a.p_house ? 'scoreboard' : B.uid, text: a.p_body, at: x.at }].concat(w.updates.filter((u) => u.id !== a.p_id)); },
    bg_update_delete: (w, a) => { w.updates = w.updates.filter((u) => u.id !== a.p_id); },
    bg_block: (w, a, x) => {
      if (!a.p_on) { w.blocked = w.blocked.filter((p) => p.id !== a.p_id); return; }
      const not = (k) => (y) => y[k] !== a.p_id;
      w.blocked = w.blocked.concat([{ id: a.p_id, name: x.name || 'Player' }]);
      w.players = w.players.filter(not('id'));
      ['friends', 'asksIn', 'asksOut', 'follows'].forEach((k) => { w[k] = w[k].filter((i) => i !== a.p_id); });
      ['threads', 'comments', 'plays', 'tagged', 'guides', 'updates'].forEach((k) => { w[k] = (w[k] || []).filter(not('by')); });
      w.messages = w.messages.filter((m) => m.by !== a.p_id && m.chat !== 'pm-' + a.p_id);
      w.events = w.events.filter(not('host'));
    },
  };
  const apply = (w, op) => { if (now[op.fn]) now[op.fn](w, op.args, op); };
  const queue = () => read('bg_queue', []);

  B.send = (fn, args, extra) => {
    const op = Object.assign({ n: B.id('q'), at: Date.now(), uid: B.uid, fn, args }, extra || {});
    B.world = Object.assign({}, B.world);
    apply(B.world, op);
    if (!write('bg_queue', queue().concat([op]))) { B.toast('Your browser has no room left to save that.'); return; }
    keepWorld();
    redraw();
    work();
  };

  const work = async () => {
    if (busy || !sb || !B.ready || !B.uid) return;
    if (pushing) { setTimeout(work, 400); return; }
    busy = true;
    let sent = false;
    try {
      // your profile has to exist before anything can point to it
      if (read('bg_dirty', 0) && !(await B.push())) return;
      for (let op = queue()[0]; op; op = queue()[0]) {
        if (op.uid === B.uid) {
          try { await call(op.fn, op.args); sent = true; } catch (e) {
            if (offline(e)) { B.toast('You seem to be offline. This will be sent when you are back.'); setTimeout(work, 15000); return; }
            B.toast(say(e) || 'That could not be saved. Please try again.');
            B.note('save ' + op.fn + ': ' + e.message);
            sent = true;
          }
        }
        write('bg_queue', queue().filter((x) => x.n !== op.n));
      }
    } finally { busy = false; }
    if (sent) B.pull();
  };

  // ───────── your own data ─────────
  const union = (a, b) => (a || []).concat((b || []).filter((x) => (a || []).indexOf(x) < 0));
  const byId = (a, b) => (a || []).concat((b || []).filter((x) => !(a || []).some((y) => y.id === x.id)));
  const most = (a, b) => { const o = Object.assign({}, b || {}); Object.keys(a || {}).forEach((k) => { o[k] = Math.max(o[k] || 0, a[k] || 0); }); return o; };
  // the same account changed in two places: keep everything from both
  B.merge = (mine, theirs) => Object.assign({}, theirs, mine, {
    ranked: (mine.ranked || []).concat((theirs.ranked || []).filter((r) => !(mine.ranked || []).some((x) => x.name === r.name))).sort((a, b) => b.stars - a.stars),
    log: byId(mine.log, theirs.log), lists: byId(mine.lists, theirs.lists), customs: byId(mine.customs, theirs.customs), wins: most(mine.wins, theirs.wins), plays: most(mine.plays, theirs.plays),
    owned: union(mine.owned, theirs.owned), wishlist: union(mine.wishlist, theirs.wishlist), adv: Object.assign({}, theirs.adv, mine.adv), extra: Object.assign({}, theirs.extra, mine.extra), okPlays: Object.assign({}, theirs.okPlays, mine.okPlays), merged: Object.assign({}, theirs.merged, mine.merged),
    palAt: Object.assign({}, theirs.palAt, mine.palAt), askAt: Object.assign({}, theirs.askAt, mine.askAt),
  });
  const SHARED = ['events', 'threads', 'comments', 'guides', 'chats', 'friendAsk', 'following', 'rsvps', 'interest', 'older', 'referrals'];
  const PLACE = ['intent', 'page', 'person', 'guide'];
  B.strip = (s) => { const o = Object.assign({}, s); SHARED.forEach((k) => { delete o[k]; }); return o; };
  const local = () => read('sb_state_v2', {});
  const take = (state, rev) => {
    const cart = local().cart || {};
    const next = Object.assign({}, state, { rev: (local().rev || 0) + 1, guest: false, uid: B.uid });
    PLACE.forEach((k) => { if (local()[k]) next[k] = local()[k]; });
    if (Object.keys(cart).length) next.cart = Object.assign({}, state.cart || {}, cart);
    write('sb_state_v2', next);
    write('bg_rev', rev);
    if (B.page) B.page.setState({ db: null });
  };

  B.push = async () => {
    if (!sb || !B.uid || !B.member || pushing || !B.page) return false;
    pushing = true;
    try {
      for (let n = 0; n < 3; n++) {
        const mark = read('bg_dirty', 0);
        const state = B.strip(local());
        PLACE.concat(['uid', 'newLevel']).forEach((k) => { delete state[k]; });
        const r = await call('bg_save', { p_state: state, p_card: B.page.sbPublicCard(), p_rev: read('bg_rev', 0), p_from: read('bg_from', '') || '' });
        if (r.conflict) { take(B.merge(state, r.state || {}), r.rev); write('bg_dirty', mark || Date.now()); continue; }
        write('bg_rev', r.rev);
        write('bg_from', null);
        if (read('bg_dirty', 0) === mark) { write('bg_dirty', null); return true; }
      }
      return true;
    } catch (e) {
      if (/name_taken|bad_name|players_name_key/.test(e.message) && !B.world.me) { B.member = false; keepWho(); if (B.page.sbAskName) B.page.sbAskName(say(e)); }
      else if (/name_taken|bad_name|players_name_key/.test(e.message)) {
        const s = local();
        write('sb_state_v2', Object.assign({}, s, { rev: (s.rev || 0) + 1, profile: Object.assign({}, s.profile, { name: B.world.me.name }) }));
        B.page.setState({ db: null });
        B.toast(say(e));
        setTimeout(later, 50);
      } else if (offline(e)) setTimeout(work, 15000);
      else { B.toast(say(e) || 'Your changes could not be saved to your account.'); B.note('push: ' + e.message); }
      return false;
    } finally { pushing = false; }
  };
  const later = () => { clearTimeout(timer); timer = setTimeout(work, 700); };

  // called by every page after it saves: sends what other people should see
  B.saved = (page, was, next, patch) => {
    if (!on || !B.uid) return;
    if (patch.guest === true) { B.signOut(); return; }
    if (patch.guest === false) { B.member = true; keepWho(); }
    // first, so that a brand-new profile is saved before anything that points to it
    if (Object.keys(patch).some((k) => SHARED.concat(PLACE, ['newLevel', 'cart', 'uid']).indexOf(k) < 0)) { write('bg_dirty', Date.now()); later(); }
    const changed = (k, f) => { if (!(k in patch)) return; const a = was[k] || {}; const b = next[k] || {}; Object.keys(Object.assign({}, a, b)).forEach((i) => { if (!!a[i] !== !!b[i] || (typeof b[i] === 'string' && a[i] !== b[i])) f(i, b[i]); }); };
    const listed = (k, add, del) => { if (!(k in patch)) return; const a = was[k] || []; const b = next[k] || []; b.filter((x) => !a.some((y) => y.id === x.id)).forEach(add); a.filter((x) => !b.some((y) => y.id === x.id)).forEach(del); };
    changed('friendAsk', (i, v) => B.send('bg_friend', { p_id: i, p_on: !!v }));
    changed('requestDone', (i, v) => { if (v === 'accepted') B.send('bg_friend_accept', { p_id: i }); });
    changed('following', (i, v) => B.send('bg_follow', { p_expert: i, p_on: !!v }));
    const fresh = [];
    listed('events', (e) => { fresh.push(e.id); B.send('bg_event_save', { p: { id: e.id, title: e.title, scope: e.scope, vis: e.vis, date: e.date || '', time: e.time, place: e.place, price: e.price || 'Free', invited: e.invite || [] } }); }, (e) => B.send('bg_event_delete', { p_id: e.id }));
    if ('rsvps' in patch || 'interest' in patch) {
      const answer = (o, i) => ((o.rsvps || {})[i] ? 'going' : (o.interest || {})[i] ? 'interested' : '');
      Object.keys(Object.assign({}, was.rsvps, was.interest, next.rsvps, next.interest)).forEach((i) => { if (fresh.indexOf(i) < 0 && answer(was, i) !== answer(next, i)) B.send('bg_event_answer', { p_id: i, p_answer: answer(next, i) }); });
    }
    listed('threads', (t) => B.send('bg_thread_save', { p_id: t.id, p_title: t.title, p_body: t.text }), (t) => B.send('bg_thread_delete', { p_id: t.id }));
    if ('comments' in patch) {
      Object.keys(Object.assign({}, was.comments, next.comments)).forEach((k) => {
        const a = (was.comments || {})[k] || [];
        const b = (next.comments || {})[k] || [];
        b.filter((x) => !a.some((y) => y.id === x.id)).forEach((c) => B.send('bg_comment_save', { p_id: c.id, p_key: k, p_body: c.text }));
        a.filter((x) => !b.some((y) => y.id === x.id)).forEach((c) => B.send('bg_comment_delete', { p_id: c.id }));
      });
    }
    listed('guides', (g) => B.send('bg_guide_save', { p: { id: g.id, pole: g.pole, title: g.title, intro: g.intro, photo: g.photo || '', picks: g.picks } }), (g) => B.send('bg_guide_delete', { p_id: g.id }));
    if ('chats' in patch) Object.keys(patch.chats).forEach((k) => { patch.chats[k].slice(((was.chats || {})[k] || []).length).forEach((l) => B.send('bg_message', { p_id: B.id('m'), p_chat: k, p_body: l.text })); });
    if ('log' in patch) {
      const a = was.log || [];
      const b = next.log || [];
      b.forEach((p) => { const old = a.find((x) => x.id === p.id); const facts = (x) => JSON.stringify([x.vis, x.review, x.winner, x.when, x.players, x.scores, x.teamScore]); if (!old || facts(old) !== facts(p)) B.send('bg_play_save', { p: page.sbPublicPlay(p, next) }); });
      a.filter((x) => !b.some((y) => y.id === x.id)).forEach((p) => B.send('bg_play_delete', { p_id: p.id }));
    }
  };

  // ───────── everyone else's data ─────────
  B.pull = async () => {
    if (!sb || B.pulling) return;
    B.pulling = true;
    try {
      const w = await call('bg_world', { p_rev: B.member ? read('bg_rev', -1) : -1 });
      if (B.uid && !w.me && w.signedIn && B.member && !read('bg_dirty', 0)) { B.member = false; keepWho(); }   // the account was deleted somewhere else
      if (w.me && !B.member) { B.member = true; keepWho(); }
      if (w.me && w.state) {
        if (read('bg_dirty', 0) && local().uid === B.uid) { take(B.merge(B.strip(local()), w.state), w.me.rev); later(); } else take(w.state, w.me.rev);
      }
      const next = Object.assign(nothing(), w);
      delete next.state;
      queue().filter((op) => op.uid === B.uid).forEach((op) => apply(next, op));
      B.world = next;
      B.failed = false;
      keepWorld();
      redraw();
      return w;
    } catch (e) { B.failed = true; if (!offline(e)) B.note('load: ' + e.message); redraw(); return null; } finally { B.pulling = false; }
  };

  // ───────── language ─────────
  // The page picks its language before it loads (see build.mjs). The choice is kept in this browser, and in your profile for emails and other devices
  B.lang = window.BG_LANG === 'fr' ? 'fr' : 'en';
  B.setLang = (l, quiet) => { try { localStorage.setItem('bg_lang', l); if (!quiet && !B.uid) write('bg_lang_new', true); return localStorage.getItem('bg_lang') === l; } catch (e) { return false; } };
  // Signed in: the language in your profile, unless you have just picked another one here
  const matchLang = (user) => {
    const p = local().profile;
    if (!B.world.me || !p) return;
    const picked = read('bg_lang_new', false);
    write('bg_lang_new', null);
    if (p.lang && p.lang !== B.lang && !picked && B.setLang(p.lang, true)) { location.reload(); return; }
    if (p.lang !== B.lang && (p.lang || B.lang === 'fr')) { write('sb_state_v2', Object.assign({}, local(), { profile: Object.assign({}, p, { lang: B.lang }) })); write('bg_dirty', Date.now()); if (B.page) B.page.setState({ db: null }); later(); }
    if (((user.user_metadata || {}).lang || 'en') !== B.lang) sb.auth.updateUser({ data: { lang: B.lang } }).catch(() => {});   // the sign-in email reads this
  };

  // ───────── signing in ─────────
  const enter = async (session) => {
    const uid = session ? session.user.id : '';
    if (uid !== B.uid || !uid) {
      if (B.uid && uid !== B.uid) { ['sb_state_v2', 'bg_rev', 'bg_dirty', 'bg_world', 'bg_queue', 'bg_house'].forEach((k) => write(k, null)); B.world = nothing(); if (B.page) B.page.setState({ db: null }); }
      B.member = false;
    }
    B.uid = uid;
    B.email = session ? session.user.email || '' : '';
    keepWho();
    B.ready = true;
    const w = await B.pull();
    if (uid && w && !w.me && B.page && B.page.sbWelcome) B.page.sbWelcome();
    if (uid && w) matchLang(session.user);
    know();
    work();
    return w;
  };
  const back = () => cfg.site || location.origin + location.pathname;
  B.site = () => cfg.site || location.origin + location.pathname.replace(/[^/]*$/, '');   // the website's address, also from inside the app
  // Remember me. On: you stay signed in here, and the sign-in form knows you after you sign out.
  // Off: closing the browser signs you out, which a cookie that ends with the browser tells us.
  const MARK = 'bg_open=1';
  const mark = () => { if (B.app) sessionStorage.setItem('bg_open', '1'); else document.cookie = MARK + ';path=/;SameSite=Lax'; };   // the app has no cookies
  const marked = () => (B.app ? !!sessionStorage.getItem('bg_open') : document.cookie.indexOf(MARK) >= 0);
  B.remember = (yes) => { write('bg_forget', yes ? null : true); if (yes) return; write('bg_last', null); mark(); };
  const know = () => { if (B.uid && B.world.me && !read('bg_forget', false)) { const now = { email: B.email, name: B.world.me.name }; const was = read('bg_last', null); if (!was || was.email !== now.email || was.name !== now.name) write('bg_last', now); } };
  B.sendCode = async (email) => { const r = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: back(), shouldCreateUser: true, data: { lang: B.lang } } }); return r.error ? (r.error.status === 429 ? 'Too many emails were sent. Wait a few minutes, then try again.' : /not authorized/i.test(r.error.message) ? 'Sign-in emails are not set up for this address yet.' : 'The email could not be sent. Check the address and try again.') : ''; };
  B.verify = async (email, token) => { const r = await sb.auth.verifyOtp({ email, token, type: 'email' }); if (r.error) return 'That code did not work. Check it, or ask for a new one.'; await enter(r.data.session); return ''; };
  B.withGoogle = () => sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: back() } });
  const wipe = () => ['sb_state_v2', 'bg_rev', 'bg_dirty', 'bg_world', 'bg_queue', 'bg_who', 'bg_house'].forEach((k) => write(k, null));
  B.signOut = async () => {
    if (B.leaving) return;
    B.leaving = true;
    try { await work(); await sb.auth.signOut({ scope: 'local' }); } catch (e) { /* signed out here either way */ }
    know();
    wipe();
    location.href = 'index.html';
  };
  B.deleteAccount = async () => { try { await call('bg_delete_me'); } catch (e) { return say(e) || 'Your account could not be deleted. Please try again.'; } write('bg_queue', null); write('bg_dirty', null); write('bg_forget', true); write('bg_last', null); B.member = false; B.signOut(); return ''; };

  // ───────── bug reports ─────────
  B.note = (text) => { B.errors = B.errors.concat([new Date().toISOString().slice(11, 19) + ' ' + String(text).slice(0, 300)]).slice(-8); };
  window.addEventListener('error', (e) => B.note((e.message || 'error') + ' @ ' + String(e.filename || '').split('/').pop() + ':' + e.lineno));
  window.addEventListener('unhandledrejection', (e) => B.note('promise: ' + ((e.reason && e.reason.message) || e.reason)));

  B.boot = async (page) => {
    B.page = page;
    const from = /[?&]from=([\w-]{1,60})/.exec(location.search);
    if (from && !B.uid) write('bg_from', from[1]);
    if (!on) return;
    sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' } });
    if (read('bg_forget', false) && !marked()) {
      if (/access_token=/.test(location.hash)) mark();
      else { try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { /* gone either way */ } wipe(); write('bg_forget', null); }
    }
    const r = await sb.auth.getSession();
    if (/access_token=|error_description=/.test(location.hash)) {
      if (/error_description=/.test(location.hash)) B.toast('That sign-in link has expired or was already used. Ask for a new one.');
      history.replaceState(null, '', location.pathname + location.search);
    }
    await enter(r.data ? r.data.session : null);
    sb.auth.onAuthStateChange((ev, s) => { if (ev === 'SIGNED_OUT' && B.uid && !B.leaving) setTimeout(() => enter(null), 0); });
    // look for news every 20 seconds, or every 5 while a chat is open
    let beat = 0;
    setInterval(() => { beat += 1; if (queue().length || read('bg_dirty', 0)) work(); if (document.visibilityState === 'visible' && (beat % 4 === 0 || (B.page && B.page.state && B.page.state.msg))) B.pull(); }, 5000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { B.pull(); work(); } });
    window.addEventListener('online', work);
  };
  return B;
})();
