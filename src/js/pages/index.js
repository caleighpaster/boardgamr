class Page extends Site {


  sbNav(active) {
    const S = this.state || {};
    this._sbHere = active;
    const youColor = this.sbYou();
    const open = !S.navShut;   // Home starts with the menu open; the card button folds it away
    const mk = (key, label, desc, tint, href) => ({
      key, label, desc, tint, href, active: key === active ? '#F6F2EE' : 'transparent',
      isExplore: key === 'explore', isCommunity: key === 'community', isCollection: key === 'collection', isStore: key === 'store',
    });
    return {
      lang: this.sbLang(), acct: this.sbAccount(), demo: this.sbSample(), note: this.sbNotes(), msg: this.sbMessages(), start: this.sbStart(), im: this.sbImport(this.sbLoad()), navOpen: open, youColor, youTint: this.sbTint(youColor),
      toggleNav: () => this.setState({ navShut: open }),
      navBtnBg: '#FFFFFF',
      navItems: [
        mk('explore', 'Explore', 'Find new games, see how players rank them, and follow experts.', '#F6DAD3', 'explore.html'),
        mk('community', 'Community', 'Find friends, local shops and game caf\u00e9s, and events.', '#E1EBF2', 'community.html'),
        mk('collection', 'Collection', 'Your game shelf, full of ranks, reviews and plays.', '#E1EFE6', 'collection.html'),
        mk('store', 'Store', 'Find a game and buy it on Amazon.ca.', '#F7E6C8', 'store.html'),
      ],
      navExpanded: open ? 'true' : 'false',
      navDeg1: open ? -48 : -18, navDeg2: open ? -16 : -6, navDeg3: open ? 16 : 6, navDeg4: open ? 48 : 18,
    };
  }


  // Real public events in Montréal, from the Oazis listings on Dec 23, 2026: [date, time, title, place, price, link].
  // Past dates drop off by themselves; add new rows in date order.
  mtlPublic() {
    const rows = [
      ["2026-12-23", "5 and 7 PM", "Magic Commander night", "L’Expédition, La Petite-Patrie", "$5", "https://oazis.app/en/whats-on/montreal/games"],
      ["2026-12-23", "6:30 PM", "Disney Lorcana weekly play", "Randolph Rosemont", "", "https://oazis.app/en/event/wednesday-evening-weekly-play-montreal-2026-12-23"],
      ["2026-12-23", "7 PM", "Chess meetup", "Abyss, Saint-Léonard", "Free", "https://oazis.app/en/whats-on/montreal/games"],
      ["2026-12-27", "1 PM", "Chess meetup", "Joker Resto Ludique, Verdun", "Free", "https://oazis.app/en/whats-on/montreal/games"],
      ["2026-12-27", "1 PM", "Casual Magic Commander", "Abyss, Saint-Léonard", "Free", "https://oazis.app/en/whats-on/montreal/games"],
      ["2026-12-28", "5 and 7 PM", "Magic Commander night", "L’Expédition, La Petite-Patrie", "$5", "https://oazis.app/en/whats-on/montreal/games"],
      ["2026-12-29", "6:30 PM", "Magic Standard tournament", "L’Expédition, La Petite-Patrie", "$10", "https://oazis.app/en/whats-on/montreal/games"],
      ["2026-12-29", "7 PM", "Two-Headed Giant Commander", "Chez Geeks, Villeray", "Free", "https://oazis.app/en/whats-on/montreal/games"],
      ["2026-12-30", "5 and 7 PM", "Magic Commander night", "L’Expédition, La Petite-Patrie", "$5", "https://oazis.app/en/whats-on/montreal/games"],
      ["2026-12-30", "6:30 PM", "Disney Lorcana weekly play", "Randolph Rosemont", "", "https://oazis.app/en/event/wednesday-evening-weekly-play-montreal-2026-12-30"],
      ["2027-01-02", "11:30 AM", "Hyperia City Set Championship", "Game Keeper Lajeunesse, Ahuntsic", "$24.99", "https://oazis.app/en/whats-on/montreal/games"],
      ["2027-01-02", "1 PM", "Magic Pauper tournament", "L’Expédition, La Petite-Patrie", "$5", "https://oazis.app/en/whats-on/montreal/games"],
      ["2027-01-06", "6:30 PM", "Disney Lorcana weekly play", "Randolph Rosemont", "", "https://oazis.app/en/event/wednesday-evening-weekly-play-montreal-2027-01-06"],
      ["2027-01-06", "6:30 PM", "Coconut Night (Disney Lorcana)", "Randolph Rosemont", "", "https://oazis.app/en/event/coconut-night-montreal"],
      ["2027-01-10", "12:30 PM", "Hyperia City Set Championship", "Randolph Rosemont", "$19.99", "https://oazis.app/en/event/sunday-afternoon-hyperia-city-set-championship-montreal"],
      ["2027-01-12", "1 PM", "Jouons ensemble! Board game club", "Bibliothèque Jean-Corbeil, Anjou", "Free", "https://oazis.app/en/event/jouons-ensemble-club-de-jeux-de-societe"],
      ["2027-01-13", "6:30 PM", "Disney Lorcana weekly play", "Randolph Rosemont", "", "https://oazis.app/en/event/wednesday-evening-weekly-play-montreal-2027-01-13"],
      ["2027-01-20", "6:30 PM", "Disney Lorcana weekly play", "Randolph Rosemont", "", "https://oazis.app/en/event/wednesday-evening-weekly-play-montreal-2027-01-20"],
      ["2027-01-26", "1 PM", "Jouons ensemble! Board game club", "Bibliothèque Jean-Corbeil, Anjou", "Free", "https://oazis.app/en/event/jouons-ensemble-club-de-jeux-de-societe-montreal"],
      ["2027-01-27", "6:30 PM", "Disney Lorcana weekly play", "Randolph Rosemont", "", "https://oazis.app/en/event/wednesday-evening-weekly-play-montreal-2027-01-27"],
      ["2027-01-27", "7 PM", "Chess meetup", "Abyss, Saint-Léonard", "Free", "https://oazis.app/en/whats-on/montreal/games"],
      ["2027-02-03", "6:30 PM", "Disney Lorcana weekly play", "Randolph Rosemont", "", "https://oazis.app/en/event/wednesday-evening-weekly-play-montreal-2027-02-03"],
      ["2027-02-03", "6:30 PM", "Coconut Night (Disney Lorcana)", "Randolph Rosemont", "", "https://oazis.app/en/event/coconut-night-montreal-2027-02-03"],
      ["2027-02-10", "6:30 PM", "Disney Lorcana weekly play", "Randolph Rosemont", "", "https://oazis.app/en/event/wednesday-evening-weekly-play-montreal-2027-02-10"],
    ];
    const n = new Date();
    const two = (x) => (x < 10 ? '0' : '') + x;
    const today = n.getFullYear() + '-' + two(n.getMonth() + 1) + '-' + two(n.getDate());
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const next = rows.filter((e) => e[0] >= today).map((e) => {
      const p = e[0].split('-').map(Number);
      const d = new Date(p[0], p[1] - 1, p[2]);
      return { when: (e[0] === today ? 'Today' : days[d.getDay()] + (FR ? ' ' + p[2] + ' ' + months[p[1] - 1] : ', ' + months[p[1] - 1] + ' ' + p[2])) + ' \u00b7 ' + e[1], title: e[2], place: e[3], price: e[4], url: e[5] };
    });
    const open = !!(this.state || {}).allEvents;
    return {
      list: open ? next : next.slice(0, 4), isEmpty: !next.length, hasMore: next.length > 4, expanded: open ? 'true' : 'false',
      toggle: () => this.setState({ allEvents: !open }), moreLabel: open ? 'Show fewer' : 'Show all ' + next.length + ' events',
    };
  }

  // Older posts join the feed one or more at a time until it reaches as far down as the side column
  sbFillFeed() {
    if (this._feedTimer) return;
    this._feedTimer = setTimeout(() => {
      this._feedTimer = null;
      const end = this._feedEnd;
      const side = this._sideEnd;
      if (this._sbAlive === false || !end || !side) return;
      const a = end.getBoundingClientRect();
      const b = side.getBoundingClientRect();
      if (!a.width || !b.width || b.left < a.right) return;   // stacked on a phone: nothing to fill
      const gap = b.bottom - a.bottom;
      const now = (this.state || {}).feedMore || 0;
      if (gap < 60 || now + 8 >= (this._feedAll || 0)) return;
      this.setState({ feedMore: now + Math.max(1, Math.floor(gap / 230)) });
      this.sbFillFeed();
    }, 60);
  }

  // The newest forum discussions, as cards for the feed. Yours are in db.threads
  sbForumPosts(db) {
    const mine = (db.threads || []).map((p) => Object.assign({}, p, { mine: true }));
    return mine.concat(BG.world.threads.filter((t) => t.by !== BG.uid)).map((p) => {
      const x = p.mine ? null : this.sbAuthor(p);
      const color = p.mine ? this.sbYou() : x.color;
      const n = BG.world.comments.filter((c) => c.key === 'thread-' + p.id).length;
      return {
        by: p.mine ? '' : p.by, id: 'forum-' + p.id, at: p.at || Date.now(), isForum: true, isStandard: false, isEvent: false, isGuide: false,
        name: p.mine ? 'You' : x.name, time: p.at ? BG.ago(p.at) : 'Today', title: p.title, snippet: p.text, avatarColor: color, avatarBg: this.sbTint(color),
        whoHref: p.mine ? 'profile.html' : x.id ? 'player.html' : '#', see: p.mine ? () => {} : x.id ? this.sbSee(x.id) : (e) => { if (e && e.preventDefault) e.preventDefault(); },
        replyLine: n ? n + (n === 1 ? ' reply' : ' replies') : 'No replies yet', readLabel: 'Join the discussion: ' + p.title,
        read: () => this.sbIntent(this.sbLoad(), { to: 'community', tab: 'forum', thread: p.id }),
      };
    });
  }


  renderVals() {
    const S = this.state || {};
    const db = this.sbLoad();
    const profile = this.sbProfile(db);
    const log = this.sbLog(db);
    const gd = this.sbDetail(db, profile, { rank: log.open });
    const dice = this.sbDice(db, profile, { view: gd.open });
    const contact = this.sbContact();
    const st = this.sbStanding(db);
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

    // the shelf peek jostles, then opens Collection
    const shelfJostle = !!S.shelfJostle;
    const followShelfLink = () => { if (this._shelfLink) this._shelfLink.click(); };
    const onShelfClick = () => {
      if (still) { followShelfLink(); return; }
      this.setState({ shelfJostle: true });
      setTimeout(() => {
        if (this._sbAlive === false) return;
        this.setState({ shelfJostle: false });
        followShelfLink();
      }, 450);
    };
    // each game on the shelf peek shakes on hover (in the styles) and opens on click
    // the shelf peek holds your three highest-ranked games, each with the side of its box; those without one show their name
    const sideOf = (g) => (this.sbHasSide(g) ? 'sb-side-has sb-side-' + g.art : '');
    const spines = (db.ranked || []).slice(0, 3).map((r, i) => {
      const g = this.sbGame(r.name);
      return {
        rank: String(i + 1), title: sideOf(g) ? '' : r.name, side: sideOf(g), artClass: sideOf(g) ? '' : this.sbArtClass(g), isDrawn: !sideOf(g), color: g ? g.color : '#6B6470', tilt: [-2.5, 1.5, -1.5][i],
        label: 'See ' + r.name + ', your number ' + (i + 1) + ' game', open: () => gd.open(r.name),
      };
    });
    const mapOpen = !!S.mapOpen;
    // the real cafés and shops from the Community map: x and y are pixels on the 990 x 658 map of Montréal
    const pinLook = { both: ['#36B14A', '#F5CB1D', '#4F5A10', 'Caf\u00e9 and shop'], shop: ['#36B14A', '#36B14A', '#155B27', 'Shop'], cafe: ['#F5CB1D', '#F5CB1D', '#7A5C00', 'Caf\u00e9 or bar'] };
    const nearPins = [
      ["moutarde", "Le Colonel Moutarde", "cafe", "Plateau-Mont-Royal", 568.49, 329.86],
      ["randolphql", "Randolph Quartier Latin", "cafe", "Quartier Latin", 610.13, 355.82],
      ["randolphro", "Randolph Rosemont", "cafe", "Rosemont", 540.19, 239.06],
      ["yvonne", "Café Yvonne", "cafe", "Plateau-Mont-Royal", 592.6, 345.52],
      ["nexus", "Nexus", "cafe", "Plateau-Mont-Royal", 573.84, 352.26],
      ["joker", "Joker Resto Ludique", "cafe", "Verdun", 607.01, 562.15],
      ["adversaire", "L’Adversaire", "both", "Hochelaga-Maisonneuve", 692.14, 227.73],
      ["abyss", "Abyss", "both", "Saint-Léonard", 553.14, 154.03],
      ["valet", "Le Valet d’Coeur", "shop", "Plateau-Mont-Royal", 569.03, 330.21],
      ["strategie", "Boutique Stratégie", "shop", "Plateau-Mont-Royal", 605.79, 352.99],
      ["divertioz", "Divertioz", "shop", "Ville-Marie", 611.31, 387.21],
      ["facetoface", "Face to Face Games", "shop", "Griffintown", 610.02, 451.5],
      ["expedition", "L’Expédition", "shop", "La Petite-Patrie", 510.04, 279.66],
      ["halte", "La Halte Ludique", "shop", "Villeray", 471.12, 254.39],
      ["chezgeeks", "Chez Geeks", "shop", "Villeray", 499.11, 244.67],
      ["tiktaktoc", "Tik Tak Toc", "shop", "Rosemont", 589.12, 232.59],
      ["ludold", "Jeux Ludold", "shop", "Anjou", 635.83, 63.98],
      ["gklajeunesse", "Game Keeper Lajeunesse", "shop", "Ahuntsic", 337.18, 209.29],
      ["gkverdun", "Game Keeper Verdun", "shop", "Verdun", 606.75, 566.21],
      ["maitre", "Le Maître du Jeu", "shop", "Verdun", 606.02, 562.92],
      ["threekings", "Three Kings Loot", "shop", "Notre-Dame-de-Grâce", 501.43, 507.08]
    ].map((p) => {
      const k = pinLook[p[2]];
      return { id: p[0], name: p[1], flag: k[0], base: k[1], ink: k[2], sub: k[3] + ' \u00b7 ' + p[3], left: (p[4] - 565) + 'px', top: (p[5] - 302) + 'px', go: () => this.sbIntent(db, { to: 'community', tab: 'map', venue: p[0] }) };
    });
    const nearPlaces = ['valet', 'moutarde', 'randolphql', 'nexus'].map((id) => nearPins.find((p) => p.id === id)).filter(Boolean);

    const boxOf = (name) => { const found = this.sbGame(name); return this.sbArtClass(found); };

    // Trending: the most played games of the last seven days. Until enough is logged, good places to start
    const cat = this.sbCatalog();
    const hotGames = cat.concat(this._sbLib ? this._sbLib.games.filter((g) => g.weekPlays) : []).filter((g) => g.weekPlays).sort((a, b) => b.weekPlays - a.weekPlays || a.rank - b.rank);
    const isHot = hotGames.length >= 3;
    const front = (isHot ? hotGames : []).concat(['Catan', 'Wingspan', 'Azul', 'Ticket to Ride', 'Carcassonne'].map((n) => this.sbGame(n))).filter((g, i, l) => g && l.indexOf(g) === i).slice(0, 5).map((g) => ({
      name: g.name, tag: g.tag, artClass: boxOf(g.name), hasImg: true, imgAlt: g.name + ' box', rating: g.votes ? '\u2605 ' + this.sbRating(g) : 'Unranked', ratingText: g.votes ? '#8A5A14' : '#5C5566', ratingBg: g.votes ? '#FBE9C8' : '#F6F2EE',
      open: () => gd.open(g.name), openLabel: 'See ' + g.name,
    }));

    // Everyone, or only the people you chose: your friends, and the accounts you follow
    const only = !db.isGuest && S.feedOnly === true;
    const near = (id) => !!id && (BG.world.friends.indexOf(id) >= 0 || !!(db.following || {})[id]);
    const all = this.sbFeed(db).filter((p) => !only || near(p.by));
    this._feedAll = all.length;
    const shown = Math.max(8 + (S.feedMore || 0), S.feedFrom ? all.findIndex((p) => p.id === S.feedFrom) + 1 : 0);
    const feed = all.slice(0, shown).map((p) => Object.assign(p, { domId: 'post-' + p.id }, p.isStandard ? { open: () => gd.open(p.game) } : {}, p.isStandard || p.isGuide ? { talk: this.sbTalk(db, p.id) } : {}));

    const wished = (db.wishlist || []).indexOf('Harmonies') >= 0;
    const ownsIt = (db.owned || []).indexOf('Harmonies') >= 0;
    const place = (db.profile && db.profile.location) || '';
    const go = (intent) => () => this.sbIntent(db, intent);

    return Object.assign({}, this.sbNav('home'), {
      cg: this.sbCustomForm(db, log),
      log, gd, dice, foot: this.sbFooter(this.sbContact()), contact,
      goHome: () => { this.setState({ navOpen: false }); try { window.scrollTo(0, 0); } catch (e) { /* nothing to scroll */ } },
      hero: front[0], trendTitle: isHot ? 'Trending this week' : 'Good games to start with', trendLine: isHot ? 'Ranked by plays logged across Boardgamr' : 'Log a play to start this week\u2019s chart', isHot,
      mapOpen, mapClosed: !mapOpen, toggleMap: () => this.setState({ mapOpen: !mapOpen }), mapLabel: mapOpen ? 'Hide places' : 'Show places', nearPins, nearPlaces,
      shelfClass: shelfJostle ? 'shelf-jostle' : '', onShelfClick, spines, noSpines: !spines.length, shelfLinkRef: (el) => { this._shelfLink = el; },
      feedEndRef: (el) => { this._feedEnd = el; if (el) this.sbFillFeed(); },
      sideEndRef: (el) => {
        this._sideEnd = el;
        if (!el) return;
        this.sbFillFeed();
        // the side column grows when a card opens or the window changes, so check again then
        if (this._sideSeen !== el && typeof ResizeObserver === 'function') {
          if (this._sideWatch) this._sideWatch.disconnect();
          this._sideSeen = el;
          this._sideWatch = new ResizeObserver(() => this.sbFillFeed());
          this._sideWatch.observe(el.parentElement);
        }
      },
      // once there are no older posts left to add, the room under the feed is ad space too
      feedAd: shown >= all.length, hasOlder: shown < all.length, older: () => this.setState({ feedMore: (S.feedMore || 0) + 8 }),
      isQuiet: !BG.world.plays.length && !(db.log || []).length, startLog: log.start,
      openAds: () => this.setState({ footPage: 'ads', navOpen: false }),
      feedSides: db.isGuest ? [] : [[false, 'Everyone'], [true, 'Friends and following']].map((x) => ({ label: x[1], pressed: only === x[0] ? 'true' : 'false', bg: only === x[0] ? '#262033' : 'transparent', text: only === x[0] ? '#FBF1EC' : '#262033', pick: () => this.setState({ feedOnly: x[0], feedMore: 0 }) })),
      hasSides: !db.isGuest, feedBare: only && !feed.length,
      restOfTrending: front.slice(1), feed, noShelf: !(db.owned || []).length,
      myShelf: (db.owned || []).slice(0, 6).map((n) => this.sbGame(n)).filter(Boolean).map((g) => Object.assign({ name: g.name, color: '#FFFFFF', open: () => gd.open(g.name) }, this.sbCover(g))),
      shelfGamesCount: String(st.games), shelfPlaysCount: String(st.plays), shelfWinsCount: String(st.wins),
      diceSpinClass: dice.spinClass, toggleDiscover: dice.roll,
      spot: {
        art: this.sbArtClass(this.sbGame('Harmonies')),
        canAdd: !wished && !ownsIt, isWished: wished || ownsIt,
        add: () => this.sbSave(db, { wishlist: (db.wishlist || []).concat(['Harmonies']) }),
        toCabinet: go({ to: 'collection', tab: ownsIt ? 'shelf' : 'wish' }),
      },
      // the experts from the Guides page; Boardgamr itself has its own card
      experts: this.sbPeople().experts.filter((x) => x.id !== 'scoreboard').slice(0, 3).map((x) => {
        return {
          pal: this.sbFriendBtn(db, x), fol: this.sbFollowBtn(db, x), name: x.name, initials: x.initials, color: x.color, line: x.line, see: this.sbSee(x.id),
        };
      }),
      noExperts: this.sbPeople().experts.length < 2, toExpert: () => this.setState({ footPage: 'expert' }),
      toGuides: () => this.sbSave(this.sbLoad(), { guide: { from: 'home' } }),
      toBoardgamr: this.sbSee('scoreboard'),
      house: ((on) => ({
        label: on ? 'Following' : 'Follow', pressed: on ? 'true' : 'false', bg: on ? '#E1EFE6' : '#262033', text: on ? '#2E6B48' : '#FBF1EC',
        follow: () => this.sbSave(db, { following: Object.assign({}, db.following || {}, { scoreboard: !on }) }),
      }))(!!(db.following || {}).scoreboard),
      rankMore: () => { if (this.sbLoad().isGuest) this.sbJoin('new'); else this.setState({ startView: 'quick', startQ: '', startPage: 0, startKept: {} }); },
      mtlEvents: this.mtlPublic(),
      toMap: go({ to: 'community', tab: 'map' }),
      nearLine: place ? 'Open the full map near ' + place + ' \u2192' : 'Open the full map \u2192',
      nearEvents: (db.isGuest ? [] : db.events || []).filter((e) => e.vis === 'invite' || e.vis === 'friends').slice(0, 2).concat(this.sbEvents().filter((e) => e.scope === 'local').slice(0, 2)).slice(0, 3).map((e) => ({
        date: e.when.split(', ')[1] || e.when, title: e.title, go: go({ to: 'community', tab: 'events', event: e.id }),
      })),
    });
  }

  // Everything new, newest first: plays and reviews, guides, events and discussions
  sbFeed(db) {
    const w = BG.world;
    const stars = (n) => [1, 2, 3, 4, 5].map((i) => ({ fill: i <= Math.round(n) ? '#E7A63E' : 'none', stroke: i <= Math.round(n) ? '#E7A63E' : '#C9C0CC' }));
    const when = (id) => { const m = /^[a-z](\d{13})/.exec(id); return m ? Number(m[1]) : 0; };
    const friend = { badge: 'Friend', badgeText: '#2E6B48', badgeBg: '#E1EFE6' };
    const plain = { badge: 'Community', badgeText: '#2E5A7E', badgeBg: '#E1EBF2' };
    const expert = { badge: 'Expert', badgeText: '#8A5A14', badgeBg: '#FBE9C8' };
    const table = (players, me, winner) => {
      const others = (players || []).filter((n) => n !== me);
      return {
        hasTable: true, withLine: others.length ? 'with ' + others[0] + (others.length > 1 ? ' + ' + (others.length - 1) : '') : 'Solo',
        winnerLine: winner === 'You' ? 'You won' : winner === 'Team' ? 'The table won' : winner === 'Game' ? 'The game won' : !winner || winner === 'Nobody' ? '' : winner + ' won',
      };
    };
    const mine = (db.log || []).map((p) => {
      const your = this.sbYour(db, p.game);
      const t = table(p.players, 'You', p.winner);
      return Object.assign({
        id: 'play-' + p.id, at: when(p.id), isStandard: true, isReview: !!p.review, isPlay: !p.review, isYou: true, isPerson: true, avatarColor: this.sbYou(), initials: '', name: 'You', badge: 'You', badgeText: '#FFFFFF', badgeBg: '#262033',
        whoHref: 'profile.html', see: () => {}, action: FR ? (p.review ? (VOUS ? 'avez donné votre avis sur' : 'as donné ton avis sur') : VOUS ? 'avez joué à' : 'as joué à') : p.review ? 'reviewed' : 'logged a play of', game: p.game, hasRating: your.isRanked, rating: your.score, stars: stars(your.stars), snippet: p.review || '',
        hasPlayed: !!p.when, playedLine: 'Played ' + this.sbDate(p.when), isLocked: p.vis === 'friends', canReport: false, report: () => {},
      }, t, { hasWinner: !!t.winnerLine });
    });
    const theirs = w.plays.map((p) => {
      const x = this.sbAuthor(p);
      const t = p.players.length ? table(p.players.map((n) => (n === (db.profile || {}).name ? 'you' : n)), p.name, p.winner === (db.profile || {}).name ? 'You' : p.winner) : { hasTable: false, withLine: '', winnerLine: '' };
      return Object.assign({
        by: p.by, id: 'play-' + p.id, at: p.at, isStandard: true, isReview: !!p.review, isPlay: !p.review, isYou: false, isPerson: !x.isExpert, avatarColor: x.color, initials: x.isExpert ? x.initials : '', name: x.name,
        whoHref: x.id ? 'player.html' : '#', see: x.id ? this.sbSee(x.id) : (e) => { if (e && e.preventDefault) e.preventDefault(); },
        action: FR ? (p.review ? 'a donné son avis sur' : 'a joué à') : p.review ? 'reviewed' : 'logged a play of', game: p.game, hasRating: !!p.score, rating: p.score, stars: stars(p.stars), snippet: p.review || '',
        hasPlayed: !!p.when && !db.isGuest, playedLine: 'Played ' + this.sbDate(p.when), isLocked: p.vis === 'friends', canReport: !db.isGuest, report: () => this.sfReport('play', p.id, x),
      }, t, { hasWinner: !!t.winnerLine }, x.isExpert ? expert : w.friends.indexOf(p.by) >= 0 ? friend : plain);
    });
    const plays = mine.concat(theirs).map((p) => {
      const on = w.liked.indexOf(p.id) >= 0;
      const art = this.sbArtClass(this.sbGame(p.game) || (this.sbLibrary(), this.sbUnknown(p.game, '')));
      return Object.assign(p, {
        isEvent: false, isGuide: false, isForum: false, time: BG.ago(p.at), avatarBg: p.isPerson ? this.sbTint(p.avatarColor) : p.avatarColor,
        likes: (w.likes[p.id] || 0) + (on ? 1 : 0), heartFill: on ? '#E35D45' : 'none', heartStroke: on ? '#E35D45' : '#6B6470', likePressed: on ? 'true' : 'false',
        like: () => { if (this.sbLoad().isGuest) { this.sbJoin(); return; } BG.send('bg_like', { p_key: p.id, p_on: !on }); },
        gameColor: art ? 'transparent' : '#6B6470', hasImg: !!art, artClass: art, imgAlt: p.game + ' box', openLabel: 'See ' + p.game,
      });
    });
    const guides = this.sbHouseGuides().slice(0, 1).map((g) => Object.assign({ at: Date.parse('2026-12-24T12:00:00Z') }, g)).concat(w.guides).map((g) => {
      const own = g.by === BG.uid && !!BG.uid;
      const x = own ? { id: '', name: 'You', color: this.sbYou(), initials: 'Me', isExpert: false } : this.sbAuthor(g);
      const house = g.by === 'scoreboard';
      return {
        by: g.by, id: 'guide-' + g.id, at: g.at, isGuide: true, isStandard: false, isEvent: false, isForum: false, name: x.name, tag: x.isExpert ? 'Expert' : 'Guide', time: BG.ago(g.at), title: g.title, snippet: g.types ? 'Rook, hourglass, lightning bolt: what each symbol on a profile means, and how you get yours.' : g.intro.split('\n')[0],
        isPerson: !x.isExpert, initials: x.isExpert ? x.initials : '', avatarColor: x.color, avatarBg: x.isExpert ? x.color : this.sbTint(x.color), seeLabel: FR ? 'Voir ' + (own ? (VOUS ? 'votre profil' : 'ton profil') : 'le profil ' + deFr(x.name)) : 'See ' + (own ? 'your' : x.name + '\u2019s') + ' profile',
        whoHref: own ? 'profile.html' : x.id ? 'player.html' : '#', see: own ? () => {} : x.id ? this.sbSee(x.id) : (e) => { if (e && e.preventDefault) e.preventDefault(); }, read: () => this.sbSave(this.sbLoad(), { guide: { id: g.id, from: 'home' } }),
      };
    });
    const events = this.sbEvents().map((e) => {
      const reply = this.evReply(db, e.id);
      return {
        by: e.hostId, id: 'event-' + e.id, at: when(e.id), isEvent: true, isGuide: false, isStandard: false, isForum: false, title: e.title, name: e.host, time: BG.ago(when(e.id)), date: e.when + ' \u00b7 ' + sayFr(e.time), snippet: e.place,
        going: e.going + (reply === 'going' ? 1 : 0), rsvpLabel: reply ? (reply === 'going' ? 'Going' : 'Interested') + ' \u2713 \u00b7 view event' : 'See the event', rsvpBg: reply ? '#E1EFE6' : '#E35D45', rsvpText: reply ? '#2E6B48' : '#FFFFFF',
        rsvp: () => this.sbIntent(this.sbLoad(), { to: 'community', tab: 'events', event: e.id }),
      };
    });
    // updates from the accounts you follow
    const updates = this.sbUpdates(db).map((u) => {
      const x = this.sbPeople().experts.find((p) => p.id === u.id);
      return !x ? null : { by: x.id, id: 'up-' + u.key, at: u.at, isUpdate: true, isStandard: false, isGuide: false, isEvent: false, isForum: false, name: x.name, tag: x.id === 'scoreboard' ? 'Announcement' : 'Update', time: BG.ago(u.at), text: u.text, initials: x.initials, color: x.color, see: this.sbSee(x.id) };
    }).filter(Boolean);
    return plays.concat(guides, events, updates, this.sbForumPosts(db)).sort((a, b) => b.at - a.at);
  }

  // coming from a notification: open the comments on that post
  sbArrive() {
    const it = this.sbTakeIntent('home');
    if (!it || !it.post) return;
    this.setState({ talkOpen: Object.assign({}, (this.state || {}).talkOpen || {}, { [it.post]: true }), feedFrom: it.post });
    this.sbReveal('post-' + it.post);
  }
}
