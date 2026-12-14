// Service worker: la app funciona offline; los textos ya leídos quedan guardados.
const VERSION = "jabruta-v49";
const BASE = ["./", "index.html", "css/estilos.css", "css/libro.css", "js/i18n.js", "js/datos.js", "js/luach.js", "js/libro.js", "js/app.js", "data/estructura.json", "js/panel.js", "js/diario.js", "manifest.webmanifest", "assets/logo-h.png", "assets/logo-h-oscuro.png", "assets/icon-192.png"];
const EXTERNOS = ["https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", "https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@400;500;700&family=David+Libre:wght@400;500&family=Noto+Serif+Hebrew:wght@400;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Instrument+Sans:wght@400;500;600&family=Heebo:wght@400;500;600&display=swap"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then(async (c) => {
    await c.addAll(BASE);
    await Promise.all(EXTERNOS.map((u) => fetch(new Request(u, { mode: "no-cors" })).then((r) => c.put(u, r)).catch(() => {})));
  }));
  self.skipWaiting();
});
const GUARDAR = ["cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com"];
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  // Red primero (contenido actualizado), y si no hay conexión, lo guardado.
  e.respondWith(fetch(e.request).then((r) => {
    const u = new URL(e.request.url);
    if ((r.ok && u.origin === location.origin) || ((r.ok || r.type === "opaque") && GUARDAR.includes(u.hostname))) {
      const copia = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copia));
    }
    return r;
  }).catch(async () => (await caches.match(e.request)) || (await caches.match(e.request, { ignoreSearch: true })) ||
    (e.request.mode === "navigate" ? (await caches.match("index.html")) || (await caches.match("./")) : Response.error())));
});
