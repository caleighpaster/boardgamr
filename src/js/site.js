// What a public site needs on top of the shared pages: reporting, blocking, bug reports, expert updates, leaving.
class Site extends Core {
  componentDidMount() { super.componentDidMount(); this.sfFocus(); BG.boot(this); }

  // pop-ups: the keyboard goes in when one opens and back where it was when it closes
  sfFocus() {
    let was = null;
    let from = null;
    const look = () => {
      if (this._sbAlive === false) return;
      const all = document.querySelectorAll('[role="dialog"]');
      const top = all[all.length - 1] || null;
      if (top && top !== was) {
        if (!was) from = document.activeElement;
        setTimeout(() => { if (document.contains(top) && !top.contains(document.activeElement)) { top.setAttribute('tabindex', '-1'); top.style.outline = 'none'; top.focus({ preventScroll: true }); } }, 80);
      } else if (!top && was && from && document.contains(from)) from.focus({ preventScroll: true });
      was = top;
    };
    new MutationObserver(look).observe(document.getElementById('app'), { childList: true, subtree: true });
    document.addEventListener('keydown', (e) => {
      if (!was || (e.key !== 'Tab' && e.key !== 'Escape')) return;
      if (e.key === 'Escape') { const x = Array.from(was.querySelectorAll('button')).find((b) => /^close/i.test(b.getAttribute('aria-label') || '')); if (x && !e.defaultPrevented) x.click(); return; }
      const all = Array.from(was.querySelectorAll('a[href],button,input,select,textarea,[tabindex="0"]')).filter((x) => !x.disabled && x.offsetParent !== null);
      if (!all.length) return;
      const at = all.indexOf(document.activeElement);
      if (e.shiftKey && at <= 0) { e.preventDefault(); all[all.length - 1].focus(); } else if (!e.shiftKey && at === all.length - 1) { e.preventDefault(); all[0].focus(); }
    });
  }

  // every page's pop-ups get these through sbNav
  sbNav(active) { return Object.assign(super.sbNav(active), this.sfVals()); }

  sfReport(kind, id, who) {
    if (this.sbLoad().isGuest) { this.sbJoin(); return; }
    this.setState({ sf: { mode: 'report', kind, id, who: (who || {}).id || '', name: (who || {}).name || '', reason: '', note: '', error: '' }, meOpen: false });
  }

  sfBlock(who) {
    if (this.sbLoad().isGuest) { this.sbJoin(); return; }
    this.setState({ sf: { mode: 'block', who: who.id, name: who.name } });
  }

  sfVals() {
    const S = this.state || {};
    const f = S.sf || {};
    const db = this._sbFull || this.sbLoad();
    const set = (patch) => this.setState({ sf: Object.assign({}, (this.state || {}).sf || {}, patch) });
    const close = () => this.setState({ sf: null });
    const what = { player: 'this player', thread: 'this post', comment: 'this comment', play: 'this review', guide: 'this guide', event: 'this event', message: 'this message' }[f.kind] || 'this';
    const block = () => { BG.send('bg_block', { p_id: f.who, p_on: true }, { name: f.name }); close(); this.setState({ msg: null }); BG.toast(f.name + ' is blocked. You can undo this in your profile settings.'); if (this._sbHere === 'person') location.href = 'community.html'; };
    const b = S.bug || {};
    const bug = (patch) => this.setState({ bug: Object.assign({}, (this.state || {}).bug || {}, patch) });
    const bugText = () => 'Page: ' + location.pathname.split('/').pop() + '\nWhat happened: ' + (b.note || '');
    const up = S.upText || '';
    const mine = BG.world.updates.filter((u) => u.by === BG.uid);
    const lately = mine.some((u) => Date.now() - u.at < 86400000);
    return {
      sf: {
        isOpen: !!f.mode, isReport: f.mode === 'report', isBlock: f.mode === 'block', isSent: f.mode === 'sent', title: f.mode === 'block' ? 'Block ' + f.name + '?' : f.mode === 'sent' ? 'Thank you' : 'Report ' + what, close,
        reasons: ['Spam', 'Harassment or hate', 'Sexual or violent', 'False or misleading', 'Someone may be in danger', 'Something else'].map((r) => ({ label: r, pressed: f.reason === r ? 'true' : 'false', bg: f.reason === r ? '#262033' : '#FFFFFF', text: f.reason === r ? '#FBF1EC' : '#262033', pick: () => set({ reason: r, error: '' }) })),
        note: f.note || '', setNote: (e) => set({ note: e.target.value }), hasError: !!f.error, error: f.error || '', sendLabel: f.busy ? 'Sending\u2026' : 'Send report',
        send: async () => {
          if (!f.reason) { set({ error: 'Choose a reason first.' }); return; }
          if (f.busy) return;
          set({ busy: true });
          try { if (!BG.on) throw new Error('off'); await BG.call('bg_report', { p: { kind: f.kind, target: f.id, reason: f.reason, note: f.note } }); set({ mode: 'sent', busy: false }); } catch (e) { set({ busy: false, error: /too_fast/.test(e.message) ? 'You have sent a lot of reports today. Please try again tomorrow.' : 'The report could not be sent. Please try again.' }); }
        },
        canBlock: !!f.who, blockLabel: 'Block ' + (f.name || 'them') + ' too', toBlock: () => set({ mode: 'block' }), block, urgent: f.reason === 'Someone may be in danger',
      },
      bug: {
        open: () => this.setState({ bug: { isOpen: true, note: '', sent: false, error: '' }, navOpen: false, meOpen: false }), isOpen: !!b.isOpen, isForm: !b.sent, isSent: !!b.sent, close: () => this.setState({ bug: null }),
        note: b.note || '', setNote: (e) => bug({ note: e.target.value, error: '' }), hasError: !!b.error, error: b.error || '', sendLabel: b.busy ? 'Sending\u2026' : 'Send',
        send: async () => {
          if (!(b.note || '').trim()) { bug({ error: 'Tell us what happened first.' }); return; }
          if (b.busy) return;
          bug({ busy: true });
          const p = { note: b.note.trim(), page: location.pathname.split('/').pop() || 'index.html', device: innerWidth + 'x' + innerHeight + ' ' + navigator.userAgent, errors: BG.errors.join('\n') };
          try { if (!BG.on) throw new Error('off'); await BG.call('bg_bug', { p }); bug({ sent: true, busy: false }); } catch (e) { bug({ busy: false, error: BG.on ? 'That could not be sent. Please try again in a few minutes.' : 'Bug reports work once the site is connected to its database.' }); }
        },
        text: bugText,
      },
      up: {
        show: !!(BG.world.me && BG.world.me.expert) && !db.guest, text: up, set: (e) => this.setState({ upText: e.target.value, upError: '' }), count: up.length + ' of 280', hasError: !!S.upError, error: S.upError || '',
        canSend: !lately, isWaiting: lately, followers: ((n) => (n === 1 ? '1 follower' : n + ' followers'))((BG.world.me || {}).followers || 0),
        send: () => { if (!up.trim()) { this.setState({ upError: 'Write your update first.' }); return; } BG.send('bg_update_post', { p_id: BG.id('n'), p_body: up.trim() }); this.setState({ upText: '' }); BG.toast('Your update is on its way to your followers.'); },
        list: mine.slice(0, 5).map((u) => ({ text: u.text, when: BG.ago(u.at), remove: () => BG.send('bg_update_delete', { p_id: u.id }) })), hasList: mine.length > 0,
      },
      safe: {
        isOn: BG.on, blocked: BG.world.blocked.map((p) => ({ name: p.name, label: 'Unblock ' + p.name, undo: () => BG.send('bg_block', { p_id: p.id, p_on: false }) })), hasBlocked: BG.world.blocked.length > 0,
        leaveLabel: S.leaving ? 'Tap again to delete your account for good' : 'Delete my account',
        leave: async () => { if (!S.leaving) { this.setState({ leaving: true }); return; } const e = await BG.deleteAccount(); if (e) { this.setState({ leaving: false }); BG.toast(e); } },
      },
    };
  }
}
