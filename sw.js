// Service worker: la app funciona offline; los textos ya leídos quedan guardados.
const VERSION = "jabruta-v247";
const BASE = ["./", "index.html", "js/vendor/supabase.js", "css/letras.css", "css/estilos.css", "css/libro.css", "css/rediseno.css", "css/curso.css", "css/lectura.css", "js/ui.js", "js/red.js", "js/instalar.js", "js/correo.js", "js/vendor/jspdf.umd.min.js", "js/vendor/html2canvas.min.js", "js/premium.js", "js/donar.js", "js/i18n.js", "js/datos.js", "js/luach.js", "js/lectura.js", "js/buscador.js", "js/libro.js", "js/app.js", "data/estructura.json", "data/intros.json", "data/titulos_es.json", "data/subcategorias.json", "js/panel.js", "js/diario.js", "js/dic.js", "js/fonetica.js", "js/pdf.js", "js/extras.js", "js/mundo.js", "js/apartados.js", "js/smija.js", "js/daf.js", "data/smija.json", "js/curso.js", "data/tania.json", "data/ensenanzas.json", "data/maasiot.json", "data/maasiot-he.json", "data/tzadikim.json", "data/vidas/indice.json", "data/mundo.json", "data/tiempo.json", "data/trivia.json", "data/tzadikim-he.json", "data/curso.json", "data/curso-resp.json", "data/brajot.json", "manifest.webmanifest", "assets/logo-h.webp", "assets/logo-h-oscuro.webp", "assets/logo-h.png", "assets/icon-192.png", "assets/cielo-manana.webp", "assets/cielo-tarde.webp", "assets/cielo-noche.webp", "assets/ui/intro-arco.webp", "assets/ui/intro-libro.webp", "assets/ui/intro-texto.webp", "assets/logo-icono.png", "assets/tapas/sidur.webp", "assets/ui/nusaj-jabad.webp", "assets/ui/nusaj-ashkenaz.webp", "assets/ui/nusaj-sefard.webp", "assets/ui/nusaj-edot.webp"];
// Todas las imágenes de la app, para que se vean sin internet (se agregan de a una: si falta alguna no frena la instalación)
const IMAGENES = ["assets/letras/david-libre-hebrew-436a19.woff2","assets/letras/david-libre-hebrew-bc64a0.woff2","assets/letras/david-libre-latin-9cac8f.woff2","assets/letras/david-libre-latin-d074fe.woff2","assets/letras/frank-ruhl-libre-hebrew-752c69.woff2","assets/letras/frank-ruhl-libre-latin-bffb20.woff2","assets/letras/heebo-hebrew-7a91ea.woff2","assets/letras/heebo-latin-22321e.woff2","assets/letras/instrument-sans-latin-046090.woff2","assets/letras/newsreader-latin-905125.woff2","assets/letras/newsreader-latin-b76914.woff2","assets/letras/noto-serif-hebrew-hebrew-d6b106.woff2","assets/letras/noto-serif-hebrew-latin-18f97e.woff2","assets/apple-touch-icon.png","assets/cielo-manana.webp","assets/cielo-noche.webp","assets/cielo-tarde.webp","assets/estante.webp","assets/favicon-192.png","assets/favicon-32.png","assets/favicon-48.png","assets/favicon-64.png","assets/favicon-96.png","assets/icon-192.png","assets/icon-512.png","assets/libro-abierto.webp","assets/logo-h-oscuro.png","assets/logo-h-oscuro.webp","assets/logo-h.png","assets/logo-h.webp","assets/logo-icono-oscuro.png","assets/logo-icono.png","assets/logo-oscuro.png","assets/logo.png","assets/rab/examen.webp","assets/rab/cuenta.webp","assets/rab/kidush.webp","assets/rab/piensa.webp","assets/rab/calendario.webp","assets/rab/escucha.webp","assets/rab/libros.webp","assets/rab/pizarron.webp","assets/rab/tzedaka.webp","assets/rab/abajo.webp","assets/rab/arriba.webp","assets/rab/celular.webp","assets/rab/escribe.webp","assets/rab/gracias.webp","assets/rab/lee.webp","assets/rab/lupa.webp","assets/rab/pulgar.webp","assets/rab/reloj.webp","assets/rab/reza.webp","assets/rab/saluda.webp","assets/rabino/abajo.webp","assets/rabino/arriba.webp","assets/rabino/celular.webp","assets/rabino/escribe.webp","assets/rabino/gracias.webp","assets/rabino/lee.webp","assets/rabino/lupa.webp","assets/rabino/pulgar.webp","assets/rabino/reloj.webp","assets/rabino/reza.webp","assets/rabino/saluda.webp","assets/sonidos/abrir.mp3","assets/sonidos/cambio.mp3","assets/sonidos/cerrar.mp3","assets/sonidos/clic.mp3","assets/sonidos/desliz.mp3","assets/sonidos/hoja.mp3","assets/sonidos/latido.mp3","assets/sonidos/logro.mp3","assets/sonidos/marcar.mp3","assets/sonidos/papel.mp3","assets/sonidos/toque.mp3","assets/tapas/guemara.webp","assets/tapas/halaja.webp","assets/tapas/jumash.webp","assets/tapas/maamarim.webp","assets/tapas/mishna.webp","assets/tapas/rambam.webp","assets/tapas/sidur.webp","assets/tapas/tania.webp","assets/tapas/tehilim.webp","assets/ui/acc-coleccion.webp","assets/ui/acc-compartir.webp","assets/ui/acc-diccionario.webp","assets/ui/acc-escuchar.webp","assets/ui/acc-guardar.webp","assets/ui/acc-nota.webp","assets/ui/acc-referencias.webp","assets/ui/acc-reportar.webp","assets/ui/acc-traducir.webp","assets/ui/adorno.webp","assets/ui/biner.webp","assets/ui/buscar.webp","assets/ui/cuero.webp","assets/ui/dd-hatzlaja.webp","assets/ui/dd-honor.webp","assets/ui/dd-nishmat.webp","assets/ui/dd-refua.webp","assets/ui/dd-socio.webp","assets/ui/diario-fondo.webp","assets/ui/donar-cabecera.webp","assets/ui/donar-gracias.webp","assets/ui/em-jumash.webp","assets/ui/em-rambam.webp","assets/ui/em-smitzvot.webp","assets/ui/em-tania.webp","assets/ui/em-tehilim.webp","assets/ui/estudio-fondo.webp","assets/ui/intro-arco.webp","assets/ui/intro-libro.webp","assets/ui/intro-texto.webp","assets/ui/med-brajot.webp","assets/ui/med-ensenanzas.webp","assets/ui/med-maasiot.webp","assets/ui/medallon-daf.webp","assets/ui/medallon-espanol.webp","assets/ui/medallon-fechas.webp","assets/ui/medallon-fiestas.webp","assets/ui/medallon-hebreo.webp","assets/ui/medallon-smija.webp","assets/ui/medallon-tiempo.webp","assets/ui/medallon-trivia.webp","assets/ui/medallon-tzadikim.webp","assets/ui/niv-abierto.webp","assets/ui/niv-alef.webp","assets/ui/niv-corona.webp","assets/ui/niv-enie.webp","assets/ui/niv-pluma.webp","assets/ui/niv-rollo.webp","assets/ui/niv-vacio.webp","assets/ui/nusaj-ashkenaz.webp","assets/ui/nusaj-edot.webp","assets/ui/nusaj-jabad.webp","assets/ui/nusaj-sefard.webp","assets/ui/papel.webp","assets/ui/premium-fondo.webp","assets/ui/pushke.webp","assets/ui/velas.webp"];
// Las imágenes y las letras (assets/letras) casi no cambian: van aparte y no se bajan de nuevo en cada actualización.
// Si se cambia una imagen sin cambiarle el nombre, hay que subir este número.
const IMG = "jabruta-img-1";
// Textos del Jitas y el calendario: se guardan aparte y no se borran al actualizar la app
const DATOS = "jabruta-datos";
const RAIZ = new URL("./", self.location).pathname;
const esImagen = (u) => /^assets\//.test(u);
const CODIGO = BASE.filter((u) => !esImagen(u)), FOTOS = [...new Set(IMAGENES.concat(BASE.filter(esImagen)))];
// Todo esto cambia sólo con la versión: se sirve de lo guardado, sin volver a preguntarle a la red
const FIJOS = new Set(CODIGO.concat(FOTOS).map((u) => RAIZ + u.replace(/^\.\//, "")));
self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    // «?v=» para que ninguna copia vieja del camino se cuele en la versión nueva
    await Promise.all(CODIGO.map(async (u) => {
      const r = await fetch(new Request(u + (u.includes("?") ? "&" : "?") + "v=" + VERSION, { cache: "no-cache" }));
      if (!r.ok) throw new Error(u + " " + r.status);
      await c.put(u, r.redirected ? new Response(await r.blob(), { headers: r.headers }) : r);
    }));
  })());
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  const QUEDAN = [VERSION, DATOS, IMG];
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => !QUEDAN.includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
  // Las imágenes que falten se bajan de a pocas y sin apuro, para que no compitan con lo que la persona está abriendo
  e.waitUntil((async () => {
    const im = await caches.open(IMG), cola = FOTOS.slice();
    await Promise.all([1, 2, 3].map(async () => { while (cola.length) { const u = cola.shift(); if (!(await im.match(u))) await im.add(u).catch(() => {}); } }));
    // Las vidas largas de los tzadikim, todas juntas, para leerlas sin internet
    await fetch("data/vidas-todas.json?v=" + VERSION).then(async (r) => { if (r.ok) await (await caches.open(VERSION)).put("data/vidas-todas.json", r); }).catch(() => {});
    // Las explicaciones de Smijá, de a una y sin apuro
    await fetch("data/smija/he.json").then((r) => r.json()).then(async (h) => { const c = await caches.open(VERSION); for (const u of ["data/smija/he.json"].concat(Object.keys(h).filter((n) => h[n].a).map((n) => `data/smija/he-${n}.json`))) await fetch(u + "?v=" + VERSION).then((r) => r.ok && c.put(u, r)); }).catch(() => {});
    await fetch("data/smija.json").then((r) => r.json()).then(async (l) => { const c = await caches.open(VERSION); for (const s of l) { const u = "data/smija/" + s.n + ".json"; await fetch(u + "?v=" + VERSION).then((r) => r.ok && c.put(u, r)); } }).catch(() => {});
  })().catch(() => {}));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  const propio = u.origin === location.origin;
  if (propio && /\/(dic-es\.json|nikud\.txt)$/.test(u.pathname)) return; // muy grandes: la app los guarda por su cuenta
  const foto = propio && u.pathname.startsWith(RAIZ + "assets/");
  const guardar = (r) => {
    if (r.ok && propio && r.status !== 206) { const copia = r.clone(); caches.open(foto ? IMG : VERSION).then((c) => c.put(e.request, copia)).catch(() => {}); }
    return r;
  };
  if (propio) {
    // Archivos de la app, letras y librerías: se sirven al instante desde lo guardado.
    // Así abrir la app no espera a la red (en la ieshivá o con señal débil se notaba mucho).
    e.respondWith((async () => {
      const nav = e.request.mode === "navigate";
      // Sólo la app en sí (/ o index.html) cae en la copia de index; otras páginas (pp.html) van a la red.
      const esApp = nav && (u.pathname === RAIZ || u.pathname === RAIZ + "index.html"); // /libros/… son páginas aparte
      const guardado = (await caches.match(e.request, nav ? { ignoreSearch: true } : undefined)) || (esApp ? (await caches.match("./")) || (await caches.match("index.html")) : null);
      if (guardado && (foto || FIJOS.has(u.pathname))) return guardado;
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
