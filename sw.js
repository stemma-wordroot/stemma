// Keeps Stemma working offline. When you change index.html, bump VERSION (v1 → v2) so phones get the new copy.
const VERSION = "stemma-v23";
const SHELL = ["./", "index.html", "config.js", "privacy.html", "manifest.webmanifest", "words.json", "hard.json",
  "icons/favicon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-i// Keeps Stemma working offline. When you change index.html, bump VERSION (v1 → v2) so phones get the new copy.
const VERSION = "stemma-v23";
const SHELL = ["./", "index.html", "config.js", "privacy.html", "manifest.webmanifest", "words.json", "hard.json",
  "icons/favicon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  "inter-latin.woff2", "inter-latin-ext.woff2", "manrope-latin.woff2", "manrope-latin-ext.woff2"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  // Pages and config: try the network first so updates show up, fall back to the saved copy offline.
  if (req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("config.js")) {
    e.respondWith(fetch(req.mode === "navigate" ? req.url : req, { cache: "no-cache" }).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
    if (res.ok) { const c = res.clone(); caches.open(VERSION).then(x => x.put(req, c)); }
    return res;
  })));
});con.png",
  "inter-latin.woff2", "inter-latin-ext.woff2", "manrope-latin.woff2", "manrope-latin-ext.woff2"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  // Pages and config: try the network first so updates show up, fall back to the saved copy offline.
  if (req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("config.js")) {
    e.respondWith(fetch(req.mode === "navigate" ? req.url : req, { cache: "no-cache" }).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
    if (res.ok) { const c = res.clone(); caches.open(VERSION).then(x => x.put(req, c)); }
    return res;
  })));
});
