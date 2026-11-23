// Modo sin conexión. Archivo generado por herramientas/construir.mjs: no se edita a mano.
// La primera visita guarda la página; después funciona sin internet. Con red, siempre se pide lo más nuevo.
const CACHE = "mortero-ee55c59979-654d8c3995";
const ARCHIVOS = ["./","index.html","assets/app.js?v=ee55c59979","assets/app.css?v=654d8c3995","assets/icono.svg","assets/registro-sw.js","manifest.webmanifest"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: e.request.mode === "navigate" }).then((r) => r || caches.match("index.html"))));
});
