// Apre sempre dalla copia salvata. A ogni modifica del sito cambiare V: cosi' compare l'avviso "Nuova versione".
const V = 'viaggi-49', FILES = ['./', 'index.html', 'app.css', 'config.js', 'store.js', 'sync.js', 'app.js', 'manifest.webmanifest', 'icons/192.png', 'icons/512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('viaggi-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', e => e.data === 'aggiorna' && self.skipWaiting());
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => {
    const key = e.request.mode === 'navigate' ? './' : e.request, hit = await c.match(key, { ignoreSearch: true });
    return hit || fetch(e.request);
  }));
});
