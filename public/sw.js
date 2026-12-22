const CACHE = 'tama-hd-studio-v1-2-FIXED';
const BASE_PATH = new URL('./', self.registration.scope).pathname;
const CORE = [BASE_PATH, `${BASE_PATH}manifest.webmanifest`, `${BASE_PATH}icon.svg`];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(async cache => {
    // Jangan gagal total kalau 1 file 404
    for (const url of CORE) {
      try { await cache.add(url); } catch {}
    }
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))
  ).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  // Jangan cache file hasil build / api ffmpeg
  if (event.request.url.includes('/assets/')) return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
});
