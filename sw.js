// Service worker: makes the app installable and usable offline.
// The app shell is cached on install; pictures and figure bundles are cached the first time they are viewed.
// Bump VERSION whenever any file changes so installed copies pick up the update.
const VERSION = "lineages-v1";
const SHELL = [
  "./", "index.html", "manifest.webmanifest",
  "vendor/d3.min.js", "vendor/three.min.js", "vendor/OrbitControls.js",
  "motifs.js", "images.js", "engine.js", "sphere.js", "figures.js", "figcard.js",
  "data-art.js", "data-architecture.js", "data-philosophy.js", "data-music.js", "data-literature.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const fonts = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin !== self.location.origin && !fonts) return;

  // Pictures, figure bundles and fonts rarely change: serve from cache, fetch and keep on first use.
  const cacheFirst = fonts || /\/(img|icons)\//.test(url.pathname) || /fig-img-\d+\.js$/.test(url.pathname);
  if (cacheFirst) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return res;
      }))
    );
    return;
  }

  // Everything else: use the network when online so updates show up, fall back to the cache offline.
  event.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match("index.html")))
  );
});
