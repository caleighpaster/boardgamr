class Page extends Site {


  // keep the map filling its frame while it is dragged or zoomed
  mtlClamp(x, y, z) {
    const w = this._mtlW || 760;
    const h = this._mtlH || 620;
    const fit = (v, size, half) => (half * 2 >= size ? size / 2 : Math.max(half, Math.min(size - half, v)));
    return { x: fit(x, 990, w / 2 / z), y: fit(y, 658, h / 2 / z) };
  }

  mtlMap(shown, selId) {
    const S = this.state || {};
    const zooms = [1, 2, 4];
    const lvl = S.mapLvl || 0;
    const z = zooms[lvl];
    const at = this.mtlClamp(S.mapX === undefined ? 545 : S.mapX, S.mapY === undefined ? 330 : S.mapY, z);
    const px = (n) => n + 'px';
    const tile = (cls, x, y, w, h) => ({ cls, left: px(x), top: px(y), w: px(w), h: px(h) });
    const tiles = z === 4
      ? [0, 1].reduce((l, r) => l.concat([0, 1, 2].map((c) => tile('mtl-z4' + r + c, c * 1320, r * 1316, 1320, 1316))), [])
      : [tile('mtl-z' + z, 0, 0, 990 * z, 658 * z)];
    const zoom = (n) => { const l = Math.max(0, Math.min(2, n)); this.setState({ mapLvl: l, mapX: at.x, mapY: at.y }); };
    const size = z === 1 ? 26 : 32;
    const cur = shown.find((v) => v.id === selId);
    return {
      shift: 'translate(' + px(-at.x * z) + ',' + px(-at.y * z) + ')',
      tiles,
      pins: shown.map((v) => {
        const look = this.mtlLook(v.kind);
        const on = v.id === selId;
        const w = on ? size * 1.3 : size;
        return {
          name: v.name, aria: v.name + ', ' + look.label + ', ' + v.area, left: px(v.x * z + v.dx), top: px(v.y * z),
          w: px(w), h: px(w * 1.4), flag: look.flag, base: look.base, line: look.ink, flip: v.flip ? 'scaleX(-1)' : 'none',
          z: on ? 800 : Math.round(v.y),
          pick: () => { if (this._mtlMoved) return; this.setState({ venueId: v.id, mapLvl: 2, mapX: v.x, mapY: v.y }); },
        };
      }),
      labels: cur ? [{ name: cur.name, left: px(cur.x * z + cur.dx), top: px(cur.y * z - size * 1.82 - 6) }] : [],
      down: (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        this._mtlScale = r.width / (e.currentTarget.offsetWidth || r.width) || 1;
        this._mtlW = e.currentTarget.offsetWidth; this._mtlH = e.currentTarget.offsetHeight;
        this._mtlMoved = false;
        const start = this.mtlClamp(at.x, at.y, z);
        this._mtlDrag = { px: e.clientX, py: e.clientY, x: start.x, y: start.y, z };
      },
      move: (e) => {
        const d = this._mtlDrag;
        if (!d) return;
        const dx = (e.clientX - d.px) / this._mtlScale;
        const dy = (e.clientY - d.py) / this._mtlScale;
        if (!this._mtlMoved && Math.abs(dx) + Math.abs(dy) < 6) return;
        this._mtlMoved = true;
        const to = this.mtlClamp(d.x - dx / d.z, d.y - dy / d.z, d.z);
        this.setState({ mapX: to.x, mapY: to.y });
      },
      up: () => { this._mtlDrag = null; if (this._mtlMoved) setTimeout(() => { this._mtlMoved = false; }, 60); },
      zoomIn: () => zoom(lvl + 1), zoomOut: () => zoom(lvl - 1),
      reset: () => this.setState({ mapLvl: 0, mapX: 545, mapY: 330 }),
      inInk: lvl === 2 ? '#B9B2AB' : '#262033', outInk: lvl === 0 ? '#B9B2AB' : '#262033',
      hasNotice: false, notice: '',
    };
  }

  // ───────── Blog tab: the expert guides. Forum tab: discussions anyone with an account can post in ─────────
  // Your discussions are in db.threads, and replies in db.comments under 'thread-' + id.
  sbBlog(db, tab) {
    const S = this.state || {};
    const guest = !!db.isGuest;
    const poles = [];
    this.sbAxes().forEach((ax) => { poles.push(ax.a, ax.b); });
    const guides = (db.guides || []).map((g) => Object.assign({}, g, { mine: true })).concat(this.sbGuidePosts()).map((p) => {
      const x = p.mine ? { name: 'You', initials: 'Me', color: this.sbYou() } : this.sbAuthor(p);
      const o = p.types ? { plural: 'everyone', bg: '#F6E9DC', text: '#262033' } : poles.find((e) => e.key === p.pole) || poles[0];
      return {
        title: p.title, teaser: p.intro.split('\n')[0], when: p.when, author: x.name, initials: x.initials, avatar: x.color, bg: o.bg, text: o.text, forLabel: 'For ' + o.plural,
        photo: p.photo || '', hasPhoto: !!p.photo, meeples: p.types ? this.sbAxes().map((ax) => ({ color: ax.a.color })) : [],
        covers: (p.photo ? [] : p.picks.slice(0, 3)).map((k) => Object.assign({ short: k[0].split(':')[0] }, this.sbCover(this.sbGame(k[0])))),
        open: () => this.sbSave(this.sbLoad(), { guide: { id: p.id, from: 'community' } }),
      };
    });

    const you = this.sbYou();
    const mine = (db.threads || []).map((p) => Object.assign({}, p, { mine: true }));
    const threads = mine.concat(BG.world.threads.filter((t) => t.by !== BG.uid)).sort((a, b) => (b.at || Date.now()) - (a.at || Date.now())).map((p) => {
      const talk = this.sbTalk(db, 'thread-' + p.id);
      const who = p.mine ? null : this.sbAuthor(p);
      const color = p.mine ? you : who.color;
      const n = talk.list.length;
      const open = S.threadId === p.id;
      return {
        anchor: 'forum-' + p.id, by: p.mine ? 'You' : who.name, href: p.mine ? 'profile.html' : who.id ? 'player.html' : '#', see: p.mine ? () => {} : who.id ? this.sbSee(who.id) : (e) => { if (e && e.preventDefault) e.preventDefault(); },
        when: p.at ? BG.ago(p.at) : 'Today', title: p.title, text: p.text, color, tint: this.sbTint(color), replies: talk.list, isOpen: open, expanded: open ? 'true' : 'false',
        replyLabel: open ? 'Hide replies' : n ? n + (n === 1 ? ' reply' : ' replies') : 'Reply', toggle: () => this.setState({ threadId: open ? '' : p.id }),
        isMine: !!p.mine && !guest, remove: () => { const now = this.sbLoad(); this.sbSave(now, { threads: (now.threads || []).filter((y) => y.id !== p.id) }); },
        canReport: !p.mine && !guest, report: () => this.sfReport('thread', p.id, who),
        draft: talk.draft, setDraft: talk.setDraft, key: talk.key, send: talk.post,
      };
    });

    const d = Object.assign({ title: '', text: '' }, S.threadNew || {});
    const go = (patch) => this.setState({ threadNew: Object.assign({}, d, patch), threadError: '' });
    return {
      guides, threads, noThreads: !threads.length, showGuides: tab === 'blog', showForum: tab === 'forum',
      allGuides: () => this.sbSave(this.sbLoad(), { guide: { from: 'community' } }),
      isWriting: !!S.threadWriting && !guest, start: () => (guest ? this.sbJoin() : this.setState({ threadWriting: true, threadError: '' })), cancel: () => this.setState({ threadWriting: false, threadError: '' }),
      title: d.title, setTitle: (e) => go({ title: e.target.value }), text: d.text, setText: (e) => go({ text: e.target.value }), hasError: !!S.threadError, error: S.threadError || '',
      publish: () => {
        if (!d.title.trim() || !d.text.trim()) { this.setState({ threadError: !d.title.trim() ? 'Add a title first.' : 'Write something in your post.' }); return; }
        const now = this.sbLoad();
        this.sbSave(now, { threads: [{ id: BG.id('t'), when: this.sbToday(), title: d.title.trim(), text: d.text.trim() }].concat(now.threads || []) });
        this.setState({ threadWriting: false, threadNew: null, threadError: '' });
      },
    };
  }

  // ───────── Event details pop-up ─────────
  evShow(id) {
    this.setState({ evShown: id, navOpen: false });
    setTimeout(() => { const b = this._sbAlive === false ? null : document.getElementById('ev-info-close'); if (b) b.focus(); }, 60);
  }

  // Who is going. A public profile shows its name and links to its page; a private one shows only the player type.
  // Either way you can send a friend request.
  evGoing(e) {
    const none = { going: [], hasGoing: false, goingLocked: false, hasRest: false, restLine: '' };
    if (e.url) return none;   // outside listings have no RSVPs here, and a planned night lists its own guests
    const db = this.sbLoad();
    if (db.isGuest) return Object.assign({}, none, { hasGoing: e.going > 0, goingLocked: true });
    const ids = e.who || [];
    const ppl = this.sbPeople();
    const profile = this.sbProfile(db);
    const done = db.requestDone || {};
    const asked = db.friendAsk || {};
    const all = ppl.all;
    const list = ids.map((id) => {
      const shut = false;
      const p = all.find((x) => x.id === id);
      if (!p) return null;
      const isFriend = ppl.friends.some((x) => x.id === id) || done[id] === 'accepted';
      const wantsYou = !isFriend && !done[id] && ppl.requests.some((x) => x.id === id);
      const on = !wantsYou && !!asked[id];
      const row = this.sbPerson(p, profile);
      const addLabel = wantsYou ? 'Accept request' : on ? 'Request sent \u2713' : 'Add friend';
      return Object.assign(row, {
        isPublic: !shut, isUnnamed: shut, hasType: true, isYou: false, youLine: '', isFriend, canAdd: !isFriend, addLabel, addAria: addLabel + ': ' + p.name + ', ' + row.typeName,
        addBg: on ? '#E1EFE6' : '#FFFFFF', addText: on ? '#2E6B48' : '#262033', addBorder: on ? '#E1EFE6' : '#262033',
        add: () => {
          const now = this.sbLoad();
          if (wantsYou) this.sbSave(now, { requestDone: Object.assign({}, now.requestDone || {}, { [id]: 'accepted' }) });
          else this.sbSave(now, { friendAsk: Object.assign({}, now.friendAsk || {}, { [id]: !on }) });
        },
      });
    }).filter(Boolean);
    const rest = Math.max(0, (e.going || 0) - list.length);
    if ((db.rsvps || {})[e.id]) {
      const c = this.sbYou();
      list.unshift({
        fullName: 'You', avatar: c, avatarBg: this.sbTint(c), isPublic: false, isUnnamed: true, hasType: false, isYou: true, isFriend: false, canAdd: false,
        youLine: (db.profile || {}).publicProfile === false ? 'Your profile is private, so others see only your player type.' : 'Your profile is public, so others see your name.',
      });
    }
    return { going: list, hasGoing: list.length > 0, goingLocked: false, hasRest: rest > 0 && list.length > 0, restLine: 'and ' + this.sbNum(rest) + ' more going' };
  }

  evInfo(e, eventRow) {
    const close = () => {
      const id = (this.state || {}).evShown;
      this.setState({ evShown: null });
      setTimeout(() => { const b = this._sbAlive === false ? null : document.getElementById('evo-' + id); if (b) b.focus({ preventScroll: true }); }, 60);
    };
    const shut = { isOpen: false, close, key: () => {}, facts: [], about: [], games: [], guests: [], going: [] };
    if (!e) return shut;
    const row = eventRow(e);
    const db = this.sbLoad();
    const reply = this.evReply(db, e.id);
    const ppl = this.sbPeople();
    const all = ppl.all;
    const names = [];
    const guests = (e.invite || []).map((id) => all.find((p) => p.id === id)).filter(Boolean).map((p) => ({ name: p.short || p.name, reply: 'Invited', see: this.sbSee(p.id) }));
    const host = e.host === 'you' ? null : all.find((p) => p.id === e.hostId);
    const at = e.url ? String(e.place).split(',')[0].trim() : '';
    const plain = (t) => t.toLowerCase().replace(/[\u2019']/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const spot = at ? this.mtlPlaces().find((v) => plain(v.name).indexOf(plain(at)) === 0 || plain(at).indexOf(plain(v.name)) === 0) : null;
    const open = !e.vis || e.vis === 'public';
    const facts = [['When', e.when + ' \u00b7 ' + e.time], ['Where', spot ? spot.name + ', ' + spot.address + ', ' + spot.area : e.place]];
    if (e.host) facts.push(['Host', e.host === 'you' ? 'You' : e.host]);
    if (e.price) facts.push(['Entry', e.price]); else if (e.url) facts.push(['Entry', 'Not listed']);
    facts.push(['Who can come', e.vis === 'invite' ? 'Only the people invited' : open ? 'Everyone' : e.host === 'you' ? 'Your friends' : e.host + '\u2019s friends']);
    const about = (e.url ? ['This is a public event we found on Oazis, a Montr\u00e9al events listing. The listing has the latest details, so check it before you go.'] : [e.blurb]).filter(Boolean);
    return Object.assign({}, row, {
      isOpen: true, close, key: (ev) => { if (ev && ev.key === 'Escape') close(); },
      facts: facts.map((f) => ({ head: f[0], body: f[1] })), about: about.map((text) => ({ text })),
      games: names.map((n) => { const g = this.sbGame(n); return Object.assign({ name: n, see: () => this.sbSave(this.sbLoad(), { page: { game: n, from: this._sbHere } }) }, this.sbCover(g)); }), hasGames: names.length > 0,
      guests, hasGuests: guests.length > 0,
      hasChat: !e.url && !db.isGuest && (e.host === 'you' || reply === 'going'), toChat: () => { this.setState({ evShown: null }); this.msgOpen('ev-' + e.id); },
      hasReplyLine: !e.url && e.host !== 'you',
      replyLine: reply === 'going' ? 'You get notifications about this event, and you are in its group chat.' : reply === 'interested' ? 'You get notifications about this event. Choose Going to join its group chat too.' : 'Interested gets you notifications about this event. Going gets you notifications and the group chat.',
      ...this.evGoing(e),
      canCancel: e.host === 'you', cancelLabel: (this.state || {}).evCancel === e.id ? 'Tap again to cancel it for everyone' : 'Cancel event',
      cancel: () => {
        if ((this.state || {}).evCancel !== e.id) { this.setState({ evCancel: e.id }); return; }
        const now = this.sbLoad();
        this.sbSave(now, { events: (now.events || []).filter((x) => x.id !== e.id) });
        this.setState({ evCancel: null, evShown: null });
      },
      canReport: !db.isGuest && !e.url && e.host !== 'you', report: () => { this.setState({ evShown: null }); this.sfReport('event', e.id, { id: e.hostId, name: e.host }); },
      hasMap: !!spot, toMap: () => { this.setState({ evShown: null, tab: 'map', kind: 'all', venueId: spot.id, mapLvl: 2, mapX: spot.x, mapY: spot.y }); },
      hasDirections: !!e.url && !spot, directions: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(e.place + ', Montr\u00e9al'),
      hasHost: !!host, seeHost: host ? this.sbSee(host.id) : () => {}, hostLabel: host ? 'See ' + (host.short || host.name) + '\u2019s page' : '',
    });
  }

  sbArrive() {
    const it = this.sbTakeIntent('community');
    if (!it) return;
    const all = (this.sbLoad().events || []).concat(this.sbEvents());
    const target = it.event ? all.find((e) => e.id === it.event) : null;
    this.setState({ tab: it.tab || 'events', focusEvent: it.event || null, venueId: it.venue || null, scope: target ? target.scope : 'local' });
    if (it.thread) { this.setState({ threadId: it.thread }); this.sbReveal('forum-' + it.thread); }
    if (it.event) { this.sbReveal('ev-' + it.event); if (target) this.evShow(target.id); }
  }

  // The same real public events as the Home card, from the Oazis listings on Dec 23, 2026: [date, time, title, place, price, link].
  // Past dates drop off by themselves; add new rows in date order, here and in mtlPublic on Home.
  // every: the whole list, for searching and filtering
  sbPublicEvents(every) {
    const all = 'https://oazis.app/en/whats-on/montreal/games';
    const one = 'https://oazis.app/en/event/';
    const weekly = (date) => [date, '6:30 PM', 'Disney Lorcana weekly play', 'Randolph Rosemont', '', one + 'wednesday-evening-weekly-play-montreal-' + date];
    const rows = [
      ['2026-12-23', '5 and 7 PM', 'Magic Commander night', 'L’Expédition, La Petite-Patrie', '$5', all],
      weekly('2026-12-23'),
      ['2026-12-23', '7 PM', 'Chess meetup', 'Abyss, Saint-Léonard', 'Free', all],
      ['2026-12-27', '1 PM', 'Chess meetup', 'Joker Resto Ludique, Verdun', 'Free', all],
      ['2026-12-27', '1 PM', 'Casual Magic Commander', 'Abyss, Saint-Léonard', 'Free', all],
      ['2026-12-28', '5 and 7 PM', 'Magic Commander night', 'L’Expédition, La Petite-Patrie', '$5', all],
      ['2026-12-29', '6:30 PM', 'Magic Standard tournament', 'L’Expédition, La Petite-Patrie', '$10', all],
      ['2026-12-29', '7 PM', 'Two-Headed Giant Commander', 'Chez Geeks, Villeray', 'Free', all],
      ['2026-12-30', '5 and 7 PM', 'Magic Commander night', 'L’Expédition, La Petite-Patrie', '$5', all],
      weekly('2026-12-30'),
      ['2027-01-02', '11:30 AM', 'Hyperia City Set Championship', 'Game Keeper Lajeunesse, Ahuntsic', '$24.99', all],
      ['2027-01-02', '1 PM', 'Magic Pauper tournament', 'L’Expédition, La Petite-Patrie', '$5', all],
      weekly('2027-01-06'),
      ['2027-01-06', '6:30 PM', 'Coconut Night (Disney Lorcana)', 'Randolph Rosemont', '', one + 'coconut-night-montreal'],
      ['2027-01-10', '12:30 PM', 'Hyperia City Set Championship', 'Randolph Rosemont', '$19.99', one + 'sunday-afternoon-hyperia-city-set-championship-montreal'],
      ['2027-01-12', '1 PM', 'Jouons ensemble! Board game club', 'Bibliothèque Jean-Corbeil, Anjou', 'Free', one + 'jouons-ensemble-club-de-jeux-de-societe'],
      weekly('2027-01-13'),
      weekly('2027-01-20'),
      ['2027-01-26', '1 PM', 'Jouons ensemble! Board game club', 'Bibliothèque Jean-Corbeil, Anjou', 'Free', one + 'jouons-ensemble-club-de-jeux-de-societe-montreal'],
      weekly('2027-01-27'),
      ['2027-01-27', '7 PM', 'Chess meetup', 'Abyss, Saint-Léonard', 'Free', all],
      weekly('2027-02-03'),
      ['2027-02-03', '6:30 PM', 'Coconut Night (Disney Lorcana)', 'Randolph Rosemont', '', one + 'coconut-night-montreal-2027-02-03'],
      weekly('2027-02-10'),
    ];
    const today = this.sbToday();
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const next = rows.map((r, i) => {
      const pretty = this.sbDate(r[0]);
      return {
        id: 'public-' + i, date: r[0], scope: 'local', vis: 'public', mon: pretty.split(' ')[0].toUpperCase(), day: r[0].slice(-2),
        when: r[0] === today ? 'Today' : days[new Date(r[0] + 'T12:00').getDay()] + ', ' + pretty,
        time: r[1], title: r[2], place: r[3], url: r[5], host: '', going: 0,
        price: r[4], blurb: r[4] === 'Free' ? 'Free entry.' : r[4] ? 'Entry: ' + r[4] + '.' : 'Entry price not listed.',
      };
    }).filter((e) => e.date >= today);
    if (every) return next;
    const open = !!(this.state || {}).allPublic;
    const list = open ? next : next.slice(0, 6);
    if (next.length > 6) list[list.length - 1].moreLabel = open ? 'Show fewer public events' : 'Show all ' + next.length + ' public events';
    return list;
  }

  renderVals() {
    const S = this.state || {};
    const db = this.sbLoad();
    const profile = this.sbProfile(db);
    const contact = this.sbContact();
    const pill = (on) => ({ bg: on ? '#262033' : '#FFFFFF', text: on ? '#FBF1EC' : '#262033', border: on ? '#262033' : '#EEDFD6' });
    const canMeet = db.isGuest || this.sbHas(db, 'friends');
    const tab = S.tab === 'players' && !canMeet ? 'events' : S.tab || 'events';
    const tabs = [['events', 'Events'], ['map', 'Map'], ['players', 'People'], ['forum', 'Forum'], ['blog', 'Blog']].map((t) => ({
      label: t[1], pick: () => { if (t[0] === 'players' && !canMeet) { this.sbNeed('friends'); return; } this.setState({ tab: t[0] }); }, bg: tab === t[0] ? '#262033' : 'transparent', text: tab === t[0] ? '#FBF1EC' : '#262033',
    }));

    // events
    const scope = S.scope === 'mine' && db.isGuest ? 'local' : S.scope || 'local';
    const rsvps = db.rsvps || {};
    const hosted = db.isGuest ? [] : db.events || [];
    // search and filters: people widen each other, the other filters narrow
    const find = Object.assign({ q: '', who: [], where: '', city: '', area: '', access: '' }, S.evFind || {});
    const evPlain = (t) => { try { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (err) { return String(t || '').toLowerCase(); } };
    const evWords = evPlain(find.q).split(/\s+/).filter(Boolean);
    const filterCount = find.who.length + (find.where ? 1 : 0) + (find.city ? 1 : 0) + (find.area ? 1 : 0) + (find.access ? 1 : 0);
    const filtering = filterCount > 0 || evWords.length > 0;
    const findPeople = this.sbPeople();
    const findPals = db.isGuest ? [] : findPeople.friends.concat(findPeople.requests.filter((p) => (db.requestDone || {})[p.id] === 'accepted'));
    const isOnline = (e) => /\bonline\b/i.test(e.place || '');
    const isEverywhere = (e) => /^everywhere/i.test(e.place || '');
    // the public listings are all in Montr\u00e9al and end with the area; for your own events the city is what follows the last comma
    const spot = (e) => {
      if (isOnline(e) || isEverywhere(e)) return { city: '', area: '' };
      const bits = String(e.place || '').split(',').map((t) => t.trim()).filter(Boolean);
      if (e.url) return { city: 'Montr\u00e9al', area: bits.length > 1 ? bits[bits.length - 1] : /Rosemont$/.test(e.place) ? 'Rosemont' : '' };
      const named = bits.slice(1).filter((t) => !/\d|^(qc|qu\u00e9bec|quebec|canada)$/i.test(t)).pop() || '';
      return { city: evPlain(named) === 'montreal' ? 'Montr\u00e9al' : named, area: '' };
    };
    const withPerson = (e, key) => {
      const pal = findPals.find((p) => 'f-' + p.id === key);
      if (pal) return e.host === pal.short || (e.invite || []).indexOf(pal.id) >= 0;
      const x = findPeople.experts.find((p) => 'x-' + p.id === key);
      return !!x && e.host === x.name;
    };
    const evHit = (e) => {
      if (!filtering || e.id === S.focusEvent) return true;
      const at = spot(e);
      const text = evPlain([e.title, e.blurb, e.place, e.host, e.when, at.city].join(' '));
      const open = !e.vis || e.vis === 'public';
      return evWords.every((w) => text.indexOf(w) >= 0)
        && (!find.who.length || find.who.some((k) => withPerson(e, k)))
        && (!find.where || (find.where === 'online') === isOnline(e))
        && (!find.city || isEverywhere(e) || at.city === find.city)
        && (!find.area || at.area === find.area)
        && (!find.access || (find.access === 'public') === open);
    };
    // a friend's event shows only to people who have that friend: not to visitors or brand-new accounts
    const allEvents = hosted.concat(this.sbEvents(), this.sbPublicEvents(filtering || S.evView === 'calendar')).filter(evHit);
    const isGoing = (e) => !!rsvps[e.id];
    // the full date behind an event. Some only keep "Mon, Oct 20", so the weekday (or the day it was posted) settles the year
    const evPad = (n) => ('0' + n).slice(-2);
    const evKey = (d) => d.getFullYear() + '-' + evPad(d.getMonth() + 1) + '-' + evPad(d.getDate());
    const evDate = (e) => {
      if (e.date) return e.date;
      if (e.at) return evKey(new Date(e.at));
      const m = /(?:(Sun|Mon|Tue|Wed|Thu|Fri|Sat), )?([A-Z][a-z]{2}) (\d{1,2})$/.exec(e.when || '');
      const month = m ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(m[2]) : -1;
      if (month < 0) return '';
      const posted = /^e(\d{13})/.exec(e.id || '');
      const from = posted ? new Date(Number(posted[1])) : new Date();
      const fits = [-4, -3, -2, -1, 0, 1].map((n) => new Date(from.getFullYear() + n, month, Number(m[3]), 12))
        .filter((d) => !m[1] || ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] === m[1])
        .sort((a, b) => Math.abs(a - from) - Math.abs(b - from));
      return fits.length ? evKey(fits[0]) : '';
    };
    const eventRow = (e) => {
      const going = isGoing(e);
      const local = e.scope === 'local';
      const open = !e.vis || e.vis === 'public';
      return {
        id: e.id, date: evDate(e), time: e.time, mon: e.mon, day: e.day, title: e.title, blurb: e.blurb, host: 'Hosted by ' + e.host,
        meta: e.when + ' \u00b7 ' + e.time + ' \u00b7 ' + e.place,
        scopeLabel: local ? 'Local' : 'Global', scopeBg: local ? '#F6DAD3' : '#E1EBF2', scopeText: local ? '#A83C29' : '#2E5A7E',
        hasPrice: !!e.price, priceLabel: e.price ? e.price + ' entry' : '',
        visLabel: open ? 'Public' : e.vis === 'invite' ? 'Invite only' : 'Friends only', visBg: open ? '#E1EFE6' : '#262033', visText: open ? '#2E6B48' : '#FBF1EC',
        ...this.evAnswer(db, e),
        border: S.focusEvent === e.id ? '#E35D45' : 'transparent', domId: 'ev-' + e.id, openId: 'evo-' + e.id, more: () => this.evShow(e.id),
        isOut: !!e.url, isOurs: !e.url, url: e.url || '', outLabel: 'See the listing: ' + e.title + ', ' + e.when,
        hasMore: !!e.moreLabel, moreLabel: e.moreLabel || '', expanded: S.allPublic ? 'true' : 'false', toggleMore: () => this.setState({ allPublic: !S.allPublic }),
      };
    };
    const evi = this.evInfo(allEvents.find((e) => e.id === S.evShown), eventRow);
    // My events: what you host, then what you said you are going to
    const isHost = (e) => (db.events || []).some((x) => x.id === e.id);
    const eventGroup = (head, list, emptyLine) => ({ head, hasHead: !!head, events: list.map(eventRow), isEmpty: !!head && !list.length, emptyLine: filtering ? 'Nothing here matches your search or filters.' : emptyLine });
    const eventGroups = scope === 'mine' ? [
      eventGroup('Hosting', allEvents.filter(isHost), 'You are not hosting anything yet. Events you host show up here.'),
      eventGroup('Going', allEvents.filter((e) => !isHost(e) && isGoing(e)), 'Choose Going on an event and it shows up here.'),
      eventGroup('Interested', allEvents.filter((e) => !isHost(e) && !isGoing(e) && this.evReply(db, e.id) === 'interested'), 'Choose Interested on an event and it shows up here.'),
    ] : filtering ? [['local', 'Near you'], ['global', 'Around the world']].sort((a, b) => (b[0] === scope ? 1 : 0) - (a[0] === scope ? 1 : 0))
      .map((s) => eventGroup(s[1], allEvents.filter((e) => e.scope === s[0]), '')).filter((g, i) => i === 0 || g.events.length)
      : [eventGroup('', allEvents.filter((e) => e.scope === scope), '')];
    const setFind = (patch) => this.setState({ evFind: Object.assign({}, find, patch), focusEvent: null, evMonth: null, evDay: null });
    const findChip = (label, on, pick) => Object.assign({ label, pick, pressed: on ? 'true' : 'false' }, pill(on));
    const whoChip = (key, label) => { const on = find.who.indexOf(key) >= 0; return findChip(label, on, () => setFind({ who: on ? find.who.filter((k) => k !== key) : find.who.concat(key) })); };
    const oneChip = (field, value, label, also) => { const on = find[field] === value; return findChip(label, on, () => setFind(Object.assign({ [field]: on ? '' : value }, also || {}))); };
    const spots = hosted.concat(this.sbPublicEvents(true)).map(spot);
    const unique = (l) => l.filter((v, i) => v && l.indexOf(v) === i).sort((a, b) => a.localeCompare(b));
    const foundCount = eventGroups.reduce((n, g) => n + g.events.length, 0);
    // calendar: the same events by month, with the picked day's cards underneath
    const calOn = S.evView === 'calendar';
    const cal = { isOn: calOn, weekdays: [], cells: [], groups: [], title: '', prev: () => {}, next: () => {}, now: () => {} };
    cal.views = [['list', 'List'], ['calendar', 'Calendar']].map((v) => {
      const on = (v[0] === 'calendar') === calOn;
      return { label: v[1], pressed: on ? 'true' : 'false', bg: on ? '#262033' : 'transparent', text: on ? '#FBF1EC' : '#262033', pick: () => this.setState({ evView: v[0], evMonth: null, evDay: null }) };
    });
    if (calOn) {
      const rows = eventGroups.reduce((l, g) => l.concat(g.events), []);
      const byDay = {};
      rows.forEach((r) => { if (r.date) (byDay[r.date] = byDay[r.date] || []).push(r); });
      const dates = Object.keys(byDay).sort();
      const today = this.sbToday();
      const focus = rows.find((r) => r.id === S.focusEvent && r.date);
      const month = S.evMonth || (focus ? focus.date : dates.find((d) => d >= today) || dates[dates.length - 1] || today).slice(0, 7);
      const y = Number(month.slice(0, 4));
      const mo = Number(month.slice(5)) - 1;
      const inMonth = dates.filter((d) => d.slice(0, 7) === month);
      const day = [S.evDay, focus && focus.date].find((d) => d && inMonth.indexOf(d) >= 0) || inMonth.find((d) => d >= today) || inMonth[0] || '';
      const go = (n) => this.setState({ evMonth: evKey(new Date(y, mo + n, 1, 12)).slice(0, 7), evDay: null });
      const long = (d, opts) => new Date(d + 'T12:00').toLocaleDateString('en-US', opts);
      cal.title = long(month + '-01', { month: 'long', year: 'numeric' });
      cal.prev = () => go(-1);
      cal.next = () => go(1);
      cal.now = () => this.setState({ evMonth: today.slice(0, 7), evDay: today });
      cal.weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((label) => ({ label }));
      const lead = new Date(y, mo, 1, 12).getDay();
      const size = new Date(y, mo + 1, 0, 12).getDate();
      cal.cells = Array.from({ length: Math.ceil((lead + size) / 7) * 7 }, (x, i) => {
        const n = i - lead + 1;
        if (n < 1 || n > size) return { mode: 'is-out', num: '', isQuiet: false, hasEvents: false, hasMore: false, chips: [] };
        const key = month + '-' + evPad(n);
        const list = byDay[key] || [];
        const top = list.length > 3 ? 2 : 3;
        return {
          num: String(n), mode: (key === today ? 'is-today ' : '') + (key === day ? 'is-picked' : ''), isQuiet: !list.length, hasEvents: list.length > 0, count: String(list.length),
          label: long(key, { weekday: 'long', month: 'long', day: 'numeric' }) + ', ' + list.length + (list.length === 1 ? ' event' : ' events'), pressed: key === day ? 'true' : 'false',
          pick: () => this.setState({ evMonth: month, evDay: key }),
          chips: list.slice(0, top).map((r) => ({ title: r.title, aria: r.title + ', ' + r.meta, bg: r.scopeBg, text: r.scopeText, open: () => { this.setState({ evMonth: month, evDay: key }); r.more(); } })),
          hasMore: list.length > top, moreLine: '+' + (list.length - top) + ' more',
        };
      });
      const block = (head, events, emptyLine) => ({ head, hasHead: true, events, isEmpty: !events.length, emptyLine });
      cal.groups = [day ? block(long(day, { weekday: 'long', month: 'long', day: 'numeric' }), byDay[day], '')
        : block(cal.title, [], filtering ? 'Nothing this month matches your search or filters.' : 'No events this month.')];
      const loose = rows.filter((r) => !r.date);
      if (loose.length) cal.groups.push(block('Date to be set', loose, ''));
    }
    const evf = {
      q: find.q, setQ: (e) => setFind({ q: e.target.value }), on: filtering, isOpen: !!S.evFilters, expanded: S.evFilters ? 'true' : 'false',
      toggle: () => this.setState({ evFilters: !S.evFilters }), label: 'Filters' + (filterCount ? ' (' + filterCount + ')' : ''),
      found: foundCount + (foundCount === 1 ? ' event matches' : ' events match'), clear: () => this.setState({ evFind: null, focusEvent: null }),
      groups: [
        { label: 'Friends hosting or invited', chips: findPals.map((p) => whoChip('f-' + p.id, p.name)) },
        { label: 'Hosted by an expert', chips: findPeople.experts.map((x) => whoChip('x-' + x.id, x.name)) },
        { label: 'Online or in person', chips: [oneChip('where', 'online', 'Online', { city: '', area: '' }), oneChip('where', 'person', 'In person', { city: '', area: '' })] },
        { label: 'City', chips: find.where === 'online' ? [] : unique(spots.map((s) => s.city)).map((c) => oneChip('city', c, c, { area: '' })) },
        { label: 'Area of ' + find.city, chips: !find.city ? [] : unique(spots.filter((s) => s.city === find.city).map((s) => s.area)).map((a) => oneChip('area', a, a)) },
        { label: 'Who can come', chips: [oneChip('access', 'public', 'Public'), oneChip('access', 'private', 'Private')] },
      ].filter((g) => g.chips.length),
    };
    const scopes = [['local', 'Near you'], ['global', 'Around the world']].concat(db.isGuest ? [] : [['mine', 'My events']]).map((s) => Object.assign({ label: s[1], pick: () => this.setState({ scope: s[0], focusEvent: null, evMonth: null, evDay: null }) }, pill(scope === s[0])));

    // host an event
    const draft = Object.assign({ title: '', date: this.sbToday(), time: '', place: '', scope: 'local', vis: 'public', invite: [], paid: false, cost: '' }, S.evDraft || {});
    const evPeople = this.sbPeople();
    const evPals = evPeople.friends.concat(evPeople.requests.filter((p) => (db.requestDone || {})[p.id] === 'accepted'));
    const evChip = (label, on, pick) => Object.assign({ label, pick, pressed: on ? 'true' : 'false' }, pill(on));
    const setDraft = (patch) => this.setState({ evDraft: Object.assign({}, draft, patch), evError: false });
    const ev = {
      isOpen: !!S.evOpen, hasError: !!S.evError, error: S.evError || '',
      isPrivate: draft.vis !== 'public', isInvite: draft.vis === 'invite',
      access: [evChip('Public', draft.vis === 'public', () => setDraft({ vis: 'public' })), evChip('Private', draft.vis !== 'public', () => { if (draft.vis === 'public') setDraft({ vis: 'friends' }); })],
      privates: [evChip('All my friends', draft.vis === 'friends', () => setDraft({ vis: 'friends' })), evChip('Invite only', draft.vis === 'invite', () => setDraft({ vis: 'invite' }))],
      accessLine: draft.vis === 'public' ? 'The whole community can see it, and so can visitors without an account.' : draft.vis === 'friends' ? 'Only your friends can see it and answer.' : 'Only the friends you pick can see it and answer.',
      pals: evPals.map((p) => { const on = draft.invite.indexOf(p.id) >= 0; return evChip(p.name, on, () => setDraft({ invite: on ? draft.invite.filter((x) => x !== p.id) : draft.invite.concat(p.id) })); }),
      open: () => { if (!this.sbHas(db, 'host')) { this.sbNeed('host'); return; } this.setState({ evOpen: true, evError: false, navOpen: false }); },
      close: () => this.setState({ evOpen: false }),
      entry: [evChip('Free', !draft.paid, () => setDraft({ paid: false })), evChip('Paid', draft.paid, () => setDraft({ paid: true }))],
      isPaid: draft.paid, cost: draft.cost, setCost: (e) => setDraft({ cost: e.target.value }),
      title: draft.title, date: draft.date, time: draft.time, place: draft.place,
      setTitle: (e) => setDraft({ title: e.target.value }), setDate: (e) => setDraft({ date: e.target.value }),
      setTime: (e) => setDraft({ time: e.target.value }), setPlace: (e) => setDraft({ place: e.target.value }),
      scopes: [['local', 'Near you'], ['global', 'Around the world']].map((s) => Object.assign({ label: s[1], pick: () => setDraft({ scope: s[0] }) }, pill(draft.scope === s[0]))),
      submit: () => {
        if (!draft.title.trim()) { this.setState({ evError: 'Give the event a name first.' }); return; }
        const cost = Number(String(draft.cost).replace(/[$\s]/g, '').replace(',', '.'));
        if (draft.paid && !(cost >= 0.01 && cost < 100000)) { this.setState({ evError: 'Add a price, or choose Free.' }); return; }
        const guests = draft.vis === 'invite' ? evPals.filter((p) => draft.invite.indexOf(p.id) >= 0) : [];
        if (draft.vis === 'invite' && !guests.length) { this.setState({ evError: 'Pick at least one friend to invite.' }); return; }
        const pretty = this.sbDate(draft.date) || 'Soon';
        const bits = pretty.split(' ');
        const id = BG.id('e');
        const made = {
          id, price: draft.paid ? '$' + cost.toFixed(2).replace('.00', '') : 'Free', scope: draft.scope, vis: draft.vis, invite: guests.map((p) => p.id), mon: (bits[0] || 'NEW').toUpperCase(), day: bits[1] ? (bits[1].length < 2 ? '0' + bits[1] : bits[1]) : '\u2013',
          date: draft.date || '', when: pretty, time: draft.time.trim() || 'Time to be set', title: draft.title.trim(), place: draft.place.trim() || 'Place to be set',
          host: 'you', going: 0, blurb: draft.vis === 'invite' ? 'You are hosting. Invited: ' + guests.map((p) => p.short).join(', ') + '.' : draft.vis === 'friends' ? 'You are hosting. All your friends can see this.' : 'You are hosting. Everyone can see this.',
        };
        if (db.isGuest) { this.sbJoin(); return; }
        this.sbSave(db, { events: [made].concat(db.events || []), rsvps: Object.assign({}, rsvps, { [id]: true }) });
        this.setState({ evOpen: false, evDraft: null, scope: scope === 'mine' ? 'mine' : draft.scope, focusEvent: id, tab: 'events', evMonth: null, evDay: null });
        this.sbReveal('ev-' + id);
      },
    };

    // players
    const pq = (S.pq || '').trim().toLowerCase();
    const hit = (v) => !pq || this.sbNamed({ name: v.fullName, data: { full: v.real } }, pq) || (v.fullName + ' ' + (v.real || '') + ' ' + v.typeName + ' ' + v.chipLine).toLowerCase().indexOf(pq) >= 0;
    const ppl = this.sbPeople();
    const done = db.requestDone || {};
    const asked = db.friendAsk || {};
    const byMatch = (a, b) => (parseInt(b.matchLabel, 10) || 0) - (parseInt(a.matchLabel, 10) || 0);
    const requests = ppl.requests.filter((p) => !done[p.id]).map((p) => Object.assign(this.sbPerson(p, profile), {
      sub: (p.mutualFriends ? p.mutualFriends + (p.mutualFriends === 1 ? ' mutual friend' : ' mutual friends') + ' \u00b7 wants' : 'Wants') + ' to add you',
      accept: () => this.sbSave(db, { requestDone: Object.assign({}, done, { [p.id]: 'accepted' }) }),
      ignore: () => this.sbSave(db, { requestDone: Object.assign({}, done, { [p.id]: 'ignored' }) }),
    }));
    const nearby = ppl.nearby.map((p) => {
      const on = !!asked[p.id];
      return Object.assign(this.sbPerson(p, profile), {
        sub: [p.city, p.top ? 'Top game: ' + p.top : 'No games ranked yet'].filter(Boolean).join(' \u00b7 '),
        addLabel: on ? 'Request sent \u2713' : 'Add friend', addBg: on ? '#E1EFE6' : '#FFFFFF', addText: on ? '#2E6B48' : '#262033', addBorder: on ? '#E1EFE6' : '#262033',
        add: () => this.sbSave(db, { friendAsk: Object.assign({}, asked, { [p.id]: !on }) }),
      });
    }).filter(hit).sort(byMatch);
    const accepted = ppl.requests.filter((p) => done[p.id] === 'accepted');
    const friends = ppl.friends.concat(accepted).map((p) => {
      return Object.assign(this.sbPerson(p, profile), {
        sub: p.rec ? p.mutual + (p.mutual === 1 ? ' game' : ' games') + ' in common \u00b7 you ' + p.rec[0] + '\u2013' + p.rec[1] + ' ' + p.short : 'New friend \u00b7 no games logged together yet',
        message: () => this.msgOpen('pm-' + p.id),
      });
    }).filter(hit);

    // experts are public accounts, so visitors without an account can open them too
    const follows = db.following || {};
    const experts = ppl.experts.filter((x) => db.isGuest || !pq || this.sbNamed(x, pq) || (x.name + ' ' + x.line + ' ' + x.pick + ' expert').toLowerCase().indexOf(pq) >= 0).map((x) => {
      const on = !db.isGuest && !!follows[x.id];
      return Object.assign({}, this.sbCover(this.sbGame(x.pick)), {
        name: x.name, initials: x.initials, color: x.color, line: x.line, pick: x.pick, pickLine: x.pickStars ? 'Top pick \u00b7 ' + x.pickStars + '\u2605' : 'Top pick', hasPick: !!x.pick, see: this.sbSee(x.id), followLabel: 'Follow ' + x.name,
        followWord: on ? 'Following \u2713' : 'Follow', followAria: (on ? 'Unfollow ' : 'Follow ') + x.name,
        followBg: on ? '#E1EFE6' : '#FFFFFF', followText: on ? '#2E6B48' : '#262033', followBorder: on ? '#E1EFE6' : '#262033',
        follow: () => this.sbSave(db, { following: Object.assign({}, follows, { [x.id]: !on }) }),
      });
    });

    // cafes and shops
    const kind = S.kind || 'all';
    const places = this.mtlPlaces();
    const shown = places.filter((v) => kind === 'all' || v.kind === kind || v.kind === 'both');
    const selId = shown.some((v) => v.id === S.venueId) ? S.venueId : (shown[0] ? shown[0].id : places[0].id);
    const cur = places.find((v) => v.id === selId);
    const curLook = this.mtlLook(cur.kind);
    const venue = {
      name: cur.name, line: curLook.label + ' \u00b7 ' + cur.address + ', ' + cur.area, note: cur.note, site: cur.site,
      maps: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(cur.name + ', ' + cur.address + ', Montr\u00e9al'),
    };
    return Object.assign({}, this.sbNav('community'), {
      foot: this.sbFooter(this.sbContact()), contact, me: profile, tabs, isEvents: tab === 'events', isPlayers: tab === 'players' && !db.isGuest, isPlayersGate: tab === 'players' && !!db.isGuest, isMap: tab === 'map', isBlog: tab === 'blog' || tab === 'forum', blog: this.sbBlog(db, tab),
      evi, scopes, evf, cal, eventGroups: calOn ? cal.groups : eventGroups, noEvents: !calOn && !filtering && scope !== 'mine' && eventGroups[0].events.length === 0, ev,
      pq: S.pq || '', setPq: (e) => this.setState({ pq: e.target.value }),
      experts, noExperts: experts.length === 0, requests, hasRequests: requests.length > 0, nearby, noNearby: nearby.length === 0, nearbyLine: pq ? 'Nobody matches that search.' : 'Nobody else is here yet. Invite friends from your profile.', friendsLine: pq ? 'No friends match that search.' : 'No friends yet. Send a request to someone above.', friends, noFriends: friends.length === 0,
      kinds: [['all', 'All'], ['cafe', 'Caf\u00e9s & bars'], ['shop', 'Shops']].map((k) => Object.assign({ label: k[1], pick: () => this.setState({ kind: k[0] }) }, pill(kind === k[0]))),
      venues: shown.map((v) => {
        const look = this.mtlLook(v.kind);
        return {
          name: v.name, sub: look.label + ' \u00b7 ' + v.area, flag: look.flag, base: look.base, ink: look.ink,
          pick: () => this.setState({ venueId: v.id, mapLvl: 2, mapX: v.x, mapY: v.y }), bg: v.id === selId ? '#F6F2EE' : '#FFFFFF', border: v.id === selId ? '#262033' : '#EEDFD6',
        };
      }),
      map: this.mtlMap(shown, selId),
      venue,
    });
  }
}
