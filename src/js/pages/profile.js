class Page extends Site {



  sbStart() {
    const S = this.state || {};
    const db = this.sbLoad();
    const saved = db.isGuest ? '' : db.onb || '';
    const step = S.startView || saved;
    const count = db.isGuest ? 0 : this.sbCount(db);
    const levels = this.sbLevels();
    const next = levels.find((l) => l.at > count) || null;
    const base = levels.filter((l) => l.at <= count).pop();
    const from = base ? base.at : 0;
    const go = (v) => {
      if (S.startView) { this.setState({ startView: v, startQ: '', startPage: 0, startLast: null, startTour: 0 }); return; }
      this.sbSave(db, { onb: v, newLevel: '' });
      this.setState({ startQ: '', startPage: 0, startLast: null, startTour: 0 });
    };
    const close = () => go('');
    const top = S.startTop || [];
    const starsOf = S.startStars || {};
    const tile = (g) => Object.assign({ name: g.name, color: '#FFFFFF' }, this.sbCover(g));
    const starRow = (name, now, pick) => [1, 2, 3, 4, 5].map((n) => ({ label: name + ': ' + n + (n === 1 ? ' star' : ' stars'), fill: now >= n ? '#E7A63E' : 'none', pick: () => pick(n) }));
    const q = (S.startQ || '').trim();
    const kind = S.startKind || 'all';
    const kinds = [
      ['all', 'Popular', () => true], ['strategy', 'Strategy', (g) => g.t[0] <= 35], ['party', 'Party', (g) => g.t[0] >= 65], ['coop', 'Co-op', (g) => !!g.isCoop], ['quick', 'Quick', (g) => g.t[2] >= 65], ['card', 'Card games', (g) => g.t[3] >= 60],
    ];
    const pool = (skip, size) => {
      if (step !== 'top' && step !== 'quick') return { tiles: [], more: false };
      const fits = kinds.find((k) => k[0] === kind)[2];
      let all = q ? this.sbFind(q) : this.sbCatalog().concat(this.sbLibrary().slice(0, 1500)).filter(fits);
      all = all.filter((g) => !skip(g.name));
      const pages = Math.max(1, Math.ceil(Math.min(all.length, 240) / size));
      const page = (S.startPage || 0) % pages;
      return { tiles: all.slice(page * size, page * size + size), more: pages > 1 };
    };
    const inTop = pool(() => false, 8);
    const rankedNames = (db.ranked || []).map((r) => r.name);
    const inQuick = pool((n) => rankedNames.indexOf(n) >= 0, 6);
    const toNext = next ? next.at - count : 0;
    const tour = [
      ['Log every game you play', 'Press Log a game when you finish. Add who played, the scores and your stars, and a review if you like.', 'isLog'],
      ['Find your next game', 'Explore has more than 21,000 games to search, sort and rank. Not sure? Roll the die.', 'isFind'],
      ['Watch your shelf grow', 'Collection keeps your ranks, journal and wishlist. Your three best games sit on My Shelf.', 'isShelf'],
      ['Meet other players', 'Community has events, game caf\u00e9s and shops. You can add friends once you reach 3 plays.', 'isMeet'],
      ['Play more, unlock more', 'Every game you log or rank counts toward the next unlock. Invite friends from your profile for 50 bonus points each.', 'isGrow'],
    ];
    const ti = Math.min(S.startTour || 0, tour.length - 1);
    const gained = !db.isGuest && db.newLevel ? levels.find((l) => l.key === db.newLevel) : null;
    // the note about a new level leaves by itself after a while
    if (gained && !step && this._sbGainFor !== gained.key) {
      this._sbGainFor = gained.key;
      setTimeout(() => { if (this._sbAlive === false) return; const now = this.sbLoad(); if (!now.isGuest && now.newLevel === gained.key) this.sbSave(now, { newLevel: '' }); }, 9000);
    }
    const need = step === 'levels' ? levels.find((l) => l.key === S.startNeed && l.at > count) : null;
    const slug = String((db.profile || {}).name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const link = location.origin + location.pathname.replace(/[^/]*$/, '') + '?from=' + encodeURIComponent(slug && slug !== 'you' ? slug : 'your-name');
    const refs = db.isGuest ? [] : db.referrals || [];
    const joined = refs.filter((r) => r.state === 'joined').length;
    const titles = { import: 'Do you use BoardGameGeek?', top: 'What are your top three games?', order: 'Want to rank them?', quick: 'Rank a few more games', tour: 'A quick tour', levels: need ? 'Unlock ' + need.name.toLowerCase() + ' at ' + need.at + ' plays' : 'Your levels' };
    return {
      isOpen: !!titles[step] && !(step === 'import' && S.imStep), title: titles[step] || '', isImport: step === 'import', toImport: () => this.sbImport(this.sbLoad()).open(), noImport: () => go('top'), isTop: step === 'top', isOrder: step === 'order', isQuick: step === 'quick', isTour: step === 'tour', isLevels: step === 'levels',
      close, key: (e) => { if (e && e.key === 'Escape') close(); },
      isFresh: !!db.fresh, isSeeded: !db.fresh,
      q: S.startQ || '', setQ: (e) => this.setState({ startQ: e.target.value, startPage: 0 }),
      kinds: kinds.map((k) => ({ label: k[1], pressed: k[0] === kind && !q ? 'true' : 'false', bg: k[0] === kind && !q ? '#262033' : '#FFFFFF', text: k[0] === kind && !q ? '#FBF1EC' : '#262033', border: k[0] === kind && !q ? '#262033' : '#EEDFD6', pick: () => this.setState({ startKind: k[0], startQ: '', startPage: 0 }) })),
      hasMore: step === 'top' ? inTop.more : inQuick.more, more: () => this.setState({ startPage: (S.startPage || 0) + 1 }),
      noHits: (step === 'top' ? inTop : inQuick).tiles.length === 0,
      // step 1: pick three
      topLine: top.length === 3 ? 'That is three. Tap one to swap it out.' : 'Pick up to three. You can change them any time.',
      games: inTop.tiles.map((g) => {
        const at = top.indexOf(g.name);
        return Object.assign(tile(g), { isPicked: at >= 0, num: String(at + 1), pressed: at >= 0 ? 'true' : 'false', ring: at >= 0 ? '#E35D45' : '#EEDFD6', pick: () => { if (at >= 0) this.setState({ startTop: top.filter((n) => n !== g.name) }); else if (top.length < 3) this.setState({ startTop: top.concat([g.name]) }); } });
      }),
      picked: top.map((n, i) => ({ name: n, color: (this.sbGame(n) || {}).color || '#6B6470', artClass: this.sbArtClass(this.sbGame(n)), num: String(i + 1), removeLabel: 'Remove ' + n, remove: () => this.setState({ startTop: top.filter((x) => x !== n) }) })), hasPicked: top.length > 0,
      canNext: top.length > 0, skip: () => go('quick'),
      toOrder: () => { if (!top.length) return; this.sbSave(db, { top3: top.slice(), owned: top.concat((db.owned || []).filter((n) => top.indexOf(n) < 0)), onb: 'order' }); this.setState({ startQ: '', startPage: 0 }); },
      // step 2: put them in order
      order: step !== 'order' ? [] : (top.length ? top : db.top3 || []).map((n, i, all) => {
        const g = this.sbGame(n) || { name: n, color: '#6B6470' };
        const move = (d) => () => { const l = all.slice(); l.splice(i, 1); l.splice(i + d, 0, n); this.setState({ startTop: l }); };
        return Object.assign(tile(g), { num: String(i + 1), canUp: i > 0, canDown: i < all.length - 1, up: move(-1), down: move(1), upLabel: 'Move ' + n + ' up', downLabel: 'Move ' + n + ' down', stars: starRow(n, starsOf[n] || 5, (s) => this.setState({ startStars: Object.assign({}, starsOf, { [n]: s }) })) });
      }),
      saveOrder: () => {
        const list = top.length ? top : db.top3 || [];
        let ranked = db.ranked || [];
        list.forEach((n) => { ranked = this.sbQuickRank(ranked, n, starsOf[n] || 5); });
        this.sbSave(db, { ranked, top3: list.slice(), onb: 'quick' });
      },
      // step 3: rank as many more as you like
      quick: inQuick.tiles.map((g) => Object.assign(tile(g), {
        meta: [g.players, g.time].filter(Boolean).join(' \u00b7 '),
        stars: starRow(g.name, 0, (s) => {
          this.sbSave(db, { ranked: this.sbQuickRank(db.ranked || [], g.name, s), owned: (db.owned || []).indexOf(g.name) >= 0 ? db.owned : (db.owned || []).concat([g.name]), wishlist: (db.wishlist || []).filter((n) => n !== g.name) });
          this.setState({ startLast: { name: g.name, stars: s, owned: (db.owned || []).indexOf(g.name) >= 0 } });
        }),
      })),
      hasLast: !!S.startLast, lastLine: S.startLast ? S.startLast.name + ' ranked at ' + S.startLast.stars + (S.startLast.stars === 1 ? ' star' : ' stars') : '',
      undo: () => { const l = S.startLast; if (!l) return; this.sbSave(db, { ranked: (db.ranked || []).filter((r) => r.name !== l.name), owned: l.owned ? db.owned : (db.owned || []).filter((n) => n !== l.name), newLevel: '' }); this.setState({ startLast: null }); },
      doneQuick: () => { if (S.startView) close(); else go('tour'); }, doneLabel: S.startView ? 'Done' : 'Continue',
      // progress toward the next level
      countLine: count + (count === 1 ? ' play' : ' plays'), pct: next ? Math.round(100 * (count - from) / (next.at - from)) : 100,
      nextLine: next ? toNext + ' more ' + (toNext === 1 ? 'play' : 'plays') + ' to unlock ' + next.name : 'Everything is unlocked',
      levelsList: levels.map((l) => ({ name: l.name, line: l.line, at: l.at + ' plays', isDone: count >= l.at, isLocked: count < l.at, ink: count >= l.at ? '#262033' : '#5C5566', bg: count >= l.at ? '#E1EFE6' : '#F6F2EE', state: count >= l.at ? 'Unlocked' : 'At ' + l.at + ' plays' })),
      levels: () => this.sbNeed(''), toQuick: () => this.setState({ startView: 'quick', startQ: '', startPage: 0, startLast: null }),
      // step 4: the tour
      tour: Object.assign({ isLog: false, isFind: false, isShelf: false, isMeet: false, isGrow: false, title: tour[ti][0], body: tour[ti][1], stepLine: (ti + 1) + ' of ' + tour.length, dots: tour.map((t, i) => ({ bg: i === ti ? '#E35D45' : '#EEDFD6' })), canBack: ti > 0, back: () => this.setState({ startTour: ti - 1 }), nextLabel: ti === tour.length - 1 ? 'Start playing' : 'Next', next: () => { if (ti === tour.length - 1) close(); else this.setState({ startTour: ti + 1 }); }, notLast: ti < tour.length - 1 }, { [tour[ti][2]]: true }),
      // a level was just reached
      hasGain: !!gained && !titles[step], hasGainHere: !!gained, gainName: gained ? gained.name : '', gainLine: gained ? gained.line : '', gainClose: () => this.sbSave(this.sbLoad(), { newLevel: '' }),
      // referrals
      link, copyLabel: S.refCopied ? 'Copied' : 'Copy link',
      copy: () => {
        const ok = () => { this.setState({ refCopied: true }); setTimeout(() => { if (this._sbAlive !== false) this.setState({ refCopied: false }); }, 2000); };
        const byHand = () => { try { const el = document.getElementById('ref-link'); el.focus(); el.select(); if (document.execCommand('copy')) ok(); } catch (e) { /* the link stays selected */ } };
        try { navigator.clipboard.writeText(link).then(ok, byHand); } catch (e) { byHand(); }
      },
      refs: refs.map((r) => ({ name: r.name, line: r.state === 'joined' ? '+50 points' : 'Joined, needs to rank 3 games', bg: r.state === 'joined' ? '#E1EFE6' : '#F6F2EE', text: r.state === 'joined' ? '#2E6B48' : '#5C5566' })),
      refLine: refs.length ? joined + (joined === 1 ? ' friend has' : ' friends have') + ' earned you ' + Math.min(joined, 10) * 50 + ' points so far.' : 'Nobody has joined with your link yet.',
    };
  }


  // Sent here to set a location: open the settings at that field
  sbArrive() {
    const it = this.sbTakeIntent('profile');
    if (!it || it.focus !== 'location') return;
    this.setState({ editing: true, draft: null, saved: false });
    this.sbReveal('pf-loc');
    setTimeout(() => { const el = this._sbAlive === false ? null : document.getElementById('pf-loc'); if (el) el.focus({ preventScroll: true }); }, 160);
  }

  // with no mouse to hover, pressing the meeple opens the menu instead of the profile you are already on
  sbNotes() {
    const n = super.sbNotes();
    return Object.assign(n, { press: (e) => { let touch = false; try { touch = matchMedia('(hover: none)').matches; } catch (err) { touch = false; } if (touch) { if (e && e.preventDefault) e.preventDefault(); this.setState({ meOpen: !(this.state || {}).meOpen }); } } });
  }

  renderVals() {
    const S = this.state || {};
    const db = this.sbLoad();
    const profile = this.sbProfile(db);
    const contact = this.sbContact();
    const st = this.sbStanding(db);
    const saved = db.profile;
    const draft = Object.assign({ bio: '' }, saved, S.draft || {});
    // Meeple colour: saved the moment it is picked, so every page follows
    const meeple = this.sbYou();
    const paint = (hex) => this.sbSave(db, { profile: Object.assign({}, saved, { color: hex.toUpperCase() }) });
    const swatches = [['Orange', '#FF9F0A'], ['Blue', '#344FD0'], ['Pink', '#E75AAE'], ['Green', '#0A8F08'], ['Purple', '#9A2EAB'], ['Red', '#FF0014'], ['Black', '#000000'], ['White', '#FFFFFF'], ['Yellow', '#FFF500'], ['Coral', '#E35D45']].map((c) => {
      const on = c[1].toLowerCase() === meeple.toLowerCase();
      return { name: c[0], color: c[1], pressed: on ? 'true' : 'false', ring: on ? '#262033' : 'transparent', pick: () => { paint(c[1]); this.setState({ hexText: null }); } };
    });
    const hexText = typeof S.hexText === 'string' ? S.hexText : meeple.toUpperCase();
    const fullHex = (t) => {
      const h = t.trim().replace(/^#/, '');
      return /^[0-9a-f]{6}$/i.test(h) ? '#' + h : /^[0-9a-f]{3}$/i.test(h) ? '#' + h.split('').map((x) => x + x).join('') : '';
    };
    const mp = {
      isOpen: !!S.mpOpen, expanded: S.mpOpen ? 'true' : 'false', color: meeple.toLowerCase(), swatches, hexText,
      badHex: typeof S.hexText === 'string' && !fullHex(S.hexText),
      toggle: () => this.setState({ mpOpen: !S.mpOpen, hexText: null }),
      close: () => this.setState({ mpOpen: false, hexText: null }),
      setAny: (e) => { const h = fullHex(e.target.value); if (h) { paint(h); this.setState({ hexText: null }); } },
      setHex: (e) => { const t = e.target.value; this.setState({ hexText: t }); if (/^#?[0-9a-f]{6}$/i.test(t.trim())) paint(fullHex(t)); },
      doneHex: () => { const h = fullHex(hexText); if (h) { paint(h); this.setState({ hexText: null }); } },
    };
    const setField = (k) => (e) => this.setState({ draft: Object.assign({}, S.draft || {}, { [k]: e.target.value }), saved: false });

    const top3 = db.top3 || [];
    const slotOpen = typeof S.slot === 'number' ? S.slot : -1;
    const top = [0, 1, 2].map((i) => {
      const g = this.sbGame(top3[i]);
      const your = g ? this.sbYour(db, g.name) : null;
      return {
        num: String(i + 1), label: g ? g.name : 'Choose a game', color: g ? g.color : '#B9AFC0',
        artClass: g ? 'sb-art ' + this.sbArtClass(g) : '',
        sub: g ? (your.isRanked ? your.score + '\u2605' : 'Not ranked yet') : 'Empty slot',
        pick: () => this.setState({ slot: i }),
      };
    });
    const rankedNames = (db.ranked || []).map((r) => r.name);
    // Trophies: a cup for a top three score on all of Boardgamr or the most wins among friends, a star for each level unlocked
    const metals = [['#E7A63E', '#B87A1C'], ['#D3CCD8', '#8E8598'], ['#D0946A', '#93592F']];
    const cupNames = Object.keys(db.wins || {}).concat((db.log || []).map((p) => p.game)).filter((n, i, all) => n && all.indexOf(n) === i);
    const worldCups = [];
    const friendCups = [];
    cupNames.forEach((n) => {
      const g = this.sbGame(n);
      const high = g ? this.sbHighScores(db, g) : { has: false };
      const rows = high.has ? high.boards[0].rows : [];
      const mine = rows.length >= 5 ? rows.find((r) => r.name === 'You' || r.name === 'Your table') : null;
      const at = mine ? Number(mine.place) : 0;
      if (at >= 1 && at <= 3) { worldCups.push({ game: n, name: n, at, isCup: true, isStar: false, mark: String(at), line: 'World #' + at, fill: metals[at - 1][0], dark: metals[at - 1][1], ink: '#262033' }); return; }
      const table = this.sbTable(db, n);
      if (table.wins > 0 && table.rank === 1) friendCups.push({ game: n, name: n, wins: table.wins, isCup: true, isStar: false, mark: '1', line: 'Friends #1', fill: '#E35D45', dark: '#A83C29', ink: '#FFFFFF' });
    });
    worldCups.sort((a, b) => a.at - b.at);
    friendCups.sort((a, b) => b.wins - a.wins);
    const played = this.sbCount(db);
    const levelCups = this.sbLevels().filter((l) => l.at <= played).reverse().map((l) => ({ name: l.name, isCup: false, isStar: true, mark: String(l.at), line: '', fill: '#E7A63E', dark: '#B87A1C', ink: '#262033' }));
    const allCups = worldCups.concat(friendCups.slice(0, 4), levelCups, friendCups.slice(4));
    const cups = {
      list: S.cupsAll ? allCups : allCups.slice(0, 3), hasAny: allCups.length > 0, isEmpty: !allCups.length,
      count: allCups.length ? allCups.length + (allCups.length === 1 ? ' trophy' : ' trophies') : 'None yet',
      hasMore: allCups.length > 3, expanded: S.cupsAll ? 'true' : 'false', moreLabel: S.cupsAll ? 'Show fewer' : 'Show all ' + allCups.length,
      toggle: () => this.setState({ cupsAll: !S.cupsAll }),
    };
    const cupOf = (n) => worldCups.concat(friendCups).find((c) => c.game === n) || null;
    // Ranked games as boxes on a cube shelf: one cube per star rating, best on top
    const stackGames = rankedNames.map((n) => ({ n, g: this.sbGame(n), your: this.sbYour(db, n) }))
      .filter((x) => x.your.isRanked).sort((a, b) => a.your.overall - b.your.overall)
      .map((x, i) => {
        const color = x.g ? x.g.color : '#6B6470';
        const hasSide = this.sbHasSide(x.g);
        return {
          open: (e) => { stack.shake(e); this.sbSave(this.sbLoad(), { page: { game: x.n, from: 'profile' } }); },
          openLabel: 'See ' + x.n + ', your number ' + x.your.overall + ', ' + x.your.score + ' stars',
          stars: x.your.stars, place: String(x.your.overall), name: x.n, color, ink: color === '#E7A63E' ? '#262033' : '#FFFFFF',
          tilt: [-1.5, 1, -0.8, 1.4, -1.1, 0.6][i % 6], line: x.your.score + '\u2605',
          hasCup: !!cupOf(x.n), cupFill: (cupOf(x.n) || {}).fill || '', cupDark: (cupOf(x.n) || {}).dark || '',
          nameSize: x.n.length <= 9 ? 17 : x.n.length <= 13 ? 13 : 10.5, hasSide, isPlain: !hasSide, artClass: this.sbArtClass(x.g), sideClass: hasSide ? 'sb-side-' + x.g.art : '',
        };
      });
    const deco = (n, games) => games.length ? -1 : [5, 4, 3, 2, 1].filter((k) => k > n && !stackGames.some((x) => x.stars === k)).length;
    const stack = {
      shelves: [5, 4, 3, 2, 1].map((n) => {
        const games = stackGames.filter((x) => x.stars === n);
        return {
          games: games.slice(0, 30), mode: games.length ? '' : 'is-empty', you: meeple,
          // One ornament per empty shelf: cat, picture, plant, then books, yarn or dice depending on how many games are ranked
          isCat: deco(n, games) === 0, isFrame: deco(n, games) === 1, isPlant: deco(n, games) === 2,
          isBooks: deco(n, games) === 3 && stackGames.length % 3 === 0, isYarn: deco(n, games) === 3 && stackGames.length % 3 === 1, isDice: deco(n, games) === 3 && stackGames.length % 3 === 2, label: n + (n === 1 ? ' star' : ' stars'), marks: '\u2605'.repeat(n),
          count: games.length > 30 ? '30 of ' + games.length + ' games' : games.length ? games.length + (games.length === 1 ? ' game' : ' games') : 'Empty for now',
        };
      }),
      hasGames: stackGames.length > 0, isEmpty: !stackGames.length,
      shake: (e) => {
        const box = e.currentTarget && e.currentTarget.querySelector('.stack-box');
        if (!box || !box.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        box.animate({ rotate: ['0deg', '-5deg', '4deg', '-3deg', '1.5deg', '0deg'] }, { duration: 450, easing: 'ease' });
      },
      toRanks: () => this.sbIntent(this.sbLoad(), { to: 'collection', tab: 'ranks' }),
    };
    const rest = this.sbCatalog().map((g) => g.name).filter((n) => rankedNames.indexOf(n) < 0);
    const pick = {
      isOpen: slotOpen >= 0, heading: 'Choose your number ' + (slotOpen + 1),
      close: () => this.setState({ slot: -1 }),
      options: slotOpen < 0 ? [] : rankedNames.concat(rest).map((n) => {
        const g = this.sbGame(n);
        const your = this.sbYour(db, n);
        const at = top3.indexOf(n);
        return {
          name: n, color: g ? g.color : '#6B6470', artClass: g ? 'sb-art ' + this.sbArtClass(g) : '', bg: at === slotOpen ? '#F6F2EE' : 'transparent',
          sub: (your.isRanked ? your.score + '\u2605' : 'Not ranked yet') + (at >= 0 && at !== slotOpen ? ' \u00b7 currently your number ' + (at + 1) : ''),
          pick: () => {
            const next = [top3[0] || '', top3[1] || '', top3[2] || ''];
            if (at >= 0 && at !== slotOpen) next[at] = next[slotOpen];
            next[slotOpen] = n;
            this.sbSave(db, { top3: next });
            this.setState({ slot: -1 });
          },
        };
      }),
    };

    const toggles = [
      ['eventReminders', 'Event reminders', 'An email the morning of an event you host or said you are going to.'],
      ['publicProfile', 'Public profile', 'Let other players find your shelf, bio, player type and top three. When this is off, the rankings show your player type instead of your name.'],
    ].map((t) => {
      const on = saved[t[0]] !== false;
      return {
        label: t[1], desc: t[2], on: on ? 'true' : 'false', track: on ? '#4C8B67' : '#B9AFC0', knob: on ? '27px' : '5px',
        toggle: () => this.sbSave(db, { profile: Object.assign({}, saved, { [t[0]]: !on }) }),
      };
    });

    const circle = this.sbPeople();
    const pals = circle.friends.concat(circle.requests.filter((p) => (db.requestDone || {})[p.id] === 'accepted'));
    const boardRows = pals.map((f) => {
      const w = Object.keys(f.data.wins || {}).reduce((a, n) => a + f.data.wins[n], 0);
      return { name: f.name, id: f.id, avatar: f.color, wins: w, points: f.data.points || 0, me: false };
    });
    boardRows.push({ name: saved.name || 'You', avatar: meeple, wins: st.wins, points: st.points, me: true });
    boardRows.sort((a, b) => (b.points - a.points) || (a.me ? -1 : 1));
    const board = boardRows.map((r, i) => ({
      isMe: r.me, isFriend: !r.me, see: r.me ? () => {} : this.sbSee(r.id), place: String(i + 1), name: r.name, avatar: r.avatar, avatarBg: this.sbTint(r.avatar),
      line: r.wins + (r.wins === 1 ? ' win' : ' wins'), pts: this.sbNum(r.points) + ' pts',
      bg: r.me ? '#F6DAD3' : 'transparent', weight: r.me ? 700 : 600,
    }));
    // Friends and following, shown the way player pages show them
    const toName = (x) => ({ name: x.name, see: this.sbSee(x.id) });
    const follows = circle.experts.filter((x) => (db.following || {})[x.id]);
    const nets = [['friends', pals.map(toName), pals.length === 1 ? 'friend' : 'friends'], ['following', follows.map(toName), 'following']].filter((n) => n[1].length);
    const netNow = nets.find((n) => n[0] === S.netFor) || null;
    const netTabs = nets.map((n) => ({ count: String(n[1].length), label: n[2], expanded: n === netNow ? 'true' : 'false', toggle: () => this.setState({ netFor: n === netNow ? null : n[0] }) }));
    const boardLine = !pals.length ? '' : 'You are #' + (boardRows.findIndex((r) => r.me) + 1) + ' of ' + boardRows.length;

    // Journal pages, counted the way the Journal tab does: every logged play, plus games ranked at sign-up that have no ranking page yet
    const logged = db.log || [];
    const isRanking = (p, at) => !!p.stars && (typeof p.ranked === 'boolean' ? p.ranked : !logged.slice(at + 1).some((x) => x.game === p.game && x.stars === p.stars));
    const journalCount = logged.length + ((db.ranked || []).filter((r) => !logged.some((p, at) => p.game === r.name && isRanking(p, at))).length);

    const confirming = !!S.resetAsk;
    // Edit mode: opens the settings under the header, which previews the name, location and bio as they are typed
    const editing = !!S.editing;
    const shown = editing ? draft : saved;
    const fullOk = (draft.fullName || '').replace(/[^\p{L}]/gu, '').length >= 2;
    const saveDraft = () => (draft.name || '').trim().length < 3 ? BG.toast('Your display name needs at least 3 characters.') : !fullOk ? BG.toast('Your full name cannot be empty.') : this.sbOurs(draft.name) || this.sbOurs(draft.fullName) ? BG.toast('Names cannot include \u201cBoardgamr\u201d.') : this.sbSave(db, { profile: Object.assign({}, saved, { name: (draft.name || '').trim() || saved.name, fullName: (draft.fullName || '').trim().replace(/\s+/g, ' '), location: (draft.location || '').trim(), bio: (draft.bio || '').trim() }) });
    const edit = {
      isOn: editing, isOff: !editing, mode: editing ? 'pf-editing' : '', expanded: editing ? 'true' : 'false',
      label: editing ? 'Done editing' : 'Edit profile and settings', bg: editing ? '#262033' : '#FBF1EC', pad: editing ? 20 : 0,
      toggle: () => {
        if (editing && S.draft) saveDraft();
        this.setState({ editing: !editing, draft: null, saved: false, mpOpen: false, hexText: null, resetAsk: false });
      },
    };
    return Object.assign({}, this.sbNav('profile'), {
      ...this.sbCart(), foot: this.sbFooter(this.sbContact()), contact, me: profile, mp, edit,
      who: {
        name: shown.name || 'You', full: (shown.fullName || '').trim(), hasFull: !!(shown.fullName || '').trim(),
        place: shown.location ? '\u00b7 ' + shown.location : '\u00b7 Location not set',
        bio: (shown.bio || '').trim(), hasBio: !!(shown.bio || '').trim(),
        stats: st.games + ' games \u00b7 ' + st.plays + ' plays \u00b7 ' + st.wins + ' wins \u00b7 ' + st.ranked + ' ranked',
        rank: st.rankLabel, level: st.level + ' \u00b7 ' + st.pointsLabel,
        entries: journalCount + (journalCount === 1 ? ' entry' : ' entries'),
        toJournal: () => this.sbIntent(this.sbLoad(), { to: 'collection', tab: 'log' }),
      },
      netTabs, hasNets: nets.length > 0, netOpen: !!netNow, netNames: netNow ? netNow[1] : [],
      top, stack, cups, pick, draft, board, boardLine, noFriends: !pals.length, findFriends: () => this.sbIntent(this.sbLoad(), { to: 'community', tab: 'players' }),
      setName: setField('name'), setFull: setField('fullName'), fullNote: saved.fullShow === 'all' ? 'Every signed-in player sees it under your display name.' : saved.fullShow === 'me' ? 'Only you see it.' : 'Your friends see it under your display name.', fullWho: [['all', 'Everyone'], ['friends', 'Friends'], ['me', 'Only me']].map((w) => { const on = (saved.fullShow || 'friends') === w[0]; return { label: w[1], pressed: on ? 'true' : 'false', bg: on ? '#262033' : '#FFFFFF', text: on ? '#FBF1EC' : '#262033', line: on ? '#262033' : '#EEDFD6', pick: () => { const now = this.sbLoad(); this.sbSave(now, { profile: Object.assign({}, now.profile, { fullShow: w[0] }) }); } }; }), setEmail: setField('email'), setLocation: setField('location'), setBio: setField('bio'), bioCount: (draft.bio || '').length + ' of 160',
      save: () => {
        const ok = fullOk && (draft.name || '').trim().length >= 3 && !this.sbOurs(draft.name) && !this.sbOurs(draft.fullName);
        saveDraft();
        this.setState(ok ? { draft: null, saved: true } : { saved: false });
      },
      isSaved: !!S.saved,
      toggles,
      signOut: () => { this.setState({ editing: false, draft: null }); this.sbSave(db, { guest: true }); try { window.scrollTo(0, 0); } catch (e) { /* stay */ } },
      typeGuide: () => this.sbSave(this.sbLoad(), { guide: { id: 'types', from: 'profile' } }),
      reset: () => {
        if (!confirming) { this.setState({ resetAsk: true }); return; }
        const fresh = this.sbDefaults();
        delete fresh.rev;
        delete fresh.guest;
        this.sbSave(db, Object.assign(fresh, { imported: false, profile: saved, customs: [], sheets: {}, waitlist: {}, saved: [], savedToo: [], threads: [], guides: [], comments: {} }));
        this.setState({ resetAsk: false, draft: null, saved: false, slot: -1 });
      },
      hasCrown: this.sbHas(db, 'crown'), resetLabel: confirming ? 'Tap again to clear everything' : 'Reset my data',
    });
  }
}
