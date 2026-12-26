class Page extends Site {


  sbYour(db, name) {
    const ranked = db.ranked || [];
    const idx = ranked.findIndex((r) => r.name === name);
    if (idx < 0) return { isRanked: false, line: 'Not ranked yet', stars: 0, pos: 0, tierSize: 0, overall: 0, score: '' };
    const stars = ranked[idx].stars;
    const tier = ranked.filter((r) => r.stars === stars);
    const pos = tier.findIndex((r) => r.name === name) + 1;
    // A whole-star rating plus where the game sits inside that star tier gives a precise score:
    // the best game in a tier scores the full star value, the rest step down toward the tier below.
    const score = (stars - 1 + (tier.length - pos + 1) / tier.length).toFixed(2);
    return { isRanked: true, stars, pos, tierSize: tier.length, overall: idx + 1, score, line: score + '\u2605' };
  }

  sbArrive() {
    // the tab itself is picked in sbAskedTab; the request is cleared once this page has settled
    setTimeout(() => {
      if (this._sbAlive === false) return;
      const now = this.sbLoad();
      if (now.intent && now.intent.to === 'collection') this.sbSave(now, { intent: null });
    }, 3000);
  }

  // The tab a link from another page asked for, also when this page was already open
  sbAskedTab(db) {
    const it = db.intent;
    if (!it || it.to !== 'collection' || !it.tab || it.ts === this._sbAskedAt || Date.now() - (it.ts || 0) > 20000) return '';
    this._sbAskedAt = it.ts;
    setTimeout(() => { if (this._sbAlive !== false) this.setState(Object.assign({ tab: it.tab }, it.play ? { deep: 1000 } : {})); }, 0);
    if (it.play) setTimeout(() => { if (this._sbAlive !== false) this.sbReveal('jr-' + it.play); }, 400);
    return it.tab;
  }

  // Trophies, worked out the same way as on the Profile: top three scores on Boardgamr, most wins among friends, levels unlocked
  sbCups(db) {
    const metals = [['#E7A63E', '#B87A1C'], ['#D3CCD8', '#8E8598'], ['#D0946A', '#93592F']];
    const names = Object.keys(db.wins || {}).concat((db.log || []).map((p) => p.game)).filter((n, i, all) => n && all.indexOf(n) === i);
    const world = [];
    const pals = [];
    names.forEach((n) => {
      const g = this.sbGame(n);
      const high = g ? this.sbHighScores(db, g) : { has: false };
      const rows = high.has ? high.boards[0].rows : [];
      const mine = rows.length >= 5 ? rows.find((r) => r.name === 'You' || r.name === 'Your table') : null;
      const at = mine ? Number(mine.place) : 0;
      if (at >= 1 && at <= 3) { world.push({ name: n, at, isCup: true, isStar: false, mark: String(at), line: 'World #' + at, fill: metals[at - 1][0], dark: metals[at - 1][1], ink: '#262033' }); return; }
      const table = this.sbTable(db, n);
      if (table.wins > 0 && table.rank === 1) pals.push({ name: n, wins: table.wins, isCup: true, isStar: false, mark: '1', line: 'Friends #1', fill: '#E35D45', dark: '#A83C29', ink: '#FFFFFF' });
    });
    world.sort((a, b) => a.at - b.at);
    pals.sort((a, b) => b.wins - a.wins);
    const count = this.sbCount(db);
    const stars = this.sbLevels().filter((l) => l.at <= count).reverse().map((l) => ({ name: l.name, isCup: false, isStar: true, mark: String(l.at), line: '', fill: '#E7A63E', dark: '#B87A1C', ink: '#262033' }));
    const all = world.concat(pals.slice(0, 4), stars, pals.slice(4));
    return {
      // the shelf shows nine at most; the tenth stays hidden and tells the page to show the arrow
      list: all.slice(0, 10), all, hasAny: all.length > 0, isEmpty: !all.length,
      count: all.length ? all.length + (all.length === 1 ? ' trophy' : ' trophies') : 'None yet',
      explore: () => {
        this.setState({ tab: 'wish', jrShut: null });
        setTimeout(() => { const el = this._sbAlive !== false && document.getElementById('cab-trophies'); if (el) el.focus(); }, 60);
      },
    };
  }

  // Merging a play somebody else logged: which of your entries it could go into, and what differs between the two
  jrMergeOf(t, own) {
    const S = this.state || {};
    const day = (w) => Date.parse(w) || 0;
    const far = (p) => (p.start ? 1e15 : Math.abs(day(p.when) - day(t.when)));
    const list = own.filter((p) => p.game === t.game).sort((a, b) => far(a) - far(b)).slice(0, 6);
    if (!list.length) return { can: false, isOpen: false };
    const isOpen = S.jrMerge === t.id;
    const into = list.find((p) => p.id === S.jrInto) || list[0];
    const diffs = this.sbDiffs(into, t);
    const say = (p) => (p.start ? 'Your ranking from sign-up' : this.sbDate(p.when) + (p.winner && p.winner !== 'Nobody' ? ' \u00b7 ' + (p.winner === 'You' ? 'You won' : p.winner === 'Team' ? 'Team win' : p.winner === 'Game' ? 'The game won' : p.winner + ' won') : ''));
    const go = () => {
      this.sbMerge(t, into, false);
      this.setState({ jrMerge: '', jrInto: '' });
      BG.toast('Merged into your ' + t.game + ' entry.');
      this.sbReveal('jr-' + into.id);
    };
    return {
      can: true, isOpen, isShut: !isOpen, open: () => this.setState({ jrMerge: t.id, jrInto: '' }), openAria: 'Merge the ' + t.game + ' play by ' + t.byName + ' with your entry', shut: () => this.setState({ jrMerge: '', jrInto: '' }),
      line: 'Your entry stays, and the play counts once.' + (t.said ? ' ' + t.byName + '\u2019s review becomes a comment on it, with a link to their entry.' : ' It links to ' + t.byName + '\u2019s entry.'),
      hasPick: list.length > 1, picks: list.map((p) => ({ label: say(p), pressed: p === into ? 'true' : 'false', bg: p === into ? '#262033' : '#FFFFFF', text: p === into ? '#FBF1EC' : '#262033', pick: () => this.setState({ jrInto: p.id }) })),
      only: list.length > 1 ? '' : say(list[0]), hasOnly: list.length === 1, diffs, hasDiffs: diffs.length > 0, theirName: t.byName,
      go,
    };
  }

  renderVals() {
    const S = this.state || {};
    const db = this.sbLoad();
    const profile = this.sbProfile(db);
    const log = this.sbLog(db, { onRanks: () => this.setState({ tab: 'ranks' }) });
    const gd = this.sbDetail(db, profile, { rank: log.open });
    const contact = this.sbContact();
    const st = this.sbStanding(db);
    const shutTab = { friends: 1, lists: 1 };
    const wantTab = this.sbAskedTab(db) || S.tab;
    const tab = shutTab[wantTab] && !db.isGuest && !this.sbHas(db, wantTab) ? 'shelf' : wantTab || 'shelf';
    const tabs = [['shelf', 'Shelf'], ['ranks', 'Ranks'], ['log', 'Journal'], ['wish', 'Cabinet'], ['friends', 'Friends'], ['lists', 'Lists']].map((t) => ({
      label: t[1], pick: () => { if (shutTab[t[0]] && !this.sbHas(db, t[0])) { this.sbNeed(t[0]); return; } this.setState({ tab: t[0], jrShut: null }); }, bg: tab === t[0] ? '#262033' : 'transparent', text: tab === t[0] ? '#FBF1EC' : '#262033',
    }));
    const on = { open: gd.open, rank: log.open };
    const wins = db.wins || {};
    const plays = db.plays || {};

    // a long collection is drawn a part at a time, so a big import does not freeze the page
    const deep = S.deep || 60;
    const more = (n) => ({ show: n > deep, label: 'Show more (' + this.sbNum(Math.max(0, n - deep)) + ' left)', go: () => this.setState({ deep: deep + 120 }) });
    const shelf = (db.owned || []).slice(0, deep).map((n) => this.sbGame(n)).filter(Boolean).map((g) => this.sbCard(g, db, profile, on));

    const ranked = db.ranked || [];
    // one continuous list: most stars first, then the better-or-worse order inside the same stars
    const tiers = [{ games: [5, 4, 3, 2, 1].reduce((all, s) => all.concat(ranked.filter((r) => r.stars === s)), []) }].filter((t) => t.games.length).map((t) => ({
      label: 'Your ranked games', countLine: t.games.length + (t.games.length === 1 ? ' game' : ' games') + ', best first',
      rows: t.games.slice(0, deep).map((r, i) => {
        const g = this.sbGame(r.name);
        const w = wins[r.name] || 0;
        const tb = this.sbTable(db, r.name);
        return {
          pos: '#' + (i + 1), hasImg: !!g, artClass: this.sbArtClass(g), imgAlt: r.name + ' box', name: r.name, color: g ? g.color : '#6B6470',
          winsLine: w + (w === 1 ? ' win' : ' wins') + ' \u00b7 ' + (plays[r.name] || 0) + ((plays[r.name] || 0) === 1 ? ' play' : ' plays') + ' \u00b7 ' + this.sbYour(db, r.name).score + '\u2605',
          tableLine: w && tb.of < 2 ? 'Won' : w ? '#' + tb.rank + ' of ' + tb.of + ' at your table' : 'No wins yet',
          tableBg: w ? '#FBE9C8' : '#F6F2EE', tableText: w ? '#8A5A14' : '#5C5566',
          open: () => gd.open(r.name), rerank: () => log.open(r.name),
        };
      }),
    }));
    const need = Math.max(0, 3 - ranked.length);

    const guestOf = (p, n) => ((p.guests || []).indexOf(n) >= 0 ? n + ' (guest)' : n);
    const winnerOf = (p) => (p.winner === 'You' ? 'You won' : p.winner === 'Team' ? 'Team win' : p.winner === 'Game' ? 'The game won' : (!p.winner || p.winner === 'Nobody') ? 'No winner' : guestOf(p, p.winner));
    // a journal page is a ranking when stars were given, a play when the rank was kept.
    // Entries saved before that was recorded: the first time a game got those stars counts as the ranking.
    const isRanking = (p, at, all) => !!p.stars && (typeof p.ranked === 'boolean' ? p.ranked : !all.slice(at + 1).some((x) => x.game === p.game && x.stars === p.stars));
    // games ranked while creating the account have no logged play, so each gets a journal page of its own after the plays
    const logged = db.log || [];
    const atStart = ranked.filter((r) => !logged.some((p, at, all) => p.game === r.name && isRanking(p, at, all)))
      .map((r) => ({ id: 'rank-' + r.name, start: true, game: r.name, when: 'At sign-up', players: ['You'], winner: '', stars: r.stars, review: '', ranked: true }));
    const tagged = this.sbTagged(db);
    const joinedTo = (id) => tagged.filter((t) => t.into === id);
    const own = logged.concat(atStart);
    // plays other people logged with you go in between, by the time they were logged
    const madeAt = (p) => { const m = /^p(\d{13})/.exec(p.id || ''); return m ? Number(m[1]) : 0; };
    const pages = own.slice();
    tagged.filter((t) => !t.into).forEach((t) => { const i = pages.findIndex((p) => (p.tag ? p.at : madeAt(p)) < t.at); pages.splice(i < 0 ? pages.length : i, 0, t); });
    const playRows = pages.slice(0, deep).map((entry) => {
      const all = own;
      const at = own.indexOf(entry);   // -1 for a play somebody else logged
      // a sign-up ranking had no play, so once one is merged into it, the page shows that play
      const played = entry.start && joinedTo(entry.id)[0];
      const p = played ? Object.assign({}, entry, { start: false, fromTag: true, when: played.when, players: played.players, winner: played.winner, result: played.result }) : entry;
      const isRank = !p.tag && isRanking(entry, at, all);
      const yours = this.sbYour(db, p.game);
      // plays by others: the ones merged into this entry, or the entries of yours this one could go into
      const joined = p.tag ? [] : joinedTo(entry.id);
      const mg = p.tag ? this.jrMergeOf(p, own) : null;
      // stars fill to the nearest quarter; the number beside them stays exact
      const filled = p.stars ? Math.round(4 * Math.min(5, parseFloat(yours.score) || Number(p.stars))) / 4 : 0;
      const whole = Math.floor(filled);
      const part = filled - whole;
      // the page shows the whole play; flipping it shows the comments kept with this activity, plus your advanced ratings (ranked pages) or the ratings you gave this game before (logged pages)
      const entryKey = p.tag ? p.id : all.length - at;
      const isOpen = S.jrOpen === entryKey;
      const isShut = !isOpen && S.jrShut === entryKey;   // just flipped back: its second page stays underneath while the first one lands
      const hasBack = isOpen || isShut;
      const g = this.sbGame(p.game) || (this.sbLibrary(), this.sbUnknown(p.game, ''));
      const others = (p.players || []).filter((n) => n !== 'You');
      const mine = p.winner === 'You' || p.winner === 'Team';
      const canTalk = /^p[0-9a-z]{6,40}$/.test(p.id || '') && (!p.tag || p.open);
      const hasSaid = joined.some((t) => t.said);
      const talkKey = 'play-' + p.id;   // the same comments the Home feed shows under this play
      const talk = hasBack && (canTalk || hasSaid) ? this.sbTalk(db, talkKey) : null;
      const myAdv = (db.adv || {})[p.game] || {};
      const pastRow = (label, score) => {
        const n = Math.max(0, Math.min(5, Math.round(parseFloat(score) || 0)));
        return { label, score: String(score), marks: '\u2605'.repeat(n), blanks: '\u2605'.repeat(5 - n), aria: score + ' out of 5 stars' };
      };
      const pastRows = !hasBack || isRank ? [] : (yours.isRanked ? [pastRow('Now', yours.score)] : [])
        .concat(all.filter((x, i) => x.game === p.game && isRanking(x, i, all)).map((x) => pastRow(this.sbDate(x.when), x.stars)));
      const seeLabel = isRank ? 'See ratings and comments' : 'See comments and past ratings';
      const advRows = !hasBack || !isRank ? [] : this.sbFacets().filter((f) => myAdv[f.key] >= 1).map((f) => {
        const n = Math.min(5, Math.round(myAdv[f.key]));
        return { label: f.label, marks: '\u2605'.repeat(n), blanks: '\u2605'.repeat(5 - n), aria: n + ' out of 5 stars' };
      });
      const notes = !talk ? [] : talk.list.map((c) => ({ text: c.text, who: c.name, when: c.when, isMine: c.isMine, hasEntry: !!c.hasEntry, entry: c.entry, entryLabel: c.entryLabel, remove: c.remove, removeLabel: 'Remove comment: ' + c.text }));
      const twin = p.tag && !p.ok && !mg.can && (logged.some((x) => x.game === p.game && x.when === p.when) || pages.some((x) => x.tag && x.ok && x.game === p.game && x.when === p.when));
      return {
        domId: 'jr-' + p.id, mg: mg || { can: false, isOpen: false }, noMg: !mg || !mg.isOpen, hasMerged: joined.length > 0, showTalk: canTalk || hasSaid,
        merged: joined.map((t) => {
          const diffs = this.sbDiffs(entry, t);
          return {
            line: 'Merged with ' + t.byName + '\u2019s play and counted once.' + (t.said ? ' Their review is in the comments.' : ''), canSee: t.open, see: this.sbSeeEntry(t), seeLabel: 'See ' + t.byName + '\u2019s entry', diffs, hasDiffs: diffs.length > 0, flag: t.byName + ' recorded something different', theirName: t.byName,
            take: () => { this.sbMerge(t, entry, true); BG.toast('Your entry now matches ' + t.byName + '\u2019s.'); }, takeLabel: 'Use ' + t.byName + '\u2019s',
            undo: () => { this.sbUnmerge(t); BG.toast('Separated. ' + t.byName + '\u2019s play is its own page again.'); }, undoAria: 'Separate ' + t.byName + '\u2019s ' + p.game + ' play from this entry',
          };
        }),
        openGame: () => gd.open(p.game), openLabel: 'See ' + p.game, isWaiting: !!p.tag && !p.ok, isApproved: !!p.tag && p.ok, hasTwin: twin, twinLine: 'You already have a ' + p.game + ' play from this day. Approve it only if it was a different game.', approveWord: mg && mg.can ? 'Keep as its own play' : 'Approve', approveBg: mg && mg.can ? '#FFFFFF' : '#E35D45', approveText: mg && mg.can ? '#262033' : '#FFFFFF', approveLine: mg && mg.can ? '#262033' : '#E35D45', approveLabel: (mg && mg.can ? 'Keep as its own play: ' : 'Approve the play: ') + p.game, approve: () => { this.sbApprove(p, true); BG.toast('Added to your play count.'); },
        hasBack, openClass: isOpen ? 'is-open' : isShut ? 'is-shut' : '', isRank, isPlay: !isRank, pastRows, noPast: !pastRows.length, advRows, noAdv: !advRows.length, notes, noNotes: !notes.length,
        canTalk, draft: talk ? talk.draft : '', setDraft: talk ? talk.setDraft : () => {}, noteKey: talk ? talk.key : () => {}, addNote: talk ? talk.post : () => {}, noteAria: 'Add a comment to ' + p.game + ', ' + this.sbDate(p.when),
        toggle: () => this.setState({ jrOpen: isOpen ? null : entryKey, jrShut: S.jrOpen || null }), expanded: isOpen ? 'true' : 'false',
        moreLabel: isOpen ? 'Flip back' : seeLabel, moreAria: (isOpen ? 'Flip back' : seeLabel) + ': ' + p.game + ', ' + this.sbDate(p.when),
        stamp: isRank ? 'Ranked' : p.tag && !p.ok ? 'Waiting' : 'Logged', stampClass: isRank ? 'is-ranked' : '', hasRank: isRank && !!yours.isRanked, rankNow: '#' + yours.overall + ' of ' + ranked.length,
        marks: '\u2605'.repeat(whole), hasPart: part > 0, partPct: String(part * 100), blanks: '\u2605'.repeat(5 - Math.ceil(filled)), starsLabel: 'Your rating: ' + (yours.score || p.stars) + ' out of 5 stars',
        when: this.sbDate(p.when), game: p.game, color: g ? g.color : '#6B6470',
        pipScore: (() => {
          const s = p.stars ? Math.min(5, parseFloat(this.sbYour(db, p.game).score) || Number(p.stars)) : 0;
          return s.toFixed(2);
          
          
        })(),
        hasImg: this.sbCover(g).hasImg, artClass: this.sbCover(g).artClass, imgAlt: this.sbCover(g).imgAlt,
        names: others.length ? others.map((n, i) => ({ name: guestOf(p, n), won: n === p.winner, sep: i < others.length - 1 ? ', ' : '' })) : [{ name: 'Solo', won: false, sep: '' }],
        hasTable: !p.start,
        asksReview: isRank && !p.review && S.jrWriting !== entryKey, isWriting: isRank && !p.review && S.jrWriting === entryKey, reviewAria: 'Write a review of ' + p.game,
        startReview: () => this.setState({ jrWriting: entryKey, jrReview: '', jrFriends: p.vis === 'friends' }), cancelReview: () => this.setState({ jrWriting: null }),
        reviewDraft: S.jrReview || '', setReview: (e) => this.setState({ jrReview: e.target.value }),
        toggleVis: () => this.setState({ jrFriends: !S.jrFriends }), visPressed: S.jrFriends ? 'true' : 'false',
        visBorder: S.jrFriends ? '#262033' : '#D9CCC4', visBg: S.jrFriends ? '#262033' : '#FFFFFF', visText: S.jrFriends ? '#FBF1EC' : '#5C5566',
        saveReview: () => {
          const text = (S.jrReview || '').trim();
          if (!text) return;
          const done = { review: text, vis: S.jrFriends ? 'friends' : 'public' };
          if (at < logged.length) this.sbSave(db, { log: logged.map((x, i) => (i === at ? Object.assign({}, x, done) : x)) });
          else {
            // a ranking from sign-up becomes an entry of its own; plays merged into it come along
            const id = BG.id('p');
            const merged = Object.assign({}, db.merged || {});
            Object.keys(merged).forEach((k) => { if (merged[k] === entry.id) merged[k] = id; });
            this.sbSave(db, { log: [Object.assign({}, entry, done, { id, when: this.sbToday() })].concat(logged), merged });
          }
          this.setState({ jrWriting: null, jrReview: '', jrOpen: null });
        },
        showWinner: !p.start && others.indexOf(p.winner) < 0,
        crownWinner: !!p.winner && ['Team', 'Game', 'Nobody'].indexOf(p.winner) < 0 && others.indexOf(p.winner) < 0, winner: winnerOf(p), winnerText: mine ? '#2E6B48' : '#262033',
        scores: p.tag || p.fromTag ? this.sbResult(p.result) : this.sbScores(p).has ? this.sbScores(p).long : '\u2013', isTagged: !!p.tag, byLine: p.byName || '', untagLabel: 'Remove ' + p.game + ' from my journal', untag: () => { this.sbApprove(p, false); BG.send('bg_play_untag', { p_id: p.id }); BG.toast('Removed from your journal.'); },
        stars: p.stars ? (this.sbYour(db, p.game).score || p.stars) + '\u2605' : '\u2013', review: p.review || '', hasReview: !!p.review, hasScores: p.tag || p.fromTag ? !!p.result : this.sbScores(p).has, hasStars: !!p.stars, isLocked: !!p.review && p.vis === 'friends',
      };
    });

    const wished = (db.wishlist || []).map((n) => this.sbGame(n)).filter(Boolean);
    // the Saved cabinet: games put aside but not on the shelf yet (logging a play moves one there)
    const ownedNames = db.owned || [];
    // a new account starts with nothing saved; a game already on the shelf shows here only when it was saved on purpose
    const savedToo = db.savedToo || [];
    const savedNames = (db.saved || []).filter((n) => (ownedNames.indexOf(n) < 0 || savedToo.indexOf(n) >= 0) && (db.wishlist || []).indexOf(n) < 0);
    const saved = savedNames.map((n) => this.sbGame(n)).filter(Boolean);
    const savedTotal = saved.length;
    const waiting = savedTotal - saved.filter((g) => ownedNames.indexOf(g.name) >= 0).length;   // saved, but not on the shelf yet
    const target = 40;
    const wish = {
      items: wished.map((g) => Object.assign(this.sbCard(g, db, profile, on), {
        isWished: true, playLabel: 'Log a play to unlock',
        toStore: () => this.setState({ buyFor: g.name }),
        remove: () => this.sbSave(db, { wishlist: db.wishlist.filter((n) => n !== g.name) }),
      })),
      isEmpty: wished.length === 0,
      countLine: wished.length + (wished.length === 1 ? ' game' : ' games') + ' locked',
      shelfLine: st.games >= target ? 'Unlocked: room for six more wishes' : 'Unlocks at ' + target + ' games on your shelf \u00b7 ' + st.games + ' of ' + target,
      shelfPct: Math.min(100, Math.round(100 * st.games / target)),
      hasUnlocked: (db.unlocked || []).length > 0,
      unlocked: (db.unlocked || []).map((name) => ({ name })),
    };
    const cabinets = [
      {
        title: 'Saved games', line: 'Games you have chosen to save. Log your first play of a new one to move it onto your shelf.',
        countLine: savedTotal + (savedTotal === 1 ? ' game' : ' games') + ' saved' + (savedTotal > saved.length ? ', ' + saved.length + ' shown' : ''),
        add: () => this.setState({ pkList: 'cab-saved', pkQ: '' }), addLabel: 'Add a game to Saved games', isEmpty: saved.length === 0,
        items: saved.map((g) => Object.assign(this.sbCard(g, db, profile, on), {
          isWished: false, playLabel: 'Log a play',
          toStore: () => this.setState({ buyFor: g.name }),
          remove: () => this.sbSave(db, { saved: savedNames.filter((n) => n !== g.name), savedToo: savedToo.filter((n) => n !== g.name) }),
        })),
      },
      {
        title: 'Wishlist', line: 'Games you want to play sit behind glass. Log your first play of one to unlock it onto your shelf.',
        countLine: wish.countLine, add: () => this.setState({ pkList: 'cab-wish', pkQ: '' }), addLabel: 'Add a game to your wishlist', isEmpty: wish.isEmpty, items: wish.items,
      },
    ];

    const everyone = this.sbPeople();
    const answered = db.requestDone || {};
    const friends = everyone.friends.concat(everyone.requests.filter((p) => answered[p.id] === 'accepted')).map((p) => Object.assign(this.sbPerson(p, profile), {
      sub: (p.rec ? p.mutual + (p.mutual === 1 ? ' game' : ' games') + ' in common \u00b7 you ' + p.rec[0] + '\u2013' + p.rec[1] + ' ' + p.short : 'New friend \u00b7 no games logged together yet') + (p.top ? ' \u00b7 top game: ' + p.top : ''),
    }));

    const listsRaw = db.lists || [];
    // Played builds itself: every game ranked now, plus any that was given stars in a past play
    const playedNames = Array.from(new Set(ranked.map((r) => r.name).concat(logged.filter((p) => !!p.stars).map((p) => p.game))));
    const playedList = {
      name: 'Played', isAuto: true, isOwn: false, about: '', hasAbout: false, countLine: playedNames.length + (playedNames.length === 1 ? ' game' : ' games'),
      isEmpty: playedNames.length === 0, emptyLine: 'Rank your first game and it will show up here.',
      games: playedNames.map((n) => { const g = this.sbGame(n); return { name: n, artClass: this.sbArtClass(g), color: g ? g.color : '#6B6470', canRemove: false, padEnd: '14px' }; }),
    };
    const lists = [playedList].concat(listsRaw.map((l) => ({
      about: l.about || '', hasAbout: !!l.about, editLabel: 'Edit ' + l.name, edit: () => this.setState({ nlOpen: true, nlEdit: l.id, nlName: l.name, nlAbout: l.about || '', nlError: false }),
      isAuto: false, isOwn: true, emptyLine: 'No games on this list yet.', name: l.name, countLine: l.games.length + (l.games.length === 1 ? ' game' : ' games'), isEmpty: l.games.length === 0,
      games: l.games.map((n) => {
        const g = this.sbGame(n);
        return { name: n, artClass: this.sbArtClass(g), color: g ? g.color : '#6B6470', canRemove: true, padEnd: '0px', removeLabel: 'Remove ' + n + ' from ' + l.name, remove: () => this.sbSave(db, { lists: listsRaw.map((x) => (x.id === l.id ? Object.assign({}, x, { games: x.games.filter((m) => m !== n) }) : x)) }) };
      }),
      add: () => this.setState({ pkList: l.id, pkQ: '' }),
      remove: () => this.sbSave(db, { lists: listsRaw.filter((x) => x.id !== l.id) }),
    })));
    const nlName = S.nlName || '';
    const nl = {
      isOpen: !!S.nlOpen, hasError: !!S.nlError, name: nlName, about: S.nlAbout || '', setAbout: (e) => this.setState({ nlAbout: e.target.value }),
      title: S.nlEdit ? 'Edit list' : 'New list', saveLabel: S.nlEdit ? 'Save' : 'Create and add games',
      open: () => this.setState({ nlOpen: true, nlEdit: '', nlName: '', nlAbout: '', nlError: false }),
      close: () => this.setState({ nlOpen: false }),
      setName: (e) => this.setState({ nlName: e.target.value, nlError: false }),
      create: () => {
        if (!nlName.trim()) { this.setState({ nlError: true }); return; }
        const words = { name: nlName.trim(), about: (S.nlAbout || '').trim() };
        const id = S.nlEdit || 'l' + Date.now();
        this.sbSave(db, { lists: S.nlEdit ? listsRaw.map((x) => (x.id === id ? Object.assign({}, x, words) : x)) : listsRaw.concat([Object.assign({ id, games: [] }, words)]) });
        this.setState(Object.assign({ nlOpen: false, nlEdit: '', nlName: '', nlAbout: '' }, S.nlEdit ? {} : { pkList: id, pkQ: '' }));   // a new list goes straight to adding games
        if (!S.nlEdit) setTimeout(() => { const el = this._sbAlive !== false && document.getElementById('pk-q'); if (el) el.focus(); }, 80);
      },
    };
    const pkList = listsRaw.concat([
      { id: 'cab-saved', name: 'Saved games', games: savedNames, put: (n) => this.sbSave(db, { saved: savedNames.concat([n]), savedToo: ownedNames.indexOf(n) >= 0 ? savedToo.concat([n]) : savedToo, wishlist: (db.wishlist || []).filter((m) => m !== n) }) },
      { id: 'cab-wish', name: 'Wishlist', games: db.wishlist || [], put: (n) => this.sbSave(db, { wishlist: (db.wishlist || []).concat([n]), saved: savedNames.filter((m) => m !== n) }) },
    ]).find((l) => l.id === S.pkList) || null;
    const pkQ = (S.pkQ || '').trim().toLowerCase();
    const pk = {
      isOpen: !!pkList, listName: pkList ? pkList.name : '', countLine: !pkList || !pkList.games.length ? 'No games yet' : pkList.games.length + (pkList.games.length === 1 ? ' game' : ' games') + (pkList.put ? '' : ' on this list'), q: S.pkQ || '',
      close: () => this.setState({ pkList: null }),
      setQ: (e) => this.setState({ pkQ: e.target.value }),
      options: !pkList ? [] : this.sbFind(pkQ).slice(0, 40).map((g, i, all) => {
        const shelved = pkList.id === 'cab-wish' && ownedNames.indexOf(g.name) >= 0;
        const has = shelved || pkList.games.indexOf(g.name) >= 0;
        return {
          name: g.name, hasSlot: true, hasImg: true, artClass: this.sbArtClass(g), note: shelved ? 'On your shelf' : has ? (pkList.put ? 'In the cabinet' : 'On the list') : 'Add', noteText: has ? '#2E6B48' : '#A83C29',
          pick: () => { if (!has && pkList.put) pkList.put(g.name); else if (!has) this.sbSave(db, { lists: listsRaw.map((x) => (x.id === pkList.id ? Object.assign({}, x, { games: x.games.concat([g.name]) }) : x)) }); },
        };
      }),
    };

    return Object.assign({}, this.sbNav('collection'), {
      cg: this.sbCustomForm(db, log), pkAsk: !!pkQ, askHere: () => this.sbCustomForm(db, log).startWith(S.pkQ)(),
      log, gd, foot: this.sbFooter(this.sbContact()), contact, tabs,
      isShelf: tab === 'shelf', isRanks: tab === 'ranks', isLog: tab === 'log', isWish: tab === 'wish', isFriends: tab === 'friends', isLists: tab === 'lists',
      stats: [{ value: String(st.games), label: 'Games', isPlain: true, isLink: false }, { value: String(st.plays), label: 'Plays', isPlain: true, isLink: false }, { value: String(st.wins), label: 'Wins', isPlain: true, isLink: false }, { value: st.rankLabel, label: 'Boardgamr rank', isPlain: false, isLink: true }],
      cups: this.sbCups(db), canImport: !db.imported,
      shelf, hasMore: waiting > 0, moreLine: waiting + (waiting === 1 ? ' more game in your cabinet is' : ' more games in your cabinet are') + ' not ranked yet', toCabinet: () => this.setState({ tab: 'wish' }), cabinets,
      tiers, moreShelf: more((db.owned || []).length), moreRanks: more(ranked.length), moreLog: more(pages.length),
      rank: { label: st.rankLabel, line: st.level + ' \u00b7 ' + st.pointsLabel + ' \u00b7 ' + st.wins + ' wins', pct: st.pct, next: st.hasNext ? this.sbNum(st.toNext) + ' pts to ' + st.nextLevel : 'Top level reached' },
      unlock: need ? { line: 'Rank ' + need + ' more to unlock comparisons', bg: '#F3E4D3', text: '#7A4E2B' } : { line: 'Better-or-worse comparisons unlocked', bg: '#E1EFE6', text: '#2E6B48' },
      waiting: (() => { const n = pages.filter((x) => x.tag && !x.ok).length; return { has: n > 0, line: n + (n === 1 ? ' play is' : ' plays are') + ' waiting for you. Approve the ones you were there for, and they count as your plays. If you already have the game in your journal, you can merge the two.' }; })(), jrEmpty: !playRows.length, plays: playRows, playsCount: pages.length + (pages.length === 1 ? ' entry' : ' entries'),
      wish, friends, noFriends: friends.length === 0, playersLink: friends.length ? 'Find more players \u2192' : 'Visit the Community page \u2192',
      // no friends yet: suggest the experts, leaving out the house account every new player already follows
      expertTips: friends.length ? [] : everyone.experts.filter((x) => x.id !== 'scoreboard').map((x) => {
        const on = !!(db.following || {})[x.id];
        return {
          pal: this.sbFriendBtn(db, x), fol: this.sbFollowBtn(db, x), name: x.name, initials: x.initials, color: x.color, line: x.line, see: this.sbSee(x.id), followersLine: this.sbNum(x.followers + (on ? 1 : 0)) + (x.followers + (on ? 1 : 0) === 1 ? ' follower' : ' followers'),
        };
      }),
      friendsLine: !friends.length ? 'No friends yet. Meet players in the Community, or follow an expert to see their picks.' : friends.length + (friends.length === 1 ? ' friend' : ' friends') + ' \u00b7 match shows how closely they play like you',
      toPlayers: () => this.sbIntent(db, { to: 'community', tab: 'players' }),
      lists, noLists: listsRaw.length === 0, nl, pk,
    });
  }
}
