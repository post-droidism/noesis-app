// Keeps every file of Noesis on the device. VERSION and FILES are filled in by scripts/build-web.mjs.
const VERSION = '__VERSION__', FILES = __FILES__;
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('noesis-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const page = e.request.mode === 'navigate' && u.href.split(/[?#]/)[0] === self.registration.scope;
  e.respondWith(caches.open(VERSION).then(c => c.match(page ? './' : e.request)).then(r => r || fetch(e.request)));
});
