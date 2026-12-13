const CACHE = 'starlight-xmas-v1';
const CORE = [
  './',
  './index.html',
  './css/style.css',
  './js/themes.js',
  './js/audio.js',
  './js/qr.js',
  './js/tree-engine.js',
  './js/card.js',
  './js/poster.js',
  './js/app.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== location.origin) return;
  const key = req.mode === 'navigate' ? (u.origin + u.pathname) : req;
  e.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(key).then(hit => {
        const net = fetch(req).then(res => {
          if (res && res.status === 200) cache.put(key, res.clone()).catch(() => {});
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    ).catch(() => fetch(req))
  );
});
