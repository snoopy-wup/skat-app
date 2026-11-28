// Service Worker für Skat-LOGGER (Offline-Betrieb als Web-App).
// Strategie: Seite und Programm immer zuerst aus dem Netz (damit Updates sofort ankommen), ohne Netz aus dem Zwischenspeicher.
// Wichtig: Abruf mit cache:'no-store' bzw. 'reload', sonst liefert der HTTP-Cache des Browsers (GitHub Pages: 10 Minuten) noch die alte Seite.
// Die Spieldaten liegen NICHT hier, sondern im localStorage der App und bleiben bei Updates erhalten.
const CACHE = 'skatlogger-1.31.2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

// Unter derselben Adresse liegen auch andere Apps: nur eigene alte Speicher (skatlogger-…) löschen.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('skatlogger-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
