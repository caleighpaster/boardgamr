class Page extends Site {

  // ───────── Game page: everything about one game ─────────
  // ───────── Awards, or who made the game when we have none on record ─────────
  // Winners only, up to 2026, gathered from published lists. Designers and artists come from the early 2022 catalogue.
  sbCredits(g) {
    if (g.isCustom) return { hasAwards: false, hasMakers: false, awards: [], makers: [] };
    if (!this._sbCredits && !this._sbCreditsAsked) {
      this._sbCreditsAsked = true;
      const done = (all) => { this._sbCredits = all; if (this._sbAlive !== false) this.forceUpdate(); };
      const empty = { awards: {}, people: [], credits: {} };
      try {
        fetch('data/credits.json').then((res) => { if (!res.ok) throw new Error('credits'); return res.json(); }).then(done).catch(() => done(empty));
      } catch (e) { this._sbCredits = empty; }
    }
    const all = this._sbCredits;
    if (!all) return { hasAwards: false, hasMakers: false, awards: [], makers: [] };
    const names = {
      sdj: ['Spiel des Jahres', 'German game of the year'], kenner: ['Kennerspiel des Jahres', 'German game of the year for keen players'], kinder: ['Kinderspiel des Jahres', 'German children\u2019s game of the year'], sdjs: ['Spiel des Jahres', ''],
      dsp: ['Deutscher Spiele Preis', 'German game prize'], asdor: ['As d\u2019Or', 'French game of the year'], gg: ['Golden Geek Game of the Year', 'voted by BoardGameGeek members'], iga: ['International Gamers Award', ''],
      att: ['American Tabletop Award', ''], games: ['Games magazine Game of the Year', ''], mensa: ['Mensa Select', 'picked by American Mensa'],
    };
    const won = (all.awards[g.name] || []).filter((x) => names[x[0]]);
    const who = all.credits[g.name] || [];
    const list = (ids) => {
      const l = (ids || []).map((i) => (i < 0 ? 'others' : all.people[i]));
      return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
    };
    const many = (ids) => (ids || []).length > 1;
    const makers = [];
    if (!won.length) {
      if ((who[0] || []).length) makers.push([many(who[0]) ? 'Designers' : 'Designer', list(who[0])]);
      if ((who[1] || []).length) makers.push([many(who[1]) ? 'Artists' : 'Artist', list(who[1])]);
      const year = g.year || {"Catan": 1995, "Wingspan": 2019, "Azul": 2017, "Ticket to Ride": 2004, "Carcassonne": 2000, "Pandemic": 2008, "Uno": 1971, "Monopoly": 1935, "Wavelength": 2019, "Root": 2018, "7 Wonders": 2010, "Just One": 2018, "Harmonies": 2024, "Brass: Birmingham": 2018, "Cockroach Poker": 2004, "Spot It": 2009, "Spirit Island": 2017, "The Crew": 2019, "Gloomhaven: Jaws of the Lion": 2020, "Codenames": 2015, "Sea Salt & Paper": 2022, "Friday": 2011, "Great Western Trail": 2016, "Cascadia": 2021}[g.name];
      if (year) makers.push(['Released', year > 0 ? String(year) : 'Ancient origins']);
    }
    return {
      hasAwards: won.length > 0, awards: won.map((x) => { const n = names[x[0]]; const note = [L(x[2] || ''), n[1]].filter(Boolean).join(', '); return { year: String(x[1]), name: n[0], note: note ? ' \u00b7 ' + note : '' }; }),
      hasMakers: makers.length > 0, makers: makers.map((x) => ({ label: x[0], text: x[1] })),
    };
  }

  sbDetail(db, profile, opts) {
    const S = this.state || {};
    const o = opts || {};
    // remembers which game to show; the link that was pressed then opens the Game page
    const open = (name) => this.sbSave(this.sbLoad(), { page: { game: name, from: this._sbHere } });
    const g = o.it || this.sbGame(o.game);
    if (!g) return { open, rows: [], facts: [], adv: [] };
    const axes = this.sbAxes();
    const total = this.sbCatalog().length;
    const your = this.sbYour(db, g.name);
    const table = this.sbTable(db, g.name);
    const match = this.sbMatch(profile, g);
    const rankFor = this.sbRankFor();
    const rows = this.sbRows(g.t, (i, leanA, pole, even) => {
      if (!g.isListed) return '';
      const place = leanA ? g.rankA[i] : g.rankB[i];
      return even || place > 10 ? '' : 'Our #' + place + ' pick of ' + total + ' for ' + rankFor[i * 2 + (leanA ? 0 : 1)];
    });
    const leans = g.t.map((t, i) => ({ abs: Math.abs(t - 50), pole: t < 50 ? axes[i].a : axes[i].b })).sort((x, y) => y.abs - x.abs);
    const same = [];
    const stretch = [];
    g.t.forEach((t, i) => {
      const ps = profile.scores[i];
      if (Math.abs(ps) < 0.15 || Math.abs(t - 50) < 12) return;
      const gp = t < 50 ? axes[i].a : axes[i].b;
      if ((ps < 0) === (t < 50)) same.push(gp.label); else stretch.push(gp.label);
    });
    const wished = (db.wishlist || []).indexOf(g.name) >= 0;
    const owned = (db.owned || []).indexOf(g.name) >= 0;
    const shops = this.sbVenues().filter((v) => v.stock.indexOf(g.name) >= 0);
    const wins = (db.wins || {})[g.name] || 0;
    // Advanced ratings: the players' average on each, where the game ranks for it, and your own if you gave one
    const mineAdv = (db.adv || {})[g.name] || {};
    const facets = this.sbFacets();
    const anyMine = facets.some((f) => mineAdv[f.key] >= 1);
    const adv = facets.map((f, i) => {
      const mine = mineAdv[f.key] || 0;
      if (!g.adv || !g.adv[i]) return { label: f.label, avg: mine ? mine.toFixed(1) : '\u2013', pct: mine * 20 + '%', rankLine: mine ? 'yours only' : 'not rated yet', note: mine ? 'You rated it ' + mine + ' of 5' : f.hint, noteText: mine ? '#2E6B48' : '#6B6470', noteWeight: mine ? 600 : 400 };
      const avg = g.adv[i];
      return {
        label: f.label, avg: avg.toFixed(1), pct: Math.round((avg / 5) * 100) + '%', rankLine: '#' + g.advRank[i] + ' of the games rated',
        note: mine ? 'You rated it ' + mine + ' of 5' : f.hint, noteText: mine ? '#2E6B48' : '#6B6470', noteWeight: mine ? 600 : 400,
      };
    });
    const best = (db.log || []).filter((p) => p.game === g.name).map((p) => ({ p, s: this.sbScores(p) }))
      .filter((x) => x.s.has && typeof x.s.mine === 'number').sort((x, y) => y.s.mine - x.s.mine)[0];
    const high = this.sbHighScores(db, g);
    return Object.assign({
      hasHigh: high.has, highBoards: high.boards, highUnit: g.scoreKind === 'team' ? 'Best team score' + (g.scoreMax ? ', out of ' + g.scoreMax : '') : 'Best score per player, in points',
      adv, advLine: !g.adv ? (anyMine ? 'Yours are the first.' : 'Be the first: add yours when you log a play.') : 'Optional extra ratings from ' + this.sbNum(g.advN) + (g.advN === 1 ? ' player' : ' players') + (anyMine ? ', yours included.' : '. Add yours when you log a play.'),
      hasBest: !!best, bestLabel: best && best.s.isTeam ? 'Best team score' : 'Your best score',
      bestLine: best ? best.s.mine + (best.s.isTeam ? (g.scoreMax ? ' of ' + g.scoreMax : '') : ' pts') + ' \u00b7 ' + this.sbDate(best.p.when) : '',
      open, name: g.name, color: g.color, tag: g.tag, blurb: g.blurb,
      facts: g.isUnknown || g.isBare ? [] : ['players', 'time', 'format', 'mode'].map((kind) => ({
        label: g[kind], aria: g[kind] + ': see these games on Explore',
        pick: () => this.sbIntent(this.sbLoad(), { to: 'explore', fact: { kind, label: g[kind] } }),
      })),
      rankLabel: g.votes ? '#' + g.rank : '\u2013', rankOf: g.votes ? 'of ' + this.sbNum(this._sbRated || 0) + (this._sbRated === 1 ? ' ranked game' : ' ranked games') : 'not ranked yet', ratingText: this.sbRating(g),
      ranksLine: this.sbFrom(g), scoreTitle: g.isOurs ? 'Boardgamr score' : 'Rating', isAverage: !g.isOurs, hasAverage: !!g.avg && g.isOurs, avgText: g.avg ? g.avg.stars.toFixed(1) : '', soonHead: g.ranks ? (5 - g.ranks === 1 ? 'One more rank' : (5 - g.ranks) + ' more ranks') + ' to unlock the Boardgamr score' : 'Help create the Boardgamr score', soonLine: '* This is an averaged rating from players elsewhere, turned into stars. ' + (g.ranks === 1 ? this.sbNum(g.ranks) + ' of 5 Boardgamr players has' : g.ranks ? this.sbNum(g.ranks) + ' of 5 Boardgamr players have' : 'No Boardgamr players have') + ' ranked it so far. At five, their score takes over.', sources: () => this.setState({ footPage: 'scores', scoreFor: g.name }),
      lovedNote: g.isBare ? 'we need its details first' : 'are the best match',
      lovedBy: g.isBare ? 'Best match not known yet' : leans[0].pole.plural + ' and ' + leans[1].pole.plural,
      unrank: { can: your.isRanked && !db.isGuest && this.state.unrankFor !== g.name, asking: your.isRanked && !db.isGuest && this.state.unrankFor === g.name, ask: () => this.setState({ unrankFor: g.name }), keep: () => this.setState({ unrankFor: '' }), yes: () => { const now = this.sbLoad(); this.sbSave(now, { ranked: (now.ranked || []).filter((r) => r.name !== g.name) }); this.setState({ unrankFor: '' }); BG.toast('Your rank for ' + g.name + ' is gone. You can rank it again any time.'); } },
      yourLine: your.isRanked ? your.score + '\u2605' : 'Not ranked yet',
      tableLine: wins ? wins + (wins === 1 ? ' win' : ' wins') + ' \u00b7 #' + table.rank + ' of ' + table.of + ' at your table' : 'No wins logged yet',
      rows,
      basisLine: g.isBare ? 'We need its details before we can place it on these scales.' : !g.isListed ? 'Placed on each scale from the box alone (' + g.players + ', ' + g.time + ', ' + g.format.toLowerCase() + ', ' + g.mode.toLowerCase() + ').' : 'Placed on each scale by Boardgamr, from how it plays and the game\u2019s own description: ' + g.players + ', ' + g.time + ', ' + g.format.toLowerCase() + ', ' + g.mode.toLowerCase() + '.',
      matchLabel: this.sbHas(db, 'match') ? match + '%' : '?', typeName: profile.name,
      matchLine: !this.sbHas(db, 'match') ? 'Rank or log ' + this.sbLeft(db, 'match') + ' to see how well it fits you.' : same.length ? 'Fits your ' + same.join(', ') + ' side.' : 'New territory for your play style.',
      hasStretch: stretch.length > 0 && this.sbHas(db, 'match'), stretchLine: 'A stretch on ' + stretch.join(', ') + '.',
      rankItLabel: your.isRanked ? 'Log another play' : 'Rank it',
      rankIt: () => { if (o.rank) o.rank(g.name); },
      canWish: !owned, isOwned: owned,
      wishLabel: wished ? 'In your cabinet' : 'Add to wishlist', wishBg: wished ? '#E1EFE6' : '#FFFFFF', wishText: wished ? '#2E6B48' : '#262033',
      toggleWish: () => this.sbSave(db, { wishlist: wished ? db.wishlist.filter((n) => n !== g.name) : (db.wishlist || []).concat([g.name]) }),
      priceLabel: this.sbPriceText(g), buyLabel: g.isListed ? 'Buy \u00b7 $' + g.price : !g.price ? 'Where to buy' : 'Where to buy \u00b7 ' + this.sbPriceText(g).replace('About', 'about'),
      stockLine: !g.isListed ? this.sbPriceNote(g) : shops.length ? 'In stock at ' + shops.length + (shops.length === 1 ? ' shop' : ' shops') + ' near you' : 'Online only right now',
      buyLink: g.isListed || g.price > 0 || !g.isCustom,
      buyIntent: () => this.setState({ buyFor: g.name, navOpen: false }),
    }, this.sbCover(g), this.sbCredits(g));
  }

  // ───────── Score sheets ─────────
  // One row per way to score: [key, label, hint, points each]. 'one' = held by a single player; 'minus' = taken off the total.
  // A game without its own sheet gets one row per round.
  sbSheetRows(name) {
    const sheets = {
      'Wingspan': [['birds', 'Birds', 'Points printed on your birds'], ['bonus', 'Bonus cards'], ['goals', 'End-of-round goals'], ['eggs', 'Eggs', '1 point each'], ['food', 'Food on cards', '1 point each'], ['tucked', 'Tucked cards', '1 point each']],
      'Catan': [['settle', 'Settlements', 'How many, 1 point each'], ['cities', 'Cities', 'How many, 2 points each', 2], ['cards', 'Victory point cards', 'How many, 1 point each'], ['road', 'Longest road', '2 points, one player', 2, 'one'], ['army', 'Largest army', '2 points, one player', 2, 'one']],
      'Ticket to Ride': [['routes', 'Routes claimed', 'Points from the board'], ['done', 'Tickets completed', 'Points on the cards'], ['missed', 'Tickets missed', 'Taken off your total', 1, 'minus'], ['longest', 'Longest path', 'Bonus points, usually 10']],
      'Ticket to Ride: Europe': [['routes', 'Routes claimed', 'Points from the board'], ['done', 'Tickets completed', 'Points on the cards'], ['missed', 'Tickets missed', 'Taken off your total', 1, 'minus'], ['stations', 'Stations left', 'How many, 4 points each', 4], ['longest', 'European Express', 'Bonus points, usually 10']],
      'Carcassonne': [['roads', 'Roads'], ['cities', 'Cities'], ['abbeys', 'Monasteries'], ['farms', 'Farms']],
      'Azul': [['tiles', 'Tiles placed', 'Points scored on the wall'], ['floor', 'Floor line', 'Taken off your total', 1, 'minus'], ['rows', 'Full rows', 'How many, 2 points each', 2], ['columns', 'Full columns', 'How many, 7 points each', 7], ['colors', 'Full color sets', 'How many, 10 points each', 10]],
      '7 Wonders': [['war', 'Military', 'Can be below zero'], ['coins', 'Coins', '1 point per 3 coins'], ['wonder', 'Wonder stages'], ['civic', 'Civic buildings (blue)'], ['trade', 'Trade buildings (yellow)'], ['guilds', 'Guilds (purple)'], ['science', 'Science (green)']],
      '7 Wonders Duel': [['civic', 'Civic buildings (blue)'], ['science', 'Science (green)'], ['trade', 'Trade buildings (yellow)'], ['guilds', 'Guilds (purple)'], ['wonder', 'Wonders'], ['tokens', 'Progress tokens'], ['coins', 'Coins', '1 point per 3 coins'], ['war', 'Military']],
      'Great Western Trail': [['money', 'Money', '1 point per 5 coins'], ['builds', 'Buildings'], ['cities', 'City deliveries', 'Can be below zero'], ['stations', 'Train stations'], ['hazards', 'Hazard tiles'], ['cattle', 'Cattle cards'], ['goals', 'Objective cards'], ['masters', 'Station master tiles'], ['workers', 'Workers'], ['market', 'Job market token', '2 points, one player', 2, 'one']],
      'Brass: Birmingham': [['cl', 'Canal era links'], ['ci', 'Canal era industries'], ['rl', 'Rail era links'], ['ri', 'Rail era industries']],
      'Cascadia': [['bear', 'Bears'], ['elk', 'Elk'], ['salmon', 'Salmon'], ['hawk', 'Hawks'], ['fox', 'Foxes'], ['land', 'Largest habitats', 'All five added together'], ['most', 'Habitat bonuses'], ['cones', 'Nature tokens', '1 point each']],
      'Harmonies': [['trees', 'Trees'], ['peaks', 'Mountains'], ['fields', 'Fields'], ['builds', 'Buildings'], ['water', 'Water'], ['animals', 'Animal cards']],
      'Patchwork': [['buttons', 'Buttons', '1 point each'], ['tile', '7 by 7 tile', '7 points, one player', 7, 'one'], ['gaps', 'Empty spaces', 'How many, 2 points off each', 2, 'minus']],
      'Splendor': [['cards', 'Development cards'], ['nobles', 'Nobles', 'How many, 3 points each', 3]],
      'Terraforming Mars': [['tr', 'Terraform rating'], ['awards', 'Awards'], ['miles', 'Milestones', 'How many, 5 points each', 5], ['green', 'Greeneries', 'How many, 1 point each'], ['cities', 'Cities', '1 point per greenery beside them'], ['cards', 'Cards']],
      'Everdell': [['cards', 'Cards', 'Base points'], ['tokens', 'Point tokens'], ['purple', 'Prosperity cards', 'Bonus points'], ['journey', 'Journey'], ['events', 'Events']],
    };
    return sheets[name] || null;
  }

  sbSheet(db, g) {
    const S = this.state || {};
    const all = db.sheets || {};
    const cur = Object.assign({ players: ['You'], guests: [], cells: {}, rounds: 3, extra: [], low: false }, all[g.name] || {});
    const team = g.scoreKind === 'team';
    const own = this.sbSheetRows(g.name);
    const save = (patch) => {
      const base = this.sbLoad();
      this.sbSave(base, { sheets: Object.assign({}, base.sheets || {}, { [g.name]: Object.assign({}, cur, patch) }) });
      if (S.shWarn || S.shClear) this.setState({ shWarn: '', shClear: false });
    };
    const ppl = this.sbPeople();
    const everyone = [].concat(ppl.friends.map((p) => ({ p, sub: 'Friend' })), ppl.nearby.map((p) => ({ p, sub: 'On Boardgamr' })), ppl.requests.map((p) => ({ p, sub: 'Friend request' })));
    const guestColors = ['#E7A63E', '#9A2EAB', '#E75AAE', '#0A8F08', '#8CC7E8', '#FFFFFF'];
    const colorOf = (n) => {
      if (n === 'You' || n === 'Team') return this.sbYou();
      const f = (everyone.find((x) => x.p.short === n) || {}).p;
      return f ? f.color : guestColors[Math.max(0, cur.guests.indexOf(n)) % guestColors.length];
    };
    const cols = team ? ['Team'] : cur.players;
    const rowDefs = (own || Array.from({ length: cur.rounds }, (_, i) => ['round' + (i + 1), 'Round ' + (i + 1)]))
      .map((r) => ({ k: r[0], label: r[1], hint: r[2] || '', each: r[3] || 1, kind: r[4] || 'num' }))
      .concat(cur.extra.map((r) => ({ k: r.k, label: r.label, hint: '', each: 1, kind: 'num', own: true })));
    const cell = (r, p) => (r.kind === 'one' ? (cur.cells[r.k] === p ? 1 : null) : ((v) => (isFinite(v) ? v : null))(parseFloat((cur.cells[r.k] || {})[p])));
    const pts = (r, p) => { const v = cell(r, p); return v === null ? 0 : r.kind === 'minus' ? -Math.abs(v) * r.each : v * r.each; };
    const totals = cols.map((p) => Math.round(rowDefs.reduce((a, r) => a + pts(r, p), 0) * 100) / 100);
    const filled = rowDefs.some((r) => cols.some((p) => cell(r, p) !== null));
    const best = cur.low ? Math.min.apply(null, totals) : Math.max.apply(null, totals);
    const leaders = cols.filter((p, i) => totals[i] === best);
    const leader = filled && cols.length > 1 && leaders.length === 1 ? leaders[0] : '';
    const rest = totals.filter((t, i) => cols[i] !== leader);
    const gap = leader ? Math.abs(best - (cur.low ? Math.min.apply(null, rest) : Math.max.apply(null, rest))) : 0;

    // the same search as in the notebook: only the people playing show as meeples
    const same = (x, y) => x.toLowerCase() === y.toLowerCase();
    const chips = cur.players.map((n) => ({
      name: cur.guests.indexOf(n) >= 0 ? n + ' (guest)' : n, color: colorOf(n), pressed: 'true', border: 'transparent', bg: 'transparent', text: '#262033',
      toggle: () => { if (n !== 'You') save({ players: cur.players.filter((x) => x !== n) }); },
    }));
    const typed = (S.shFind || '').trim().replace(/\s+/g, ' ');
    const seated = (n) => cur.players.some((x) => same(x, n));
    const sit = (n, guest) => { save(Object.assign({ players: cur.players.concat([n]) }, guest ? { guests: cur.guests.concat([n]) } : {})); this.setState({ shFind: '' }); };
    const playerHits = !typed ? [] : this.sbFindPlayers(everyone, cur.guests, typed, seated).map((x) => Object.assign(x, { pick: () => sit(x.key) }));
    const guestAsk = !!typed && !seated(typed) && !everyone.some((x) => same(x.p.short, typed)) && !cur.guests.some((n) => same(n, typed));
    const addTyped = () => sit(typed, true);
    const rows = rowDefs.map((r, i) => ({
      label: r.label, hint: r.hint, hasHint: !!r.hint,
      canRemove: !!r.own || (!own && cur.rounds > 1 && i === cur.rounds - 1), removeLabel: 'Remove ' + r.label,
      remove: () => {
        const cells = Object.assign({}, cur.cells);
        delete cells[r.k];
        save(r.own ? { cells, extra: cur.extra.filter((x) => x.k !== r.k) } : { cells, rounds: cur.rounds - 1 });
      },
      cells: cols.map((p) => {
        const held = cur.cells[r.k] === p;
        return {
          isNum: r.kind !== 'one', isOne: r.kind === 'one', aria: r.label + ' for ' + p,
          value: r.kind === 'one' ? '' : ((cur.cells[r.k] || {})[p] === undefined ? '' : cur.cells[r.k][p]),
          set: (e) => save({ cells: Object.assign({}, cur.cells, { [r.k]: Object.assign({}, cur.cells[r.k] || {}, { [p]: e.target.value }) }) }),
          toggle: () => save({ cells: Object.assign({}, cur.cells, { [r.k]: held ? '' : p }) }),
          pressed: held ? 'true' : 'false', mark: held ? '+' + r.each : '\u2013',
          border: held ? '#4C8B67' : '#EEDFD6', bg: held ? '#E1EFE6' : '#FFFCF6', text: held ? '#2E6B48' : '#6B6470',
        };
      }),
    }));
    let note = 'Saved as you type, so you can keep this open while you play.';
    if (S.shWarn) note = S.shWarn;
    else if (leader) note = (leader === 'You' ? 'You are' : leader + ' is') + ' winning by ' + gap + '.';
    else if (filled && cols.length > 1) note = 'Tied at ' + best + '.';

    const finish = () => {
      if (!filled) { this.setState({ shWarn: 'Fill in at least one score first.' }); return; }
      const from = S.shDraft && S.shDraft.game === g.name ? S.shDraft : {};
      const had = (db.ranked || []).find((r) => r.name === g.name);
      const scores = {};
      cols.forEach((p, i) => { scores[p] = String(totals[i]); });
      const stars = from.stars || (had ? had.stars : 0);
      const draft = Object.assign({}, from, {
        game: g.name, preset: true, when: from.when || this.sbToday(), players: cur.players, guests: cur.guests, scores,
        winner: leader, winnerAuto: !!leader && !cur.low, winnerManual: !!leader && cur.low, stars: stars || undefined, keep: from.stars ? !!from.keep : !!had,
        sheet: { totals: scores, rows: rowDefs.map((r) => ({ label: r.label, vals: cols.map((p) => pts(r, p)) })), cols },
      });
      // a ranked game goes straight to the review; a new one is ranked first. No clear winner: ask.
      this.setState({ logDraft: draft, logStep: !stars ? 'rating' : leader || (!team && cols.length === 1) ? 'review' : 'details', navOpen: false });
    };
    return {
      title: g.name + ' score sheet',
      intro: team ? 'Keep the table\u2019s score here, one row per round. The total adds itself up.'
        : own ? 'Fill in each row as you count up. The totals add themselves, and the finished sheet is kept with the play.'
          : 'One row per round, or name your own rows to match how this game scores. The totals add themselves.',
      hasPlayers: !team, chips, corner: own ? 'Points from' : 'Round',
      playerSearch: S.shFind || '', setPlayerSearch: (e) => this.setState({ shFind: e.target.value }), playerHits, isFinding: !!typed, isSeated: !!typed && !playerHits.length && !guestAsk,
      guestAsk, guestAskLabel: 'Add \u201c' + typed + '\u201d as a guest', addTyped, canUnseat: cur.players.length > 1,
      playerKey: (e) => { if (!e || e.key !== 'Enter') return; if (e.preventDefault) e.preventDefault(); if (playerHits.length) playerHits[0].pick(); else if (guestAsk) addTyped(); },
      cols: cols.map((p) => ({ name: p === 'Team' ? 'Your table' : p, color: colorOf(p) })), minWidth: 170 + cols.length * 94,
      rows, totals: cols.map((p, i) => ({ value: String(totals[i]), bg: p === leader ? '#E7A63E' : '#262033', text: p === leader ? '#262033' : '#FBF1EC' })),
      isRounds: !own, addRound: () => save({ rounds: cur.rounds + 1 }),
      rowName: S.shRow || '', setRowName: (e) => this.setState({ shRow: e.target.value }),
      addRow: (e) => {
        if (e && e.preventDefault) e.preventDefault();
        const label = (S.shRow || '').trim();
        if (!label) { this.setState({ shWarn: 'Name the row first, like \u201cExpansion bonus\u201d.' }); return; }
        save({ extra: cur.extra.concat([{ k: 'x' + Date.now(), label }]) });
        this.setState({ shRow: '' });
      },
      canLow: !own && !team, low: cur.low ? 'true' : 'false', toggleLow: () => save({ low: !cur.low }),
      lowBorder: cur.low ? '#E35D45' : '#EEDFD6', lowBg: cur.low ? '#F6DAD3' : '#FFFFFF', lowText: cur.low ? '#A83C29' : '#262033',
      finish, note, noteColor: S.shWarn ? '#A83C29' : '#5C5566',
      clearLabel: S.shClear ? 'Tap again to clear it' : 'Clear the sheet',
      clear: () => { if (S.shClear) save({ cells: {}, extra: [], rounds: 3 }); else this.setState({ shClear: true }); },
    };
  }

  sbReviews(db, g) {
    const S = this.state || {};
    const people = this.sbPeople();
    const tint = (c) => (this.sbTint ? this.sbTint(c) : '#F6F2EE');
    const your = this.sbYour(db, g.name);
    // your own reviews lead, then the experts and other players
    const own = { name: 'You', log: db.isGuest ? [] : db.log || [] };
    const setVis = (id, vis) => () => this.sbSave(this.sbLoad(), { log: (this.sbLoad().log || []).map((x) => (x.id === id ? Object.assign({}, x, { vis }) : x)) });
    const mine = own.log.filter((p) => p.game === g.name && !p.seed && p.review).slice(0, 3).map((p) => Object.assign({
      isLocked: p.vis === 'friends', isMine: !db.isGuest, visLabel: p.vis === 'friends' ? 'Make public' : 'Make friends only', flip: setVis(p.id, p.vis === 'friends' ? 'public' : 'friends'),
      whoHref: 'profile.html', see: () => {}, isExpert: false, isPerson: true, name: 'You', initials: '', color: this.sbYou(), avatarBg: tint(this.sbYou()),
      badge: 'You', badgeText: '#FFFFFF', badgeBg: '#262033', time: this.sbDate(p.when), hasScore: your.isRanked, score: your.score, text: p.review,
    }, db.isGuest ? { whoHref: '#', see: (e) => { if (e && e.preventDefault) e.preventDefault(); }, name: own.name, badge: 'Community', badgeText: '#2E5A7E', badgeBg: '#E1EBF2', hasScore: !!p.stars, score: String(p.stars) } : {}));
    const held = 0;
    const rest = (this.sbReviewData()[g.name] || []).map((r) => {
      const expert = people.experts.find((x) => x.id === r[0]);
      const friend = people.friends.find((x) => x.id === r[0]);
      const who = this.sbAuthor(BG.world.plays.find((x) => x.id === r[5]));
      return {
        canReport: !db.isGuest, report: () => this.sfReport('play', r[5], who), whoHref: who.id ? 'player.html' : '#', see: who.id ? this.sbSee(who.id) : (e) => { if (e && e.preventDefault) e.preventDefault(); }, isExpert: !!expert, isPerson: !expert, name: who.name, initials: expert ? who.initials : '', color: who.color, avatarBg: expert ? who.color : tint(who.color),
        badge: expert ? 'Expert' : friend && !db.isGuest ? 'Friend' : 'Community', badgeText: expert ? '#8A5A14' : friend && !db.isGuest ? '#2E6B48' : '#2E5A7E', badgeBg: expert ? '#FBE9C8' : friend && !db.isGuest ? '#E1EFE6' : '#E1EBF2',
        time: r[2], hasScore: !!r[1], score: r[1], text: r[3], isLocked: r[4] === 'friends', isMine: false,
      };
    });
    const all = mine.concat(rest);
    const sets = { all, experts: all.filter((r) => r.isExpert), community: all.filter((r) => !r.isExpert) };
    const cur = sets[S.revTab] && sets[S.revTab].length ? S.revTab : 'all';
    return {
      hasHeld: held > 0, heldLine: held === 1 ? '1 more review is shared with friends only.' : held + ' more reviews are shared with friends only.',
      has: rest.length > 0, none: all.length === 0, list: sets[cur],
      filters: [['all', 'All'], ['experts', 'Experts'], ['community', 'Community']].map((f) => {
        const on = cur === f[0];
        return { label: f[1], on: on ? 'true' : 'false', border: on ? '#E35D45' : '#EEDFD6', bg: on ? '#F6DAD3' : '#FFFFFF', text: on ? '#A83C29' : '#262033', pick: () => this.setState({ revTab: f[0] }) };
      }),
    };
  }

  // Which game this page shows. The address decides; without one, the last game that was pressed
  sbWhich(db) {
    if (this._game !== undefined) return this._game;
    const read = () => new URLSearchParams(location.search).get('game') || '';
    this._game = read() || (db.page || {}).game || '';
    if (!this._game) { location.replace('explore.html'); return ''; }
    this.sbAddress('replaceState');
    window.addEventListener('popstate', () => { const n = read(); if (n && n !== this._game) { this._game = n; this.setState({ tab: 'about', histOpen: null, shWarn: '', shClear: false, shDraft: null, unrankFor: '' }); } });
    return this._game;
  }

  sbAddress(how) {
    const q = new URLSearchParams(location.search);
    q.set('game', this._game);
    try { history[how](null, '', location.pathname + '?' + q.toString() + location.hash); } catch (e) { /* the page still works */ }
  }

  sbShow(name) {
    if (name === this._game) return;
    this._game = name;
    this.sbAddress('pushState');
  }

  // Arriving from "Use the score sheet" in the notebook: open the sheet with the same people at the table
  sbArrive() {
    const db = this.sbLoad();
    const page = db.page || {};
    if (!page.sheet || page.game !== this.sbWhich(db)) return;
    const d = page.draft || null;
    const patch = { page: { game: page.game, from: page.from } };
    if (d && d.players && !(db.sheets || {})[page.game]) patch.sheets = Object.assign({}, db.sheets || {}, { [page.game]: { players: d.players, guests: d.guests || [] } });
    this.setState({ tab: 'sheet', shDraft: d });
    this.sbSave(db, patch);
  }

  renderVals() {
    const S = this.state || {};
    const db = this.sbLoad();
    const profile = this.sbProfile(db);
    const page = db.page || {};
    const which = this.sbWhich(db);
    let g = this.sbGame(which);
    // not one of the ranked games: look in the full catalogue, and never show a different game instead
    if (!g) { this.sbLibrary(); g = this.sbGame(which) || this.sbUnknown(which || 'Game', this._sbLib || this._sbLibFailed ? 'A player added this game, and we do not have its details yet.' : 'Loading\u2026'); }
    const heading = L(g.name) + ' \u2014 Boardgamr';
    if (document.title !== heading) document.title = heading;
    const openSheet = (draft) => {
      const base = this.sbLoad();
      const name = draft.game || g.name;
      this.sbShow(name);
      const patch = { page: { game: name, from: page.from } };
      if (!(base.sheets || {})[name]) patch.sheets = Object.assign({}, base.sheets || {}, { [name]: { players: draft.players || ['You'], guests: draft.guests || [] } });
      this.sbSave(base, patch);
      this.setState({ tab: 'sheet', logStep: 'closed', shDraft: draft });
      try { window.scrollTo(0, 0); } catch (e) { /* stay where we are */ }
    };
    const log = this.sbLog(db, { game: g.name, onSheet: openSheet });
    const gd = this.sbDetail(db, profile, { game: g.name, it: g, rank: log.open });
    const hasSheet = !!g.scoreKind;
    const isSheet = hasSheet && S.tab === 'sheet';
    const seen = this.sbPeople();
    const onPage = seen.all.concat(seen.experts).find((x) => x.id === (db.person || {}).id);
    const from = { person: [onPage ? onPage.name : 'the profile', 'player.html'], guides: ['the guide', 'guides.html'], home: ['Home', 'index.html'], community: ['Community', 'community.html'], collection: ['your Collection', 'collection.html'], store: ['the Store', 'store.html'], profile: ['your Profile', 'profile.html'] }[page.from] || ['Explore', 'explore.html'];
    const history = (db.log || []).concat(this.sbTagged(db).filter((p) => p.ok)).filter((p) => p.game === g.name).slice(0, 12).map((p) => {
      const sc = this.sbScores(p);
      const others = (p.players || []).filter((n) => n !== 'You');
      const isOpen = S.histOpen === p.id && !!p.sheet;
      const won = p.winner === 'You' || p.winner === 'Team';
      return {
        date: this.sbDate(p.when), winner: p.winner === 'Team' ? 'The table won' : p.winner === 'Game' ? 'The game won' : won ? 'You won' : !p.winner || p.winner === 'Nobody' ? 'No winner' : p.winner + ' won', winColor: won ? '#2E6B48' : '#5C5566',
        line: sc.has ? sc.long : others.length ? 'With ' + others.join(', ') : 'Solo', hasReview: !!p.review, review: p.review || '',
        hasSheet: !!p.sheet, isOpen, expanded: isOpen ? 'true' : 'false', toggleLabel: isOpen ? 'Hide the score sheet' : 'See the score sheet',
        toggle: () => this.setState({ histOpen: isOpen ? null : p.id }),
        rows: !p.sheet ? [] : [{ label: '', vals: p.sheet.cols.map((v) => ({ v: v === 'Team' ? 'Your table' : v })), bg: '#F6F2EE', weight: 700 }]
          .concat(p.sheet.rows.map((r) => ({ label: r.label, vals: r.vals.map((v) => ({ v: String(v) })), bg: 'transparent', weight: 400 })))
          .concat([{ label: 'Total', vals: p.sheet.cols.map((v) => ({ v: p.sheet.totals[v] })), bg: '#F6F2EE', weight: 700 }]),
      };
    });
    // Explore more: the three ranked games that sit closest to this one on the five play-style scales
    const axes = this.sbAxes();
    const showGame = (name) => {
      this.sbShow(name);
      this.sbSave(this.sbLoad(), { page: { game: name, from: page.from } });
      this.setState({ tab: 'about', histOpen: null, shWarn: '', shClear: false, shDraft: null });
      try { window.scrollTo(0, 0); } catch (e) { /* stay where we are */ }
    };
    const more = this.sbCatalog().map((x) => this.sbGame(x.name)).filter((x) => x && x.name !== g.name)
      .map((x) => ({ x, gap: x.t.reduce((a, t, i) => a + Math.pow(t - g.t[i], 2), 0) }))
      .sort((a, b) => a.gap - b.gap).slice(0, 3).map(({ x }) => Object.assign(this.sbCard(x, db, profile, { open: showGame, rank: log.open }), {
        go: () => showGame(x.name),
        shared: x.t.map((t, i) => ({ pull: (t < 50) === (g.t[i] < 50) ? Math.min(Math.abs(t - 50), Math.abs(g.t[i] - 50)) : 0, pole: t < 50 ? axes[i].a : axes[i].b }))
          .filter((s) => s.pull >= 8).sort((a, b) => b.pull - a.pull).slice(0, 2).map((s) => ({ label: s.pole.label, bg: s.pole.bg, text: s.pole.text })),
      }));
    // Expansions of this game, or the game that this one expands. They come with the full catalogue
    this.sbLibrary();
    const lib = this._sbLib;
    const full = lib && lib.byName[g.name];
    const adds = (lib && lib.adds[g.name]) || [];
    const listed = S.addsOf === g.name ? adds : adds.slice(0, 8);
    const link = (name, note) => ({ name, note, label: 'See ' + name, go: () => showGame(name) });
    const tab = (key, label, on) => ({ label, on: on ? 'true' : 'false', bg: on ? '#262033' : 'transparent', text: on ? '#FBF1EC' : '#262033', pick: () => this.setState({ tab: key }) });
    return Object.assign({}, this.sbNav('game'), {
      cg: this.sbCustomForm(db, log),
      own: !g.isCustom || g.isUnknown ? { is: false } : g.custom.status === 'theirs' ? { is: true, title: 'Added by ' + g.custom.by, line: 'A player added this game. The Boardgamr team has not checked it yet.', bg: '#F6F2EE', text: '#262033', canSend: false, canEdit: false } : {
        canEdit: true,
        is: true, title: g.custom.status === 'review' ? 'Your listing is in review' : 'Your private listing',
        line: g.custom.status === 'review' ? 'The Boardgamr team has been asked to look at it. Other players can already open it.' : 'Its details stay with you. Send it for review if other people play it too.',
        bg: g.custom.status === 'review' ? '#FBE9C8' : '#F6F2EE', text: g.custom.status === 'review' ? '#8A5A14' : '#262033', canSend: g.custom.status !== 'review',
        edit: () => this.sbCustomForm(db, log).edit(g),
        send: () => this.sbSave(db, { customs: (db.customs || []).map((c) => (c.raw[0] === g.name ? Object.assign({}, c, { status: 'review' }) : c)) }),
      },
      rules: this.sbRules(db, g), log, gd, foot: this.sbFooter(this.sbContact()), contact: this.sbContact(), back: { href: from[1], label: 'Back to ' + from[0] },
      hasSheet, isSheet, isAbout: !isSheet, rev: this.sbReviews(db, g), tabs: [tab('about', 'About the game', !isSheet), tab('sheet', 'Score sheet', isSheet)],
      sh: isSheet ? this.sbSheet(db, g) : { chips: [], cols: [], rows: [], totals: [] },
      adds: {
        has: adds.length > 0, count: String(adds.length), list: listed.map((x) => link(x.name, x.alone ? 'Also plays on its own' : x.year > 0 ? String(x.year) : '')),
        hasMore: adds.length > listed.length, moreLabel: 'Show all ' + adds.length, showAll: () => this.setState({ addsOf: g.name }),
        isOne: !!(full && full.base), base: full && full.base ? link(full.base, full.alone ? 'Plays on its own, or mixes with' : 'Expands') : { name: '', note: '', label: '', go: () => {} },
      },
      history, noHistory: history.length === 0,
      adOnSide: !gd.hasHigh && history.length < 3, adOnTop: !!gd.hasHigh || history.length >= 3,
      more, moreLine: 'Closest to ' + g.name + ' in how they play',
    });
  }
}
