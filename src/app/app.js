// What the iPhone app adds to the pages: a tab bar, links that open in a sheet, the share sheet, and event reminders.
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';
import { eventReminders } from './reminders.js';

/* global BG, sayFr */
const native = Capacitor.isNativePlatform();
const fr = BG.lang === 'fr';   // the app's own words are here in both languages; the rest are in src/fr
const quiet = (p) => p.catch(() => {});

// ───────── the frame: opening logo, top bar, tab bar (their HTML is made in build.mjs) ─────────
const opening = document.getElementById('app-open');
if (opening) setTimeout(() => { opening.classList.add('is-done'); setTimeout(() => opening.remove(), 350); }, Math.max(0, 1300 - performance.now()));

const here = location.pathname.split('/').pop() || 'index.html';
const bar = document.getElementById('app-tabs');
bar.addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (!a) return;
  if (native) quiet(Haptics.impact({ style: ImpactStyle.Light }));
  if (a.getAttribute('href') === here) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); }
});
const you = () => { const c = ((BG.read('sb_state_v2', null) || {}).profile || {}).color; if (c) document.documentElement.style.setProperty('--you', c); };
you();

// Back does what the page's own "Back to" link does, which the app hides
document.addEventListener('click', (e) => {
  if (!e.target.closest('.app-go-back')) return;
  const link = document.querySelector('[data-app-back]');
  if (link) link.click(); else if (history.length > 1) history.back(); else location.href = 'index.html';
});

// The keyboard would push the bar up over what you are typing in
const typing = (e) => { bar.hidden = e.type === 'focusin' && e.target.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([readonly]),textarea'); };
document.addEventListener('focusin', typing);
document.addEventListener('focusout', typing);

// The floating buttons step aside while you scroll down, and come back when you scroll up
let was = 0;
addEventListener('scroll', () => {
  const y = Math.max(0, scrollY);
  document.body.classList.toggle('is-scrolled', y > 4);
  const title = document.querySelector('#app h1:not(#app-top h1)');
  document.body.classList.toggle('is-past', !!title && title.getBoundingClientRect().bottom < document.getElementById('app-top').offsetHeight);
  if (Math.abs(y - was) < 12) return;
  document.body.classList.toggle('app-down', y > was && y > 80);
  was = y;
}, { passive: true });

// ───────── pop-ups are sheets: drag one down to close it ─────────
let drag = null;
document.addEventListener('touchstart', (e) => {
  const sheet = e.target.closest && e.target.closest('.modal-pop:not([role=status])');
  if (!sheet || e.touches.length > 1 || e.target.closest('input,textarea,select')) return;
  if (e.touches[0].clientY - sheet.getBoundingClientRect().top > 72) return;   // only from the top edge, so the rest can scroll
  drag = { sheet, from: e.touches[0].clientY, by: 0 };
}, { passive: true });
document.addEventListener('touchmove', (e) => {
  if (!drag) return;
  drag.by = Math.max(0, e.touches[0].clientY - drag.from);
  drag.sheet.classList.add('is-dragged');
  drag.sheet.style.transform = `translateY(${drag.by}px)`;
}, { passive: true });
const drop = () => {
  if (!drag) return;
  const { sheet, by } = drag;
  drag = null;
  sheet.style.transform = '';
  const close = by > 90 && Array.from(sheet.querySelectorAll('button')).find((b) => (fr ? /^fermer/i : /^close/i).test(b.getAttribute('aria-label') || ''));
  if (close) close.click();
};
document.addEventListener('touchend', drop);
document.addEventListener('touchcancel', drop);
// and they stay above the keyboard
if (window.visualViewport) visualViewport.addEventListener('resize', () => document.documentElement.style.setProperty('--kb', Math.max(0, innerHeight - visualViewport.height) + 'px'));

// ───────── other sites open in a sheet over the app ─────────
if (native) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="http"]');
    if (!a) return;
    e.preventDefault();
    quiet(Browser.open({ url: a.href, toolbarColor: '#FBF1EC' }));
  });
  BG.share = (url) => quiet(Share.share({ title: 'Boardgamr', text: fr ? 'Rejoins-moi sur Boardgamr' : 'Join me on Boardgamr', url }));
  App.addListener('appStateChange', ({ isActive }) => { if (isActive) remind(); });
}

// ───────── reminders for events you are going to ─────────
// Set on the phone itself. iPhone asks for permission the first time you are going to an event, not before.
let last = null;
let working = false;
async function remind() {
  const want = BG.uid ? eventReminders(BG.world.events, Date.now(), fr && sayFr) : [];
  const key = JSON.stringify(want);
  if (key === last || working) return;
  working = true;
  try {
    const { notifications: old } = await LocalNotifications.getPending();
    if (old.length) await LocalNotifications.cancel({ notifications: old.map((n) => ({ id: n.id })) });
    if (want.length) {
      let { display } = await LocalNotifications.checkPermissions();
      if (display.startsWith('prompt')) ({ display } = await LocalNotifications.requestPermissions());
      if (display === 'granted') await LocalNotifications.schedule({ notifications: want.map((n) => ({ id: n.id, title: n.title, body: n.body, schedule: { at: new Date(n.at) } })) });
    }
    last = key;
  } catch (e) { BG.note('reminders: ' + e.message); } finally { working = false; }
}
if (native) {
  LocalNotifications.addListener('localNotificationActionPerformed', () => { location.href = 'community.html'; });
  setTimeout(remind, 3000);
  setInterval(remind, 10000);
}
