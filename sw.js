// NAVI v4.1.0 — service worker network-first.
// HTML e scripts vêm sempre da rede (cache é só fallback offline), para o
// celular nunca ficar preso numa versão antiga após uma publicação.
const CACHE = 'navi-v4.1.0-r3';
const CORE = [
  './',
  './index.html',
  './piloto.html',
  './termos.html',
  './privacidade.html',
  './apps/',
  './cyber/',
  './studio/',
  './intelligence/',
  './tutoriais/',
  './manifest.webmanifest',
  './assets/NAVI-logo.svg',
  './assets/navi-auth-config.js',
  './assets/navi-auth.js',
  './assets/navi-platform.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(CORE.map(async (path) => {
      try {
        const response = await fetch(new Request(path, { cache: 'reload' }));
        if (response && response.ok) await cache.put(path, response);
      } catch (e) { /* item opcional no precache */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // CDN/Supabase: rede direta

  const isPageOrCode = request.mode === 'navigate'
    || /\.(?:html|js|css|webmanifest)$/.test(url.pathname)
    || url.pathname.endsWith('/');
  if (isPageOrCode) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE);
          cache.put(request, response.clone());
        }
        return response;
      } catch (e) {
        const cached = await caches.match(request, { ignoreSearch: true });
        if (cached) return cached;
        if (request.mode === 'navigate') {
          const home = await caches.match('./index.html');
          if (home) return home;
        }
        throw e;
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response && response.ok) {
      const cache = await caches.open(CACHE);
      cache.put(request, response.clone());
    }
    return response;
  })());
});
