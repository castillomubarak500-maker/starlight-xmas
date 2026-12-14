const CACHE_NAME = 'starlight-xmas-v5';
const CORE_FILES = [
  './',
  './index.html',
  './css/style.css?v=5',
  './js/app.js?v=5',
  './js/gl-tree.js',
  './js/gl-card.js',
  './js/themes.js',
  './js/audio.js',
  './js/qr.js',
  './js/poster.js',
  './vendor/three.core.min.js',
  './vendor/three.module.min.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(c => c.addAll(CORE_FILES).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Skip Range requests and .mp3 audio to prevent iOS/WeChat 206 playback issues
  if (req.headers.has('range') || url.pathname.endsWith('.mp3')) return;

  const isImmutableAsset =
    url.pathname.includes('/vendor/') ||
    url.pathname.includes('/assets/') ||
    url.hostname.includes('jsdmirror.com') ||
    url.hostname.includes('jsdelivr.net');

  if (isImmutableAsset) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async cache => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
        return res;
      })
    );
    return;
  }

  if (url.origin === location.origin) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async cache => {
        const hit = await cache.match(req);
        const net = fetch(req).then(res => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
  }
});
