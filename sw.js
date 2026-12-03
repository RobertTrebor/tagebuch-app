// Service-Worker: hält nur die App selbst (HTML/JS/CSS/Icons) offline vor.
// Anfragen an api.github.com laufen nie hierüber.
const VERSION = "2026-12-03-ebaaa476";
const DATEIEN = ["./", "index.html", "app.js", "style.css", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(`app-${VERSION}`).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(
    ks.filter((k) => k.startsWith("app-") && k !== `app-${VERSION}`).map((k) => caches.delete(k)),
  )).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // erst Netz (damit Updates sofort ankommen), offline aus dem Cache
  e.respondWith(fetch(e.request).then((r) => {
    const kopie = r.clone();
    if (r.ok) caches.open(`app-${VERSION}`).then((c) => c.put(e.request, kopie));
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("index.html"))));
});
