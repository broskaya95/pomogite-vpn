const CACHE_NAME = "pomogite-vpn-v12";
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.webmanifest",
  "./assets/icon.svg",
  "./assets/train-data/part-04.b64",
  "./assets/train-data/part-03.b64",
  "./assets/train-data/part-02.b64",
  "./assets/train-data/part-01.b64",
  "./assets/globe-data/part-06.b64",
  "./assets/globe-data/part-05.b64",
  "./assets/globe-data/part-04.b64",
  "./assets/globe-data/part-03.b64",
  "./assets/globe-data/part-02.b64",
  "./assets/globe-data/part-01.b64"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
  );
  self.clients.claim();
});

// Network-first for app files so a published redesign is not hidden behind stale cached HTML/CSS.
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(event.request);
      if (response.ok && new URL(event.request.url).origin === self.location.origin) {
        await cache.put(event.request, response.clone());
      }
      return response;
    } catch (error) {
      return (await cache.match(event.request)) || Response.error();
    }
  })());
});
