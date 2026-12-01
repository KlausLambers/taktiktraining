/* Service Worker für den Offline-Betrieb im Browser (iPad, Home-Bildschirm).
   Beim Installieren werden alle Dateien der App in einen Cache gelegt; danach kommen sie aus dem Cache,
   auch ohne Internet. Neue Version veröffentlichen: VERSION erhöhen, dann holt sich das iPad beim
   nächsten Start mit Internet die neuen Dateien (beim übernächsten Start sind sie aktiv). */
const VERSION = "taktiktraining-1.2";
const DATEIEN = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "fonts/fonts.css",
  "fonts/barlowcondensed-600-latin-ext.woff2",
  "fonts/barlowcondensed-600-latin.woff2",
  "fonts/barlowcondensed-700-latin-ext.woff2",
  "fonts/barlowcondensed-700-latin.woff2",
  "fonts/inter-latin-ext.woff2",
  "fonts/inter-latin.woff2",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "mathjax/tex-svg.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      // nur eigene alte Caches löschen: andere Apps auf derselben Adresse (github.io) teilen sich den Cache-Speicher
      .then((namen) => Promise.all(namen.filter((n) => n.startsWith("taktiktraining-") && n !== VERSION).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((treffer) =>
      treffer || fetch(e.request).catch(() =>
        e.request.mode === "navigate" ? caches.match("index.html") : Response.error()
      )
    )
  );
});
