// The bridge between Noesis and the phone. In an ordinary browser every feature here quietly steps aside.
import { SUPPORT_EMAIL, PRIVACY_URL, REPORT_URL } from './config.js';

let cap = null; try { cap = await import('./vendor/capacitor.js'); } catch { }
const native = !!cap?.Capacitor?.isNativePlatform?.();
// Plugin objects answer to any property name, "then" included, so they are kept in a plain object and never returned from a promise.
const X = native ? Object.fromEntries(['Preferences', 'Share', 'Haptics', 'LocalNotifications', 'App'].map(n => [n, cap.registerPlugin(n)])) : {};
const quiet = p => Promise.resolve(p).catch(() => { });
const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };

// Reading history lives in the web view, which the system may clear. A second copy is kept in the app's own storage.
if (native && !localStorage.getItem('noesis')) { try { const { value } = await X.Preferences.get({ key: 'noesis' }); if (value) localStorage.setItem('noesis', value); } catch { } }
if (native && !localStorage.getItem('noesis-remind')) { try { const { value } = await X.Preferences.get({ key: 'noesis-remind' }); if (value) localStorage.setItem('noesis-remind', value); } catch { } }
let bt, latest = null;
const backup = () => { clearTimeout(bt); if (latest !== null) { const value = latest; latest = null; quiet(X.Preferences.set({ key: 'noesis', value })); } };

const AHEAD = 30; // days of reminders set at once; they are renewed whenever the app is opened
async function plan() {
  const r = read('noesis-remind'); const { notifications: old } = await X.LocalNotifications.getPending(); if (old.length) await X.LocalNotifications.cancel({ notifications: old.map(n => ({ id: n.id })) });
  if (!r?.on) return; const S = read('noesis') || { items: {}, prefs: {} }, mute = new Set(S.prefs?.mute || []);
  const all = (await (await fetch('posts.json')).json()).filter(p => !mute.has(p.d)), fresh = all.filter(p => !S.items[p.id]?.s), pool = fresh.length >= AHEAD ? fresh : all; if (!pool.length) return;
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[pool[i], pool[j]] = [pool[j], pool[i]]; }
  const notifications = [], now = Date.now();
  for (let d = 0; notifications.length < Math.min(AHEAD, pool.length); d++) { const at = new Date(); at.setDate(at.getDate() + d); at.setHours(r.hour, 0, 0, 0); if (at.getTime() <= now) continue; const p = pool[notifications.length]; notifications.push({ id: 1000 + notifications.length, title: p.t, body: p.hook, schedule: { at }, extra: { id: p.id } }); }
  await X.LocalNotifications.schedule({ notifications });
}

const webapp = !native && !!document.querySelector('link[rel=manifest]'); let offer = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; });
if (webapp && 'serviceWorker' in navigator) { // keeps the whole library on the device, for reading offline
  quiet(navigator.serviceWorker.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) quiet(r.update()); }))); quiet(navigator.storage?.persist?.());
}

window.noesis = {
  native, email: SUPPORT_EMAIL, privacy: PRIVACY_URL, reports: REPORT_URL, sharing: native || !!navigator.share,
  save(json) { if (!native) return; latest = json; clearTimeout(bt); bt = setTimeout(backup, 1500); },
  link: id => webapp ? location.origin + location.pathname + '#' + id : '', // where a shared idea opens; only the web app has an address
  tick() { if (native) quiet(X.Haptics.impact({ style: 'LIGHT' })); },
  async share(title, text, id) { // closing the sheet also rejects
    if (native) { try { await X.Share.share({ title, text }); } catch { } return true; }
    if (!navigator.share) return false; try { await navigator.share({ title, text, url: location.origin + location.pathname + '#' + id }); } catch (e) { if (e?.name !== 'AbortError') return false; } return true;
  },
  // The web app: how to put it on the home screen, or null when it is there already
  install: () => native || !webapp || matchMedia('(display-mode:standalone)').matches || navigator.standalone ? null : offer ? 'button' : /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? 'ios' : 'menu',
  async installNow() { const o = offer; offer = null; if (o) { o.prompt(); await o.userChoice; } },
  reminder: () => read('noesis-remind') || { on: false, hour: 8 },
  async remind(hour) { // hour, or null for none. Answers whether it could be done
    if (!native) return false; if (hour !== null) { let s = await X.LocalNotifications.checkPermissions(); if (s.display !== 'granted') s = await X.LocalNotifications.requestPermissions(); if (s.display !== 'granted') return false; }
    const v = JSON.stringify({ on: hour !== null, hour: hour ?? 8 }); localStorage.setItem('noesis-remind', v); quiet(X.Preferences.set({ key: 'noesis-remind', value: v })); await plan(); return true;
  }
};

if (native) {
  document.documentElement.dataset.native = cap.Capacitor.getPlatform();
  quiet(X.LocalNotifications.addListener('localNotificationActionPerformed', a => { const id = a?.notification?.extra?.id; if (id) location.hash = id; }));
  quiet(X.App.addListener('backButton', () => { // Android: close what is open, then return to the feed, then leave
    const d = document.getElementById('dlg'); if (d.open) return d.close(); const f = document.querySelector('#nav [data-t=feed]'); if (f && !f.hasAttribute('aria-current')) return f.click(); X.App.exitApp();
  }));
  quiet(X.App.addListener('appStateChange', s => { if (s.isActive) quiet(plan()); else backup(); }));
  setTimeout(() => quiet(plan()), 4000);
}
await import('./app.js');
