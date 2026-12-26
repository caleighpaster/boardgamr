// The Store: every game, each with a link to Amazon.ca. Nothing is sold here, so there are no prices, cart or checkout.
class Page extends Site {
  renderVals() {
    const S = this.state || {};
    const db = this.sbLoad();
    const profile = this.sbProfile(db);
    const log = this.sbLog(db);
    const gd = this.sbDetail(db, profile, { rank: log.open });
    const contact = this.sbContact();
    const PAGE = 60;   // fills whole rows at 1 to 6 across
    const loading = !this._sbLib && !this._sbLibFailed;

    // Release years of the ranked games; catalogue records carry their own
    const years = {
      Catan: 1995, Wingspan: 2019, Azul: 2017, 'Ticket to Ride': 2004, Carcassonne: 2000, Pandemic: 2008, Uno: 1971, Monopoly: 1935, Wavelength: 2019, Root: 2018, '7 Wonders': 2010, 'Just One': 2018,
      Harmonies: 2024, 'Brass: Birmingham': 2018, 'Cockroach Poker': 2004, 'Spot It': 2009, 'Spirit Island': 2017, 'The Crew': 2019, 'Gloomhaven: Jaws of the Lion': 2020, Codenames: 2015, 'Sea Salt & Paper': 2022, Friday: 2011, 'Great Western Trail': 2016, Cascadia: 2021,
    };
    const yearOf = (g) => g.year || years[g.name] || 0;
    const yearBands = [['all', 'Any year'], ['y1', '2020 or later', 2020, 9999], ['y2', '2010\u20132019', 2010, 2020], ['y3', '2000\u20132009', 2000, 2010], ['y4', 'Before 2000', -9999, 2000]];
    const yearBand = yearBands.slice(1).find((b) => b[0] === S.yearBand) || null;
    const poles = [];
    this.sbAxes().forEach((ax, i) => {
      poles.push({ key: ax.a.key, label: ax.a.label, i, first: true });
      poles.push({ key: ax.b.key, label: ax.b.label, i, first: false });
    });
    const pole = poles.find((p) => p.key === S.style) || null;
    const passes = (g) => !g.isCustom   // players' own listings are not in shops
      && (!pole || (pole.first ? g.t[pole.i] < 50 : g.t[pole.i] > 50))
      && (!yearBand || (yearOf(g) !== 0 && yearOf(g) >= yearBand[2] && yearOf(g) < yearBand[3]));
    const active = [yearBand && yearBand[1], pole && pole.label].filter(Boolean);
    const chip = (label, on, patch) => ({ label, pressed: on ? 'true' : 'false', pick: () => this.setState(Object.assign({ show: PAGE }, patch)), bg: on ? '#262033' : '#FFFFFF', text: on ? '#FBF1EC' : '#262033', border: on ? '#262033' : '#EEDFD6' });
    const yearChips = yearBands.map((b) => chip(b[1], b[0] === (yearBand ? yearBand[0] : 'all'), { yearBand: b[0] }));
    const styles = [{ key: 'all', label: 'All styles' }].concat(poles).map((p) => Object.assign(chip(p.label, p.key === (pole ? pole.key : 'all'), { style: p.key }), { span: p.key === 'all' ? '1 / -1' : 'auto' }));

    const canMatch = this.sbHas(db, 'match');   // match needs a profile
    const sort = !canMatch && S.sort === 'match' ? 'rank' : S.sort || 'rank';
    const poleNoun = pole ? this.sbRankFor()[pole.i * 2 + (pole.first ? 0 : 1)] : '';
    const byRank = (a, b) => (a.rank || 1e6) - (b.rank || 1e6);
    const place = (g) => (!g.isListed ? 1e6 : pole.first ? g.rankA[pole.i] : g.rankB[pole.i]);
    const matches = {};
    const matchOf = (g) => { if (matches[g.name] === undefined) matches[g.name] = this.sbMatch(profile, g); return matches[g.name]; };
    const order = {
      rank: pole ? (a, b) => place(a) - place(b) || byRank(a, b) : byRank,
      played: (a, b) => b.weekPlays - a.weekPlays,
      match: (a, b) => matchOf(b) - matchOf(a),
      newest: (a, b) => yearOf(b) - yearOf(a) || byRank(a, b),
      az: (a, b) => (FR ? L(a.name).localeCompare(L(b.name), 'fr') : a.name < b.name ? -1 : 1),
    };
    const sortNames = { rank: pole ? 'rank for ' + poleNoun : 'Boardgamr rank', played: 'plays this week', match: 'how well they fit you', newest: 'newest release', az: 'name' };
    const sorts = [['rank', pole ? 'Top for ' + poleNoun : 'Top ranked'], ['played', 'Most played'], ['match', 'Best match'], ['newest', 'Newest'], ['az', 'A\u2013Z']].map((s) => ({
      label: s[1], pressed: sort === s[0] ? 'true' : 'false', bg: sort === s[0] ? '#262033' : 'transparent', text: sort === s[0] ? '#FBF1EC' : '#262033',
      pick: () => { if (!canMatch && s[0] === 'match') { this.sbNeed('match'); return; } this.setState({ sort: s[0], show: PAGE }); },
    }));

    const q = (S.q || '').trim();
    const all = this.sbFind(q).filter(passes).sort(order[sort] || byRank);
    const gameCount = this.sbNum(all.length) + (all.length === 1 ? ' game' : ' games');
    const show = S.show || PAGE;
    const games = all.slice(0, show).map((g) => Object.assign(this.sbCard(g, db, profile, { open: gd.open, rank: log.open }), {
      amazon: this.sbAmazon(g.name), amazonLabel: 'Find ' + g.name + ' on Amazon.ca, opens in a new tab',
    }));

    return Object.assign({}, this.sbNav('store'), {
      cg: this.sbCustomForm(db, log), askHere: () => this.sbCustomForm(db, log).startWith(S.q)(), log, gd, foot: this.sbFooter(contact), contact,
      q: S.q || '', setQ: (e) => this.setState({ q: e.target.value, show: PAGE }),
      yearChips, styles, sorts, isFiltered: active.length > 0, askShow: q ? 'flex' : 'none',
      noLine: active.length ? 'Nothing in the store matches those filters' + (q ? ' and that search.' : '.') : 'Nothing in the store matches that search.',
      filterOpen: !!S.filterOpen, filterExpanded: S.filterOpen ? 'true' : 'false',
      filterLabel: active.length > 1 ? 'Filters \u00b7 ' + active.length : active[0] || 'Filter',
      filterAria: 'Filter by release year or play style' + (active.length ? ', now ' + active.join(', ') : ''),
      filterBg: active.length ? '#262033' : '#F6F2EE', filterText: active.length ? '#FBF1EC' : '#262033',
      doneLabel: 'Show ' + gameCount,
      toggleFilter: () => this.setState({ filterOpen: !S.filterOpen, navOpen: false }), closeFilter: () => this.setState({ filterOpen: false }),
      filterKey: (e) => { if (e && e.key === 'Escape' && S.filterOpen) this.setState({ filterOpen: false }); },
      clearFilters: () => this.setState({ yearBand: 'all', style: 'all', show: PAGE }),
      games, noGames: games.length === 0 && !loading,
      storeLine: (this._sbLibFailed ? 'The full catalogue did not load, so only ranked games show. ' : loading ? 'Loading the full catalogue\u2026 ' : '') + gameCount + (active.length ? ' \u00b7 ' + active.join(' \u00b7 ') : '') + ' \u00b7 sorted by ' + sortNames[sort],
      hasMore: all.length > show, showMore: () => this.setState({ show: show + PAGE }), moreLine: 'Showing ' + this.sbNum(games.length) + ' of ' + this.sbNum(all.length),
    });
  }
}
