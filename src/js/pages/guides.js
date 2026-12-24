class Page extends Site {





  sbGuides(db, profile, open) {
    const S = this.state || {};
        const poles = [];
    this.sbAxes().forEach((ax, i) => { poles.push(Object.assign({ i, dir: -1 }, ax.a)); poles.push(Object.assign({ i, dir: 1 }, ax.b)); });
    const mine = (db.guides || []).map((p) => Object.assign({}, p, { mine: true }));
    const lean = (p) => { const o = poles.find((x) => x.key === p.pole) || poles[0]; return profile.scores[o.i] * o.dir; };
    const posts = mine.concat(this.sbGuidePosts().sort((a, b) => (b.types ? 1 : 0) - (a.types ? 1 : 0) || lean(b) - lean(a)));
    const tile = (name) => {
      const g = this.sbGame(name);
      const color = g ? g.color : '#262033';
      return Object.assign({ name, short: name.split(':')[0], color, ink: color === '#E7A63E' || color === '#E35D45' ? '#262033' : '#FFFFFF' }, this.sbCover(g));
    };
    const face = (p) => {
      const x = p.mine ? { id: '', name: 'You', initials: 'Me', color: this.sbYou(), isExpert: false } : this.sbAuthor(p);
      const o = p.types ? { key: 'everyone', plural: 'everyone', color: '#C84B35', bg: '#F6E9DC', text: '#262033' } : poles.find((e) => e.key === p.pole) || poles[0];
      const words = (p.intro + ' ' + p.picks.map((k) => k[1]).join(' ')).split(/\s+/).length;
      return {
        x, id: p.id, photo: p.photo || '', hasPhoto: !!p.photo, topHeight: p.photo ? 'clamp(230px, 36vw, 380px)' : '230px', by: x.id, pole: o.key, tone: o.color, title: p.title, teaser: p.intro.split('\n')[0], author: x.name, initials: x.initials, avatar: x.color, bg: o.bg, text: o.text,
        forLabel: 'For ' + o.plural, fits: !p.types && lean(p) >= 0.15, isTypes: !!p.types, openLabel: 'Read ' + p.title + ', by ' + x.name,
        see: () => this.sbSave(this.sbLoad(), { guide: { id: p.id, from: this._sbHere } }),
        meta: p.types ? p.when + ' \u00b7 4 min read' : p.when + ' \u00b7 ' + p.picks.length + ' games \u00b7 ' + Math.max(1, Math.ceil(words / 200)) + ' min read',
      };
    };
    const cards = posts.map((p) => Object.assign(face(p), {
      covers: (p.photo ? [] : p.picks.slice(0, 3)).map((k) => tile(k[0])),
      open: () => this.setState({ guideId: p.id, guideWriting: false, navOpen: false }),
    }));

    const now = posts.find((p) => p.id === S.guideId) || null;
    let post = { paras: [], picks: [] };
    if (now) {
      const f = face(now);
      const following = db.following || {};
      const on = !!following[f.x.id];
      const listId = 'guide-' + now.id;
      const saved = (db.lists || []).some((l) => l.id === listId);
      post = Object.assign(f, {
        paras: now.intro.split('\n').filter((t) => t.trim()).map((line) => ({ line })),
        picks: now.picks.map((k) => {
          const g = this.sbGame(k[0]);
          return Object.assign(tile(k[0]), {
            why: k[1], facts: g ? [g.players, g.time, g.mode].join(' \u00b7 ') : '', matchLabel: g ? (this.sbHas(db, 'match') ? this.sbMatch(profile, g) + '% match for you' : 'Match locked') : '', open: () => open(k[0]),
          });
        }),
        followLabel: on ? 'Following' : 'Follow', followBg: on ? '#E1EFE6' : '#262033', followText: on ? '#2E6B48' : '#FBF1EC',
        follow: () => this.sbSave(db, { following: Object.assign({}, following, { [f.x.id]: !on }) }),
        covers: (now.photo ? [] : now.picks.slice(0, 3)).map((k) => tile(k[0])), seeAuthor: f.x.id ? this.sbSee(f.x.id) : () => {},
        isSaved: saved, canSave: !saved && !now.types, isMine: !!now.mine || (!!now.house && !!(BG.world.me || {}).team), canFollow: !!f.x.isExpert, canReport: !now.mine && f.by !== 'scoreboard', report: () => this.sfReport('guide', now.id, f.x), authorHref: now.mine ? 'profile.html' : f.x.id ? 'player.html' : '#', talk: this.sbTalk(db, 'guide-' + now.id), talkLine: now.types ? 'none' : '1px solid #F1E7E1', talkPad: now.types ? '0' : '26px',
        save: () => this.sbSave(db, { lists: (db.lists || []).concat([{ id: listId, name: now.title, games: now.picks.map((k) => k[0]) }]) }),
        remove: () => { if (now.house) BG.send('bg_guide_delete', { p_id: now.id }); else this.sbSave(db, { guides: (db.guides || []).filter((p) => p.id !== now.id) }); this.setState({ guideId: '' }); },
      });
    }

    // the draft stays put if the window is closed before publishing
    const d = Object.assign({ pole: 'strategic', title: '', intro: '', photo: '', photoError: false, picks: [], q: '', error: '' }, S.guideDraft || {});
    const go = (patch) => this.setState({ guideDraft: Object.assign({}, d, { error: '' }, patch) });
    const chip = (on) => ({ pressed: on ? 'true' : 'false', bg: on ? '#262033' : '#FFFFFF', text: on ? '#FBF1EC' : '#262033', border: on ? '#262033' : '#EEDFD6' });
    // a cover image is shrunk before it is kept, so it fits in the browser's storage
    const setPhoto = (e) => {
      const input = e.target;
      const file = input.files && input.files[0];
      if (!file) return;
      const done = (patch) => { if (this._sbAlive !== false) this.setState({ guideDraft: Object.assign({}, d, (this.state || {}).guideDraft || {}, patch) }); };
      const fail = () => done({ photoError: true });
      const reader = new FileReader();
      reader.onerror = fail;
      reader.onload = () => {
        const img = new Image();
        img.onerror = fail;
        img.onload = () => {
          try {
            const k = Math.min(1, 1100 / Math.max(img.width, img.height));
            const c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(img.width * k));
            c.height = Math.max(1, Math.round(img.height * k));
            const x = c.getContext('2d');
            x.fillStyle = '#FFFFFF';
            x.fillRect(0, 0, c.width, c.height);
            x.drawImage(img, 0, 0, c.width, c.height);
            done({ photo: c.toDataURL('image/jpeg', 0.8), photoError: false });
          } catch (err) { fail(); }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
      input.value = '';
    };
    const writing = !!S.guideWriting;
    const has = (name) => d.picks.some((k) => k[0] === name);
    const publish = () => {
      const error = !d.title.trim() ? 'Add a title first.' : !d.intro.trim() ? 'Write a short introduction.' : d.picks.length < 2 ? 'Recommend at least two games.'
        : d.picks.some((k) => !k[1].trim()) ? 'Say why you chose each game.' : '';
      if (error) { go({ error }); return; }
      const extra = Object.assign({}, db.extra || {});
      d.picks.forEach((k) => { const g = this.sbGame(k[0]); if (g && g.raw) extra[k[0]] = g.raw; });
      const id = BG.id('u');
      const made = { id, by: BG.uid || 'you', pole: d.pole, when: this.sbDate(this.sbToday()), title: d.title.trim(), intro: d.intro.trim(), photo: d.photo, picks: d.picks.map((k) => [k[0], k[1].trim()]) };
      if (BG.isHouse()) BG.send('bg_guide_save', { p: { id, pole: made.pole, title: made.title, intro: made.intro, photo: made.photo || '', picks: made.picks, house: true } });
      else this.sbSave(Object.assign({}, db, { extra }), { guides: [made].concat(db.guides || []) });
      this.setState({ guideWriting: false, guideDraft: null, guideId: id });
    };
    return {
      cards, post, isReading: !!now && !writing, isWriting: writing,
      write: () => (db.isGuest ? this.sbJoin() : this.setState({ guideWriting: true, guideId: '', navOpen: false })),
      close: () => this.setState({ guideWriting: false, guideId: '' }),
      types: poles.map((x) => Object.assign({ label: x.plural, pick: () => go({ pole: x.key }) }, chip(d.pole === x.key))),
      title: d.title, setTitle: (e) => go({ title: e.target.value }),
      photo: d.photo, hasPhoto: !!d.photo, hasPhotoError: !!d.photoError, photoLabel: d.photo ? 'Change image' : 'Upload an image', setPhoto, dropPhoto: () => go({ photo: '', photoError: false }),
      intro: d.intro, setIntro: (e) => go({ intro: e.target.value }),
      q: d.q, setQ: (e) => go({ q: e.target.value }),
      found: (writing && d.q.trim() ? this.sbFind(d.q) : []).filter((g) => !has(g.name)).slice(0, 6).map((g) => ({ color: g.color, artClass: this.sbArtClass(g), label: '+ ' + g.name, add: () => go({ picks: d.picks.concat([[g.name, '']]), q: '' }) })),
      picks: d.picks.map((k, i) => ({ color: (this.sbGame(k[0]) || {}).color || '#6B6470', artClass: this.sbArtClass(this.sbGame(k[0])),
        name: k[0], why: k[1], removeLabel: 'Remove ' + k[0], whyLabel: 'Why you recommend ' + k[0],
        setWhy: (e) => { const v = e.target.value; go({ picks: d.picks.map((x, n) => (n === i ? [x[0], v] : x)) }); },
        remove: () => go({ picks: d.picks.filter((x, n) => n !== i) }),
      })),
      hasError: !!d.error, error: d.error, publish,
    };
  }

  sbArrive() {
    const db = this.sbLoad();
    const at = db.guide || {};
    if (at.write) this.setState({ guideWriting: true });
    else if (at.id) this.setState({ guideId: at.id });
    if (at.id || at.write) this.sbSave(db, { guide: { from: at.from } });
  }

  // a new guide starts at its headline
  componentDidUpdate(p, s) {
    if (s && s.guideId !== (this.state || {}).guideId) { try { window.scrollTo(0, 0); } catch (e) { /* stay where we are */ } }
  }

  // The ten player types, two to a scale, with the symbol each one puts on a meeple
  sbTypePairs(open) {
    const copy = {
      strategic: ['Chess rook', 'Reads the whole board before touching a piece. Happy to look like they are losing until the plan pays off.', 'Brass: Birmingham'],
      party: ['Party sparks', 'Here for the table talk. A good night is one where nobody can remember the final score.', 'Just One'],
      multi: ['A crowd of three', 'Always asks who else is coming. More seats filled means more deals, more noise and more fun.', '7 Wonders'],
      solo: ['One player', 'Enjoys a quiet hour and a good puzzle. Does not need anyone else to be free on Thursday.', 'Friday'],
      long: ['Hourglass', 'Clears the evening and orders dinner to the table. Three hours is a warm-up.', 'Great Western Trail'],
      short: ['Lightning bolt', 'Wants the game taught, played and shuffled again inside half an hour.', 'Sea Salt & Paper'],
      board: ['Checkerboard', 'Likes a map to study and pieces to push around. Will notice if yours are crooked.', 'Catan'],
      card: ['Card with a heart', 'Would rather hold a good hand than a good position. Shuffles while they think.', 'The Crew'],
      coop: ['Linked rings', 'Wants everybody at the table to win, and takes it personally when the game does.', 'Pandemic'],
      comp: ['Trophy', 'Plays to win and remembers who did last time. A gracious loser, mostly.', 'Ticket to Ride'],
    };
    const lines = {
      mind: ['Strategic or party', 'Do you come to outthink people, or to laugh with them?'], table: ['Multiplayer or solo', 'How many chairs does a good night need?'],
      clock: ['Long or short', 'How much of the evening should one game take?'], kit: ['Board or card', 'What do you want in front of you?'], spirit: ['Co-op or competitive', 'Are you beating the game, or each other?'],
    };
    return this.sbAxes().map((ax) => ({
      title: lines[ax.key][0], line: lines[ax.key][1],
      types: [ax.a, ax.b].map((t) => Object.assign(this.sbType([0, 0, 0, 0, 0], false), {
        noun: t.noun, adj: t.adj, color: t.color, bg: t.bg, text: t.text, symbol: copy[t.key][0], about: copy[t.key][1], game: copy[t.key][2], open: () => open(copy[t.key][2]),
        isBalanced: false, ['is' + t.key.charAt(0).toUpperCase() + t.key.slice(1)]: true,
      })),
    }));
  }

  renderVals() {
    const S = this.state || {};
    const db = this.sbLoad();
    const profile = this.sbProfile(db);
    const nav = this.sbNav('guides');
    const gd = this.sbDetail(db, profile, {});
    const guides = this.sbGuides(db, profile, gd.open);
    const at = db.guide || {};
    const from = at.from === 'profile' ? ['your profile', 'profile.html'] : at.from === 'home' ? ['Home', 'index.html'] : at.from === 'person' ? ['the profile', 'player.html'] : at.from === 'community' ? ['the blog', 'community.html'] : ['Explore', 'explore.html'];
    const seen = [];
    guides.cards.forEach((c) => { if (!seen.some((x) => x.pole === c.pole)) seen.push(c); });
    const cur = seen.some((c) => c.pole === S.pole) ? S.pole : 'all';
    const chip = (key, label) => ({ label, on: cur === key ? 'true' : 'false', bg: cur === key ? '#262033' : '#FFFFFF', text: cur === key ? '#FBF1EC' : '#262033', border: cur === key ? '#262033' : '#EEDFD6', pick: () => this.setState({ pole: key }) });
    const next = guides.cards.filter((c) => c.id !== S.guideId).slice(0, 3);
    return Object.assign({}, nav, {
      myType: profile, typePairs: this.sbTypePairs(gd.open), ...this.sbCart(), foot: this.sbFooter(this.sbContact()), contact: this.sbContact(), guides, isIndex: !guides.isReading,
      cards: guides.cards.filter((c) => cur === 'all' || c.pole === cur), filters: [chip('all', 'All guides')].concat(seen.map((c) => chip(c.pole, c.forLabel))),
      next, hasNext: next.length > 0, back: { href: from[1], label: 'Back to ' + from[0], go: () => { if (at.from === 'community') this.sbIntent(this.sbLoad(), { to: 'community', tab: 'blog' }); } },
    });
  }
}
