const CACHE = "pns-cache-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./onboarding.html",
  "./step.html",
  "./review.html",
  "./next-step.html",
  "./journey.html",
  "./step-history.html",
  "./settings.html",
  "./manifest.json",
  "./icon.svg",
  "./css/style.css",
  "./js/store.js",
  "./js/ladder.js",
  "./js/dashboard.js",
  "./js/onboarding.js",
  "./js/step.js",
  "./js/review.js",
  "./js/next-step.js",
  "./js/journey.js",
  "./js/step-history.js",
  "./js/settings.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Cache-first for app shell assets, network passthrough for everything else
// (e.g. Google Fonts), falling back to cache if offline.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response.ok && event.request.url.startsWith(self.location.origin)) {
            const clone = response.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
    })
  );
});
