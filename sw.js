// Таможня.Расчёт 2026 — Offline PWA Service Worker (Network-First with Cache Fallback)
const CACHE_NAME = 'tamozhnya-2026-v13';

const CORE_ASSETS = [
  './',
  './index.html',
  './motors.html',
  './dkp.html',
  './style.css?v=11',
  './tools.css?v=1',
  './app.js?v=12',
  './features.js?v=2',
  './motors.js?v=1',
  './dkp.js?v=2',
  './favicon.svg',
  './manifest.json',
  './feed/meta.json',
  './feed/page-1.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin && !url.hostname.includes('cbr-xml-daily.ru')) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
  );
});
