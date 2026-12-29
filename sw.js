const CACHE_NAME = "masroufat-v104";
const ASSETS = [
  "./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png",
  "./component.js", "./report.js", "./more.js", "./calc.js", "./licenses.txt", "./storage-shim.js", "./recharts-shim.js",
  "./react.js", "./react-dom.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      // cache: "reload" skips the browser's HTTP cache. GitHub Pages sends max-age=600, so
      // without it a new release could pre-cache the PREVIOUS release's files (the app would
      // then keep showing the old version even though the new files were uploaded).
      Promise.all(
        ASSETS.map((url) => cache.add(new Request(url, { cache: "reload" })).catch(() => {}))
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => cached);
    })
  );
});
