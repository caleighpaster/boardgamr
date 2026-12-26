class Page extends Site {

  // ───────── Player pages: what someone shares on their profile. Boardgamr's own page is written here ─────────
  sbPersonData(p) {
    if (p.id === 'scoreboard') {
      this.sbCatalog();
      const site = (this._sbRankList || []).map((g) => g.name);
      return {
        bio: 'The house account. We explain how Boardgamr works, write up the player types, and pick games for every kind of table.', scores: [0.2, -0.45, 0.25, -0.15, -0.2],
        ranked: [], own: site, top3: site.slice(0, 3), wins: {}, points: 0, count: 0, pals: [], follows: [],
        lists: [['Start here', 'Five boxes for a brand new shelf.', ['Catan', 'Codenames', 'Pandemic', 'Azul', 'Ticket to Ride']], ['One for every type', 'A first game for five kinds of player.', ['Brass: Birmingham', 'Just One', 'Friday', 'Pandemic', 'Sea Salt & Paper']]],
      };
    }
    const d = p.data || {};
    return {
      bio: d.bio || '', scores: p.scores, ranked: p.ranked || [], own: d.owned || [], top3: d.top3 || [], wins: d.wins || {}, points: d.points || 0, count: d.count || 0, pals: d.pals || [], follows: d.follows || [],
      lists: (d.lists || []).filter((l) => (l[1] || []).length).map((l) => [l[0], l[2] || '', l[1]]),
    };
  }




  renderVals() {
    const S = this.state || {};
    const db = this.sbLoad();
    const profile = this.sbProfile(db);
    const log = this.sbLog(db);
    const gd = this.sbDetail(db, profile, { rank: log.open });
    const nav = this.sbNav('person');
    const ppl = this.sbPeople();
    const at = db.person || {};
    this.sbLibrary();
    const p = ppl.all.concat(ppl.experts).find((x) => x.id === at.id) || ppl.experts[0];
    const data = this.sbPersonData(p);
    const house = p.id === 'scoreboard';
    const isExpert = house || !!p.isExpert;
    const asks = db.requestDone || {};
    const isRequest = ppl.requests.indexOf(p) >= 0 && asks[p.id] !== 'ignored';
    const isFriend = ppl.friends.indexOf(p) >= 0;
    const first = p.short || p.name;
    const own = (n) => FR ? deFr(n) : n + (/s$/.test(n) ? '\u2019' : '\u2019s');
    const scores = data.scores;
    const type = this.sbType(scores, false);
    const positions = scores.map((s) => Math.round(50 + 50 * s));
    const rows = this.sbRows(positions).map((r, i) => Object.assign(r, { showYou: !!S.compare, you: Math.max(4, Math.min(96, profile.positions[i])) }));
    const match = this.sbPeerMatch(profile, scores);
    const near = rows.map((r, i) => ({ gap: Math.abs(positions[i] - profile.positions[i]), i })).sort((a, b) => a.gap - b.gap);
    const axName = (i) => { const ax = this.sbAxes()[i]; return ax.a.label.toLowerCase() + ' or ' + ax.b.label.toLowerCase(); };

    const winsOn = (n) => data.wins[n] || 0;
    const wins = Object.keys(data.wins).reduce((a, n) => a + data.wins[n], 0);
    const points = data.points;
    const starsOf = (n) => { if (house) { const g = this.sbGame(n) || (this._sbRankList || []).find((y) => y.name === n); return g ? this.sbRating(g) : ''; } const x = data.ranked.find((y) => y.name === n); return x ? x.score.toFixed(2) : ''; };

    // reviews and plays
    const theirPlays = BG.world.plays.filter((x) => x.by === p.id);
    const reviews = theirPlays.filter((x) => x.review).map((x) => ({ kind: 'review', id: x.id, game: x.game, at: x.at, score: x.score ? Number(x.score).toFixed(1) : '\u2013', text: x.review, locked: x.vis === 'friends' }));
    const myName = (db.profile || {}).name;
    const wonBy = (w) => (w === 'Team' ? 'The table won' : w === 'Game' ? 'The game won' : w === 'You' ? 'You won' : !w || w === 'Nobody' ? '' : w === myName ? 'You won' : w === first ? first + ' won' : w + ' won');
    const plays = theirPlays.filter((x) => !x.review).map((x) => ({ kind: 'play', id: x.id, game: x.game, at: x.at, text: x.players.length > 1 ? 'With ' + x.players.filter((n) => n !== p.name).map((n) => (n === myName ? 'you' : n)).join(', ') + (x.result ? '. ' + this.sbResult(x.result) : '') : this.sbResult(x.result) || '', result: wonBy(x.winner), good: x.winner === p.name || x.winner === 'Team' }));
    const show = S.feed || 'all';
    const items = reviews.concat(plays).filter((x) => show === 'all' || x.kind === show).sort((a, b) => b.at - a.at);
    const limit = S.more ? 60 : 6;
    const feed = items.slice(0, limit).map((x) => {
      const g = this.sbGame(x.game) || this.sbUnknown(x.game, '');
      return Object.assign({
        game: x.game, date: BG.ago(x.at), canReport: !db.isGuest && x.kind === 'review', report: () => this.sfReport('play', x.id, p), verb: x.kind === 'review' ? 'Reviewed' : 'Played', isReview: x.kind === 'review', isLocked: !!x.locked, score: x.score || '', text: x.text,
        hasResult: !!x.result, result: x.result || '', resultColor: x.good ? '#2E6B48' : '#5C5566', color: g ? g.color : '#6B6470', openLabel: 'See ' + x.game, open: () => gd.open(x.game),
      }, this.sbCover(g));
    });

    const asBox = (n) => {
      const g = this.sbGame(n) || { name: n, color: '#6B6470', tag: '' };
      const r = starsOf(n);
      const w = winsOn(n);
      const has = (db.owned || []).indexOf(n) >= 0;
      return Object.assign({
        name: n, color: g.color, line: r ? '\u2605 ' + r + (w ? ' \u00b7 ' + w + (w === 1 ? ' win' : ' wins') : '') : w ? w + (w === 1 ? ' win' : ' wins') : g.tag, both: has,
        openLabel: 'See ' + n, open: () => gd.open(n),
      }, this.sbCover(g));
    };

    const mine = db.lists || [];
    const topThree = data.top3.concat(data.ranked.map((x) => x.name), data.own).filter((n, i, l) => n && l.indexOf(n) === i).slice(0, 3).map(asBox)
      .map((g, i) => Object.assign({}, g, { num: i + 1, topLabel: 'Number ' + (i + 1) + ': ' + g.name }));
    const owns = data.own.length;

    // The bookcase, as on your own profile: a shelf for each star rating they gave, then what they own but have not rated
    const boxes = (names, from, scored) => names.map((n, i) => {
      const g = this.sbGame(n);
      const hasSide = this.sbHasSide(g);
      const cup = cupOf(n);
      return {
        name: n, color: g ? g.color : '#6B6470', ink: g && g.color === '#E7A63E' ? '#262033' : '#FFFFFF', place: scored ? String(from + i + 1) : '', tilt: [-1.5, 1, -0.8, 1.4, -1.1, 0.6][(from + i) % 6],
        line: asBox(n).line, nameSize: n.length <= 9 ? 17 : n.length <= 13 ? 13 : 10.5, hasSide, isPlain: !hasSide, artClass: this.sbArtClass(g), sideClass: hasSide ? 'sb-side-' + g.art : '',
        hasCup: !!cup, cupFill: cup ? cup.fill : '', cupDark: cup ? cup.dark : '', openLabel: 'See ' + n, open: () => gd.open(n),
      };
    });
    const count = data.count;
    const metals = [['#E7A63E', '#B87A1C'], ['#D3CCD8', '#8E8598'], ['#D0946A', '#93592F']];
    const worldCups = [];
    const friendCups = [];
    if (!house) {
      Object.keys(data.wins).concat(Object.keys((p.data || {}).best || {})).filter((n, i, l) => l.indexOf(n) === i).map((n) => this.sbGame(n)).filter(Boolean).forEach((g) => {
        const high = this.sbHighScores(db, g);
        const row = high.has && high.boards[0].rows.length >= 5 ? high.boards[0].rows.find((r) => r.name === first) : null;
        const spot = row ? Number(row.place) : 0;
        if (spot >= 1 && spot <= 3) { worldCups.push({ game: g.name, name: g.name, isCup: true, isStar: false, mark: String(spot), line: 'World #' + spot, fill: metals[spot - 1][0], dark: metals[spot - 1][1], ink: '#262033' }); return; }
        const table = this.sbTable(db, g.name);
        if (isFriend && table.leader === first && table.leaderWins > 0) friendCups.push({ game: g.name, name: g.name, wins: table.leaderWins, isCup: true, isStar: false, mark: '1', line: 'Friends #1', fill: '#E35D45', dark: '#A83C29', ink: '#FFFFFF' });
      });
    }
    const levelCups = house ? [] : this.sbLevels().filter((l) => l.at <= count).reverse().map((l) => ({ name: l.name, isCup: false, isStar: true, mark: String(l.at), line: '', fill: '#E7A63E', dark: '#B87A1C', ink: '#262033' }));
    const allCups = worldCups.concat(friendCups.slice(0, 4), levelCups, friendCups.slice(4));
    const cupsAll = S.cupsFor === p.id;
    const cups = {
      show: !house, list: cupsAll ? allCups : allCups.slice(0, 3), hasAny: allCups.length > 0, isEmpty: !allCups.length, count: allCups.length ? allCups.length + (allCups.length === 1 ? ' trophy' : ' trophies') : 'None yet',
      hasMore: allCups.length > 3, expanded: cupsAll ? 'true' : 'false', moreLabel: cupsAll ? 'Show fewer' : 'Show all ' + allCups.length, toggle: () => this.setState({ cupsFor: cupsAll ? null : p.id }),
    };
    const cupOf = (n) => worldCups.concat(friendCups).find((c) => c.game === n) || null;
    const byScore = data.ranked.map((x) => ({ game: x.name, stars: x.stars }));
    const shelves = [];
    let placed = 0;
    // Boardgamr's shelf: the site's ranking, in the site's order, a hundred games at a time
    const deep = house ? Math.min(data.own.length, 100 * (1 + (S.deeper || 0))) : 0;
    const cuts = [0, 10, 25, 50, 100];
    for (let at100 = 200; at100 < deep + 100; at100 += 100) cuts.push(at100);
    for (let i = 1; i < cuts.length && cuts[i - 1] < deep; i++) {
      const to = Math.min(cuts[i], deep);
      shelves.push({ games: boxes(data.own.slice(cuts[i - 1], to), cuts[i - 1], true), mode: '', label: i === 1 ? 'Top ' + to : '#' + this.sbNum(cuts[i - 1] + 1) + ' to #' + this.sbNum(to), marks: '', count: (to - cuts[i - 1]) + ' games' });
    }
    if (!house) [5, 4, 3, 2, 1].forEach((n) => {
      const here = byScore.filter((r) => r.stars === n).map((r) => r.game);
      if (here.length) shelves.push({ games: boxes(here.slice(0, 30), placed, true), mode: '', label: n + (n === 1 ? ' star' : ' stars'), marks: '\u2605'.repeat(n), count: here.length > 30 ? '30 of ' + here.length + ' games' : here.length + (here.length === 1 ? ' game' : ' games') });
      placed += here.length;
    });
    const unrated = house ? [] : data.own.filter((n) => !byScore.some((r) => r.game === n)).slice(0, 30);
    if (unrated.length) shelves.push({ games: boxes(unrated, placed, false), mode: '', label: 'Not rated yet', marks: '', count: unrated.length + (unrated.length === 1 ? ' game' : ' games') });
    const stack = { shelves, hasGames: shelves.length > 0, isEmpty: !shelves.length, emptyLine: house ? 'Loading the rankings…' : 'Nothing on this shelf yet.', isSite: house, canDeepen: house && deep < data.own.length, deepen: () => this.setState({ deeper: (S.deeper || 0) + 1 }), title: house ? 'Boardgamr rankings' : isExpert ? 'Their rankings' : own(first) + ' rankings', ownLine: house ? (owns ? this.sbNum(owns) + ' games, ranked by the whole site' : '') : 'Owns ' + this.sbNum(owns) + (owns === 1 ? ' game' : ' games') };

    // where they stand among your friends, counted the same way as on your profile
    const hasBoard = isFriend && !house && !db.isGuest;
    const mySt = this.sbStanding(db);
    const seats = !hasBoard ? [] : ppl.friends.concat(ppl.friends.indexOf(p) < 0 ? [p] : []).map((f) => {
      const w = Object.keys(f.data.wins || {}).reduce((a, n) => a + f.data.wins[n], 0);
      return { id: f.id, name: f.name, avatar: f.color, wins: w, points: f.data.points || 0, here: f.id === p.id };
    }).concat([{ id: '', name: L('You'), avatar: this.sbYou(), wins: mySt.wins, points: mySt.points, here: false }]).sort((a, b) => b.points - a.points);
    const board = seats.map((r, i) => ({
      isMe: r.here || !r.id, isFriend: !r.here && !!r.id, see: () => this.sbSave(this.sbLoad(), { person: { id: r.id, from: at.from } }), place: String(i + 1), name: r.name, avatar: r.avatar, avatarBg: this.sbTint(r.avatar),
      line: r.wins + (r.wins === 1 ? ' win' : ' wins'), pts: this.sbNum(r.points) + ' pts', bg: r.here ? '#F6DAD3' : 'transparent', weight: r.here ? 700 : 600,
    }));
    const boardLine = first + ' is #' + (seats.findIndex((r) => r.here) + 1) + ' of ' + seats.length;
    const tier = [[2500, 'Legend'], [1500, 'Champion'], [900, 'Contender'], [400, 'Regular'], [0, 'Rookie']].find((x) => points >= x[0])[1];
    const entries = reviews.length + plays.length;

    const lists = data.lists.map((l, i) => {
      const key = p.id + '-' + l[0];
      const saved = mine.some((x) => x.src === key);
      const opened = S.openLists || {};
      const full = !!opened[key];
      const moreLabel = full ? 'Show fewer' : 'Show ' + (l[2].length - 3) + ' more';
      return {
        name: l[0], blurb: l[1], hasBlurb: !!l[1], countLine: l[2].length + (l[2].length === 1 ? ' game' : ' games'),
        hasMore: l[2].length > 3, expanded: full ? 'true' : 'false', moreLabel, moreAria: moreLabel + ' in ' + l[0],
        toggle: () => this.setState({ openLists: Object.assign({}, opened, { [key]: !full }) }),
        games: (full ? l[2] : l[2].slice(0, 3)).map((n) => { const g = this.sbGame(n); return Object.assign({ name: n, color: g ? g.color : '#6B6470', open: () => gd.open(n) }, this.sbCover(g)); }),
        saveLabel: saved ? 'Saved to your lists' : 'Save to my lists', saveBg: saved ? '#E1EFE6' : '#FFFFFF', saveText: saved ? '#2E6B48' : '#262033', saveBorder: saved ? '#E1EFE6' : '#262033',
        save: () => this.sbSave(db, { lists: saved ? mine.filter((x) => x.src !== key) : mine.concat([{ id: 'l' + Date.now(), src: key, name: l[0] + ' (' + first + ')', about: l[1], games: l[2].slice() }]) }),
      };
    });

    // friends you share with this player, their friends and the accounts they follow
    const goTo = (x) => ({ name: x.name, href: 'player.html', see: () => this.sbSave(this.sbLoad(), { person: { id: x.id, from: at.from } }) });
    const knows = (x) => data.pals.indexOf(x.id) >= 0;
    const mutuals = db.isGuest ? [] : ppl.friends.filter((x) => x.id !== p.id && knows(x)).map((x) => ({ name: x.short, color: x.color, tint: this.sbTint(x.color), see: () => this.sbSave(this.sbLoad(), { person: { id: x.id, from: at.from } }) }));
    const theirFriends = (isFriend && !db.isGuest ? [{ name: 'You', href: 'profile.html', see: () => {} }] : []).concat(ppl.all.filter((x) => x.id !== p.id && knows(x)).map(goTo));
    const theirFollows = ppl.experts.filter((x) => data.follows.indexOf(x.id) >= 0).map(goTo);
    const nets = [['friends', theirFriends, theirFriends.length === 1 ? 'friend' : 'friends'], ['following', theirFollows, L('following')]].filter((n) => n[1].length);
    const netNow = nets.find((n) => S.netFor === p.id + '|' + n[0]) || null;
    const netTabs = nets.map((n) => ({ count: String(n[1].length), label: n[2], expanded: n === netNow ? 'true' : 'false', toggle: () => this.setState({ netFor: n === netNow ? null : p.id + '|' + n[0] }) }));

    // what you can do here depends on who it is
    const following = !!(db.following || {})[p.id];
    const pal = this.sbFriendBtn(db, p);
    const red = (b) => (b.pressed === 'true' ? b : Object.assign({}, b, { bg: '#E35D45', text: '#FFFFFF', border: '#E35D45' }));
    // an expert can be a friend, someone you follow, or both: each has its own button
    const acts = (pal.show ? [isExpert ? pal : red(pal)] : [])
      .concat(pal.isAsk ? [{ label: 'Deny', aria: 'Deny the friend request from ' + p.name, go: () => this.sbAnswerAsk(p.id, false), bg: '#FFFFFF', text: '#262033', border: '#262033', pressed: 'false' }] : [])
      .concat(isFriend && !db.isGuest ? [{ label: 'Message', aria: 'Message ' + p.name, go: () => this.msgOpen('pm-' + p.id), bg: '#FFFFFF', text: '#262033', border: '#262033', pressed: 'false' }] : [])
      .concat(isExpert ? [this.sbFollowBtn(db, p)] : []);
    const posted = !isExpert || house ? [] : BG.world.updates.filter((u) => u.by === p.id).slice(0, 5).map((u) => ({ text: u.text, when: BG.ago(u.at) }));
    const guides = this.sbGuides(db, profile, gd.open).cards.filter((g) => g.by === p.id);
    const st = isExpert
      ? [[this.sbNum(p.followers + (following ? 1 : 0)), 'followers'], [String(guides.length), guides.length === 1 ? 'guide' : 'guides'], [String(reviews.length), reviews.length === 1 ? 'review' : 'reviews'], [this.sbNum(owns), owns === 1 ? 'game' : 'games']]
      : [[String(owns), owns === 1 ? 'game' : 'games'], [String(wins), wins === 1 ? 'win' : 'wins'], [String(reviews.length), reviews.length === 1 ? 'review' : 'reviews'], [this.sbNum(points), 'points']];
    // events this profile hosts: the same ones, with the same RSVPs, as on Community
    const rsvps = db.rsvps || {};
    const hosted = this.sbEvents().filter((e) => e.hostId === p.id).map((e) => {
      const going = !!rsvps[e.id];
      return {
        mon: e.mon, day: e.day, title: e.title, blurb: e.blurb, meta: e.when + ' \u00b7 ' + sayFr(e.time) + ' \u00b7 ' + e.place,
        ...this.evAnswer(db, e),
        see: () => this.sbIntent(this.sbLoad(), { to: 'community', tab: 'events', event: e.id }),
      };
    });
    const back = { home: ['Home', 'index.html'], community: ['Community', 'community.html'], collection: ['your Collection', 'collection.html'], profile: ['your Profile', 'profile.html'], game: [(db.page || {}).game || 'the game', 'game.html'], guides: ['Guides', 'guides.html'], ranks: ['Rankings', 'rankings.html'] }[at.from] || ['Explore', 'explore.html'];
    const badge = isExpert ? ['Expert', '#8A5A14', '#FBE9C8'] : isFriend && !db.isGuest ? ['Friend', '#2E6B48', '#E1EFE6'] : db.isGuest ? ['Player', '#2E5A7E', '#E1EBF2'] : isRequest ? ['Wants to be friends', '#A83C29', '#F6DAD3'] : ['Player', '#2E5A7E', '#E1EBF2'];
    const pick = (k, label) => ({ label, on: show === k ? 'true' : 'false', bg: show === k ? '#F6DAD3' : '#FFFFFF', border: show === k ? '#E35D45' : '#EEDFD6', text: show === k ? '#A83C29' : '#262033', pick: () => this.setState({ feed: k, more: false }) });
    return Object.assign({}, nav, {
      cg: this.sbCustomForm(db, log),
      log, foot: this.sbFooter(this.sbContact()), contact: this.sbContact(), back: { href: back[1], label: 'Back to ' + back[0] },
      who: Object.assign({}, type, {
        name: p.name, full: isExpert && house ? '' : (p.data || {}).full || '', hasFull: !house && !!(p.data || {}).full, typeName: type.name, bio: (data.bio || '').trim(), hasBio: !!(data.bio || '').trim(), isExpert, isPerson: !house, isMeeple: !isExpert, initials: isExpert ? p.initials : '', avatar: p.color, avatarBg: isExpert ? p.color : this.sbTint(p.color),
        badge: badge[0], badgeText: badge[1], badgeBg: badge[2], rows, first,
        place: p.city ? '\u00b7 ' + p.city : '', canReport: !house && !db.isGuest, report: () => this.sfReport('player', p.id, p), block: () => this.sfBlock(p), stats: st.map((x) => ({ value: x[0], label: x[1] })),
        matchLabel: this.sbHas(db, 'peers') ? match + '%' : '?', matchLine: !this.sbHas(db, 'peers') ? (db.isGuest ? 'Create a profile to compare how you play.' : 'Rank or log ' + this.sbLeft(db, 'peers') + ' to compare how you play.') : 'You two are closest on ' + axName(near[0].i) + ', and furthest apart on ' + axName(near[4].i) + '.',
        hasRec: !!p.rec, recLine: p.rec ? p.rec[0] + '\u2013' + p.rec[1] : '', recNote: p.rec ? 'Your record against ' + first + ', over ' + (p.rec[0] + p.rec[1]) + (p.rec[0] + p.rec[1] === 1 ? ' game' : ' games') + ' won between you' : '',
        statLine: st.filter((x) => x[1] !== 'points' && x[1] !== 'followers').map((x) => x[0] + ' ' + x[1]).join(' \u00b7 '),
        hasCrown: !house && count >= 50, rankTitle: isExpert ? 'Followers' : 'Boardgamr rank', rank: isExpert ? st[0][0] : '#' + this.sbNum(1 + this.sbBoard().filter((x) => x.points > points).length + (!db.isGuest && mySt.points > points ? 1 : 0)), level: isExpert ? '' : tier + ' \u00b7 ' + this.sbNum(points) + ' pts',
        entries: entries + (entries === 1 ? ' entry' : ' entries'), journalAria: 'Go to ' + (isExpert ? 'their' : own(first)) + ' recent plays and reviews', toPlays: () => this.sbReveal('pp-plays'),
        seeHouse: () => this.sbSave(this.sbLoad(), { person: { id: 'scoreboard', from: at.from } }),
        topTitle: (isExpert ? 'Their' : own(first)) + ' top three games', typeTitle: isExpert ? 'Player type' : own(first) + ' player type',
      }),
      acts, posted, hasPosted: posted.length > 0, isFollowHint: isExpert && !house && !following, followHint: 'Follow ' + first + ' to get their plays, updates and guides on your Home feed, and a notification when they post.',
      stack, cups, board, boardLine, hasBoard,
      topThree, feed, feedFilters: [pick('all', 'All'), pick('play', 'Plays'), pick('review', 'Reviews')], noFeed: feed.length === 0,
      hasMoreFeed: items.length > limit, moreFeed: () => this.setState({ more: true }), moreFeedLabel: 'Show ' + (items.length - limit) + ' more',
      compareOn: !!S.compare, compareChecked: S.compare ? 'true' : 'false', compareSide: S.compare ? 'flex-end' : 'flex-start', compareBg: S.compare ? '#4C8B67' : '#8C7768',
      toggleCompare: () => this.setState({ compare: !S.compare }),
      typeGuide: () => this.sbSave(this.sbLoad(), { guide: { id: 'types', from: 'person' } }), lists, guides, hasGuides: guides.length > 0,
      netTabs, netOpen: !!netNow, netNames: netNow ? netNow[1] : [],
      mutuals, hasMutuals: mutuals.length > 0, mutualsOpen: S.mutualsFor === p.id, mutualsExpanded: S.mutualsFor === p.id ? 'true' : 'false',
      toggleMutuals: () => this.setState({ mutualsFor: S.mutualsFor === p.id ? null : p.id }), mutualLine: mutuals.length + (mutuals.length === 1 ? ' mutual friend' : ' mutual friends'),
      hosted, hasHosted: hosted.length > 0, hostedTitle: 'Events hosted by ' + first,
    });
  }
}
