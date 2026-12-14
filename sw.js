const CACHE = 'starlight-xmas-v20261214v4';
const IMMUTABLE_RE = /@cdn-20261214(v\d+)?\/|\/assets\/(js|fonts|art|naiwa)\//;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const u = new URL(req.url);
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return;
  if (/\.mp3(\?|$)/i.test(u.pathname)) return;

  const isNav = req.mode === 'navigate' || (u.origin === location.origin && (/\.html$/i.test(u.pathname) || u.pathname.endsWith('/')));
  const isImmutable = IMMUTABLE_RE.test(u.href);
  if (!isNav && !isImmutable) return;

  const cacheKey = isNav ? (u.origin + u.pathname) : req;
  if (isImmutable) {
    e.respondWith(
      caches.open(CACHE).then(cache =>
        cache.match(cacheKey).then(hit => hit || fetch(req).then(res => {
          if (res && (res.status === 200 || res.type === 'opaque')) cache.put(cacheKey, res.clone()).catch(() => {});
          return res;
        }))
      ).catch(() => fetch(req))
    );
    return;
  }

  // Same-origin HTML: Stale-While-Revalidate (0ms repeat opens, auto-updates in background)
  e.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(cacheKey).then(hit => {
        const net = fetch(req).then(res => {
          if (res && res.status === 200) cache.put(cacheKey, res.clone()).catch(() => {});
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    ).catch(() => fetch(req))
  );
});
