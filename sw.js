// Service worker: la app funciona offline; los textos ya leídos quedan guardados.
const VERSION = "jabruta-v87";
const BASE = ["./", "index.html", "css/estilos.css", "css/libro.css", "css/rediseno.css", "js/ui.js", "js/premium.js", "js/donar.js", "js/i18n.js", "js/datos.js", "js/luach.js", "js/libro.js", "js/app.js", "data/estructura.json", "js/panel.js", "js/diario.js", "data/tania.json", "manifest.webmanifest", "assets/logo-h.png", "assets/logo-h-oscuro.png", "assets/icon-192.png", "assets/cielo-manana.webp", "assets/cielo-tarde.webp", "assets/cielo-noche.webp", "assets/ui/intro-arco.webp", "assets/ui/intro-libro.webp", "assets/ui/intro-texto.webp", "assets/logo-icono.png", "assets/tapas/sidur.webp", "assets/ui/nusaj-jabad.webp", "assets/ui/nusaj-ashkenaz.webp", "assets/ui/nusaj-sefard.webp", "assets/ui/nusaj-edot.webp"];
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
  const u = new URL(e.request.url);
  const propio = u.origin === location.origin, externo = GUARDAR.includes(u.hostname);
  const guardar = (r) => {
    if ((r.ok && propio) || ((r.ok || r.type === "opaque") && externo)) { const copia = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copia)); }
    return r;
  };
  if (propio || externo) {
    // Archivos de la app, letras y librerías: se sirven al instante desde lo guardado y se actualizan por detrás.
    // Así abrir la app no espera a la red (en la ieshivá o con señal débil se notaba mucho).
    e.respondWith((async () => {
      const nav = e.request.mode === "navigate";
      // Sólo la app en sí (/ o index.html) cae en la copia de index; otras páginas (pp.html) van a la red.
      const esApp = nav && /\/(index\.html)?$/.test(u.pathname);
      const guardado = (await caches.match(e.request, nav ? { ignoreSearch: true } : undefined)) || (esApp ? (await caches.match("./")) || (await caches.match("index.html")) : null);
      const red = fetch(e.request).then(guardar).catch(() => null);
      if (guardado) { e.waitUntil(red); return guardado; }
      return (await red) || (await caches.match(e.request, { ignoreSearch: true })) || Response.error();
    })());
    return;
  }
  // Datos (Supabase, Sefaria): red primero; sin conexión, lo guardado si hay. Lo demás (pagos, etc.) no se toca.
  if (!/supabase\.co$|sefaria\.org$/.test(u.hostname)) return;
  e.respondWith(fetch(e.request).catch(async () => (await caches.match(e.request)) || Response.error()));
});
