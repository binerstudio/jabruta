// Jabruta · app (sin dependencias). Rutas con #/...
(function () {
  "use strict";

  // ---------- Preferencias ----------
  const PREF_DEF = {
    idiomaApp: "es", idiomaCapas: "es", tema: "claro", tam: 22,
    capas: { nikud: false, traduccion: true, explicacion: false }
  };
  function leerPrefs() {
    try { return Object.assign({}, PREF_DEF, JSON.parse(localStorage.getItem("jabruta.prefs") || "{}")); }
    catch (e) { return Object.assign({}, PREF_DEF); }
  }
  let prefs = leerPrefs();
  function guardar() {
    try { localStorage.setItem("jabruta.prefs", JSON.stringify(prefs)); } catch (e) { /* sin almacenamiento */ }
    aplicarPrefs();
  }
  function aplicarPrefs() {
    const h = document.documentElement;
    h.lang = prefs.idiomaApp;
    h.dir = prefs.idiomaApp === "he" ? "rtl" : "ltr";
    h.dataset.tema = prefs.tema;
    h.style.setProperty("--tam-texto", prefs.tam + "px");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(document.body).getPropertyValue("--fondo").trim() || "#FAFAF7";
  }
  const t = (k) => {
    const d = I18N[prefs.idiomaApp] || I18N.es;
    return k.split(".").reduce((o, p) => (o ? o[p] : undefined), d) ?? k;
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nom = (obj) => (obj && (obj[prefs.idiomaApp] || obj.es || obj.he)) || "";

  // ---------- Íconos (trazo) ----------
  const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    inicio: svg('<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/>'),
    biblioteca: svg('<path d="M4 19.5V5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2Z"/><path d="M8 7h7"/>'),
    buscar: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    mis: svg('<path d="M6 3h12v18l-6-4-6 4Z"/>'),
    ajustes: svg('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
    flecha: svg('<path d="m9 6 6 6-6 6"/>'),
    volver: svg('<path d="m15 6-6 6 6 6"/>'),
    libro: svg('<path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6Z"/><path d="M12 6v14.5"/>'),
    estrella: svg('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>'),
    nota: svg('<path d="M5 4h14v12l-4 4H5Z"/><path d="M15 20v-4h4"/>'),
    marcador: svg('<path d="M6 3h12v18l-6-4-6 4Z"/>'),
    coleccion: svg('<rect x="3" y="4" width="18" height="6" rx="1.5"/><path d="M5 10v9h14v-9"/><path d="M10 14h4"/>'),
    progreso: svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    calendario: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    usuario: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
    corona: svg('<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5Z"/>')
  };

  // ---------- Elementos ----------
  const $app = document.getElementById("app");
  const $sup = document.getElementById("barra-sup");
  const $nav = document.getElementById("nav-inf");
  const $panel = document.getElementById("panel");
  const $fondo = document.getElementById("panel-fondo");

  function pintarNav(actual) {
    const items = [["#/", "inicio", I.inicio], ["#/biblioteca", "biblioteca", I.biblioteca], ["#/buscar", "buscar", I.buscar], ["#/mis-cosas", "misCosas", I.mis]];
    $nav.innerHTML = items.map(([h, k, ic]) =>
      `<a href="${h}" ${actual === k ? 'aria-current="page"' : ""}>${ic}<span>${esc(t(k))}</span></a>`).join("");
  }
  function barra({ titulo, atras, ajustes }) {
    $sup.innerHTML =
      (atras ? `<a class="btn-icono" href="${atras}" aria-label="${esc(t("volver"))}">${prefs.idiomaApp === "he" ? I.flecha : I.volver}</a>` : "") +
      (titulo ? `<h1>${esc(titulo)}</h1>` : `<div class="marca"><strong>Jabruta</strong><span class="heb" lang="he">חברותא</span></div>`) +
      `<button class="btn-icono" id="abrir-ajustes" aria-label="${esc(t("ajustes"))}">${I.ajustes}</button>`;
    document.getElementById("abrir-ajustes").onclick = () => abrirAjustes(!!ajustes);
  }
  const vacio = (icono, titulo, sub) =>
    `<div class="vacio"><span class="icono">${icono}</span><p><strong>${esc(titulo)}</strong></p>${sub ? `<p>${esc(sub)}</p>` : ""}</div>`;

  // ---------- Pantallas ----------
  function pantallaInicio() {
    barra({});
    pintarNav("inicio");
    const ultimo = leerUltimo();
    $app.innerHTML = `
      <form class="buscador" role="search" action="#/buscar" onsubmit="location.hash='#/buscar?q='+encodeURIComponent(this.q.value);return false">
        ${I.buscar}<label class="oculto" for="q-inicio">${esc(t("buscar"))}</label>
        <input id="q-inicio" name="q" type="search" placeholder="${esc(t("buscarPlaceholder"))}" autocomplete="off">
      </form>
      <section class="seccion"><h2>${esc(t("continuar"))}</h2>
        ${ultimo ? `<a class="tarjeta fila" href="${esc(ultimo.href)}"><span class="icono">${I.libro}</span><span class="txt">${esc(ultimo.titulo)}<small>${esc(ultimo.sub || "")}</small></span><span class="flecha">${I.flecha}</span></a>`
                 : `<div class="tarjeta">${vacio(I.libro, t("nadaLeido"), t("nadaLeidoSub"))}</div>`}
      </section>
      <section class="seccion"><h2>${esc(t("categorias"))}</h2>${grillaCategorias()}</section>
      <section class="seccion">
        <a class="premium" href="#/premium"><span class="icono">${I.corona}</span><span><strong>${esc(t("premium"))}</strong><small>${esc(t("premiumSub"))}</small></span></a>
      </section>`;
  }
  function grillaCategorias() {
    return `<div class="grilla">${CATEGORIAS.map((c) => {
      const n = OBRAS.filter((o) => o.categoria === c.id).length;
      return `<a class="cat" href="#/biblioteca/${c.id}"><span class="heb" lang="he">${esc(c.heb)}</span><span>${esc(nom(c.nombre))}</span><span>${n ? n + " " + esc(t("obras")) : esc(t("sinObras"))}</span></a>`;
    }).join("")}</div>`;
  }

  function pantallaBiblioteca(catId) {
    const cat = CATEGORIAS.find((c) => c.id === catId);
    barra({ titulo: cat ? nom(cat.nombre) : t("biblioteca"), atras: cat ? "#/biblioteca" : null });
    pintarNav("biblioteca");
    if (!cat) { $app.innerHTML = grillaCategorias(); return; }
    const obras = OBRAS.filter((o) => o.categoria === cat.id);
    $app.innerHTML = obras.length
      ? `<ul class="lista">${obras.map((o) => `<li><a class="fila" href="#/obra/${esc(o.id)}"><span class="icono">${I.libro}</span><span class="txt">${esc(nom(o.titulo))}<small lang="he">${esc(o.titulo.he || "")}</small></span><span class="flecha">${I.flecha}</span></a></li>`).join("")}</ul>`
      : `<div class="tarjeta">${vacio(I.biblioteca, t("bibliotecaVacia"), t("bibliotecaVaciaSub"))}</div>`;
  }

  function pantallaObra(obraId) {
    const o = OBRAS.find((x) => x.id === obraId);
    barra({ titulo: o ? nom(o.titulo) : t("biblioteca"), atras: o ? "#/biblioteca/" + o.categoria : "#/biblioteca" });
    pintarNav("biblioteca");
    if (!o) { $app.innerHTML = `<div class="tarjeta">${vacio(I.libro, t("textoNoDisponible"))}</div>`; return; }
    $app.innerHTML = `<ul class="lista">${(o.secciones || []).map((s) =>
      `<li><a class="fila" href="#/leer/${esc(o.id)}/${esc(s.id)}"><span class="txt">${esc(nom(s.titulo))}<small lang="he">${esc(s.titulo.he || "")}</small></span><span class="flecha">${I.flecha}</span></a></li>`).join("")}</ul>`;
  }

  // Lector con capas: original / nikud / traducción / explicación
  let lectorDatos = null;
  async function pantallaLector(obraId, seccionId) {
    const o = OBRAS.find((x) => x.id === obraId);
    barra({ titulo: o ? nom(o.titulo) : t("biblioteca"), atras: o ? "#/obra/" + o.id : "#/biblioteca", ajustes: true });
    pintarNav("biblioteca");
    $app.innerHTML = "";
    try { lectorDatos = await cargarSeccion(obraId, seccionId); }
    catch (e) { lectorDatos = null; }
    if (!lectorDatos) { $app.innerHTML = `<div class="tarjeta">${vacio(I.libro, t("textoNoDisponible"))}</div>`; return; }
    guardarUltimo({ href: location.hash, titulo: o ? nom(o.titulo) : "", sub: nom(lectorDatos.titulo) });
    pintarLector();
  }
  function pintarLector() {
    const d = lectorDatos, c = prefs.capas, L = prefs.idiomaCapas, rtl = L === "he";
    const chip = (k) => `<button class="chip" data-capa="${k}" aria-pressed="${!!c[k]}">${esc(t(k))}</button>`;
    // En ivrit, el Shulján Aruj (ya en hebreo) no tiene traducción, solo ביאור.
    $app.innerHTML = `
      <div class="lector-capas" role="toolbar" aria-label="${esc(t("ajustes"))}">
        ${chip("nikud")}${chip("traduccion")}${chip("explicacion")}
        <div class="segmentado" role="group" aria-label="${esc(t("idiomaCapas"))}">
          ${["es", "en", "he"].map((l) => `<button data-lc="${l}" aria-pressed="${L === l}">${l === "he" ? "עב" : l.toUpperCase()}</button>`).join("")}
        </div>
      </div>
      <h2 class="oculto">${esc(nom(d.titulo))}</h2>
      ${(d.segmentos || []).map((s) => {
        const orig = c.nikud && s.nikud ? s.nikud : s.original;
        const tr = s.traduccion && s.traduccion[L];
        const ex = s.explicacion && s.explicacion[L];
        return `<article class="seif" id="s-${esc(s.ref)}">
          <span class="seif-num" lang="he">${esc(s.num || "")}</span>
          <p class="original" lang="he" dir="rtl">${esc(orig || "")}</p>
          ${c.traduccion && (tr || L !== "he") ? `<div class="capa traduccion" lang="${L}" dir="${rtl ? "rtl" : "ltr"}"><span class="capa-etq">${esc(t("traduccion"))}</span>${tr ? esc(tr) : `<em>${esc(t("capaNoDisponible"))}</em>`}</div>` : ""}
          ${c.explicacion ? `<div class="capa explicacion" lang="${L}" dir="${rtl ? "rtl" : "ltr"}"><span class="capa-etq">${esc(t("explicacion"))}</span>${ex ? esc(ex) : `<em>${esc(t("capaNoDisponible"))}</em>`}</div>` : ""}
        </article>`;
      }).join("")}
      <div class="lector-pie">
        <a class="btn" ${d.anterior ? `href="${esc(d.anterior)}"` : 'aria-disabled="true"'}>${esc(t("anterior"))}</a>
        <a class="btn primario" ${d.siguiente ? `href="${esc(d.siguiente)}"` : 'aria-disabled="true"'}>${esc(t("siguiente"))}</a>
      </div>`;
    $app.querySelectorAll("[data-capa]").forEach((b) => b.onclick = () => {
      prefs.capas = Object.assign({}, prefs.capas, { [b.dataset.capa]: !prefs.capas[b.dataset.capa] }); guardar(); pintarLector();
    });
    $app.querySelectorAll("[data-lc]").forEach((b) => b.onclick = () => { prefs.idiomaCapas = b.dataset.lc; guardar(); pintarLector(); });
  }

  function pantallaBuscar(q) {
    barra({ titulo: t("buscar") });
    pintarNav("buscar");
    $app.innerHTML = `
      <form class="buscador" role="search" id="f-buscar">
        ${I.buscar}<label class="oculto" for="q">${esc(t("buscar"))}</label>
        <input id="q" name="q" type="search" value="${esc(q)}" placeholder="${esc(t("buscarPlaceholder"))}" autocomplete="off">
      </form>
      <div class="chips" style="margin-block:14px">
        ${["todo", "obra", "categoria", "idioma"].map((f, i) => `<button class="chip" aria-pressed="${i === 0}">${esc(t("filtros." + f))}</button>`).join("")}
      </div>
      <div id="resultados"></div>`;
    const $q = document.getElementById("q");
    const buscar = () => {
      const v = $q.value.trim().toLowerCase();
      const $r = document.getElementById("resultados");
      if (!v) { $r.innerHTML = `<div class="tarjeta">${vacio(I.buscar, t("sinResultados"), t("sinResultadosSub"))}</div>`; return; }
      const res = OBRAS.filter((o) => Object.values(o.titulo).some((x) => String(x).toLowerCase().includes(v)));
      $r.innerHTML = res.length
        ? `<ul class="lista">${res.map((o) => `<li><a class="fila" href="#/obra/${esc(o.id)}"><span class="icono">${I.libro}</span><span class="txt">${esc(nom(o.titulo))}</span></a></li>`).join("")}</ul>`
        : `<div class="tarjeta">${vacio(I.buscar, t("noEncontrado"))}</div>`;
    };
    document.getElementById("f-buscar").onsubmit = (e) => { e.preventDefault(); buscar(); };
    $q.oninput = buscar;
    buscar();
    if (!q) $q.focus();
  }

  function pantallaMisCosas() {
    barra({ titulo: t("misCosas") });
    pintarNav("misCosas");
    const fila = (ic, k) => `<li><button class="fila" disabled><span class="icono">${ic}</span><span class="txt">${esc(t(k))}<small>${esc(t("proximamente"))}</small></span><span class="flecha">${I.flecha}</span></button></li>`;
    $app.innerHTML = `
      <div class="tarjeta" style="display:flex;gap:14px;align-items:center">
        <span class="icono" style="color:var(--acento);display:grid">${I.usuario}</span>
        <div style="flex:1"><strong>${esc(t("entrar"))}</strong><br><small style="color:var(--suave)">${esc(t("entrarSub"))}</small></div>
        <button class="btn primario" disabled>${esc(t("entrar"))}</button>
      </div>
      <section class="seccion"><ul class="lista">
        ${fila(I.estrella, "favoritos")}${fila(I.nota, "notas")}${fila(I.marcador, "marcadores")}${fila(I.coleccion, "colecciones")}
      </ul></section>
      <section class="seccion"><ul class="lista">
        ${fila(I.progreso, "progreso")}${fila(I.calendario, "planes")}
      </ul></section>`;
  }

  function pantallaPremium() {
    barra({ titulo: t("premium"), atras: "#/" });
    pintarNav("inicio");
    $app.innerHTML = `<div class="tarjeta">${vacio(I.corona, t("premium"), t("premiumSub"))}</div>`;
  }

  // ---------- Ajustes ----------
  function abrirAjustes(enLector) {
    const seg = (nombre, opciones, actual) => `<div class="segmentado" role="group">${opciones.map(([v, txt]) =>
      `<button data-${nombre}="${v}" aria-pressed="${String(actual) === String(v)}">${esc(txt)}</button>`).join("")}</div>`;
    $panel.innerHTML = `<div class="asa"></div><h2>${esc(t("ajustes"))}</h2>
      <div class="ajuste"><span>${esc(t("idiomaApp"))}</span>${seg("app", [["es", "ES"], ["en", "EN"], ["he", "עב"]], prefs.idiomaApp)}</div>
      <div class="ajuste"><span>${esc(t("tema"))}</span>${seg("tema", [["claro", t("claro")], ["oscuro", t("oscuro")], ["sepia", t("sepia")]], prefs.tema)}</div>
      <div class="ajuste"><span>${esc(t("tamano"))}</span>${seg("tam", [[18, "A−"], [22, "A"], [26, "A+"], [30, "A++"]], prefs.tam)}</div>`;
    $panel.hidden = $fondo.hidden = false;
    $panel.querySelectorAll("[data-app]").forEach((b) => b.onclick = () => { prefs.idiomaApp = b.dataset.app; guardar(); cerrarAjustes(); rutear(); });
    $panel.querySelectorAll("[data-tema]").forEach((b) => b.onclick = () => { prefs.tema = b.dataset.tema; guardar(); abrirAjustes(enLector); });
    $panel.querySelectorAll("[data-tam]").forEach((b) => b.onclick = () => { prefs.tam = +b.dataset.tam; guardar(); abrirAjustes(enLector); });
  }
  function cerrarAjustes() { $panel.hidden = $fondo.hidden = true; }
  $fondo.onclick = cerrarAjustes;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$panel.hidden) cerrarAjustes(); });

  // ---------- Último leído ----------
  function leerUltimo() { try { return JSON.parse(localStorage.getItem("jabruta.ultimo") || "null"); } catch (e) { return null; } }
  function guardarUltimo(v) { try { localStorage.setItem("jabruta.ultimo", JSON.stringify(v)); } catch (e) { /* nada */ } }

  // ---------- Router ----------
  function rutear() {
    cerrarAjustes();
    const [ruta, qs] = (location.hash.slice(1) || "/").split("?");
    const p = ruta.split("/").filter(Boolean).map(decodeURIComponent);
    const q = new URLSearchParams(qs || "").get("q") || "";
    window.scrollTo(0, 0);
    if (!p.length) return pantallaInicio();
    switch (p[0]) {
      case "biblioteca": return pantallaBiblioteca(p[1]);
      case "obra": return pantallaObra(p[1]);
      case "leer": return pantallaLector(p[1], p[2]);
      case "buscar": return pantallaBuscar(q);
      case "mis-cosas": return pantallaMisCosas();
      case "premium": return pantallaPremium();
      default: return pantallaInicio();
    }
  }

  aplicarPrefs();
  window.addEventListener("hashchange", rutear);
  rutear();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
