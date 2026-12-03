// Service worker: la app funciona offline; los textos ya leídos quedan guardados.
const VERSION = "jabruta-v20";
const BASE = ["./", "index.html", "css/estilos.css", "js/i18n.js", "js/datos.js", "js/app.js", "js/panel.js", "js/diario.js", "manifest.webmanifest", "assets/logo-h.png", "assets/logo-h-oscuro.png", "assets/icon-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(BASE))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  // Red primero (contenido actualizado), y si no hay conexión, lo guardado.
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok && new URL(e.request.url).origin === location.origin) {
      const copia = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copia));
    }
    return r;
  }).catch(() => caches.match(e.request)));
});
