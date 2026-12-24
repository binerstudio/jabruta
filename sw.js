// Service worker: la app funciona offline; los textos ya leídos quedan guardados.
const VERSION = "jabruta-v172";
<<<<<<< HEAD
const BASE = ["./", "index.html", "js/vendor/supabase.js", "css/estilos.css", "css/libro.css", "css/rediseno.css", "js/ui.js", "js/red.js", "js/instalar.js", "js/vendor/jspdf.umd.min.js", "js/vendor/html2canvas.min.js", "js/premium.js", "js/donar.js", "js/i18n.js", "js/datos.js", "js/luach.js", "js/libro.js", "js/app.js", "data/estructura.json", "data/intros.json", "data/titulos_es.json", "data/subcategorias.json", "js/panel.js", "js/diario.js", "js/dic.js", "js/fonetica.js", "js/pdf.js", "js/extras.js", "data/tania.json", "data/ensenanzas.json", "data/maasiot.json", "data/brajot.json", "manifest.webmanifest", "assets/logo-h.png", "assets/logo-h-oscuro.png", "assets/icon-192.png", "assets/cielo-manana.webp", "assets/cielo-tarde.webp", "assets/cielo-noche.webp", "assets/ui/intro-arco.webp", "assets/ui/intro-libro.webp", "assets/ui/intro-texto.webp", "assets/logo-icono.png", "assets/tapas/sidur.webp", "assets/ui/nusaj-jabad.webp", "assets/ui/nusaj-ashkenaz.webp", "assets/ui/nusaj-sefard.webp", "assets/ui/nusaj-edot.webp"];
=======
const BASE = ["./", "index.html", "js/vendor/supabase.js", "css/estilos.css", "css/libro.css", "css/rediseno.css", "js/ui.js", "js/red.js", "js/instalar.js", "js/vendor/jspdf.umd.min.js", "js/vendor/html2canvas.min.js", "js/premium.js", "js/donar.js", "js/i18n.js", "js/datos.js", "js/luach.js", "js/libro.js", "js/app.js", "data/estructura.json", "data/intros.json", "data/titulos_es.json", "js/panel.js", "js/diario.js", "js/dic.js", "js/fonetica.js", "js/pdf.js", "js/extras.js", "data/tania.json", "data/ensenanzas.json", "data/maasiot.json", "data/brajot.json", "manifest.webmanifest", "assets/logo-h.png", "assets/logo-h-oscuro.png", "assets/icon-192.png", "assets/cielo-manana.webp", "assets/cielo-tarde.webp", "assets/cielo-noche.webp", "assets/ui/intro-arco.webp", "assets/ui/intro-libro.webp", "assets/ui/intro-texto.webp", "assets/logo-icono.png", "assets/tapas/sidur.webp", "assets/ui/nusaj-jabad.webp", "assets/ui/nusaj-ashkenaz.webp", "assets/ui/nusaj-sefard.webp", "assets/ui/nusaj-edot.webp"];
>>>>>>> origin/main
// Todas las imágenes de la app, para que se vean sin internet (se agregan de a una: si falta alguna no frena la instalación)
const IMAGENES = ["assets/apple-touch-icon.png","assets/cielo-manana.webp","assets/cielo-noche.webp","assets/cielo-tarde.webp","assets/estante.webp","assets/favicon-32.png","assets/favicon-64.png","assets/icon-192.png","assets/icon-512.png","assets/libro-abierto.webp","assets/logo-h-oscuro.png","assets/logo-h.png","assets/logo-icono-oscuro.png","assets/logo-icono.png","assets/logo-oscuro.png","assets/logo.png","assets/sonidos/clic.mp3","assets/sonidos/hoja.mp3","assets/sonidos/papel.mp3","assets/sonidos/toque.mp3","assets/sonidos/abrir.mp3","assets/sonidos/logro.mp3","assets/sonidos/desliz.mp3","assets/sonidos/cerrar.mp3","assets/sonidos/marcar.mp3","assets/sonidos/cambio.mp3","assets/sonidos/latido.mp3","assets/tapas/guemara.webp","assets/tapas/halaja.webp","assets/tapas/jumash.webp","assets/tapas/maamarim.webp","assets/tapas/mishna.webp","assets/tapas/rambam.webp","assets/tapas/sidur.webp","assets/tapas/tania.webp","assets/tapas/tehilim.webp","assets/ui/acc-coleccion.webp","assets/ui/acc-compartir.webp","assets/ui/acc-diccionario.webp","assets/ui/acc-escuchar.webp","assets/ui/acc-guardar.webp","assets/ui/acc-nota.webp","assets/ui/acc-referencias.webp","assets/ui/acc-reportar.webp","assets/ui/acc-traducir.webp","assets/ui/adorno.webp","assets/ui/biner.webp","assets/ui/buscar.webp","assets/ui/cuero.webp","assets/ui/dd-hatzlaja.webp","assets/ui/dd-honor.webp","assets/ui/dd-nishmat.webp","assets/ui/dd-refua.webp","assets/ui/dd-socio.webp","assets/ui/diario-fondo.webp","assets/ui/donar-cabecera.webp","assets/ui/donar-gracias.webp","assets/ui/em-jumash.webp","assets/ui/em-rambam.webp","assets/ui/em-smitzvot.webp","assets/ui/em-tania.webp","assets/ui/em-tehilim.webp","assets/ui/estudio-fondo.webp","assets/ui/intro-arco.webp","assets/ui/intro-libro.webp","assets/ui/intro-texto.webp","assets/ui/nusaj-ashkenaz.webp","assets/ui/nusaj-edot.webp","assets/ui/nusaj-jabad.webp","assets/ui/nusaj-sefard.webp","assets/ui/papel.webp","assets/ui/premium-fondo.webp","assets/ui/pushke.webp","assets/ui/velas.webp"];
const EXTERNOS = ["https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2", "https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@400;500;700&family=David+Libre:wght@400;500&family=Noto+Serif+Hebrew:wght@400;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Instrument+Sans:wght@400;500;600&family=Heebo:wght@400;500;600&display=swap"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then(async (c) => {
    await c.addAll(BASE);
    await Promise.all(IMAGENES.filter((u) => !BASE.includes(u)).map((u) => c.add(u).catch(() => {})));
    await Promise.all(EXTERNOS.map((u) => fetch(new Request(u, { mode: "no-cors" })).then((r) => c.put(u, r)).catch(() => {})));
  }));
  self.skipWaiting();
});
const GUARDAR = ["cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com"];
// Textos del Jitas y el calendario (Sefaria, Hebcal): se guardan aparte y no se borran al actualizar la app
const DATOS = "jabruta-datos";
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== DATOS).map((k) => caches.delete(k)))));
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
      const base = new URL(self.registration.scope).pathname;
      const esApp = nav && (u.pathname === base || u.pathname === base + "index.html"); // /libros/… son páginas aparte
      const guardado = (await caches.match(e.request, nav ? { ignoreSearch: true } : undefined)) || (esApp ? (await caches.match("./")) || (await caches.match("index.html")) : null);
      const red = fetch(e.request).then(guardar).catch(() => null);
      if (guardado) { e.waitUntil(red); return guardado; }
      return (await red) || (await caches.match(e.request, { ignoreSearch: true })) || Response.error();
    })());
    return;
  }
  // Datos (Supabase, Sefaria): red primero; sin conexión, lo guardado si hay. Lo demás (pagos, etc.) no se toca.
  if (/sefaria\.org$|hebcal\.com$/.test(u.hostname)) {
    // Red primero (con un tope de 8 s); si no hay, lo último guardado
    e.respondWith((async () => {
      const ac = new AbortController(), t = setTimeout(() => ac.abort(), 8000);
      try {
        const r = await fetch(e.request, { signal: ac.signal }); clearTimeout(t);
        if (r.ok) { const copia = r.clone(); caches.open(DATOS).then((c) => c.put(e.request, copia)); }
        return r;
      } catch (er) { clearTimeout(t); return (await caches.match(e.request, { cacheName: DATOS })) || Response.error(); }
    })());
    return;
  }
  if (!/supabase\.co$/.test(u.hostname)) return;
  e.respondWith(fetch(e.request).catch(async () => (await caches.match(e.request)) || Response.error()));
});
