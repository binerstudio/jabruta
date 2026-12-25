/* Jabruta · Tipos de lectura: cada uno elige cómo quiere ver el texto.
   «libro» es el sefer con tapa y hojas; todos los demás se apoyan en la lectura cómoda (prefs.lectura = "comodo")
   y cambian la forma con html[data-lec] (css/lectura.css). */
(function () {
  "use strict";
  const J = () => window.Jabruta, X = () => J().x, esc = (s) => J().esc(s);
  const $ = (q, r) => (r || document).querySelector(q), $$ = (q, r) => [...(r || document).querySelectorAll(q)];
  const LG = () => (window.Jabruta && window.Jabruta.x ? X().prefs.idiomaApp : "es"), L = (o) => o[LG()] || o.es;
  const T = {
    tit: { es: "Tipo de lectura", en: "Reading style", he: "סגנון קריאה" },
    sub: { es: "Elegí cómo te gusta estudiar. Lo podés cambiar cuando quieras.", en: "Pick how you like to study. You can change it anytime.", he: "בחרו איך נוח לכם ללמוד. אפשר לשנות בכל עת." },
    ver: { es: "Tocá para ver", en: "Tap to reveal", he: "לחצו לגילוי" },
    ant: { es: "Anterior", en: "Previous", he: "הקודם" }, sig: { es: "Siguiente", en: "Next", he: "הבא" }
  };
  const TIPOS = [
    ["libro", { es: "Libro", en: "Book", he: "ספר" }, { es: "Como un sefer, con tapa y hojas", en: "Like a sefer, with cover and pages", he: "כמו ספר, עם כריכה ודפים" }],
    ["comodo", { es: "Cómoda", en: "Comfortable", he: "נוחה" }, { es: "Limpia, en recuadros y sin marco", en: "Clean blocks, no frame", he: "נקייה, בלי מסגרת" }],
    ["columnas", { es: "Lado a lado", en: "Side by side", he: "זה לצד זה" }, { es: "El hebreo y la traducción, a la par", en: "Hebrew and translation together", he: "המקור והתרגום יחד" }],
    ["uno", { es: "De a uno", en: "One by one", he: "קטע קטע" }, { es: "Un párrafo por vez, sin distraerte", en: "One passage at a time", he: "קטע אחד בכל פעם" }],
    ["corrido", { es: "De corrido", en: "Continuous", he: "ברצף" }, { es: "Solo el texto, sin cortes ni botones", en: "Just the text, no breaks", he: "רק הטקסט, בלי הפסקות" }],
    ["repaso", { es: "Para repasar", en: "Review", he: "לחזרה" }, { es: "Traducción tapada: la tocás y aparece", en: "Hidden translation: tap to reveal", he: "התרגום מוסתר: לחצו לגילוי" }],
    ["foco", { es: "Foco", en: "Focus", he: "מיקוד" }, { es: "Resalta lo que leés y apaga el resto", en: "Highlights what you're reading", he: "מדגיש את מה שקוראים" }],
    ["grande", { es: "Letra grande", en: "Large print", he: "אותיות גדולות" }, { es: "Para leer sin esforzar la vista", en: "Easy on the eyes", he: "לקריאה בלי מאמץ" }],
    ["noche", { es: "De noche", en: "Night", he: "לילה" }, { es: "Fondo negro y letra cálida", en: "Black page, warm text", he: "רקע שחור ואותיות חמות" }]
  ];
  const nombre = (id) => L((TIPOS.find((x) => x[0] === id) || TIPOS[0])[1]);
  const enLeer = () => location.hash.startsWith("#/leer/"), enTefila = () => location.hash.startsWith("#/tefila/");
  // En el sidur y en el Jitas (un solo idioma a la vez) no van los que necesitan texto y traducción juntos
  function sirve(id) {
    if (enTefila()) return ["libro", "comodo", "noche"].includes(id);
    if (enLeer() && X().capasArriba()) return id !== "columnas" && id !== "repaso";
    return true;
  }
  const guardado = () => { const p = X().prefs; return p.lectura !== "comodo" ? "libro" : TIPOS.some((x) => x[0] === p.tipoLec && x[0] !== "libro") ? p.tipoLec : "comodo"; };
  const actual = () => { const a = guardado(); return sirve(a) ? a : "comodo"; };

  /* ---------- Aplicar ---------- */
  // Marca el html con el tipo de lectura; se llama también cada vez que la app vuelve a poner los colores
  function marcar() {
    if (!window.Jabruta || !window.Jabruta.x) return;
    const h = document.documentElement, p = X().prefs, tipo = enLeer() || enTefila() ? actual() : "";
    if (tipo) h.dataset.lec = tipo; else delete h.dataset.lec;
    const oscura = tipo === "noche", meta = $('meta[name="theme-color"]');
    h.dataset.tema = oscura ? "oscuro" : p.tema; h.dataset.papel = oscura ? "noche" : p.papel || "crema";
    if (meta) meta.content = oscura ? "#000000" : { claro: "#F4F0E6", oscuro: "#111412", pergamino: "#EADDBF" }[p.tema];
  }
  let obs = null, uno = { sec: "", ref: null };
  // Se llama cada vez que se pinta el lector
  function montar() {
    marcar();
    if (obs) { obs.disconnect(); obs = null; }
    const lector = $("#app .lector"); if (!lector || !enLeer()) return;
    const tipo = actual();
    if (tipo === "repaso") $$(".capa, .frase-tr", lector).forEach((c) => { c.classList.add("tapada"); c.dataset.ver = L(T.ver); });
    // En «De a uno» y «De corrido» la explicación viene cerrada: se abre tocando su título
    if (tipo === "uno" || tipo === "corrido") $$(".capa.explicacion", lector).forEach((c) => {
      const e = $(".capa-etq", c); if (!e) return;
      c.classList.add("exp-cerrada"); e.setAttribute("role", "button"); e.tabIndex = 0; e.setAttribute("aria-expanded", "false");
      if (tipo === "corrido") e.setAttribute("aria-label", e.textContent);
    });
    if (tipo === "uno") montarUno(lector);
    if (tipo === "foco") requestAnimationFrame(() => document.dispatchEvent(new Event("scroll"))); // ilumina enseguida el párrafo del medio
  }

  /* ---------- De a uno ---------- */
  const segs = () => $$("#app .lector article.seif");
  function montarUno(lector) {
    const S = segs(); if (!S.length) return;
    const sec = location.hash.split("?")[0], pide = /[?&]s=([^&]+)/.exec(location.hash), sPide = pide && decodeURIComponent(pide[1]);
    const clave = sec + "|" + (sPide || "");
    if (uno.sec !== clave) uno = { sec: clave, ref: S.some((x) => x.dataset.ref === (uno.pide || sPide)) ? uno.pide || sPide : S[0].dataset.ref };
    uno.pide = null;
    const n = document.createElement("div"); n.className = "uno-nav";
    n.innerHTML = `<button class="btn uno-ant">${esc(L(T.ant))}</button><span class="uno-n" aria-live="polite"></span><button class="btn pri uno-sig">${esc(L(T.sig))}</button><i class="uno-barra"><i></i></i>`;
    lector.after(n);
    $(".uno-ant", n).onclick = () => pasar(-1); $(".uno-sig", n).onclick = () => pasar(1);
    let t0 = null;
    lector.addEventListener("touchstart", (e) => { t0 = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY, Date.now()] : null; }, { passive: true });
    lector.addEventListener("touchend", (e) => {
      const c = e.changedTouches[0]; if (!t0 || !c) return;
      const dx = c.clientX - t0[0], dy = c.clientY - t0[1], dt = Date.now() - t0[2]; t0 = null;
      // Igual que en un sefer: se pasa hacia la derecha
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6 && dt < 800 && !String(getSelection()).trim()) pasar(dx > 0 ? 1 : -1);
    }, { passive: true });
    // Si se está escuchando, el párrafo va cambiando solo
    obs = new MutationObserver(() => { const l = $("#app .lector article.seif.leyendo"); if (l && l.dataset.ref !== uno.ref) ponerUno(l.dataset.ref, false); });
    obs.observe(lector, { subtree: true, attributes: true, attributeFilter: ["class"] });
    ponerUno(uno.ref, false);
  }
  function ponerUno(ref, arriba) {
    const S = segs(); let i = S.findIndex((x) => x.dataset.ref === ref); if (i < 0) i = 0;
    uno.ref = S[i].dataset.ref;
    S.forEach((x, k) => x.classList.toggle("este", k === i));
    const n = $("#app .uno-nav"); if (!n) return;
    $(".uno-n", n).textContent = `${i + 1} / ${S.length}`;
    $(".uno-barra i", n).style.width = ((i + 1) / S.length) * 100 + "%";
    const pie = $$("#app .lector-pie a");
    $(".uno-ant", n).disabled = i === 0 && !(pie[0] && pie[0].getAttribute("href"));
    $(".uno-sig", n).disabled = i === S.length - 1 && !(pie[1] && pie[1].getAttribute("href"));
    document.body.classList.toggle("uno-primero", i === 0);
    if (arriba) { const y = S[i].getBoundingClientRect().top; if (y < 70 || y > innerHeight * .5) scrollTo({ top: Math.max(0, scrollY + y - 90), behavior: "instant" }); }
  }
  function pasar(d) {
    const S = segs(), i = S.findIndex((x) => x.dataset.ref === uno.ref), j = i + d;
    if (S[j]) { ponerUno(S[j].dataset.ref, true); return; }
    const a = $$("#app .lector-pie a")[d > 0 ? 1 : 0]; if (a && a.getAttribute("href")) location.hash = a.getAttribute("href");
  }
  document.addEventListener("keydown", (e) => {
    if (document.documentElement.dataset.lec !== "uno" || e.target.closest("input, textarea, select") || !$("#hoja").hidden) return;
    if (e.key === "ArrowLeft") pasar(1); else if (e.key === "ArrowRight") pasar(-1);
  });

  /* ---------- Para repasar: el primer toque destapa (y no abre el diccionario) ---------- */
  document.addEventListener("click", (e) => {
    const c = e.target.closest && e.target.closest(".tapada"); if (!c || document.documentElement.dataset.lec !== "repaso") return;
    e.preventDefault(); e.stopPropagation(); c.classList.remove("tapada"); c.classList.add("destapada");
  }, true);

  function abrirExp(e) {
    const b = e.target.closest && e.target.closest('#app .capa.explicacion > .capa-etq[role="button"]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    b.setAttribute("aria-expanded", String(!b.parentElement.classList.toggle("exp-cerrada")));
  }
  document.addEventListener("click", abrirExp, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") abrirExp(e); }, true);

  /* ---------- Elegir ---------- */
  // Dibujito de cada tipo: renglones de hebreo (oscuros) y de traducción (dorados)
  function dibujo(id) {
    const r = (x, y, w, c, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h || 4}" rx="${(h || 4) / 2}" class="${c}"/>`;
    const par = (y) => r(26, y, 58, "a") + r(40, y + 8, 44, "a") + r(26, y + 18, 50, "b", 3) + r(26, y + 24, 38, "b", 3);
    const D = {
      libro: `<rect x="14" y="8" width="82" height="62" rx="4" class="tapa"/><rect x="19" y="12" width="74" height="54" rx="2" class="hoja"/>${par(18)}${r(26, 52, 58, "a")}`,
      comodo: `<rect x="16" y="8" width="78" height="36" rx="7" class="hoja"/><rect x="16" y="49" width="78" height="36" rx="7" class="hoja"/>${par(14)}${r(26, 56, 58, "a")}${r(40, 64, 44, "a")}`,
      columnas: `<rect x="12" y="8" width="86" height="64" rx="6" class="hoja"/><rect x="54.5" y="14" width="1" height="50" class="linea"/>${[16, 25, 34, 43, 52].map((y, i) => r(60, y, 32 - (i === 4 ? 12 : 0), "a") + r(18, y, 31 - (i % 3) * 5, "b", 3)).join("")}`,
      uno: `<rect x="20" y="8" width="70" height="46" rx="7" class="hoja"/>${r(30, 18, 50, "a")}${r(42, 27, 38, "a")}${r(30, 38, 42, "b", 3)}<circle cx="47" cy="65" r="2.5" class="b"/><circle cx="55" cy="65" r="3.5" class="a"/><circle cx="63" cy="65" r="2.5" class="b"/>`,
      corrido: [12, 21, 30, 39, 48, 57, 66].map((y, i) => r(i === 6 ? 48 : 16, y, i === 6 ? 46 : 78, "a")).join(""),
      repaso: `<rect x="16" y="8" width="78" height="64" rx="7" class="hoja"/>${r(26, 18, 58, "a")}${r(40, 27, 44, "a")}<rect x="25" y="40" width="60" height="22" rx="6" class="velo"/><path d="M47 51c2.5-4 13.500-4 16 0-2.500 4-13.500 4-16 0z" class="ojo"/><circle cx="55" cy="51" r="1.8" class="a"/>`,
      foco: `<g opacity=".28">${r(26, 12, 58, "a")}${r(40, 20, 44, "a")}${r(26, 60, 58, "a")}${r(40, 68, 44, "a")}</g><rect x="16" y="29" width="78" height="25" rx="6" class="hoja luz"/>${r(26, 35, 58, "a")}${r(26, 44, 46, "b", 3)}`,
      notas: `<rect x="16" y="6" width="78" height="68" rx="4" class="hoja"/>${r(26, 14, 58, "a")}${r(40, 22, 44, "a")}${r(26, 31, 48, "b", 3)}${[45, 54, 63].map((y) => `<rect x="24" y="${y}" width="62" height="1" class="linea"/>`).join("")}<path d="M66 60l14-14 4 4-14 14-5 1z" class="b"/>`,
      grande: r(16, 14, 78, "a", 10) + r(34, 32, 60, "a", 10) + r(16, 50, 60, "b", 7) + r(16, 62, 44, "b", 7),
      noche: `<rect width="110" height="80" class="negro"/><path d="M26 14a8 8 0 1 0 8 10 6.500 6.500 0 0 1-8-10z" class="luna"/>${r(44, 18, 48, "n")}${r(20, 36, 72, "n")}${r(34, 45, 58, "n")}${r(20, 57, 56, "m", 3)}${r(20, 64, 40, "m", 3)}`
    };
    return `<svg viewBox="0 0 110 80" aria-hidden="true">${D[id]}</svg>`;
  }
  function hoja() {
    const act = actual();
    J().abrirHoja(`<h2>${esc(L(T.tit))}</h2><p class="h-nota">${esc(L(T.sub))}</p>
      <div class="tl-grilla" role="group">${TIPOS.filter((x) => sirve(x[0])).map(([id, n, d]) => `<button class="tl tl-${id}" data-tl="${id}" aria-pressed="${id === act}"><span class="tl-dib">${dibujo(id)}</span><b>${esc(L(n))}</b><small>${esc(L(d))}</small></button>`).join("")}</div>`,
      () => $$("#hoja [data-tl]").forEach((b) => (b.onclick = () => { J().cerrarHoja(); elegir(b.dataset.tl); })));
  }
  function elegir(id) {
    const p = X().prefs, ref = window.Libro.refVisible();
    p.tipoLec = id;
    if (id === "columnas" || id === "repaso") p.capas = Object.assign({}, p.capas, { traduccion: true }); // sin traducción no tendrían sentido
    if (id === "uno") uno = { sec: "", ref: null, pide: ref };
    window.Libro.cambiarLectura(id === "libro" ? "libro" : "comodo", nombre(id));
  }
  // Botón para los ajustes y el panel de herramientas
  const htmlFila = () => `<button class="h-enlace tl-abre" data-tipolec><span>${esc(L(T.tit))} · <b>${esc(nombre(actual()))}</b></span></button>`;
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-tipolec]"); if (b) { e.preventDefault(); e.stopPropagation(); hoja(); } }, true);
  addEventListener("hashchange", () => setTimeout(marcar, 0));

  window.Lectura = { dibujo, marcar, montar, hoja, actual, nombre, htmlFila };
})();
