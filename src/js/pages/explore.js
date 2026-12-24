class Page extends Site {



  sbArrive() {
    const it = this.sbTakeIntent('explore');
    if (it && it.q) this.setState({ q: it.q });
    if (it && it.fact) this.setState({ fact: it.fact, q: '', style: 'all', show: 48 });
  }

  renderVals() {
    const S = this.state || {};
    const db = this.sbLoad();
    const profile = this.sbProfile(db);
    const log = this.sbLog(db);
    const gd = this.sbDetail(db, profile, { rank: log.open });
    const dice = this.sbDice(db, profile, { view: gd.open, keepOpen: true });
    const contact = this.sbContact();

    // the floating shelf holds your three highest-ranked games, as on Home; a game without a box side shows its name
    const sideOf = (g) => (this.sbHasSide(g) ? 'sb-side-has sb-side-' + g.art : '');
    const spines = (db.ranked || []).slice(0, 3).map((r, i) => {
      const g = this.sbGame(r.name);
      return {
        title: sideOf(g) ? '' : r.name, side: sideOf(g), artClass: sideOf(g) ? '' : this.sbArtClass(g), isDrawn: !sideOf(g), color: g ? g.color : '#6B6470', tilt: [-2.5, 1.5, -1.5][i],
        label: 'See ' + r.name + ', your number ' + (i + 1) + ' game', open: () => gd.open(r.name),
      };
    });

    const q = (S.q || '').trim().toLowerCase();
    const sort = !this.sbHas(db, 'match') && S.sort === 'match' ? 'rank' : S.sort || 'rank';   // match needs a profile
    const style = S.style || 'all';
    const poles = [];
    this.sbAxes().forEach((ax, i) => {
      poles.push({ key: ax.a.key, label: ax.a.label, i, first: true, bg: ax.a.bg, text: ax.a.text });
      poles.push({ key: ax.b.key, label: ax.b.label, i, first: false, bg: ax.b.bg, text: ax.b.text });
    });
    const pole = poles.find((p) => p.key === style) || null;
    let games = this.sbFind(q);
    const loading = !this._sbLib && !this._sbLibFailed;
    if (pole) games = games.filter((g) => (pole.first ? g.t[pole.i] < 50 : g.t[pole.i] > 50));
    // a tag pressed on a game page: the same players, format or mode, or a playing time that falls inside the tag's range
    const fact = S.fact || null;
    if (fact) {
      const mins = (label) => (String(label).replace(/,/g, '').match(/\d+/g) || []).map(Number);
      const want = fact.kind === 'time' ? mins(fact.label) : [];
      games = games.filter((g) => {
        if (fact.kind === 'hot') return g.name === fact.game;
        if (!want.length) return g[fact.kind] === fact.label;
        const has = mins(g.time);
        return has.length > 0 && has[0] >= want[0] && has[has.length - 1] <= want[want.length - 1];
      });
    }
    const fits = {};
    const fit = (g) => { if (fits[g.name] === undefined) fits[g.name] = this.sbMatch(profile, g); return fits[g.name]; };
    const order = {
      rank: (a, b) => (a.rank || 1e6) - (b.rank || 1e6),
      played: (a, b) => b.weekPlays - a.weekPlays,
      match: (a, b) => fit(b) - fit(a),
      az: (a, b) => (a.name < b.name ? -1 : 1),
    };
    const place = (g) => (!g.isListed ? 1e6 : pole.first ? g.rankA[pole.i] : g.rankB[pole.i]);
    const poleNoun = pole ? this.sbRankFor()[pole.i * 2 + (pole.first ? 0 : 1)] : '';
    // with a play style picked, the first sort ranks games on that scale: most of it first
    games = games.slice().sort(pole && sort === 'rank' ? (a, b) => place(a) - place(b) : (order[sort] || order.rank));
    const found = games.length;
    const show = S.show || 48;
    const rankedHere = games.filter((g) => g.isListed || g.votes).length;
    // Hot stars: the most played game of the last week, and the one most of your friends have ranked
    const busy = this.sbCatalog().filter((g) => g.weekPlays >= 2).sort((a, b) => b.weekPlays - a.weekPlays)[0];
    const liked = {};
    if (!db.isGuest) this.sbPeople().friends.forEach((f) => f.ranked.forEach((x) => { liked[x.name] = (liked[x.name] || 0) + 1; }));
    const loved = Object.keys(liked).filter((n) => liked[n] >= 2 && (!busy || n !== busy.name)).sort((a, b) => liked[b] - liked[a])[0];
    const hot = (busy ? [{ game: busy.name, color: '#E7A63E', label: 'Trending on Boardgamr' }] : []).concat(loved ? [{ game: loved, color: '#8CC7E8', label: 'Popular with friends' }] : []);
    // Save and Wishlist fill the two cabinets in Collection
    const ownedNames = db.owned || [];
    const wishNames = db.wishlist || [];
    const savedToo = db.isGuest ? [] : db.savedToo || [];
    const savedNames = (db.isGuest ? [] : db.saved || [])
      .filter((n) => (ownedNames.indexOf(n) < 0 || savedToo.indexOf(n) >= 0) && wishNames.indexOf(n) < 0);
    const without = (list, name) => list.filter((n) => n !== name);
    const cards = games.slice(0, show).map((g) => {
      const card = this.sbCard(g, db, profile, { open: gd.open, rank: log.open });
      card.chip = pole ? (g.isListed ? '#' + place(g) + ' \u00b7 ' : '') + Math.round(50 + Math.abs(g.t[pole.i] - 50)) + '% ' + pole.label : g.tag;
      const star = hot.find((h) => h.game === g.name);
      const onShelf = ownedNames.indexOf(g.name) >= 0;
      const isSaved = savedNames.indexOf(g.name) >= 0;
      const isWished = wishNames.indexOf(g.name) >= 0;
      const look = (on) => ({ label: '', pressed: on ? 'true' : 'false', bg: on ? '#E1EFE6' : '#FFFFFF', text: on ? '#2E6B48' : '#262033', border: on ? '#4C8B67' : '#D9CCC4' });
      const flipSaved = () => this.sbSave(db, isSaved
        ? { saved: without(savedNames, g.name), savedToo: without(savedToo, g.name) }
        : { saved: savedNames.concat([g.name]), savedToo: onShelf ? without(savedToo, g.name).concat([g.name]) : savedToo, wishlist: without(wishNames, g.name) });
      // A game you have ranked shows only Save to list, which opens the picker. One you have not ranked shows only Wishlist
      const myLists = db.lists || [];
      const canList = this.sbHas(db, 'lists');
      const pickOpen = S.listFor === g.name && card.isRanked && !db.isGuest;
      const shutPick = () => this.setState({ listFor: '', listNew: '' });
      const listRow = (name, on, pick) => ({ name, pick, pressed: on ? 'true' : 'false', bg: on ? '#2E6B48' : '#FFFFFF', border: on ? '#2E6B48' : '#B39E8F' });
      const makeList = () => {
        const name = (S.listNew || '').trim();
        if (!name) return;
        this.sbSave(db, { lists: myLists.concat([{ id: 'l' + Date.now(), name, games: [g.name] }]) });
        this.setState({ listNew: '' });
      };
      const inList = isSaved || myLists.some((l) => l.games.indexOf(g.name) >= 0);
      card.canSave = !!card.isRanked;
      card.save = Object.assign(look(inList), {
        label: 'Save to list', aria: 'Save to list: ' + g.name + (inList ? ', already saved' : ''),
        isOpen: pickOpen, expanded: pickOpen ? 'true' : 'false', groupAria: 'Lists for ' + g.name, close: shutPick,
        key: (e) => { if (e && e.key === 'Escape' && pickOpen) shutPick(); },
        toggle: () => {
          if (db.isGuest) { this.sbJoin(); return; }
          if (pickOpen) { shutPick(); return; }
          this.setState({ listFor: g.name, listNew: '', filterOpen: false, navOpen: false });
        },
        rows: !pickOpen ? [] : [listRow('Saved', isSaved, flipSaved)].concat(!canList ? [] : myLists.map((l) => {
          const on = l.games.indexOf(g.name) >= 0;
          return listRow(l.name, on, () => this.sbSave(db, { lists: myLists.map((x) => (x.id === l.id ? Object.assign({}, x, { games: on ? without(x.games, g.name) : x.games.concat([g.name]) }) : x)) }));
        })),
        canMake: canList, isLocked: !canList, lockLine: canList ? '' : 'Rank or log ' + this.sbLeft(db, 'lists') + ' to make your own lists.',
        newName: S.listNew || '', setName: (e) => this.setState({ listNew: e.target.value }), create: makeList,
        nameKey: (e) => { if (e && e.key === 'Enter') { if (e.preventDefault) e.preventDefault(); makeList(); } },
      });
      // the wishlist is for games you have not ranked yet
      card.canWish = !card.isRanked;
      card.wish = Object.assign(look(isWished), {
        label: isWished ? 'Wishlisted' : 'Wishlist', aria: 'Wishlist ' + g.name,
        toggle: () => this.sbSave(db, isWished
          ? { wishlist: without(wishNames, g.name) }
          : { wishlist: wishNames.concat([g.name]), saved: without(savedNames, g.name), savedToo: without(savedToo, g.name) }),
      });
      card.isHot = !!star;
      card.hotColor = star ? star.color : '';
      if (star) card.openLabel += ', ' + star.label.toLowerCase();
      return card;
    });
    const sortNames = { rank: pole ? 'rank for ' + poleNoun : 'Boardgamr rank', played: 'plays this week', match: 'how well they fit you', az: 'name' };
    const sorts = [['rank', pole ? 'Top for ' + poleNoun : 'Top ranked'], ['played', 'Most played'], ['match', 'Best match'], ['az', 'A\u2013Z']].map((s) => ({
      label: s[1], pick: () => { if (!this.sbHas(db, 'match') && s[0] === 'match') { this.sbNeed('match'); return; } this.setState({ sort: s[0], show: 48 }); },
      bg: sort === s[0] ? '#262033' : 'transparent', text: sort === s[0] ? '#FBF1EC' : '#262033',
    }));
    const styles = [{ key: 'all', label: 'All styles', bg: '#F6F2EE', text: '#262033' }].concat(poles).map((p) => {
      const on = style === p.key;
      return { label: p.label, span: p.key === 'all' ? '1 / -1' : 'auto', pressed: on ? 'true' : 'false', pick: () => this.setState({ style: p.key, show: 48, filterOpen: false }), bg: on ? '#262033' : '#FFFFFF', text: on ? '#FBF1EC' : '#262033', border: on ? '#262033' : '#EEDFD6' };
    });
    const following = db.following || {};
    const experts = this.sbPeople().experts.map((x) => {
      const on = !!following[x.id];
      return {
        name: x.name, initials: x.initials, color: x.color, line: x.line, see: this.sbSee(x.id), seeLabel: 'See ' + x.name + '\u2019s profile',
        pickLine: !x.pick ? '' : 'Top pick: ' + x.pick + (x.pickStars ? ' \u00b7 \u2605 ' + x.pickStars : ''),
        openPick: () => gd.open(x.pick),
        followLabel: on ? 'Following' : 'Follow', followBg: on ? '#E1EFE6' : '#262033', followText: on ? '#2E6B48' : '#FBF1EC',
        toggle: () => this.sbSave(db, { following: Object.assign({}, following, { [x.id]: !on }) }),
      };
    });
    return Object.assign({}, this.sbNav('explore'), {
      cg: this.sbCustomForm(db, log), hasQ: !!q, askBelow: !!q && cards.length > 0, askHere: () => this.sbCustomForm(db, log).startWith(S.q)(),
      ...this.sbCart(), foot: this.sbFooter(contact), log, gd, dice, contact, me: profile, sideGuides: this.sbGuides(db, profile, gd.open).cards.slice(0, 3), allGuides: () => this.sbSave(this.sbLoad(), { guide: { from: 'explore' } }),
      q: S.q || '', setQ: (e) => this.setState({ q: e.target.value, show: 48 }),
      // each star is a filter: press it to see only that star's game, press again for everything
      hotKey: hot.map((h) => {
        const on = !!fact && fact.kind === 'hot' && fact.game === h.game;
        return {
          label: h.label, color: h.color, pressed: on ? 'true' : 'false',
          bg: on ? '#262033' : '#FFFFFF', text: on ? '#FBF1EC' : '#262033', border: on ? '#262033' : '#EEDFD6',
          pick: () => this.setState(on ? { fact: null, show: 48 } : { fact: { kind: 'hot', game: h.game, label: h.label }, q: '', style: 'all', show: 48 }),
        };
      }),
      filterOpen: !!S.filterOpen, filterExpanded: S.filterOpen ? 'true' : 'false', filterLabel: pole ? pole.label : 'Filter',
      filterAria: pole ? 'Filter by play style, now ' + pole.label : 'Filter by play style',
      filterBg: pole ? '#262033' : '#F6F2EE', filterText: pole ? '#FBF1EC' : '#262033',
      toggleFilter: () => this.setState({ filterOpen: !S.filterOpen, navOpen: false }), closeFilter: () => this.setState({ filterOpen: false }),
      filterKey: (e) => { if (e && e.key === 'Escape' && S.filterOpen) this.setState({ filterOpen: false }); },
      spines, noSpines: !spines.length,
      sorts, styles, cards, adInfo: () => this.setState({ footPage: 'ads', navOpen: false }), noCards: cards.length === 0 && !loading, hasMore: found > show, showMore: () => this.setState({ show: show + 48 }), moreLine: 'Showing ' + this.sbNum(cards.length) + ' of ' + this.sbNum(found),
      clearFilters: () => this.setState({ q: '', style: 'all', fact: null, show: 48 }),
      hasFact: !!fact && !hot.some((h) => h.game === fact.game), factLabel: fact ? fact.label : '', factAria: fact ? 'Remove the filter ' + fact.label : '', clearFact: () => this.setState({ fact: null, show: 48 }),
      countLine: (this._sbLibFailed ? 'The full catalogue did not load, so only ranked games show. ' : loading ? 'Loading the full catalogue\u2026 ' : '') + this.sbNum(found) + (found === 1 ? ' game' : ' games') + (pole ? ' that lean ' + pole.label : '') + (fact ? ' \u00b7 ' + fact.label : '') + ' \u00b7 sorted by ' + sortNames[sort] + (found > rankedHere && rankedHere && (sort === 'rank' || sort === 'played') ? ', then games waiting for their first rank' : ''),
      experts,
    });
  }
}
