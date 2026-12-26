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

// ───────── tab bar ─────────
const icon = (d) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TABS = [
  ['index.html', fr ? 'Accueil' : 'Home', '<path d="M4 11l8-7 8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.500a.5.5 0 0 1-.5-.5z"/>'],
  ['explore.html', fr ? 'Explorer' : 'Explore', '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01" stroke-width="2.600"/>'],
  ['community.html', fr ? 'Communauté' : 'Community', '<path d="M12 21s7-7.500 7-12a7 7 0 1 0-14 0c0 4.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.600"/>'],
  ['collection.html', fr ? 'Étagère' : 'Shelf', '<rect x="6" y="3.500" width="13" height="5.500" rx="1.200"/><rect x="3" y="9" width="15" height="5.500" rx="1.200"/><rect x="4.500" y="14.500" width="16.500" height="6" rx="1.200"/>'],
  ['profile.html', fr ? 'Profil' : 'Profile', '<circle cx="12" cy="8" r="4"/><path d="M4.500 20c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/>'],
];
// pages without a tab of their own sit under the one that leads to them
const UNDER = { 'game.html': 'explore.html', 'guides.html': 'explore.html', 'rankings.html': 'explore.html', 'player.html': 'community.html' };
const here = location.pathname.split('/').pop() || 'index.html';
const bar = document.createElement('nav');
bar.id = 'app-tabs';
bar.setAttribute('aria-label', fr ? 'Menu principal' : 'Main');
bar.innerHTML = TABS.map(([href, label, d]) => `<a href="${href}"${(UNDER[here] || here) === href ? ` aria-current="${here === href ? 'page' : 'true'}"` : ''}>${icon(d)}<span>${label}</span></a>`).join('');
bar.addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (!a) return;
  if (native) quiet(Haptics.impact({ style: ImpactStyle.Light }));
  if (a.getAttribute('href') === here) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); }
});
document.body.appendChild(bar);

// The keyboard would push the bar up over what you are typing in
const typing = (e) => { bar.hidden = e.type === 'focusin' && e.target.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([readonly]),textarea'); };
document.addEventListener('focusin', typing);
document.addEventListener('focusout', typing);

// The floating buttons step aside while you scroll down, and come back when you scroll up
let was = 0;
addEventListener('scroll', () => {
  const y = Math.max(0, scrollY);
  if (Math.abs(y - was) < 12) return;
  document.body.classList.toggle('app-down', y > was && y > 80);
  was = y;
}, { passive: true });

// ───────── a tap anywhere else closes the menu under the meeple ─────────
document.addEventListener('click', (e) => {
  const open = document.querySelector('.sb-me.is-open');
  if (open && e.target.isConnected && !open.contains(e.target)) open.querySelector('a').click();
});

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
