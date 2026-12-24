class Page extends Site {


  // No location on the profile, or no account: ask the browser. The position stays on this device; only the nearest city is used.
  sbLocate() {
    if (((this.sbLoad().profile || {}).location || '').trim()) return;
    const cities = [
      ['Montréal', 45.51, -73.59], ['Québec', 46.81, -71.21], ['Sherbrooke', 45.4, -71.89], ['Trois-Rivières', 46.34, -72.54], ['Ottawa', 45.42, -75.7], ['Toronto', 43.65, -79.38], ['Hamilton', 43.26, -79.87],
      ['Halifax', 44.65, -63.58], ['Winnipeg', 49.9, -97.14], ['Calgary', 51.05, -114.07], ['Edmonton', 53.55, -113.49], ['Vancouver', 49.28, -123.12], ['Burlington', 44.48, -73.21], ['Boston', 42.36, -71.06],
      ['New York', 40.71, -74.01], ['Chicago', 41.88, -87.63], ['Seattle', 47.61, -122.33], ['San Francisco', 37.77, -122.42], ['Los Angeles', 34.05, -118.24], ['London', 51.51, -0.13], ['Paris', 48.86, 2.35],
    ];
    try {
      navigator.geolocation.getCurrentPosition((p) => {
        if (this._sbAlive === false) return;
        const lat = p.coords.latitude;
        const lng = p.coords.longitude;
        const near = cities.map((c) => ({ name: c[0], km: 111 * Math.hypot(c[1] - lat, (c[2] - lng) * Math.cos(lat * Math.PI / 180)) })).sort((a, b) => a.km - b.km)[0];
        this.setState({ geo: { city: near.km <= 45 ? near.name : '' } });
      }, () => { /* refused or unavailable: stay on Montréal */ }, { timeout: 10000, maximumAge: 600000 });
    } catch (e) { /* no location here: stay on Montréal */ }
  }

  sbArrive() {
    this.sbLocate();
    const it = this.sbTakeIntent('store');
    if (!it) return;
    if (it.cart) this.setState({ cartOpen: true });
    if (it.gift) this.sbReveal('gift-cards');
    if (it.game) this.setState({ buyName: it.game, buyAdded: false });
    if (it.shop) { this.setState({ tab: 'shops', shopFocus: it.shop }); this.sbReveal('shop-' + it.shop); }
  }

  // ───────── where to buy: real Montréal shops by distance ─────────

  // Middle of each part of the city, on the same grid as the shops
  // Affiliate links, all in one place. amazonTag: the Amazon.ca Associates ID, blank until the account exists.
  // shops: a shop's own affiliate address, by its id in mtlPlaces, once it gives us one.
  buyAffiliates() {
    return { amazonTag: '', shops: {} };
  }

  buyAmazon(name) {
    const tag = this.buyAffiliates().amazonTag;
    return 'https://www.amazon.ca/s?k=' + encodeURIComponent(name + ' board game') + (tag ? '&tag=' + encodeURIComponent(tag) : '');
  }

  // Until a shop has its own affiliate address, its site link says the visit came from Boardgamr
  buyShopLink(v) {
    return this.buyAffiliates().shops[v.id] || v.site + (v.site.indexOf('?') >= 0 ? '&' : '?') + 'utm_source=boardgamr&utm_medium=affiliate';
  }

  buyPartners() {
    const places = this.mtlPlaces();
    return ['valet', 'halte', 'facetoface', 'expedition'].map((id) => places.find((v) => v.id === id)).filter(Boolean)
      .map((v) => ({ name: v.name, href: this.buyShopLink(v), label: 'Visit the ' + v.name + ' website' }));
  }

  buyHoods() {
    return [["Downtown (Ville-Marie)", 637, 382], ["Ahuntsic-Cartierville", 312, 255], ["Anjou", 611, -2], ["Côte-des-Neiges–NDG", 438, 473], ["Lachine", 288, 622], ["LaSalle", 485, 681], ["Mercier–Hochelaga-Maisonneuve", 693, 134], ["Montréal-Nord", 442, 31], ["Outremont", 498, 358], ["Pierrefonds-Roxboro", -175, 487], ["Plateau-Mont-Royal", 571, 319], ["Rivière-des-Prairies–Pointe-aux-Trembles", 685, -174], ["Rosemont–La Petite-Patrie", 572, 218], ["Saint-Laurent", 227, 423], ["Saint-Léonard", 533, 84], ["Sud-Ouest", 581, 525], ["Verdun", 638, 595], ["Villeray–Saint-Michel–Parc-Extension", 468, 209]];
  }

  // A game with no box picture shows the symbol of the player type it suits best, the same type that sets its color
  typeTile(g) {
    if (g) return { ty: {} };   // every game has a picture now
    const key = this.sbTypePole(g.box).key;
    return {
      isHex: false, isBird: false, isTiles: false, isBoard: false, isCard: false, isDice: false, isPawn: false, isChip: false, isTeam: false,
      ty: { ['is' + key.charAt(0).toUpperCase() + key.slice(1)]: true },
    };
  }

  // What each real shop's own website said on the day we looked: [in or out, price, edition]. A game that is not here has not been checked.
  // For live stock, fill this from a feed each shop agrees to share, and set 'checked' to the time of the feed.
  buyStock() {
    return { checked: 'December 23, 2026', shops: {"halte": {"Wingspan": ["in", 99.99, "F"], "Azul": ["in", 56.99, "M"], "Carcassonne": ["in", 54.99, "F"], "Pandemic": ["in", 64.99, "F"], "Root": ["in", 149.99, "F, with the Riverfolk expansion"], "Catan": ["in", 69.99, "F"], "7 Wonders": ["in", 69.99, "F"], "Ticket to Ride": ["in", 74.99, "F"], "Sea Salt & Paper": ["in", 17.99, "M"], "Uno": ["in", 10.99, "M"], "Codenames": ["in", 39.99, "F"], "Cascadia": ["out", 64.99, "F"], "Harmonies": ["out", 49.99, "F"], "Spirit Island": ["out", 149.99, "F"], "7 Wonders Duel": ["in", 39.99, "F"], "Sky Team": ["in", 39.99, "F"], "Flip 7": ["in", 24.99, "F"], "Hitster": ["in", 29.99, "M"], "Exploding Kittens": ["in", 31.99, "F"], "Forest Shuffle": ["in", 39.99, "F"], "Akropolis": ["in", 39.99, "F"], "Dune: Imperium": ["out", 94.99, "F"], "Dune: Imperium – Uprising": ["in", 104.99, "F"], "Terraforming Mars": ["in", 119.99, "F"], "Ark Nova": ["out", 109.99, "F"], "Arcs": ["in", 109.99, "F"], "Everdell": ["in", 119.99, "F"], "Viticulture Essential Edition": ["in", 99.99, "F"], "SETI: Search for Extraterrestrial Intelligence": ["out", 109.99, "F"], "Lost Ruins of Arnak": ["in", 109.99, "F"], "Turing Machine": ["in", 51.99, "F"], "Wyrmspan": ["in", 99.99, "F"], "The White Castle": ["in", 59.99, "F"], "The Gang": ["out", 29.99, "F"], "Bomb Busters": ["in", 54.99, "F"], "So Clover!": ["out", 32.99, "F"], "The Mind": ["in", 22.99, "F"], "Hanabi": ["in", 18.99, "F"], "Regicide": ["in", 21.99, "F"], "Codenames: Duet": ["out", 39.99, "F"], "Azul Duel": ["in", 34.99, "M"], "Azul: Summer Pavilion": ["in", 56.99, "M"], "Frosthaven": ["out", 329.99, "F"]}, "divertioz": {"Wingspan": ["in", 79.99, "E"], "Azul": ["in", 56.99, "M"], "Carcassonne": ["in", 54.99, "E"], "Pandemic": ["in", 64.99, "F"], "Codenames": ["in", 39.99, "F"], "Cascadia": ["in", 64.99, "F"], "Catan": ["in", 69.99, "F"], "Wavelength": ["in", 49.99, "E"], "Root": ["in", 74.99, "E"], "Brass: Birmingham": ["in", 119.99, "E"], "7 Wonders": ["in", 69.99, "F"], "Ticket to Ride": ["in", 69.99, "E"], "Monopoly": ["in", 31.99, "M"], "Uno": ["in", 9.99, "M"], "Harmonies": ["out", 49.99, "E"], "Gloomhaven: Jaws of the Lion": ["out", 71.99, "E"], "7 Wonders Duel": ["in", 39.99, "E"], "Ticket to Ride: Europe": ["in", 74.99, "E"], "Ticket to Ride: New York": ["in", 34.99, "E"], "Codenames: Pictures": ["in", 29.99, ""], "Carcassonne: Hunters and Gatherers": ["in", 54.99, "F"], "Frosthaven": ["in", 279.99, "E"], "Catan: Junior": ["in", 49.99, "E"], "Rivals for Catan": ["in", 36.99, "E"], "7 Wonders Dice": ["in", 39.99, "F"]}} };
  }

  buyStockLine(shop, name) {
    const all = this.buyStock();
    const x = (all.shops[shop] || {})[name];
    if (!x) return { stock: 'Stock not known', stockBg: '#F1E7E1', stockInk: '#5C5566', stockNote: 'We have not been able to check this shop for this game.' };
    const ed = x[2] ? ' \u00b7 ' + x[2].replace(/^F/, 'French edition').replace(/^E/, 'English edition').replace(/^M/, 'Multilingual edition') : '';
    return {
      stock: x[0] === 'in' ? 'In stock' : 'Out of stock', stockBg: x[0] === 'in' ? '#E1EFE6' : '#F6DAD3', stockInk: x[0] === 'in' ? '#2E6B48' : '#8E2E1F',
      stockNote: '$' + x[1].toFixed(2) + ed + ' \u00b7 checked ' + all.checked,
    };
  }

  buyNear(db, name, inCity, where) {
    const fold = (v) => { try { return v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); } catch (e) { return v.toLowerCase(); } };
    const hoods = this.buyHoods();
    const w = fold(where);
    const named = w ? hoods.find((h) => fold(h[0]).split(/[\u2013()]/).some((part) => part.trim().length > 3 && w.indexOf(part.trim()) >= 0)) : null;
    const picked = hoods.find((h) => h[0] === db.hood) || named || null;
    const from = picked || hoods[0];
    const km = (v) => Math.hypot(v.x - from[1], v.y - from[2]) / 33.4;   // 33.4 map units to a kilometre
    const all = this.mtlPlaces().filter((v) => v.kind !== 'cafe').map((v) => ({ v, d: km(v) })).sort((a, b) => a.d - b.d);
    const far = (d) => 'about ' + (d < 0.95 ? Math.max(1, Math.round(d * 10)) * 100 + ' m' : (Math.round(d * 10) / 10) + ' km') + ' away';
    const top = all[0].v;
    return {
      inCity, noCity: !inCity, noCityLine: 'We have only mapped shops in Montr\u00e9al so far, so there is no map for ' + (where === 'you' ? 'your city' : where) + ' yet.',
      hoods: hoods.map((h) => ({ name: h[0], on: h === from })),
      setHood: (e) => this.sbSave(db, { hood: e.target.value }),
      closest: top.name + ' \u00b7 ' + far(all[0].d), mapLabel: 'Map showing ' + top.name + ', ' + top.address + '. Open the full map',
      mapLeft: (-top.x * 2) + 'px', mapTop: (-top.y * 2) + 'px',
      toMap: () => this.sbIntent(db, { to: 'community', tab: 'map', venue: top.id }),
      pins: all.slice().reverse().map((p) => Object.assign({}, this.mtlLook(p.v.kind), {
        left: ((p.v.x - top.x) * 2) + 'px', top: ((p.v.y - top.y) * 2) + 'px', big: p.v === top ? 1.7 : 1, fade: p.v === top ? 1 : 0.75,
      })),
      // the three closest shops, plus any other shop we have checked for this game
      shops: all.filter((p, i) => i < 3 || (this.buyStock().shops[p.v.id] || {})[name]).map((p) => Object.assign({ name: p.v.name, line: p.v.address + ', ' + p.v.area + ' \u00b7 ' + far(p.d) }, this.buyStockLine(p.v.id, name))),
      note: 'Distances are a straight line from the middle of ' + from[0].replace(/ \(.*/, '').replace('Downtown', 'downtown') + '. Stock changes quickly, so call before you go for ' + name + '.',
    };
  }

  renderVals() {
    const S = this.state || {};
    const db = this.sbLoad();
    const profile = this.sbProfile(db);
    const log = this.sbLog(db);
    const openBuy = (name) => this.setState({ buyName: name, navOpen: false });
    const gd = this.sbDetail(db, profile, { rank: log.open });
    const contact = this.sbContact();
    const venues = this.sbVenues();
    // The player's city comes from their profile, then from the browser, then falls back to Montréal
    const typedHome = ((db.profile || {}).location || '').trim();
    const homeText = typedHome || (S.geo ? S.geo.city || 'you' : '');
    const nav = this.sbNav('store');
    const goSettings = () => setTimeout(() => {
      if (this._sbAlive === false || this.sbLoad().isGuest) return;
      this.setState({ locNext: false });
      const link = document.getElementById('set-location');
      if (link) link.click();
    }, 120);
    // Signing up from the location button carries on to the location setting
    const acct = !S.locNext ? nav.acct : Object.assign({}, nav.acct, {
      enter: () => { nav.acct.enter(); goSettings(); },
      key: (e) => { nav.acct.key(e); if (e && e.key === 'Enter') goSettings(); },
      close: () => { nav.acct.close(); this.setState({ locNext: false }); },
    });
    const loc = {
      isDefault: !homeText, isGuest: !!db.isGuest, isMember: !db.isGuest,
      join: () => { this.sbJoin(); this.setState({ locNext: true }); },
      toSettings: () => this.sbIntent(this.sbLoad(), { to: 'profile', focus: 'location' }),
    };
    const inMtl = !homeText || /montr[eé]al|plateau|mile[ -]end|verdun|rosemont|villeray|griffintown|hochelaga|ahuntsic|outremont|ville-marie|petite-patrie|saint-henri|notre-dame-de-gr|\bndg\b|quartier latin/i.test(homeText);
    const city = inMtl ? 'Montréal' : homeText.split(',')[0].trim() || homeText;
    const maxMiles = 2;
    const sellers = !inMtl ? [] : venues.filter((v) => v.stock.length > 0 && parseFloat(v.dist) <= maxMiles).sort((a, b) => parseFloat(a.dist) - parseFloat(b.dist));
    const shopsFor = (name) => sellers.filter((v) => v.stock.indexOf(name) >= 0);
    const tab = S.tab || 'all';
    const tabs = [['all', 'All'], ['online', 'Buy online'], ['shops', 'Find in store']].map((t) => ({
      label: t[1], pick: () => this.setState({ tab: t[0] }), bg: tab === t[0] ? '#262033' : 'transparent', text: tab === t[0] ? '#FBF1EC' : '#262033',
    }));
    const on = { open: gd.open, rank: log.open };
    // Games without a price are out of stock: the button puts you on a waitlist, saved with your other choices
    const waitlist = db.isGuest ? {} : db.waitlist || {};
    const waitFor = (name) => {
      const joined = !!waitlist[name];
      return {
        waitText: joined ? 'On the waitlist \u2713' : 'Join Waitlist', waitPressed: joined ? 'true' : 'false', waitBg: joined ? '#E1EFE6' : '#262033', waitInk: joined ? '#2E6B48' : '#FBF1EC',
        wait: () => {
          if (db.isGuest) { this.setState({ buyName: null }); this.sbJoin(); return; }
          this.sbSave(db, { waitlist: Object.assign({}, waitlist, { [name]: !joined }) });
        },
      };
    };
    // Every game has a price: ours, one seen at a real shop, or an estimate. Only games with isListed are for sale here
    const isSoon = (g) => !g.isListed && g.year > new Date().getFullYear();
    const priceOf = (g) => (isSoon(g) && !g.price ? 'Coming Soon' : this.sbPriceText(g));
    const card = (g) => {
      const n = shopsFor(g.name).length;
      return Object.assign(this.sbCard(g, db, profile, on), this.typeTile(g), {
        priceLabel: priceOf(g), isOut: !g.isListed,
        buy: () => openBuy(g.name),
        buyText: g.isListed || n ? 'Buy online or nearby' : 'Where to buy',
        stockNote: n ? (g.isListed ? 'Also at ' : 'At ') + n + (n === 1 ? ' shop' : ' shops') + ' near ' + city : g.isListed ? 'Online only right now' : 'Out of stock here \u00b7 other shops',
        stockText: n ? '#2E6B48' : '#6B6470',
      }, waitFor(g.name));
    };
    const q = (S.q || '').trim().toLowerCase();
    // the same catalogue Explore shows: ranked games first, then the rest
    const loading = !this._sbLib && !this._sbLibFailed;
    // Filters: play style as on Explore, plus price and first release year (catalogue records carry their own year)
    const years = {
      Catan: 1995, Wingspan: 2019, Azul: 2017, 'Ticket to Ride': 2004, Carcassonne: 2000, Pandemic: 2008, Uno: 1971, Monopoly: 1935, Wavelength: 2019, Root: 2018, '7 Wonders': 2010, 'Just One': 2018,
      Harmonies: 2024, 'Brass: Birmingham': 2018, 'Cockroach Poker': 2004, 'Spot It': 2009, 'Spirit Island': 2017, 'The Crew': 2019, 'Gloomhaven: Jaws of the Lion': 2020, Codenames: 2015, 'Sea Salt & Paper': 2022, Friday: 2011, 'Great Western Trail': 2016, Cascadia: 2021,
    };
    const yearOf = (g) => g.year || years[g.name] || 0;
    const priceBands = [['all', 'Any price'], ['p1', 'Under $20', 1, 20], ['p2', '$20\u2013$39', 20, 40], ['p3', '$40\u2013$59', 40, 60], ['p4', '$60 and up', 60, 1e6]];
    const yearBands = [['all', 'Any year'], ['y1', '2020 or later', 2020, 9999], ['y2', '2010\u20132019', 2010, 2020], ['y3', '2000\u20132009', 2000, 2010], ['y4', 'Before 2000', -9999, 2000]];
    const priceBand = priceBands.slice(1).find((b) => b[0] === S.priceBand) || null;
    const yearBand = yearBands.slice(1).find((b) => b[0] === S.yearBand) || null;
    const poles = [];
    this.sbAxes().forEach((ax, i) => {
      poles.push({ key: ax.a.key, label: ax.a.label, i, first: true });
      poles.push({ key: ax.b.key, label: ax.b.label, i, first: false });
    });
    const pole = poles.find((p) => p.key === S.style) || null;
    const passes = (g) => (!pole || (pole.first ? g.t[pole.i] < 50 : g.t[pole.i] > 50))
      && (!priceBand || (g.price >= priceBand[2] && g.price < priceBand[3]))
      && (!yearBand || (yearOf(g) !== 0 && yearOf(g) >= yearBand[2] && yearOf(g) < yearBand[3]));
    const active = [priceBand && priceBand[1], yearBand && yearBand[1], pole && pole.label].filter(Boolean);
    const chip = (label, isOn, patch) => ({ label, pressed: isOn ? 'true' : 'false', pick: () => this.setState(Object.assign({ shopFocus: null, show: 60 }, patch)), bg: isOn ? '#262033' : '#FFFFFF', text: isOn ? '#FBF1EC' : '#262033', border: isOn ? '#262033' : '#EEDFD6' });
    const priceChips = priceBands.map((b) => chip(b[1], b[0] === (priceBand ? priceBand[0] : 'all'), { priceBand: b[0] }));
    const yearChips = yearBands.map((b) => chip(b[1], b[0] === (yearBand ? yearBand[0] : 'all'), { yearBand: b[0] }));
    const styles = [{ key: 'all', label: 'All styles' }].concat(poles).map((p) => Object.assign(chip(p.label, p.key === (pole ? pole.key : 'all'), { style: p.key }), { span: p.key === 'all' ? '1 / -1' : 'auto' }));

    const sort = !this.sbHas(db, 'match') && S.sort === 'match' ? 'rank' : S.sort || 'rank';   // match needs a profile
    const poleNoun = pole ? this.sbRankFor()[pole.i * 2 + (pole.first ? 0 : 1)] : '';
    const byRank = (a, b) => (a.rank || 1e6) - (b.rank || 1e6);
    const place = (g) => (!g.isListed ? 1e6 : pole.first ? g.rankA[pole.i] : g.rankB[pole.i]);
    const matches = {};
    const matchOf = (g) => { if (matches[g.name] === undefined) matches[g.name] = this.sbMatch(profile, g); return matches[g.name]; };
    const order = {
      rank: pole ? (a, b) => place(a) - place(b) : byRank,
      played: (a, b) => b.weekPlays - a.weekPlays,
      match: (a, b) => matchOf(b) - matchOf(a),
      price: (a, b) => (a.price || 1e6) - (b.price || 1e6) || byRank(a, b),
      newest: (a, b) => yearOf(b) - yearOf(a) || byRank(a, b),
      az: (a, b) => (a.name < b.name ? -1 : 1),
    };
    const sortNames = { rank: pole ? 'rank for ' + poleNoun : 'Boardgamr rank', played: 'plays this week', match: 'how well they fit you', price: 'lowest price', newest: 'newest release', az: 'name' };
    const sorts = [['rank', pole ? 'Top for ' + poleNoun : 'Top ranked'], ['played', 'Most played'], ['match', 'Best match'], ['price', 'Lowest price'], ['newest', 'Newest'], ['az', 'A\u2013Z']].map((s) => ({
      label: s[1], pressed: sort === s[0] ? 'true' : 'false', pick: () => { if (!this.sbHas(db, 'match') && s[0] === 'match') { this.sbNeed('match'); return; } this.setState({ sort: s[0], show: 60 }); }, bg: sort === s[0] ? '#262033' : 'transparent', text: sort === s[0] ? '#FBF1EC' : '#262033',
    }));
    const all = this.sbFind(q).filter(passes).sort(order[sort] || byRank);
    const gameCount = this.sbNum(all.length) + (all.length === 1 ? ' game' : ' games');
    const show = S.show || 60;   // 60 fills whole rows at 1 to 6 across
    const games = all.slice(0, show).map(card);
    const fresh = this.sbCatalog().filter((g) => g.isNew).map(card);

    // one search and one set of filters cover the online store and the shops
    const narrowed = !!q || active.length > 0;
    const fits = (n) => { const g = this.sbGame(n); return (!q || n.toLowerCase().indexOf(q) >= 0) && (!active.length || (!!g && passes(g))); };
    const shops = sellers.filter((v) => !narrowed || v.stock.some(fits)).map((v) => ({
      name: v.name, color: v.color, line: v.kindLabel + ' \u00b7 ' + v.dist + ' \u00b7 ' + v.address, note: v.note,
      border: S.shopFocus === v.id ? '#E35D45' : 'transparent', domId: 'shop-' + v.id,
      toMap: () => this.sbIntent(db, { to: 'community', tab: 'map', venue: v.id }),
      stock: v.stock.map((n) => {
        const g = this.sbGame(n);
        const hit = narrowed && fits(n);
        return { name: n, artClass: this.sbArtClass(g), color: g ? g.color : '#6B6470', buy: () => openBuy(n), bg: hit ? '#FBE9C8' : '#FBF1EC', border: hit ? '#C98A1E' : '#FBF1EC' };
      }),
    }));
    const shopLine = !sellers.length ? 'No shops or cafés that sell games are listed near ' + city + ' yet.' : narrowed
      ? (shops.length ? shops.length + (shops.length === 1 ? ' shop has' : ' shops have') + ' a match. Tap a game to reserve it.' : (active.length ? 'No shop near ' + city + ' has a match for those filters right now.' : 'No shop near ' + city + ' has that right now.') + (tab === 'all' ? '' : ' It may still be in the online store.'))
      : sellers.length + (sellers.length === 1 ? ' place' : ' places') + ' near ' + city + (sellers.length === 1 ? ' sells' : ' sell') + ' games' + (homeText ? ', within ' + maxMiles + ' miles of you' : '') + '. Tap any game to reserve it or compare prices.';

    // The cart: { game name: copies }, saved with your other choices and open to visitors too
    const inCart = db.cart || {};
    const setCart = (name, n) => {
      const next = Object.assign({}, inCart);
      if (n > 0) next[name] = Math.min(n, 99); else delete next[name];
      this.sbSave(db, { cart: next });
    };
    const cartGames = Object.keys(inCart).map((n) => this.sbGame(n)).filter((g) => g && g.isListed && inCart[g.name] > 0)
      .concat(Object.keys(inCart).map((n) => this.coGiftFrom(n)).filter((g) => g && inCart[g.name] > 0));
    const cartNoun = (n) => (cartGames.some((g) => g.isGift) ? (n === 1 ? ' item' : ' items') : n === 1 ? ' game' : ' games');
    const cartCount = cartGames.reduce((a, g) => a + inCart[g.name], 0);
    const money = (v) => '$' + (Math.round(v * 100) % 100 ? v.toFixed(2) : this.sbNum(v));
    const closeCart = () => this.setState({ cartOpen: false, coStep: '' });
    const cart = {
      isOpen: !!S.cartOpen, open: () => this.setState({ cartOpen: true, coStep: '', buyName: null, navOpen: false }), close: closeCart,
      key: (e) => { if (e && e.key === 'Escape') closeCart(); },
      count: String(cartCount), hasItems: cartCount > 0, isEmpty: cartCount === 0,
      aria: 'Open cart, ' + cartCount + cartNoun(cartCount),
      countLine: 'Subtotal \u00b7 ' + cartCount + cartNoun(cartCount),
      subtotal: money(cartGames.reduce((a, g) => a + g.price * inCart[g.name], 0)),
      checkout: () => this.coGo('form'),
      items: cartGames.map((g) => Object.assign({}, g.isGift ? { hasImg: false, art: this.coGiftArt(g.design, g.tint) } : this.sbCover(g), {
        isGift: !!g.isGift, name: g.name, color: g.color, qty: String(inCart[g.name]), total: money(g.price * inCart[g.name]),
        less: () => setCart(g.name, inCart[g.name] - 1), more: () => setCart(g.name, inCart[g.name] + 1), remove: () => setCart(g.name, 0),
        lessLabel: 'One fewer ' + g.name, moreLabel: 'One more ' + g.name, removeLabel: 'Remove ' + g.name + ' from cart',
      })),
    };

    const co = this.sbCheckout(db, cartGames, inCart);

    const giftPick = this.coGift(S.giftAmount || 50, S.giftDesign, S.giftColor);
    const giftIsCustom = !this.coGiftColors().some((c) => c[1] === giftPick.tint);
    const giftCount = cartGames.reduce((a, g) => a + (g.isGift ? inCart[g.name] : 0), 0);
    const gift = {
      art: this.coGiftArt(giftPick.design, giftPick.tint), color: giftPick.tint.toLowerCase(), customLine: giftIsCustom ? '#262033' : '#EEDFD6',
      setColor: (e) => this.setState({ giftColor: e.target.value }),
      designs: this.coGiftDesigns().map((d) => { const on = d === giftPick.design; return { label: d, art: this.coGiftArt(d, giftPick.tint), pick: () => this.setState({ giftDesign: d }), pressed: on ? 'true' : 'false', border: on ? '#262033' : '#EEDFD6', bg: on ? '#FBF1EC' : '#FFFFFF' }; }),
      colors: this.coGiftColors().map((c) => { const on = c[1] === giftPick.tint; return { label: c[0], color: c[1], pick: () => this.setState({ giftColor: c[1] }), pressed: on ? 'true' : 'false', ring: on ? '#262033' : 'transparent' }; }),
      amount: '$' + giftPick.price, addLabel: 'Add $' + giftPick.price + ' gift card', add: () => setCart(giftPick.name, (inCart[giftPick.name] || 0) + 1),
      inCart: giftCount > 0, cartLine: giftCount + (giftCount === 1 ? ' gift card' : ' gift cards') + ' in your cart',
      amounts: this.coGiftAmounts().map((n) => { const on = n === giftPick.price; return { label: '$' + n, pick: () => this.setState({ giftAmount: n }), pressed: on ? 'true' : 'false', bg: on ? '#262033' : '#FFFFFF', text: on ? '#FBF1EC' : '#262033', border: on ? '#262033' : '#EEDFD6' }; }),
    };

    const bg = this.sbGame(S.buyName);
    const reserved = db.reserved || {};
    const buy = !bg ? { isOpen: false, shops: [] } : Object.assign({
      isOpen: true, close: () => this.setState({ buyName: null }),
      name: bg.name, color: bg.color, priceLabel: priceOf(bg), isOut: !bg.isListed,
      shipLine: bg.isListed ? 'Ships in 2\u20134 days from the Boardgamr store.' : isSoon(bg) ? 'Due out in ' + bg.year + '. Join the waitlist or look for a pre-order on Amazon.' : this.sbPriceNote(bg) + ' Out of stock in the Boardgamr store. Join the waitlist or try another shop.',
      noShopLine: bg.isListed ? 'No shop near ' + city + ' has this on the shelf right now, so online is the way to get it.' : 'No shop near ' + city + ' has listed this one yet.',
      ratingLine: (bg.ranks ? '\u2605 ' + this.sbRating(bg) + ' \u00b7 #' + bg.rank + ' on Boardgamr' : 'No player ranks yet') + ' \u00b7 ' + (db.isGuest ? 'Create a profile to see your match' : !this.sbHas(db, 'match') ? 'Match unlocks at 20 plays' : this.sbMatch(profile, bg) + '% match for you'),
      blurb: bg.blurb, factLine: [bg.tag, bg.players, bg.time, bg.format, bg.mode].join(' \u00b7 '),
      amazon: this.buyAmazon(bg.name), partners: this.buyPartners(),
      isAdded: bg.isListed && !!inCart[bg.name], notAdded: bg.isListed && !inCart[bg.name], add: () => setCart(bg.name, 1),
      cartLine: 'In your cart: ' + (inCart[bg.name] || 0) + (inCart[bg.name] === 1 ? ' copy' : ' copies'),
      seeGame: () => { gd.open(bg.name); setTimeout(() => { if (this._sbAlive !== false) this.setState({ buyName: null }); }, 60); },
      shops: shopsFor(bg.name).map((v) => {
        const key = v.id + '|' + bg.name;
        const held = !!reserved[key];
        return {
          name: v.name, color: v.color, line: v.kindLabel + ' \u00b7 ' + v.dist + ' \u00b7 ' + v.address,
          price: bg.isListed ? '$' + (bg.price + ((v.id.length + bg.name.length) % 5) - 2) : '',
          label: held ? 'Reserved \u2713' : 'Reserve for pickup', bg: held ? '#E1EFE6' : '#FFFFFF', text: held ? '#2E6B48' : '#262033', border: held ? '#E1EFE6' : '#262033',
          reserve: () => this.sbSave(db, { reserved: Object.assign({}, reserved, { [key]: !held }) }),
        };
      }),
      noShops: shopsFor(bg.name).length === 0,
    }, waitFor(bg.name), this.sbCover(bg), this.typeTile(bg));
    const near = this.buyNear(db, bg ? bg.name : '', inMtl, homeText);

    return Object.assign({}, nav, {
      acct, loc,
      cg: this.sbCustomForm(db, log), askHere: () => this.sbCustomForm(db, log).startWith(S.q)(),
      rules: this.sbRules(db, bg), log, gd, foot: this.sbFooter(this.sbContact()), contact, tabs, isAll: tab === 'all', onlyShops: tab === 'shops', isOnline: tab !== 'shops', isShops: tab !== 'online',
      q: S.q || '', setQ: (e) => this.setState({ q: e.target.value, show: 60, shopFocus: null }),
      searchHint: tab === 'shops' ? 'Which shops have\u2026 try Catan' : 'Search the store\u2026',
      priceChips, yearChips, styles, sorts, isFiltered: active.length > 0, askShow: q ? 'flex' : 'none',
      noLine: active.length ? 'Nothing in the store matches those filters' + (q ? ' and that search.' : '.') : 'Nothing in the store matches that search.',
      filterOpen: !!S.filterOpen, filterExpanded: S.filterOpen ? 'true' : 'false',
      filterLabel: active.length > 1 ? 'Filters \u00b7 ' + active.length : active[0] || 'Filter',
      filterAria: 'Filter by price, release year or play style' + (active.length ? ', now ' + active.join(', ') : ''),
      filterBg: active.length ? '#262033' : '#F6F2EE', filterText: active.length ? '#FBF1EC' : '#262033',
      doneLabel: tab === 'shops' ? 'Show ' + shops.length + (shops.length === 1 ? ' shop' : ' shops') : 'Show ' + gameCount,
      toggleFilter: () => this.setState({ filterOpen: !S.filterOpen, navOpen: false }), closeFilter: () => this.setState({ filterOpen: false }),
      filterKey: (e) => { if (e && e.key === 'Escape' && S.filterOpen) this.setState({ filterOpen: false }); },
      clearFilters: () => this.setState({ priceBand: 'all', yearBand: 'all', style: 'all', shopFocus: null, show: 60 }),
      games, noGames: games.length === 0 && !loading, fresh,
      storeLine: (this._sbLibFailed ? 'The full catalogue did not load, so only ranked games show. ' : loading ? 'Loading the full catalogue\u2026 ' : '') + gameCount + (active.length ? ' \u00b7 ' + active.join(' \u00b7 ') : '') + ' \u00b7 sorted by ' + sortNames[sort],
      hasMore: all.length > show, showMore: () => this.setState({ show: show + 60 }), moreLine: 'Showing ' + this.sbNum(games.length) + ' of ' + this.sbNum(all.length),
      shops, shopLine, city, buy, near, cart, co, gift,
    });
  }
}
