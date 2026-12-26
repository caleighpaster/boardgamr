class Page extends Site {




  renderVals() {
    const db = this.sbLoad();
    const profile = this.sbProfile(db);
    const st = this.sbStanding(db);
    const guest = !!db.isGuest;
    const me = guest ? 0 : st.rankNum;
    const hidden = db.profile.publicProfile === false;
    const an = (type) => { if (FR) return type; const t = type.replace(/^The /, ''); return (/^[AEIOU]/.test(t) ? 'An ' : 'A ') + t; };
    const board = this.sbBoard();
    const total = board.length + (me ? 1 : 0);
    // two players with the same points share a place, and you come first among them
    const mine = board.filter((p) => p.points > st.points).length + 1;
    const flags = (t) => ({ isStrategic: t.isStrategic, isParty: t.isParty, isMulti: t.isMulti, isSolo: t.isSolo, isLong: t.isLong, isShort: t.isShort, isBoard: t.isBoard, isCard: t.isCard, isCoop: t.isCoop, isComp: t.isComp, isBalanced: t.isBalanced });
    const row = (n) => {
      if (me && n === mine) {
        return Object.assign(flags(profile), { n, name: db.profile.name && db.profile.name !== 'You' ? db.profile.name + ' (you)' : 'You', sub: profile.name, color: this.sbYou(), points: st.points, mine: true, isLink: true, isPrivate: false, href: 'profile.html', open: () => {} });
      }
      const o = board[(me && n > mine ? n - 1 : n) - 1];
      const type = this.sbType(o.scores, false);
      const points = o.points;
      return Object.assign(flags(type), { n, name: o.name || an(type.name), sub: o.name ? type.name : 'Private account', color: o.name ? o.color : '#B9AFC0', points, mine: false,
        // public players open their own page; private ones stay a player type with nothing to open
        isLink: !!o.name, isPrivate: !o.name, href: 'player.html',
        open: () => { if (o.id) this.sbSave(this.sbLoad(), { person: { id: o.id, from: 'ranks' } }); } });
    };
    const dress = (r) => Object.assign(r, {
      num: String(r.n), place: '#' + this.sbNum(r.n), pts: this.sbNum(r.points) + ' pts', tint: this.sbTint(r.color), rowBg: r.mine ? '#F6DAD3' : 'transparent', weight: r.mine ? 700 : 600,
      order: r.n === 1 ? 2 : r.n === 2 ? 1 : 3, height: ['210px', '180px', '160px'][r.n - 1] || 'auto', block: ['#F3CD85', '#DDD6E0', '#E6C3A2'][r.n - 1] || '#FFFFFF',
    });
    const span = (from, to) => { const out = []; for (let n = from; n <= Math.min(to, total); n++) out.push(dress(row(n))); return out; };
    // near the top the two lists meet, so they run together as one
    const joined = me > 0 && mine - 5 <= 11;
    return Object.assign({}, this.sbNav('ranks'), {
      foot: this.sbFooter(this.sbContact()), contact: this.sbContact(), podium: span(1, 3), rest: span(4, joined ? Math.max(10, mine + 5) : 10),
      hasNear: me > 0 && !joined, near: me > 0 && !joined ? span(mine - 5, mine + 5) : [],
      lead: !total ? 'Nobody is on the board yet. Log a game and take first place.' : guest ? 'The players with the most points.' : 'You are #' + this.sbNum(me) + ' with ' + this.sbNum(st.points) + ' points.' + (joined || total <= 10 ? '' : ' Here are the ten leaders, and the five players on either side of you.'),
      privacy: hidden ? 'Your account is private, so others see you here as \u201c' + an(profile.name) + '\u201d.' : 'Your account is public, so others see your name here.',
    });
  }
}
