// Jabruta · Panel de administración (solo rol "admin"; la base de datos lo verifica con RLS)
(function () {
  "use strict";
  const J = () => window.Jabruta;
  const ESTADOS = { borrador: "Borrador", revision: "En revisión", publicado: "Publicado" };
  const IDIOMAS = [["es", "ES"], ["en", "EN"], ["he", "עב"]];
  let pestana = "estadisticas";

  const slug = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);
  const val = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ""; };
  const sello = (e) => `<span class="estado estado-${e}">${ESTADOS[e] || e}</span>`;
  const selectEstado = (id, actual) => `<select class="entrada" id="${id}">${Object.entries(ESTADOS).map(([k, v]) => `<option value="${k}" ${k === actual ? "selected" : ""}>${v}</option>`).join("")}</select>`;
  const campo = (etq, html) => `<label class="campo"><span>${etq}</span>${html}</label>`;
  const triple = (base, etq, valores = {}, area = false) => `<div class="campo"><span>${etq}</span><div class="tri">${IDIOMAS.map(([l, n]) => {
    const v = J().esc(valores[l] || ""), dir = l === "he" ? 'dir="rtl" lang="he"' : "";
    return area
      ? `<label class="tri-item"><small>${n}</small><textarea class="entrada" id="${base}-${l}" ${dir} rows="3">${v}</textarea></label>`
      : `<label class="tri-item"><small>${n}</small><input class="entrada" id="${base}-${l}" ${dir} value="${v}"></label>`;
  }).join("")}</div></div>`;
  const leerTriple = (base) => { const o = {}; IDIOMAS.forEach(([l]) => { const v = val(`${base}-${l}`); if (v) o[l] = v; }); return o; };
  const error = (e) => { J().aviso("Error: " + ((e && e.message) || "no se pudo guardar")); };

  /* ---------- Entrada ---------- */
  function render(p) {
    const j = J();
    if (!j.sesion.usuario || j.sesion.rol !== "admin") {
      j.barra({ titulo: "Panel" });
      j.pintar(j.vacio(j.I.panel, j.sesion.usuario ? "Sin permiso" : "Iniciá sesión",
        j.sesion.usuario ? "Esta sección es solo para el administrador." : "Entrá con tu cuenta de administrador desde Mi estudio.",
        j.sesion.usuario ? "" : `<a class="btn pri" href="#/mi-estudio" style="margin-top:18px">Ir a Mi estudio</a>`));
      return;
    }
    if (p[0] === "obra") return editarObra(p[1]);
    if (p[0] === "seccion") return editarSeccion(p[1], p[2]);
    return inicio();
  }

  /* ---------- Inicio del panel ---------- */
  const ICO = {
    estadisticas: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    contenido: '<path d="M5 4v16M9 4v16"/><path d="m13.5 4.8 4.2-1 3.3 15.6-4.2 1z"/>',
    reportes: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    categorias: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    nikud: '<path d="M7 7h10M7 12h10M7 17h6"/><circle cx="18" cy="18" r="1.4"/>',
    correo: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7.5 8.5 6 8.5-6"/>',
    traducir: '<path d="M4 6h8M8 4v2c0 4-2 7-4 8"/><path d="M6 10c1 2 3 4 6 5"/><path d="m13 20 4-9 4 9M14.5 17h5"/>'
  };
  const ic = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k] || ""}</svg>`;
  let progreso = null, progresoAt = 0;
  async function cargarProgreso(forzar) {
    if (!forzar && progreso && Date.now() - progresoAt < 60000) return progreso;
    const { data, error: e } = await J().sb.rpc("panel_progreso");
    if (e) throw e;
    progreso = {}; (data || []).forEach((r) => (progreso[r.obra_id] = { total: +r.total, es: +r.es, en: +r.en }));
    progresoAt = Date.now(); return progreso;
  }
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const fmt = (n) => Number(n || 0).toLocaleString("es");
  function inicio() {
    const j = J();
    j.barra({ titulo: "Panel", sub: j.sesion.usuario.email });
    const tabs = [["estadisticas", "Estadísticas"], ["contenido", "Contenido"], ["reportes", "Reportes"], ["correo", "Mails"], ["categorias", "Categorías"], ["nikud", "Nekudot"], ["traducir", "Traducir"]];
    j.pintar(`<section class="pn-hero">
        <div class="pn-hero-txt"><small>Panel de Jabruta</small><h1>Tu biblioteca, de un vistazo</h1></div>
        <div class="pn-stats" id="pn-stats">${[["obras","Obras"], ["textos","Textos"], ["es","En español"], ["rep","Reportes nuevos"], ["plata","Plata generada"]].map(([k, t]) => `<div class="pn-stat cargando" data-st="${k}"><b>—</b><span>${t}</span></div>`).join("")}</div>
      </section>
      <nav class="pn-tabs" role="tablist">${tabs.map(([id, txt]) => `<button role="tab" data-ptab="${id}" aria-selected="${pestana === id}">${ic(id)}<span>${txt}</span><i class="pn-badge" data-badge="${id}" hidden></i></button>`).join("")}</nav>
      <div id="pn"></div>`);
    const el = document.querySelector('[data-ptab][aria-selected="true"]'); if (el) el.parentNode.scrollLeft += el.getBoundingClientRect().left - el.parentNode.getBoundingClientRect().left - 60;
    document.querySelectorAll("[data-ptab]").forEach((b) => b.onclick = () => { pestana = b.dataset.ptab; inicio(); });
    ({ estadisticas: tabEstadisticas, contenido: tabContenido, categorias: tabCategorias, reportes: tabReportes, correo: tabCorreo, nikud: tabNikud, traducir: tabTraducir })[pestana]();
    pintarResumen();
  }
  function ponerStat(k, html, clase) {
    const el = document.querySelector(`[data-st="${k}"]`); if (!el) return;
    el.className = "pn-stat" + (clase ? " " + clase : "");
    el.innerHTML = html;
  }
  const MON = { USD: "US$", ILS: "₪", ARS: "AR$", EUR: "€" };
  // Cada número se carga por separado: si uno falla, los demás se ven igual.
  function pintarResumen() {
    const j = J();
    j.sb.from("obras").select("id", { count: "exact", head: true })
      .then((r) => ponerStat("obras", `<b>${fmt(r.count)}</b><span>Obras</span>`)).catch(() => ponerStat("obras", "<b>?</b><span>Obras</span>"));
    cargarProgreso().then((pg) => {
      const vals = Object.values(pg), total = vals.reduce((a, x) => a + x.total, 0), es = vals.reduce((a, x) => a + x.es, 0);
      ponerStat("textos", `<b>${fmt(total)}</b><span>Textos</span>`);
      ponerStat("es", `<b>${pct(es, total)}%</b><span>En español</span><i class="pn-barra"><i style="width:${pct(es, total)}%"></i></i>`, "pn-stat-es");
    }).catch(() => { ponerStat("textos", "<b>?</b><span>Textos</span>"); ponerStat("es", "<b>?</b><span>En español</span>"); });
    j.sb.from("reportes").select("id", { count: "exact", head: true }).eq("estado", "nuevo").then((rr) => {
      const nuevos = rr.count || 0;
      ponerStat("rep", `<b>${fmt(nuevos)}</b><span>Reportes nuevos</span>`, nuevos ? "alerta" : "");
      const bd = document.querySelector('[data-badge="reportes"]'); if (bd && nuevos) { bd.hidden = false; bd.textContent = nuevos; }
    }).catch(() => ponerStat("rep", "<b>?</b><span>Reportes nuevos</span>"));
    pintarPlata();
  }
  async function pintarPlata() {
    try {
      const { data, error } = await J().sb.rpc("panel_plata");
      if (error) throw error;
      const filas = data || [];
      const txt = filas.length ? filas.map((f) => `${MON[f.moneda] || f.moneda + " "}${fmt(f.total)}`).join(" · ") : "US$0";
      const n = filas.reduce((a, f) => a + Number(f.cantidad || 0), 0);
      ponerStat("plata", `<b>${txt}</b><span>Plata generada · ${fmt(n)} ${n === 1 ? "donación" : "donaciones"}</span>`, "pn-stat-plata");
    } catch (e) { ponerStat("plata", "<b>?</b><span>Plata generada</span>"); }
  }
  setInterval(() => { if (document.querySelector('[data-st="plata"]')) pintarPlata(); }, 60000);

  /* ---------- Traducción y explicación con la API de Anthropic (función "traducir" en Supabase) ---------- */
  const PRECIO = { "claude-sonnet-5-5": [2, 10], "claude-opus-5-5": [4, 20], "claude-haiku-5-5": [0.1, 0.5] };
  const LANGS = [["es", "Español"], ["en", "Inglés"], ["he", "Hebreo"]];
  const OPC_TR = "jabruta-opc-traducir";
  async function tabTraducir() {
    const j = J(), $pn = j.$("#pn");
    const { data: obras } = await j.sb.from("obras").select("id, titulo, secciones(id, orden)").order("orden");
    let guardadas = {}; try { guardadas = JSON.parse(localStorage.getItem(OPC_TR) || "{}"); } catch (e) {}
    const op = Object.assign({ hacerTr: true, hacerEx: true, frases: false, trA: ["es", "en"], exEn: ["es", "en", "he"], estilo: "fiel", largo: "normal", nivel: "intermedio", translit: "sefaradi", abrev: true, extra: "", modelo: "claude-sonnet-5-5", solo: "faltan" }, guardadas);
    const chk = (grupo, l, n, on) => `<label class="check"><input type="checkbox" data-${grupo}="${l}" ${on ? "checked" : ""}> ${n}</label>`;
    const sel = (id, opciones, v) => `<select class="entrada" id="${id}">${opciones.map(([k, n]) => `<option value="${k}" ${k === v ? "selected" : ""}>${n}</option>`).join("")}</select>`;
    const fila = (...x) => `<div class="fila-form">${x.join("")}</div>`;
    const grupo = (t, html) => `<div class="campo"><span>${t}</span><div style="display:flex;flex-wrap:wrap;gap:6px 14px">${html}</div></div>`;
    $pn.innerHTML = `<div class="tile panel-form">
      <p style="margin:0">Traduce y explica cada texto con la API. Elegí qué hacer, en qué idiomas y cómo. Probá primero con un texto para ver cómo sale.</p>
      <h3 style="margin:6px 0 0">Qué textos</h3>
      ${campo("Obra", `<select class="entrada" id="tr-obra">${(obras || []).map((o) => `<option value="${j.esc(o.id)}">${j.esc(o.titulo.es || o.titulo.he || o.id)}</option>`).join("")}</select>`)}
      ${fila(campo("Desde", `<select class="entrada" id="tr-desde"></select>`), campo("Hasta", `<select class="entrada" id="tr-hasta"></select>`))}
      ${campo("Cuáles", sel("tr-solo", [["faltan", "Solo lo que falta (no toca lo hecho)"], ["rehacer", "Rehacer todo (pisa lo que había)"]], op.solo))}
      <h3 style="margin:6px 0 0">Qué hacer</h3>
      ${grupo("", chk("hacer", "tr", "Traducción", op.hacerTr) + chk("hacer", "ex", "Explicación", op.hacerEx) + chk("hacer", "fr", "Frase por frase (corta el texto en frases)", op.frases))}
      ${grupo("Traducir a", LANGS.map(([l, n]) => chk("tra", l, n + (l === "he" ? " (para arameo / ídish)" : ""), op.trA.includes(l))).join(""))}
      ${grupo("Explicar en", LANGS.map(([l, n]) => chk("exen", l, n, op.exEn.includes(l))).join(""))}
      <h3 style="margin:6px 0 0">Cómo</h3>
      ${fila(campo("Traducción", sel("tr-estilo", [["literal", "Literal (palabra por palabra)"], ["fiel", "Fiel y clara"], ["libre", "Libre, fácil de leer"]], op.estilo)),
             campo("Explicación", sel("tr-largo", [["corta", "Corta (1–2 oraciones)"], ["normal", "Normal (2–5 oraciones)"], ["larga", "Detallada (paso a paso)"]], op.largo)))}
      ${fila(campo("Para quién", sel("tr-nivel", [["principiante", "Principiante"], ["intermedio", "Intermedio"], ["avanzado", "Avanzado (estudiante de ieshivá)"]], op.nivel)),
             campo("Términos", sel("tr-translit", [["sefaradi", "Sefaradí-israelí (Shabat, Guemará)"], ["ashkenazi", "Ashkenazí (Shabbos, Gemore)"]], op.translit)))}
      <label class="check"><input type="checkbox" id="tr-abrev" ${op.abrev ? "checked" : ""}> Abrir las abreviaturas (ע״ש, מ״מ…) en la traducción</label>
      ${campo("Instrucciones extra (opcional)", `<textarea class="entrada" id="tr-extra" rows="2" placeholder="Ej.: seguí la opinión del Alter Rebe; citá la Mishná Brurá si aplica…">${j.esc(op.extra)}</textarea>`)}
      ${campo("Modelo", sel("tr-modelo", [["claude-sonnet-5-5", "Sonnet (recomendado)"], ["claude-opus-5-5", "Opus (mejor, más caro)"], ["claude-haiku-5-5", "Haiku (barato, más flojo)"]], op.modelo))}
      <div class="hoja-botones"><button type="button" class="btn" id="tr-costo">Calcular costo</button><button type="button" class="btn" id="tr-probar">Probar con 1</button></div>
      <div class="hoja-botones"><button type="button" class="btn" id="tr-parar">Parar</button><button type="button" class="btn pri" id="tr-ir">Traducir</button></div>
      <pre id="tr-log" style="white-space:pre-wrap;max-height:360px;overflow:auto;margin:0;font-size:13px"></pre>
    </div>`;
    const secsDe = (id) => ((obras || []).find((o) => o.id === id)?.secciones || []).sort((a, b) => a.orden - b.orden);
    const llenar = () => {
      const ops = secsDe(val("tr-obra")).map((s) => `<option value="${j.esc(s.id)}">${j.esc(s.id)}</option>`).join("");
      j.$("#tr-desde").innerHTML = ops; j.$("#tr-hasta").innerHTML = ops;
    };
    j.$("#tr-obra").onchange = llenar; llenar();
    const marcados = (g) => [...$pn.querySelectorAll(`[data-${g}]`)].filter((x) => x.checked).map((x) => x.dataset[g]);
    const leer = () => {
      const h = marcados("hacer");
      const o = { hacerTr: h.includes("tr"), hacerEx: h.includes("ex"), frases: h.includes("fr"), trA: marcados("tra"), exEn: marcados("exen"),
        estilo: val("tr-estilo"), largo: val("tr-largo"), nivel: val("tr-nivel"), translit: val("tr-translit"), abrev: j.$("#tr-abrev").checked,
        extra: j.$("#tr-extra").value.trim().slice(0, 1000), modelo: val("tr-modelo"), solo: val("tr-solo") };
      try { localStorage.setItem(OPC_TR, JSON.stringify(o)); } catch (e) {}
      return o;
    };
    const opciones = (o) => ({ tr: o.hacerTr ? o.trA : [], ex: o.hacerEx ? o.exEn : [], frases: o.frases, estilo: o.estilo, largo: o.largo, nivel: o.nivel, translit: o.translit, abrev: o.abrev, extra: o.extra });
    const $log = j.$("#tr-log"), log = (t) => { $log.textContent += t + "\n"; $log.scrollTop = 1e9; };
    const idsSecs = () => { const s = secsDe(val("tr-obra")), a = j.$("#tr-desde").selectedIndex, b = j.$("#tr-hasta").selectedIndex; return s.slice(Math.min(a, b), Math.max(a, b) + 1).map((x) => x.id); };
    const falta = (g, o) => o.solo === "rehacer" || (o.hacerTr && o.trA.some((l) => !(g.traduccion || {})[l])) || (o.hacerEx && o.exEn.some((l) => !(g.explicacion || {})[l])) || (o.frases && !(g.frases || []).length);
    const valido = (o) => {
      if (!o.hacerTr && !o.hacerEx && !o.frases) return "Elegí qué hacer.";
      if (o.hacerTr && !o.trA.length) return "Elegí a qué idioma traducir.";
      if (o.hacerEx && !o.exEn.length) return "Elegí en qué idioma explicar.";
      return "";
    };
    const segsDe = async (sid) => {
      const { data, error } = await j.sb.from("segmentos").select("ref, original, traduccion, explicacion, frases").eq("obra_id", val("tr-obra")).eq("seccion_id", sid).order("orden");
      if (error) throw error; return data;
    };
    const llamar = (ref, o, prueba) => j.sb.functions.invoke("traducir", { body: { ref, modelo: o.modelo, rehacer: o.solo === "rehacer", prueba, opciones: opciones(o) } });
    const errorDe = async (error) => { const e = await error.context?.json?.().catch(() => null); return e && e.error === "falta_clave" ? "Falta guardar la clave ANTHROPIC_API_KEY en los secretos de Supabase." : (e && (e.detalle || e.error)) || error.message; };

    j.$("#tr-costo").onclick = async () => {
      const o = leer(), m = valido(o); $log.textContent = ""; if (m) return log(m);
      log("Calculando…"); let n = 0, letras = 0;
      for (const sid of idsSecs()) for (const g of await segsDe(sid)) if (falta(g, o)) { n++; letras += (g.original || "").length; }
      const [pi, po] = PRECIO[o.modelo], tin = letras / 2, salidas = (o.hacerTr ? o.trA.length : 0) * 1.6 + (o.hacerEx ? o.exEn.length : 0) * ({ corta: 0.4, normal: 0.9, larga: 1.8 })[o.largo] + (o.frases ? 2 : 0);
      const usd = (n * 700 + tin) * pi / 1e6 + (tin * salidas + n * 60) * po / 1e6;
      log(`${n} textos por hacer. Costo aproximado: US$ ${usd.toFixed(2)} (puede variar bastante).`);
    };
    j.$("#tr-probar").onclick = async () => {
      const o = leer(), m = valido(o); $log.textContent = ""; if (m) return log(m);
      const ids = idsSecs(); if (!ids.length) return;
      const g = (await segsDe(ids[0]))[0]; if (!g) return log("No hay textos.");
      log(`Probando con ${g.ref} (no se guarda)…`);
      const { data, error } = await llamar(g.ref, o, true);
      if (error) return log("✗ " + (await errorDe(error)));
      const r = data.resultado || {}, nombre = Object.fromEntries(LANGS);
      log("\nORIGINAL:\n" + (g.original || ""));
      for (const [l, t] of Object.entries(r.tr || {})) log(`\nTRADUCCIÓN (${nombre[l] || l}):\n${t}`);
      for (const [l, t] of Object.entries(r.ex || {})) log(`\nEXPLICACIÓN (${nombre[l] || l}):\n${t}`);
      (r.fr || []).forEach((f, i) => log(`\nFRASE ${i + 1}: ${f.he}\n` + Object.entries(f.tr || {}).map(([l, t]) => `  ${l}: ${t}`).join("\n")));
      if (data.uso) { const [pi, po] = PRECIO[o.modelo]; log(`\nCosto de esta prueba: US$ ${((data.uso.input_tokens * pi + data.uso.output_tokens * po) / 1e6).toFixed(4)}`); }
    };
    let corriendo = false, parar = false;
    j.$("#tr-parar").onclick = () => { parar = true; };
    j.$("#tr-ir").onclick = async () => {
      if (corriendo) return;
      const o = leer(), m = valido(o); $log.textContent = ""; if (m) return log(m);
      corriendo = true; parar = false;
      let hechos = 0, usd = 0; const [pi, po] = PRECIO[o.modelo];
      try {
        for (const sid of idsSecs()) {
          const todos = await segsDe(sid), lista = todos.filter((g) => falta(g, o));
          log(!todos.length ? `Sección ${sid}: no tiene textos cargados` : lista.length ? `Sección ${sid}: ${lista.length} de ${todos.length} textos por hacer` : `Sección ${sid}: ya estaba todo hecho (${todos.length} textos)`);
          for (const g of lista) {
            if (parar) { log("Parado."); throw null; }
            const { data, error } = await llamar(g.ref, o, false);
            if (error) {
              const t = await errorDe(error); log(`  ✗ ${g.ref}: ${t}`);
              if (t.startsWith("Falta guardar")) throw null; continue;
            }
            if (data && data.uso) usd += (data.uso.input_tokens * pi + data.uso.output_tokens * po) / 1e6;
            hechos++; log(`  ✓ ${g.ref}  (gastado: US$ ${usd.toFixed(3)})`);
          }
        }
        log(`Listo: ${hechos} textos. Gasto aproximado: US$ ${usd.toFixed(3)}`);
        if (!hechos) log(o.solo === "rehacer" ? "\nEstas secciones no tienen textos cargados." : "\nNo había nada para hacer: lo que elegiste ya estaba traducido/explicado en estas secciones. Si querés volver a hacerlo, elegí «Rehacer todo».");
      } catch (e) { if (e) log("✗ " + (e.message || e)); log(`Se hicieron ${hechos} textos. Apretá de nuevo para seguir.`); }
      corriendo = false;
    };
  }

  /* ---------- Nekudot automáticas con el Nakdán de Dicta (lo llama el navegador del admin) ---------- */
  const DICTA = "https://nakdan-2-0.loadbalancer.dicta.org.il/api";
  const consonantes = (w) => String(w || "").replace(/[֑-ׇ|]/g, "").replace(/[״“”]/g, '"').replace(/[׳‘’]/g, "'");
  async function pedirDicta(url, texto) {
    const body = JSON.stringify({ task: "nakdan", genre: "rabbinic", data: texto, addmorph: false, keepqq: true, nodageshdefmem: false, patachma: false, keepnikud: true });
    let d = null, err = null;
    for (const tipo of ["text/plain;charset=UTF-8", "application/json"]) {
      try {
        const r = await fetch(url, { method: "POST", headers: { "Content-Type": tipo }, body });
        if (!r.ok) throw new Error("Dicta respondió " + r.status);
        d = await r.json(); break;
      } catch (e) { err = e; }
    }
    if (d === null) throw err;
    if (!Array.isArray(d)) d = d.data || d.result || [];
    return d.map((t) => {
      if (t.sep || !t.options || !t.options.length) return t.word || "";
      let o = t.options[0];
      if (Array.isArray(o)) o = o[0];
      if (o && typeof o === "object") o = o.w || o.word || "";
      return String(o || t.word || "").replace(/\|/g, "");
    }).join("");
  }
  // Si Dicta escribe la palabra sin ו/י (מֻתָּר) y el texto la tiene (מותר), pasa las nekudot a la forma del texto (מוּתָּר)
  function fusionar(orig, dic) {
    const L = [];
    for (const ch of dic.replace(/\|/g, "")) {
      if (/[\u0591-\u05C7]/.test(ch) && ch !== "\u05BE" && ch !== "\u05C3" && ch !== "\u05C0") { if (!L.length) return null; L[L.length - 1].m += ch; }
      else L.push({ c: ch, m: "" });
    }
    let out = "", j = 0, prev = null;
    for (const c of orig) {
      if (j < L.length && L[j].c === c) { out += c + L[j].m; prev = L[j]; j++; continue; }
      if (c === "ו" && prev) {
        if (prev.m.includes("\u05BB")) { out = out.slice(0, out.length - prev.m.length) + prev.m.replace("\u05BB", "") + c + "\u05BC"; prev = null; continue; }
        if (/[\u05B9\u05B8\u05B3\u05C7]/.test(prev.m)) { out = out.slice(0, out.length - prev.m.length) + prev.m.replace(/[\u05B9\u05B8\u05B3\u05C7]/, "") + c + "\u05B9"; prev = null; continue; }
        return null;
      }
      if (c === "י" && prev) { out += c; prev = null; continue; }
      if (/[\u0591-\u05C7]/.test(c)) { out += c; continue; }
      return null;
    }
    return j === L.length ? out : null;
  }
  // Devuelve el texto con nekudot palabra por palabra; si una palabra no coincide queda la original
  async function nikudDe(url, original, est) {
    const pal = String(original || "").split(" "), sal = [];
    for (let i = 0; i < pal.length; i += 200) {
      const trozo = pal.slice(i, i + 200);
      const res = (await pedirDicta(url, trozo.join(" "))).trim().split(/\s+/);
      let p = 0;
      trozo.forEach((w) => {
        const c = consonantes(w);
        let k = p; while (k < res.length && k < p + 4 && consonantes(res[k]) !== c) k++;
        if (k < res.length && consonantes(res[k]) === c) { sal.push(res[k]); est.ok++; p = k + 1; return; }
        const f = p < res.length && /[\u05B0-\u05BB\u05C7]/.test(res[p]) ? fusionar(w, res[p]) : null;
        if (f && consonantes(f) === c) { sal.push(f); est.ok++; p++; } else { sal.push(w); est.mal++; }
      });
    }
    return sal;
  }
  async function tabNikud() {
    const j = J(), $pn = j.$("#pn");
    const { data: obras } = await j.sb.from("obras").select("id, titulo").order("orden");
    const marcadas = ["shulchan-aruj-yore-dea", "shaj-yore-dea", "taz-yore-dea"];
    $pn.innerHTML = `<div class="tile panel-form">
      <p style="margin:0">Pone nekudot automáticamente con el Nakdán de Dicta (modo rabínico). El pedido lo hace este navegador. Las abreviaturas y las palabras dudosas quedan sin nekudot.</p>
      <div class="campo"><span>Obras</span><div style="display:grid;gap:6px">${(obras || []).map((o) => `<label class="check"><input type="checkbox" data-nk-obra="${j.esc(o.id)}" ${marcadas.includes(o.id) ? "checked" : ""}> ${j.esc(o.titulo.es || o.titulo.he || o.id)}</label>`).join("")}</div></div>
      <div class="fila-form">
        ${campo("Desde sección", `<input class="entrada" id="nk-desde" type="number" value="87" style="width:100px">`)}
        ${campo("Hasta sección", `<input class="entrada" id="nk-hasta" type="number" value="94" style="width:100px">`)}
      </div>
      <label class="check"><input type="checkbox" id="nk-solo" checked> Solo los textos que todavía no tienen nekudot</label>
      <details><summary>Avanzado</summary>${campo("Dirección del Nakdán", `<input class="entrada" id="nk-url" dir="ltr" value="${DICTA}">`)}</details>
      <div class="hoja-botones"><button type="button" class="btn" id="nk-probar">Probar</button><button type="button" class="btn pri" id="nk-ir">Poner nekudot</button></div>
      <pre id="nk-log" style="white-space:pre-wrap;max-height:320px;overflow:auto;margin:0;font-size:13px"></pre>
    </div>`;
    const $log = j.$("#nk-log"), log = (t) => { $log.textContent += t + "\n"; $log.scrollTop = 1e9; };
    const fallo = (e) => log("✗ " + (e && e.message === "Failed to fetch" ? "El navegador no pudo conectarse con Dicta (sin internet o Dicta no acepta pedidos desde esta página)." : (e && e.message) || e));
    j.$("#nk-probar").onclick = async () => {
      try { log("Probando… " + await pedirDicta(val("nk-url"), "בשר בחלב אסור לבשלו ולאכלו")); } catch (e) { fallo(e); }
    };
    let corriendo = false;
    j.$("#nk-ir").onclick = async () => {
      if (corriendo) return;
      const sel = [...document.querySelectorAll("[data-nk-obra]:checked")].map((c) => c.dataset.nkObra);
      const desde = +val("nk-desde"), hasta = +val("nk-hasta"), solo = j.$("#nk-solo").checked, url = val("nk-url");
      if (!sel.length) return j.aviso("Elegí al menos una obra");
      corriendo = true; $log.textContent = "";
      const est = { ok: 0, mal: 0 }; let hechos = 0;
      try {
        for (const obra of sel) {
          const { data: segs, error: e } = await j.sb.from("segmentos").select("id, ref, seccion_id, original, nikud, frases").eq("obra_id", obra)
            .in("seccion_id", Array.from({ length: Math.max(0, hasta - desde + 1) }, (_, k) => String(desde + k))).order("orden").limit(5000);
          if (e) throw e;
          const lista = segs.filter((g) => /^\d+$/.test(g.seccion_id) && +g.seccion_id >= desde && +g.seccion_id <= hasta && g.original && !(solo && g.nikud))
            .sort((a, b) => +a.seccion_id - +b.seccion_id);
          log(`${obra}: ${lista.length} textos`);
          for (const g of lista) {
            const pal = await nikudDe(url, g.original, est);
            const fila = { nikud: pal.join(" ") };
            if (Array.isArray(g.frases) && g.frases.length) {
              let i = 0;
              const fr = g.frases.map((f) => { const n = String(f.he || "").split(" ").length, he = pal.slice(i, i + n).join(" "); i += n; return { ...f, he }; });
              if (i === pal.length && fr.every((f, k) => consonantes(f.he) === consonantes(g.frases[k].he))) fila.frases = fr;
              else log(`  ${g.ref}: las frases no coinciden, quedan sin nekudot`);
            }
            const r = await j.sb.from("segmentos").update(fila).eq("id", g.id);
            if (r.error) throw r.error;
            hechos++; log(`  ✓ ${g.ref}`);
          }
        }
        log(`Listo: ${hechos} textos. Palabras con nekudot: ${est.ok}. Sin nekudot: ${est.mal}.`);
      } catch (e) { fallo(e); log(`Se guardaron ${hechos} textos antes del error. Apretá de nuevo para seguir desde ahí.`); }
      corriendo = false;
    };
  }

  /* ---------- Estadísticas ---------- */
  let rangoE = "7d", tEnVivo = 0;
  const RANGOS = [["hoy", "Hoy"], ["24h", "24 h"], ["7d", "7 días"], ["30d", "30 días"], ["90d", "90 días"], ["mes", "Este mes"], ["año", "Este año"]];
  function rangoFechas(k) {
    const ahora = new Date(), h0 = new Date(ahora); h0.setHours(0, 0, 0, 0);
    const d = (n) => new Date(ahora.getTime() - n * 864e5);
    switch (k) {
      case "hoy": return [h0, ahora, "hour"];
      case "24h": return [d(1), ahora, "hour"];
      case "30d": return [d(30), ahora, "day"];
      case "90d": return [d(90), ahora, "week"];
      case "mes": return [new Date(ahora.getFullYear(), ahora.getMonth(), 1), ahora, "day"];
      case "año": return [new Date(ahora.getFullYear(), 0, 1), ahora, "month"];
      default: return [d(7), ahora, "day"];
    }
  }
  const dur = (s) => { s = Math.round(s || 0); return s < 60 ? `${s} s` : s < 3600 ? `${Math.floor(s / 60)} m ${s % 60} s` : `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} m`; };
  function delta(a, b, menosEsMejor) {
    if (b == null || !b) return a ? '<i class="pe-d nuevo">nuevo</i>' : "";
    const p = Math.round(((a - b) / b) * 100); if (!p) return '<i class="pe-d">=</i>';
    const bien = menosEsMejor ? p < 0 : p > 0;
    return `<i class="pe-d ${bien ? "sube" : "baja"}">${p > 0 ? "▲" : "▼"} ${Math.abs(p)}%</i>`;
  }
  function graficoSerie(serie, paso, desde, hasta) {
    // completa los huecos para que se vean los días/horas sin visitas
    const pasoMs = { hour: 36e5, day: 864e5, week: 7 * 864e5, month: 30 * 864e5 }[paso];
    const mapa = new Map(serie.map((x) => [String(x.t).slice(0, paso === "hour" ? 13 : 10), x]));
    const pts = [];
    const ini = new Date(desde); if (paso === "hour") ini.setMinutes(0, 0, 0); else ini.setHours(0, 0, 0, 0);
    if (paso === "month") { for (let m = new Date(ini.getFullYear(), ini.getMonth(), 1); m <= hasta; m.setMonth(m.getMonth() + 1)) { const k = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}-01`; pts.push({ k, f: m.toLocaleDateString("es", { month: "short" }), ...(mapa.get(k) || { visitantes: 0, vistas: 0 }) }); } }
    else if (paso === "week") { serie.forEach((x) => pts.push({ k: x.t, f: new Date(x.t).toLocaleDateString("es", { day: "numeric", month: "short" }), visitantes: x.visitantes, vistas: x.vistas })); }
    else for (let t = ini.getTime(); t <= hasta.getTime() && pts.length < 400; t += pasoMs) {
      const f = new Date(t), loc = new Date(f.getTime() - f.getTimezoneOffset() * 6e4).toISOString();
      const k = paso === "hour" ? loc.slice(0, 13) : loc.slice(0, 10);
      pts.push({ k, f: paso === "hour" ? `${f.getHours()} h` : f.toLocaleDateString("es", { day: "numeric", month: "short" }), ...(mapa.get(k) || { visitantes: 0, vistas: 0 }) });
    }
    if (!pts.length) return '<p class="contador">Sin datos todavía.</p>';
    const max = Math.max(1, ...pts.map((x) => x.vistas)), n = pts.length, cada = Math.ceil(n / 8);
    return `<div class="pe-graf" style="--n:${n}">${pts.map((x, i) => `<div class="pe-col" title="${x.f}: ${x.visitantes} visitantes · ${x.vistas} vistas">
        <span class="pe-b vistas" style="height:${(x.vistas / max) * 100}%"></span><span class="pe-b visit" style="height:${(x.visitantes / max) * 100}%"></span>
        <small>${i % cada === 0 ? x.f : ""}</small></div>`).join("")}</div>
      <div class="pe-ley"><span><i class="visit"></i>Visitantes</span><span><i class="vistas"></i>Vistas</span></div>`;
  }
  function tablaE(tit, filas, nombre, total) {
    const j = J(), max = Math.max(1, ...filas.map((f) => f.n));
    return `<div class="tile pe-tabla"><div class="pe-tabla-cab"><b>${tit}</b><small>Visitantes</small></div>
      ${filas.length ? filas.slice(0, 12).map((f) => `<div class="pe-fila"><i style="width:${(f.n / max) * 100}%"></i><span>${j.esc(nombre ? nombre(f.k) : f.k)}</span><b>${fmt(f.n)}</b>${total ? `<small>${pct(f.n, total)}%</small>` : ""}</div>`).join("") : '<p class="contador">Sin datos</p>'}</div>`;
  }
  async function tabEstadisticas() {
    const j = J(), $pn = j.$("#pn");
    clearInterval(tEnVivo);
    const [desde, hasta, paso] = rangoFechas(rangoE);
    $pn.innerHTML = `<div class="chips pn-chips">${RANGOS.map(([k, t]) => `<button class="chip" data-rg="${k}" aria-pressed="${rangoE === k}">${t}</button>`).join("")}</div><p class="contador">Cargando…</p>`;
    $pn.querySelectorAll("[data-rg]").forEach((b) => (b.onclick = () => { rangoE = b.dataset.rg; tabEstadisticas(); }));
    const { data: d, error: e } = await j.sb.rpc("panel_estadisticas", { desde: desde.toISOString(), hasta: hasta.toISOString(), paso, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Jerusalem" });
    if (!document.getElementById("pn")) return;
    if (e || !d) { $pn.querySelector(".contador").textContent = "No se pudo cargar: " + ((e && e.message) || ""); return; }
    const a = d.antes || {}, obras = Object.fromEntries((j.x.obras ? j.x.obras() : []).map((o) => [o.id, o.titulo.es || o.titulo.he || o.id]));
    const nomRuta = (r) => ({ "/": "Inicio", "/biblioteca": "Biblioteca", "/leer": "Leyendo un libro", "/buscar": "Búsqueda", "/mi-estudio": "Mi estudio", "/donar": "Donar", "/tefila": "Tefilot", "/dedicaciones": "Dedicaciones", "/ajustes": "Ajustes" }[r] || r);
    const nomObra = (k) => (k === "tefila" ? "Tefilot" : k === "jitas" ? "Jitas diario" : obras[k] || k);
    const tarjeta = (tit, val, dl) => `<div class="pe-kpi"><small>${tit}</small><b>${val}</b>${dl || ""}</div>`;
    $pn.querySelector(".contador").remove();
    $pn.insertAdjacentHTML("beforeend", `
      <div class="pe-vivo"><i></i><b id="pe-vivo">${fmt(d.envivo)}</b> ${d.envivo === 1 ? "persona usando la app ahora" : "personas usando la app ahora"}</div>
      <div class="pe-kpis">
        ${tarjeta("Visitantes", fmt(d.visitantes), delta(d.visitantes, a.visitantes))}
        ${tarjeta("Visitas", fmt(d.visitas), delta(d.visitas, a.visitas))}
        ${tarjeta("Vistas", fmt(d.vistas), delta(d.vistas, a.vistas))}
        ${tarjeta("Rebote", d.rebote == null ? "—" : d.rebote + "%", delta(d.rebote, a.rebote, true))}
        ${tarjeta("Duración media", d.duracion == null ? "—" : dur(d.duracion), delta(d.duracion, a.duracion))}
      </div>
      <div class="tile pe-graf-caja">${graficoSerie(d.serie || [], paso, desde, hasta)}</div>
      <div class="pe-grilla">
        ${tablaE("Pantallas", d.paginas || [], nomRuta, d.visitantes)}
        ${tablaE("Libros más leídos", d.obras || [], nomObra)}
        ${tablaE("De dónde llegan", d.referentes || [], (k) => k)}
        ${tablaE("Países", d.paises || [], (k) => k === "?" ? "Desconocido" : k, d.visitantes)}
        ${tablaE("Zona horaria / ciudad", d.zonas || [], (k) => k, d.visitantes)}
        ${tablaE("Dispositivos", d.dispositivos || [], (k) => k, d.visitantes)}
        ${tablaE("Sistemas", d.sistemas || [], (k) => k, d.visitantes)}
        ${tablaE("Navegadores", d.navegadores || [], (k) => k, d.visitantes)}
        ${tablaE("Idioma de la app", d.idiomas || [], (k) => ({ es: "Español", en: "Inglés", he: "Hebreo" }[k] || k), d.visitantes)}
        ${tablaE("App instalada", d.instalada || [], (k) => k, d.visitantes)}
        ${tablaE("Tamaño de pantalla", d.pantallas || [], (k) => k, d.visitantes)}
      </div>
      <p class="contador pe-nota">Visitante = un navegador distinto · Visita = una sesión (se corta tras 30 min sin uso) · Vista = cada pantalla abierta · Rebote = visitas de una sola pantalla. Vos (admin) no contás.</p>`);
    tEnVivo = setInterval(async () => {
      const el = document.getElementById("pe-vivo"); if (!el) { clearInterval(tEnVivo); return; }
      const r = await j.sb.rpc("panel_estadisticas", { desde: new Date(Date.now() - 6e4).toISOString(), hasta: new Date().toISOString(), paso: "hour" });
      if (r.data) el.textContent = fmt(r.data.envivo);
    }, 30000);
  }

  let filtroC = { q: "", cat: "", est: "" };
  async function tabContenido() {
    const j = J(), $pn = j.$("#pn");
    $pn.innerHTML = `<p class="contador">Cargando…</p>`;
    const [{ data, error: e }, rc] = await Promise.all([
      j.sb.from("obras").select("id, titulo, estado, categoria, orden, comenta, secciones(id)").order("orden"),
      j.sb.from("categorias").select("id, nombre").order("orden")
    ]);
    if (e) { $pn.innerHTML = j.vacio(j.I.info, "No se pudo cargar", e.message); return; }
    let pg = {}; try { pg = await cargarProgreso(); } catch (er) { /* sin progreso */ }
    const cats = rc.data || [];
    const chip = (grupo, v, txt) => `<button class="chip" data-f="${grupo}" data-v="${v}" aria-pressed="${filtroC[grupo] === v}">${txt}</button>`;
    $pn.innerHTML = `<div class="pn-barra-herr">
        <label class="pn-busca">${j.I.buscar}<input class="entrada" id="c-q" placeholder="Buscar obra…" value="${j.esc(filtroC.q)}" autocomplete="off"></label>
        <a class="btn pri" href="#/panel/obra/nueva">${j.I.mas}Nueva obra</a>
      </div>
      <div class="chips pn-chips">${chip("cat", "", "Todas")}${cats.map((c) => chip("cat", c.id, j.esc(c.nombre.es || c.id))).join("")}</div>
      <div class="chips pn-chips">${chip("est", "", "Cualquier avance")}${chip("est", "sin", "Sin traducir")}${chip("est", "medias", "A medias")}${chip("est", "lista", "En español")}</div>
      <div class="pn-obras" id="c-lista"></div>`;
    const pintarLista = () => {
      const q = filtroC.q.toLowerCase();
      const lista = data.filter((o) => {
        const p = pg[o.id] || { total: 0, es: 0 }, por = pct(p.es, p.total);
        if (filtroC.cat && o.categoria !== filtroC.cat) return false;
        if (filtroC.est === "sin" && p.es > 0) return false;
        if (filtroC.est === "medias" && (p.es === 0 || por >= 100)) return false;
        if (filtroC.est === "lista" && (por < 100 || !p.total)) return false;
        return !q || [o.id, o.titulo.es, o.titulo.en, o.titulo.he].some((x) => String(x || "").toLowerCase().includes(q));
      });
      j.$("#c-lista").innerHTML = lista.length ? lista.map((o) => {
        const p = pg[o.id] || { total: 0, es: 0 }, por = pct(p.es, p.total);
        return `<a class="pn-obra" href="#/panel/obra/${j.esc(o.id)}">
          <img src="assets/tapas/${j.x.tapaDe(o)}.webp" alt="" loading="lazy" width="400" height="600">
          <span class="pn-obra-txt"><b>${j.esc(o.titulo.es || o.titulo.he || o.id)}</b><small lang="he">${j.esc(o.titulo.he || "")}</small>
            <small>${o.secciones.length} secciones · ${fmt(p.total)} textos${o.comenta ? " · comentario" : ""}</small>
            <span class="pn-prog ${por >= 100 ? "completo" : por ? "" : "cero"}"><i style="width:${por}%"></i></span>
            <small class="pn-prog-txt">${por >= 100 ? "Todo en español" : por ? `${por}% en español · faltan ${fmt(p.total - p.es)}` : "Sin traducir"}</small>
          </span>${sello(o.estado)}</a>`;
      }).join("") : j.vacio(j.I.biblioteca, "Nada con ese filtro", "Probá con otra búsqueda o sacá los filtros.");
    };
    pintarLista();
    j.$("#c-q").oninput = (ev) => { filtroC.q = ev.target.value; pintarLista(); };
    $pn.querySelectorAll("[data-f]").forEach((b) => b.onclick = () => {
      filtroC[b.dataset.f] = b.dataset.v;
      $pn.querySelectorAll(`[data-f="${b.dataset.f}"]`).forEach((x) => x.setAttribute("aria-pressed", x.dataset.v === b.dataset.v));
      pintarLista();
    });
  }

  async function tabCategorias() {
    const j = J(), $pn = j.$("#pn");
    const { data, error: e } = await j.sb.from("categorias").select("*").order("orden");
    if (e) { $pn.innerHTML = j.vacio(j.I.info, "No se pudo cargar", e.message); return; }
    const tarjeta = (c, nueva) => `<form class="tile panel-form" data-cat="${nueva ? "" : j.esc(c.id)}">
      <div class="fila-form">
        ${nueva ? campo("ID (sin espacios)", `<input class="entrada" name="id" placeholder="ej: musar" required>`) : `<b class="cat-id"><span class="punto-color" style="background:${j.esc(c.lomo)}"></span>${j.esc(c.id)}</b>`}
        ${campo("Color", `<input type="color" name="lomo" value="${j.esc(c.lomo || "#2F4A3B")}">`)}
        ${campo("Orden", `<input class="entrada" name="orden" type="number" value="${c.orden || 0}" style="width:80px">`)}
      </div>
      ${campo("En el lomo (hebreo)", `<input class="entrada" name="heb" dir="rtl" lang="he" value="${j.esc(c.heb || "")}">`)}
      <div class="tri">${IDIOMAS.map(([l, n]) => `<label class="tri-item"><small>${n}</small><input class="entrada" name="n-${l}" ${l === "he" ? 'dir="rtl"' : ""} value="${j.esc((c.nombre || {})[l] || "")}"></label>`).join("")}</div>
      <div class="hoja-botones">${nueva ? "" : `<button type="button" class="btn" data-borrar-cat="${j.esc(c.id)}">${j.I.basura}Borrar</button>`}<button class="btn pri">${nueva ? "Crear categoría" : "Guardar"}</button></div>
    </form>`;
    $pn.innerHTML = `<div style="display:grid;gap:12px">${data.map((c) => tarjeta(c)).join("")}<h3 class="panel-sub">Nueva categoría</h3>${tarjeta({}, true)}</div>`;
    $pn.querySelectorAll("form[data-cat]").forEach((f) => f.onsubmit = async (ev) => {
      ev.preventDefault();
      const fd = new FormData(f), id = f.dataset.cat || slug(fd.get("id"));
      if (!id) { j.aviso("Falta el ID"); return; }
      const fila = { id, heb: fd.get("heb") || "", lomo: fd.get("lomo"), orden: +fd.get("orden") || 0, nombre: {} };
      IDIOMAS.forEach(([l]) => { const v = (fd.get("n-" + l) || "").trim(); if (v) fila.nombre[l] = v; });
      const r = f.dataset.cat ? await j.sb.from("categorias").update(fila).eq("id", id) : await j.sb.from("categorias").insert(fila);
      if (r.error) return error(r.error);
      j.aviso("Guardado"); j.recargarCatalogo(); if (!f.dataset.cat) tabCategorias();
    });
    $pn.querySelectorAll("[data-borrar-cat]").forEach((b) => b.onclick = () => confirmar(`¿Borrar la categoría «${b.dataset.borrarCat}»?`, "Solo se puede si no tiene obras.", async () => {
      const r = await j.sb.from("categorias").delete().eq("id", b.dataset.borrarCat);
      if (r.error) return j.aviso("No se puede: todavía tiene obras");
      j.aviso("Borrada"); j.recargarCatalogo(); tabCategorias();
    }));
  }

  let filtroR = "nuevo";
  async function tabReportes() {
    const j = J(), $pn = j.$("#pn");
    let qy = j.sb.from("reportes").select("*").order("creado", { ascending: false }).limit(200);
    if (filtroR) qy = qy.eq("estado", filtroR);
    const { data, error: e } = await qy;
    if (e) { $pn.innerHTML = j.vacio(j.I.info, "No se pudo cargar", e.message); return; }
    const EST = [["nuevo", "Nuevos"], ["aceptado", "Aceptados"], ["corregido", "Corregidos"], ["rechazado", "Rechazados"], ["", "Todos"]];
    $pn.innerHTML = `<div class="chips pn-chips">${EST.map(([v, t]) => `<button class="chip" data-fr="${v}" aria-pressed="${filtroR === v}">${t}</button>`).join("")}</div>
      ${data.length ? `<div class="pn-reportes">${data.map((r) => `<div class="tile pn-rep pn-rep-${j.esc(r.estado)}">
        <div class="resultado-ref"><b>${j.esc(r.ref)}</b><span>${new Date(r.creado).toLocaleString("es")}</span></div>
        <p class="pn-rep-txt">${j.esc(r.texto)}</p>
        <div class="pn-rep-pie">
          <select class="entrada" data-rep="${r.id}">${["nuevo", "aceptado", "rechazado", "corregido"].map((s) => `<option ${s === r.estado ? "selected" : ""} value="${s}">${s[0].toUpperCase() + s.slice(1)}</option>`).join("")}</select>
          <a class="btn" href="#/leer/${j.esc(r.obra)}/${j.esc(r.seccion)}?s=${encodeURIComponent(r.ref)}">Ver</a>
          <a class="btn pri" href="#/panel/seccion/${j.esc(r.obra)}/${j.esc(r.seccion)}?s=${encodeURIComponent(r.ref)}">${ic("nikud")}Corregir</a>
        </div></div>`).join("")}</div>` : j.vacio(j.I.reportar, filtroR === "nuevo" ? "No hay reportes nuevos" : "Sin reportes", "Cuando alguien reporte un error en un texto, aparece acá.")}`;
    $pn.querySelectorAll("[data-fr]").forEach((b) => b.onclick = () => { filtroR = b.dataset.fr; tabReportes(); });
    $pn.querySelectorAll("[data-rep]").forEach((s) => s.onchange = async () => {
      const r = await j.sb.from("reportes").update({ estado: s.value }).eq("id", +s.dataset.rep);
      if (r.error) return error(r.error);
      j.aviso("Actualizado"); s.closest(".pn-rep").className = "tile pn-rep pn-rep-" + s.value;
    });
  }

  /* ---------- Mails: quiénes se anotaron para recibir la parashá ---------- */
  let filtroM = "activos";
  async function tabCorreo() {
    const j = J(), $pn = j.$("#pn"), filas = [];
    for (let i = 0; ; i += 1000) {   // la base devuelve de a mil
      const { data, error: e } = await j.sb.from("correo_suscriptores").select("id, email, idioma, origen, creado, baja").order("id", { ascending: false }).range(i, i + 999);
      if (e) { $pn.innerHTML = j.vacio(j.I.info, "No se pudo cargar", e.message); return; }
      filas.push(...data); if (data.length < 1000) break;
    }
    if (pestana !== "correo" || !$pn.isConnected) return;
    const activos = filas.filter((f) => !f.baja), bajas = filas.filter((f) => f.baja), sem = activos.filter((f) => Date.now() - new Date(f.creado) < 7 * 864e5).length;
    const ver = filtroM === "bajas" ? bajas : activos, LEN = { es: "Español", en: "Inglés", he: "Hebreo" }, ORI = { cartel: "Cartel", ajustes: "Ajustes" };
    $pn.innerHTML = `<div class="pn-mails-n">${[[activos.length, "Anotados"], [sem, "Últimos 7 días"], [bajas.length, "Bajas"]].map(([n, x]) => `<div class="tile"><b>${fmt(n)}</b><span>${x}</span></div>`).join("")}</div>
      <div class="chips pn-chips">${[["activos", "Anotados"], ["bajas", "Se dieron de baja"]].map(([v, x]) => `<button class="chip" data-fm="${v}" aria-pressed="${filtroM === v}">${x}</button>`).join("")}</div>
      ${ver.length ? `${filtroM === "activos" ? `<button class="btn" id="m-copiar" style="margin-bottom:12px">Copiar los ${fmt(activos.length)} mails</button>` : ""}
      <ul class="tile pn-mails">${ver.slice(0, 500).map((f) => `<li><b dir="ltr">${j.esc(f.email)}</b><small>${new Date(f.baja || f.creado).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" })} · ${LEN[f.idioma] || j.esc(f.idioma)}${ORI[f.origen] ? " · " + ORI[f.origen] : ""}</small></li>`).join("")}</ul>${ver.length > 500 ? `<p class="h-nota">Se muestran los 500 más nuevos. «Copiar» los incluye a todos.</p>` : ""}`
      : j.vacio(j.I.info, filtroM === "bajas" ? "Nadie se dio de baja" : "Todavía no hay nadie anotado", filtroM === "bajas" ? "" : "Cuando alguien deje su mail en el cartel o en Ajustes, aparece acá.")}`;
    $pn.querySelectorAll("[data-fm]").forEach((b) => b.onclick = () => { filtroM = b.dataset.fm; tabCorreo(); });
    const c = document.getElementById("m-copiar"); if (c) c.onclick = async () => { try { await navigator.clipboard.writeText(activos.map((f) => f.email).join("\n")); j.aviso("Mails copiados"); } catch (x) { j.aviso("No se pudo copiar"); } };
  }

  function confirmar(titulo, texto, si) {
    const j = J();
    j.abrirHoja(`<h2>${j.esc(titulo)}</h2><p>${j.esc(texto)}</p>
      <div class="hoja-botones"><button class="btn" id="c-no">Cancelar</button><button class="btn pri" id="c-si" style="background:var(--rojo)">Borrar</button></div>`, () => {
      j.$("#c-no").onclick = j.cerrarHoja;
      j.$("#c-si").onclick = () => { j.cerrarHoja(); si(); };
    });
  }

  /* ---------- Obra ---------- */
  async function editarObra(id) {
    const j = J(), nueva = id === "nueva";
    j.barra({ titulo: nueva ? "Nueva obra" : "Editar obra", atras: "#/panel" });
    j.pintar(`<p class="contador">Cargando…</p>`);
    const [rc, ro] = await Promise.all([
      j.sb.from("categorias").select("id, nombre").order("orden"),
      nueva ? Promise.resolve({ data: null }) : j.sb.from("obras").select("*, secciones(*)").eq("id", id).maybeSingle()
    ]);
    const o = ro.data || { titulo: {}, autor: {}, estado: "borrador", idioma_original: "he", orden: 0, secciones: [] };
    if (!nueva && !ro.data) { j.pintar(j.vacio(j.I.info, "No existe esa obra")); return; }
    const secs = (o.secciones || []).sort((a, b) => a.orden - b.orden);
    j.pintar(`
      <form class="tile panel-form" id="f-obra">
        ${triple("o-titulo", "Título", o.titulo)}
        ${nueva ? campo("ID para la dirección web (se completa solo)", `<input class="entrada" id="o-id" placeholder="ej: shulchan-aruch-yore-dea">`) : `<p class="dato">ID: <b>${j.esc(o.id)}</b></p>`}
        ${triple("o-autor", "Autor", o.autor)}
        <div class="fila-form">
          ${campo("Categoría", `<select class="entrada" id="o-cat">${(rc.data || []).map((c) => `<option value="${j.esc(c.id)}" ${c.id === o.categoria ? "selected" : ""}>${j.esc(c.nombre.es || c.id)}</option>`).join("")}</select>`)}
          ${campo("Idioma original", `<select class="entrada" id="o-idioma"><option value="he" ${o.idioma_original === "he" ? "selected" : ""}>Hebreo</option><option value="arc" ${o.idioma_original === "arc" ? "selected" : ""}>Arameo</option></select>`)}
        </div>
        <div class="fila-form">
          ${campo("Estado", selectEstado("o-estado", o.estado))}
          ${campo("Orden", `<input class="entrada" id="o-orden" type="number" value="${o.orden || 0}" style="width:90px">`)}
        </div>
        <label class="check"><input type="checkbox" id="o-ejemplo" ${o.ejemplo ? "checked" : ""}> Marcar como «Ejemplo»</label>
        <div class="hoja-botones">${nueva ? "" : `<button type="button" class="btn" id="o-borrar">${j.I.basura}Borrar obra</button>`}<button class="btn pri">${nueva ? "Crear obra" : "Guardar"}</button></div>
      </form>
      ${nueva ? "" : `<section class="sec">
        <div class="sec-cab"><h2>Secciones</h2></div>
        ${secs.length ? `<ul class="lista pn-secs">${secs.map((s, k) => `<li class="pn-sec"><a class="fila" href="#/panel/seccion/${j.esc(o.id)}/${j.esc(s.id)}">
          <span class="pn-sec-n">${k + 1}</span><span class="fila-txt"><b>${j.esc(s.titulo.es || s.titulo.he || s.id)}</b><small><span lang="he" dir="rtl">${j.esc(s.titulo.he || "")}</span> · ${j.esc(s.id)}</small></span>${sello(s.estado)}</a>
          <span class="mover"><button class="btn-ic" data-msec="-1" data-k="${k}" aria-label="Subir" ${k ? "" : "disabled"}>↑</button><button class="btn-ic" data-msec="1" data-k="${k}" aria-label="Bajar" ${k < secs.length - 1 ? "" : "disabled"}>↓</button></span></li>`).join("")}</ul>` : ""}
        <details class="tile pn-varias" style="margin-top:12px"><summary><b>Crear varias secciones de una vez</b><small>Ej.: capítulos 1 a 50</small></summary>
          <div class="panel-form" style="margin-top:12px">
            <div class="fila-form">${campo("Desde", `<input class="entrada" id="v-desde" type="number" min="1" value="${secs.length + 1}" style="width:90px">`)}${campo("Hasta", `<input class="entrada" id="v-hasta" type="number" min="1" value="${secs.length + 10}" style="width:90px">`)}</div>
            <div class="fila-form">${campo("Nombre en español", `<input class="entrada" id="v-es" value="Capítulo">`)}${campo("En inglés", `<input class="entrada" id="v-en" value="Chapter">`)}${campo("En hebreo", `<input class="entrada" id="v-he" dir="rtl" lang="he" value="פרק">`)}</div>
            <button type="button" class="btn pri" id="v-crear">${j.I.mas}Crear</button>
          </div></details>
        <form class="tile panel-form" id="f-nueva-sec" style="margin-top:12px">
          <h3 class="panel-sub" style="margin:0">Nueva sección</h3>
          ${triple("s-titulo", "Título (ej: Capítulo 1 / Chapter 1 / פרק א)", {})}
          ${campo("ID (número o texto corto)", `<input class="entrada" id="s-id" value="${secs.length + 1}" style="width:120px">`)}
          <button class="btn pri">${j.I.mas}Agregar sección</button>
        </form>
      </section>`}`);
    if (nueva) {
      const $t = j.$("#o-titulo-es"), $en = j.$("#o-titulo-en"), $id = j.$("#o-id");
      const auto = () => { if (!$id.dataset.tocado) $id.value = slug($t.value || $en.value); };
      $t.oninput = auto; $en.oninput = auto; $id.oninput = () => { $id.dataset.tocado = "1"; };
    }
    j.$("#f-obra").onsubmit = async (ev) => {
      ev.preventDefault();
      const fila = {
        titulo: leerTriple("o-titulo"), autor: leerTriple("o-autor"), categoria: val("o-cat"), idioma_original: val("o-idioma"),
        estado: val("o-estado"), orden: +val("o-orden") || 0, ejemplo: j.$("#o-ejemplo").checked, actualizado: new Date().toISOString()
      };
      if (!fila.titulo.es && !fila.titulo.he) { j.aviso("Poné al menos un título"); return; }
      let r;
      if (nueva) {
        fila.id = slug(val("o-id") || fila.titulo.es || fila.titulo.en);
        if (!fila.id) { j.aviso("Falta el ID"); return; }
        r = await j.sb.from("obras").insert(fila);
      } else r = await j.sb.from("obras").update(fila).eq("id", o.id);
      if (r.error) return error(r.error);
      j.aviso("Guardado"); j.recargarCatalogo();
      if (nueva) location.hash = "#/panel/obra/" + fila.id;
    };
    if (!nueva) {
      j.$("#o-borrar").onclick = () => confirmar(`¿Borrar «${o.titulo.es || o.id}»?`, "Se borran también todas sus secciones y textos. No se puede deshacer.", async () => {
        const r = await j.sb.from("obras").delete().eq("id", o.id);
        if (r.error) return error(r.error);
        j.aviso("Obra borrada"); j.recargarCatalogo(); location.hash = "#/panel";
      });
      document.querySelectorAll("[data-msec]").forEach((b) => b.onclick = async () => {
        const k = +b.dataset.k, d = +b.dataset.msec, a = secs[k], c = secs[k + d]; if (!a || !c) return;
        b.disabled = true;
        const r1 = await j.sb.from("secciones").update({ orden: c.orden }).eq("obra_id", o.id).eq("id", a.id);
        const r2 = await j.sb.from("secciones").update({ orden: a.orden }).eq("obra_id", o.id).eq("id", c.id);
        if (r1.error || r2.error) return error(r1.error || r2.error);
        j.recargarCatalogo(); editarObra(o.id);
      });
      j.$("#v-crear").onclick = async () => {
        const desde = +val("v-desde"), hasta = +val("v-hasta");
        if (!desde || !hasta || hasta < desde || hasta - desde > 500) { j.aviso("Revisá los números (máximo 500 de una vez)"); return; }
        const usados = new Set(secs.map((x) => x.id)), filas = [];
        for (let n = desde; n <= hasta; n++) {
          if (usados.has(String(n))) continue;
          const t = {}; if (val("v-es")) t.es = `${val("v-es")} ${n}`; if (val("v-en")) t.en = `${val("v-en")} ${n}`; if (val("v-he")) t.he = `${val("v-he")} ${j.gem(n)}`;
          filas.push({ obra_id: o.id, id: String(n), titulo: t, orden: secs.length + filas.length + 1 });
        }
        if (!filas.length) { j.aviso("Esas secciones ya existen"); return; }
        const r = await j.sb.from("secciones").insert(filas);
        if (r.error) return error(r.error);
        j.aviso(`${filas.length} secciones creadas`); j.recargarCatalogo(); editarObra(o.id);
      };
      j.$("#f-nueva-sec").onsubmit = async (ev) => {
        ev.preventDefault();
        const sid = slug(val("s-id"));
        if (!sid) { j.aviso("Falta el ID de la sección"); return; }
        const r = await j.sb.from("secciones").insert({ obra_id: o.id, id: sid, titulo: leerTriple("s-titulo"), orden: secs.length + 1 });
        if (r.error) return error(r.error);
        location.hash = `#/panel/seccion/${o.id}/${sid}`;
      };
    }
  }

  /* ---------- Sección y sus textos ---------- */
  let segs = [], borrados = [], ctx = null, sucio = false, tBorrador = 0, verFaltan = false, buscarSeg = "";
  const claveBorrador = () => `jabruta.panel.borrador.${ctx.obraId}.${ctx.secId}`;
  // Cambios sin guardar: aviso arriba, copia local por si se cierra la pestaña y advertencia al salir
  function marcarSucio() {
    if (!ctx) return;
    sucio = true; const $p = document.getElementById("pn-sucio"); if ($p) $p.hidden = false;
    clearTimeout(tBorrador);
    tBorrador = setTimeout(() => { try { leerSegs(); localStorage.setItem(claveBorrador(), JSON.stringify({ at: Date.now(), segs, borrados, titulo: leerTriple("sec-titulo") })); } catch (e) { /* sin lugar */ } }, 800);
  }
  function limpiarSucio() { sucio = false; clearTimeout(tBorrador); try { localStorage.removeItem(claveBorrador()); } catch (e) { /* nada */ } const $p = document.getElementById("pn-sucio"); if ($p) $p.hidden = true; }
  addEventListener("beforeunload", (e) => { if (sucio && location.hash.startsWith("#/panel/seccion/")) { e.preventDefault(); e.returnValue = ""; } });
  addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s" && location.hash.startsWith("#/panel/seccion/") && document.getElementById("b-guardar")) { e.preventDefault(); guardarTodo(); }
  });

  async function editarSeccion(obraId, secId) {
    const j = J();
    j.barra({ titulo: "Editar sección", atras: "#/panel/obra/" + obraId });
    j.pintar(`<p class="contador">Cargando…</p>`);
    const [rs, rg] = await Promise.all([
      j.sb.from("secciones").select("*").eq("obra_id", obraId).eq("id", secId).maybeSingle(),
      j.sb.from("segmentos").select("*").eq("obra_id", obraId).eq("seccion_id", secId).order("orden")
    ]);
    if (!rs.data) { j.pintar(j.vacio(j.I.info, "No existe esa sección")); return; }
    ctx = { obraId, secId, s: rs.data };
    segs = (rg.data || []).map((g) => Object.assign({}, g));
    borrados = []; sucio = false; buscarSeg = ""; verFaltan = false;
    let borrador = null; try { borrador = JSON.parse(localStorage.getItem(claveBorrador()) || "null"); } catch (e) { /* nada */ }
    const ref = new URLSearchParams(location.hash.split("?")[1] || "").get("s");
    const iRef = ref ? segs.findIndex((g) => g.ref === ref) : -1;
    pintarSeccion(iRef >= 0 ? iRef : undefined);
    if (iRef >= 0) {
      const det = document.querySelector(`#segs details[data-i="${iRef}"]`);
      if (det) { det.classList.add("pn-destacado"); setTimeout(() => det.scrollIntoView({ block: "center" }), 60); }
    }
    if (borrador && borrador.segs) {
      const $b = document.getElementById("pn-recuperar"); if (!$b) return;
      $b.hidden = false;
      $b.querySelector("small").textContent = `Del ${new Date(borrador.at).toLocaleString("es")}`;
      $b.querySelector("[data-rec='si']").onclick = () => { segs = borrador.segs; borrados = borrador.borrados || []; if (borrador.titulo) ctx.s.titulo = borrador.titulo; pintarSeccion(); marcarSucio(); j.aviso("Cambios recuperados · tocá «Guardar todo»"); };
      $b.querySelector("[data-rec='no']").onclick = () => { limpiarSucio(); $b.hidden = true; };
    }
  }

  function pintarSeccion(abrir) {
    const j = J(), s = ctx.s;
    const abiertos = new Set([...document.querySelectorAll("#segs details.seg-ed[open]")].map((d) => +d.dataset.i));
    if (abrir != null) abiertos.add(abrir);
    j.pintar(`
      <form class="tile panel-form" id="f-sec">
        ${triple("sec-titulo", "Título de la sección", s.titulo)}
        <div class="fila-form">
          ${campo("Estado", selectEstado("sec-estado", s.estado))}
          ${campo("Orden", `<input class="entrada" id="sec-orden" type="number" value="${s.orden || 0}" style="width:90px">`)}
        </div>
        <div class="hoja-botones"><button type="button" class="btn" id="sec-borrar">${j.I.basura}Borrar sección</button><a class="btn" href="#/leer/${j.esc(ctx.obraId)}/${j.esc(ctx.secId)}">Ver</a></div>
      </form>
      <div class="pn-aviso" id="pn-recuperar" hidden><span><b>Hay cambios que no se guardaron</b><small></small></span><button class="btn" data-rec="no">Descartar</button><button class="btn pri" data-rec="si">Recuperar</button></div>
      <div class="sec-cab" style="margin-top:26px"><h2>Textos (${segs.length})</h2>
        <span class="pn-cuenta">${(() => { const c = segs.filter((g) => (g.traduccion || {}).es).length; return `${c}/${segs.length} en español`; })()}</span></div>
      <div class="pn-herr">
        <label class="pn-busca">${j.I.buscar}<input class="entrada" id="sg-q" placeholder="Buscar en los textos…" value="${j.esc(buscarSeg)}" autocomplete="off"></label>
        <button class="chip" id="sg-faltan" aria-pressed="${verFaltan}">Solo sin español</button>
        <button class="btn" id="b-reemplazar">Buscar y reemplazar</button>
        <button class="btn" id="b-importar">Importar</button>
        <button class="btn" id="b-exportar">Exportar</button>
      </div>
      <div id="segs" style="display:grid;gap:10px">${segs.map(tarjetaSeg).join("")}</div>
      <button class="btn" id="b-agregar" style="width:100%;margin-top:12px">${j.I.mas}Agregar seif</button>
      <div class="guardar-fijo"><span class="pn-sucio" id="pn-sucio" ${sucio ? "" : "hidden"}>Cambios sin guardar</span><button class="btn pri" id="b-guardar">Guardar todo <kbd>⌘S</kbd></button></div>`);
    const filtrar = () => {
      const q = buscarSeg.trim().toLowerCase(), qn = q.replace(/[\u0591-\u05C7]/g, "");
      document.querySelectorAll("#segs details.seg-ed").forEach((d) => {
        const g = segs[+d.dataset.i] || {};
        const txt = [g.num, g.nikud, g.original, ...Object.values(g.traduccion || {}), ...Object.values(g.explicacion || {})].join(" ").toLowerCase().replace(/[\u0591-\u05C7]/g, "");
        d.hidden = (verFaltan && (g.traduccion || {}).es) || (qn && !txt.includes(qn));
      });
    };
    filtrar();
    j.$("#sg-q").oninput = (ev) => { leerSegs(); buscarSeg = ev.target.value; filtrar(); };
    j.$("#sg-faltan").onclick = (ev) => { leerSegs(); verFaltan = !verFaltan; ev.currentTarget.setAttribute("aria-pressed", verFaltan); filtrar(); };
    j.$("#b-reemplazar").onclick = reemplazar;
    j.$("#b-exportar").onclick = exportar;
    document.querySelectorAll("#segs, #f-sec").forEach((x) => x.addEventListener("input", marcarSucio));
    document.querySelectorAll("[data-duplicar]").forEach((b) => b.onclick = (e) => {
      e.preventDefault(); leerSegs(); const i = +b.dataset.duplicar, g = segs[i];
      const copia = JSON.parse(JSON.stringify(g)); delete copia.id; delete copia.ref;
      segs.splice(i + 1, 0, copia); pintarSeccion(i + 1); marcarSucio();
    });
    document.querySelectorAll("[data-insertar]").forEach((b) => b.onclick = (e) => {
      e.preventDefault(); leerSegs(); const i = +b.dataset.insertar;
      segs.splice(i + 1, 0, { num: "", nikud: "", original: "", traduccion: {}, explicacion: {} }); pintarSeccion(i + 1); marcarSucio();
      const d = document.querySelector(`#segs details[data-i="${i + 1}"]`); if (d) d.scrollIntoView({ block: "center" });
    });
    j.$("#b-agregar").onclick = () => { leerSegs(); segs.push({ num: "", nikud: "", original: "", traduccion: {}, explicacion: {} }); pintarSeccion(); marcarSucio(); abrirUltimo(); };
    j.$("#b-guardar").onclick = guardarTodo;
    j.$("#b-importar").onclick = importar;
    j.$("#f-sec").onsubmit = (e) => { e.preventDefault(); guardarTodo(); };
    j.$("#sec-borrar").onclick = () => confirmar("¿Borrar esta sección?", "Se borran también todos sus textos. No se puede deshacer.", async () => {
      const r = await j.sb.from("secciones").delete().eq("obra_id", ctx.obraId).eq("id", ctx.secId);
      if (r.error) return error(r.error);
      j.aviso("Sección borrada"); j.recargarCatalogo(); location.hash = "#/panel/obra/" + ctx.obraId;
    });
    document.querySelectorAll("#segs details.seg-ed").forEach((d) => { if (abiertos.has(+d.dataset.i)) d.open = true; });
    document.querySelectorAll("[data-agregar-frase]").forEach((b) => b.onclick = () => {
      leerSegs(); const i = +b.dataset.agregarFrase;
      (segs[i].frases = segs[i].frases || []).push({ he: "", tr: {} }); pintarSeccion(i);
    });
    document.querySelectorAll("[data-quitar-frase]").forEach((b) => b.onclick = () => {
      leerSegs(); const [i, k] = b.dataset.quitarFrase.split(":").map(Number);
      segs[i].frases.splice(k, 1); pintarSeccion(i);
    });
    document.querySelectorAll("[data-dividir]").forEach((b) => b.onclick = () => {
      leerSegs(); const i = +b.dataset.dividir, g = segs[i];
      const partes = (g.nikud || g.original || "").split(/(?<=[,.:;׃])\s+/).map((x) => x.trim()).filter(Boolean);
      if (!partes.length) { j.aviso("Primero escribí el texto en hebreo"); return; }
      g.frases = partes.map((he, k) => ({ he, tr: (g.frases && g.frases[k] && g.frases[k].tr) || {} }));
      pintarSeccion(i); j.aviso(`${partes.length} frases: completá las traducciones`);
    });
    document.querySelectorAll("[data-mover]").forEach((b) => b.onclick = (e) => {
      e.preventDefault(); leerSegs();
      const i = +b.dataset.i, d = +b.dataset.mover, k = i + d;
      if (k < 0 || k >= segs.length) return;
      [segs[i], segs[k]] = [segs[k], segs[i]]; pintarSeccion(); marcarSucio();
      const det = document.querySelectorAll("#segs details")[k]; if (det) { det.open = true; det.scrollIntoView({ block: "center" }); }
    });
    document.querySelectorAll("[data-quitar]").forEach((b) => b.onclick = (e) => {
      e.preventDefault(); leerSegs();
      const g = segs.splice(+b.dataset.quitar, 1)[0];
      if (g && g.id) borrados.push(g.id);
      pintarSeccion(); marcarSucio();
    });
  }
  function abrirUltimo() { const d = document.querySelectorAll("#segs details"); const u = d[d.length - 1]; if (u) { u.open = true; u.scrollIntoView({ block: "center" }); } }

  function tarjetaSeg(g, i) {
    const j = J(), e = j.esc;
    const resumen = (g.nikud || g.original || "").replace(/[֑-ׇ]/g, "").slice(0, 60);
    const area = (k, etq, v, rtl, filas = 3) => `<label class="campo"><span>${etq}</span><textarea class="entrada" data-k="${k}" rows="${filas}" ${rtl ? 'dir="rtl" lang="he"' : ""}>${e(v || "")}</textarea></label>`;
    return `<details class="tile seg-ed" data-i="${i}">
      <summary><span class="seif-num" lang="he">${e(g.num || "·")}</span><span class="seg-resumen"><span lang="he" dir="rtl">${e(resumen) || "<i>(vacío)</i>"}</span>${(g.traduccion || {}).es ? `<small>${e(String(g.traduccion.es).slice(0, 80))}</small>` : ""}</span>
        <span class="pn-tags">${["es", "en"].map((l) => `<i class="pn-tag ${(g.traduccion || {})[l] ? "si" : "no"}">${l.toUpperCase()}</i>`).join("")}${Object.keys(g.explicacion || {}).length ? '<i class="pn-tag si">EXP</i>' : ""}</span></summary>
      <div class="panel-form" style="margin-top:12px">
        <div class="fila-form">
          ${campo("Número (ej: א)", `<input class="entrada" data-k="num" value="${e(g.num || "")}" dir="rtl" style="width:100px">`)}
          <div class="mover"><button class="btn-ic" data-insertar="${i}" aria-label="Insertar seif abajo" title="Insertar abajo">＋</button><button class="btn-ic" data-duplicar="${i}" aria-label="Duplicar" title="Duplicar">⧉</button><button class="btn-ic" data-mover="-1" data-i="${i}" aria-label="Subir">↑</button><button class="btn-ic" data-mover="1" data-i="${i}" aria-label="Bajar">↓</button><button class="btn-ic" data-quitar="${i}" aria-label="Quitar" style="color:var(--rojo)">${j.I.basura}</button></div>
        </div>
        ${area("nikud", "Texto con nikud", g.nikud, true, 4)}
        ${area("original", "Texto sin nikud (opcional: si queda vacío se genera solo)", g.original, true, 3)}
        ${IDIOMAS.map(([l, n]) => area("tr-" + l, `Traducción ${n}${l === "he" ? " (solo si el original no es hebreo, ej. Guemará)" : ""}`, (g.traduccion || {})[l], l === "he")).join("")}
        ${IDIOMAS.map(([l, n]) => area("ex-" + l, `Explicación ${n}`, (g.explicacion || {})[l], l === "he", 4)).join("")}
        <div class="campo frases-ed">
          <span>Frase por frase (opcional): cada frase en hebreo con su traducción. La explicación de una frase aparece después de ella.</span>
          ${(g.frases || []).map((f, k) => `<div class="frase-row" data-f="${k}">
            <div class="frase-cab"><b>Frase ${k + 1}</b><button type="button" class="btn-ic" data-quitar-frase="${i}:${k}" aria-label="Quitar frase" style="color:var(--rojo)">${j.I.basura}</button></div>
            <textarea class="entrada" data-fk="he" rows="2" dir="rtl" lang="he" placeholder="Frase en hebreo">${e(f.he || "")}</textarea>
            <input class="entrada" data-fk="es" placeholder="Traducción ES" value="${e((f.tr || {}).es || "")}">
            <input class="entrada" data-fk="en" placeholder="Traducción EN" value="${e((f.tr || {}).en || "")}">
            <details ${f.ex ? "open" : ""}><summary>Explicación después de esta frase</summary>
              <div class="tri" style="margin-top:8px">${IDIOMAS.map(([l, n]) => `<label class="tri-item"><small>${n}</small><textarea class="entrada" data-fk="ex-${l}" rows="2" ${l === "he" ? 'dir="rtl"' : ""}>${e((f.ex || {})[l] || "")}</textarea></label>`).join("")}</div>
            </details>
          </div>`).join("")}
          <div class="fila-form">
            <button type="button" class="btn" data-agregar-frase="${i}" style="height:40px">${j.I.mas}Frase</button>
            <button type="button" class="btn" data-dividir="${i}" style="height:40px">Dividir el texto en frases</button>
          </div>
        </div>
      </div>
    </details>`;
  }

  function leerSegs() {
    document.querySelectorAll("#segs .seg-ed").forEach((d) => {
      const g = segs[+d.dataset.i]; if (!g) return;
      const q = (k) => { const el = d.querySelector(`[data-k="${k}"]`); return el ? el.value.trim() : ""; };
      g.num = q("num"); g.nikud = q("nikud"); g.original = q("original");
      g.traduccion = {}; g.explicacion = {};
      IDIOMAS.forEach(([l]) => { const a = q("tr-" + l), b = q("ex-" + l); if (a) g.traduccion[l] = a; if (b) g.explicacion[l] = b; });
      g.frases = [...d.querySelectorAll(".frase-row")].map((row) => {
        const v = (k) => { const el = row.querySelector(`[data-fk="${k}"]`); return el ? el.value.trim() : ""; };
        const f = { he: v("he"), tr: {} };
        if (v("es")) f.tr.es = v("es"); if (v("en")) f.tr.en = v("en");
        const ex = {}; IDIOMAS.forEach(([l]) => { if (v("ex-" + l)) ex[l] = v("ex-" + l); });
        if (Object.keys(ex).length) f.ex = ex;
        return f;
      }).filter((f) => f.he || Object.keys(f.tr).length);
    });
  }

  async function guardarTodo() {
    const j = J(), $b = j.$("#b-guardar");
    leerSegs();
    $b.disabled = true; $b.textContent = "Guardando…";
    try {
      const rs = await j.sb.from("secciones").update({ titulo: leerTriple("sec-titulo"), estado: val("sec-estado"), orden: +val("sec-orden") || 0, actualizado: new Date().toISOString() })
        .eq("obra_id", ctx.obraId).eq("id", ctx.secId);
      if (rs.error) throw rs.error;
      if (borrados.length) { const r = await j.sb.from("segmentos").delete().in("id", borrados); if (r.error) throw r.error; borrados = []; }
      const usados = new Set(segs.filter((g) => g.ref).map((g) => g.ref));
      const nuevos = [];
      for (let i = 0; i < segs.length; i++) {
        const g = segs[i];
        const fila = { num: g.num, orden: i + 1, nikud: g.nikud, original: g.original, traduccion: g.traduccion, explicacion: g.explicacion, frases: g.frases || [] };
        if (g.id) {
          const r = await j.sb.from("segmentos").update(fila).eq("id", g.id);
          if (r.error) throw r.error;
        } else {
          let ref = `${ctx.obraId}.${ctx.secId}.${i + 1}`, n = 2;
          while (usados.has(ref)) ref = `${ctx.obraId}.${ctx.secId}.${i + 1}-${n++}`;
          usados.add(ref); g.ref = ref;
          nuevos.push(Object.assign({ obra_id: ctx.obraId, seccion_id: ctx.secId, ref }, fila));
        }
      }
      if (nuevos.length) {
        const r = await j.sb.from("segmentos").insert(nuevos).select("id, ref");
        if (r.error) throw r.error;
        r.data.forEach((x) => { const g = segs.find((y) => y.ref === x.ref); if (g) g.id = x.id; });
      }
      ctx.s.estado = val("sec-estado");
      limpiarSucio(); progreso = null;
      j.aviso("Guardado"); j.recargarCatalogo();
    } catch (e) { error(e); }
    $b.disabled = false; $b.textContent = "Guardar todo";
  }

  // Buscar y reemplazar en toda la sección (hebreo, traducciones y explicaciones)
  function reemplazar() {
    const j = J(); leerSegs();
    j.abrirHoja(`<h2>Buscar y reemplazar</h2><p>Se cambia en todos los textos de esta sección. Después revisá y tocá «Guardar todo».</p>
      <div class="panel-form">
        ${campo("Buscar", `<input class="entrada" id="rp-a" autocomplete="off">`)}
        ${campo("Reemplazar por", `<input class="entrada" id="rp-b" autocomplete="off">`)}
        <div class="fila-form">${[["he", "Hebreo"], ["es", "Español"], ["en", "Inglés"], ["ex", "Explicaciones"]].map(([k, n]) => `<label class="check"><input type="checkbox" data-rp="${k}" ${k === "es" ? "checked" : ""}> ${n}</label>`).join("")}</div>
        <p class="contador" id="rp-n"></p>
      </div>
      <div class="hoja-botones"><button class="btn" id="rp-no">Cancelar</button><button class="btn pri" id="rp-si">Reemplazar</button></div>`, () => {
      const donde = () => Object.fromEntries([...document.querySelectorAll("[data-rp]")].map((c) => [c.dataset.rp, c.checked]));
      const contar = (a, txt) => (a && txt ? String(txt).split(a).length - 1 : 0);
      const recorrer = (fn) => {
        const d = donde(); let n = 0;
        segs.forEach((g) => {
          if (d.he) { n += fn(g, "nikud"); n += fn(g, "original"); }
          ["es", "en"].forEach((l) => { if (d[l] && g.traduccion) n += fn(g.traduccion, l); });
          if (d.ex && g.explicacion) Object.keys(g.explicacion).forEach((l) => (n += fn(g.explicacion, l)));
        });
        return n;
      };
      const previa = () => { const a = val("rp-a"); j.$("#rp-n").textContent = a ? `${recorrer((o, k) => contar(a, o[k]))} coincidencias` : ""; };
      j.$("#rp-a").oninput = previa; document.querySelectorAll("[data-rp]").forEach((c) => (c.onchange = previa));
      j.$("#rp-no").onclick = j.cerrarHoja;
      j.$("#rp-si").onclick = () => {
        const a = val("rp-a"), b = j.$("#rp-b").value; if (!a) return;
        const n = recorrer((o, k) => { const c = contar(a, o[k]); if (c) o[k] = String(o[k]).split(a).join(b); return c; });
        j.cerrarHoja(); pintarSeccion(); if (n) marcarSucio();
        j.aviso(n ? `${n} cambios · revisá y guardá` : "No se encontró");
      };
    });
  }
  function exportar() {
    leerSegs();
    const datos = { titulo: leerTriple("sec-titulo"), segmentos: segs.map((g) => ({ num: g.num, nikud: g.nikud, original: g.original, traduccion: g.traduccion, explicacion: g.explicacion, frases: g.frases || [] })) };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" }));
    a.download = `${ctx.obraId}-${ctx.secId}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function importar() {
    const j = J();
    j.abrirHoja(`<h2>Importar JSON</h2>
      <p>Pegá el texto en formato JSON (el que te preparo yo). Acepta <code>{"segmentos": [...]}</code> o directamente la lista.</p>
      <textarea id="imp-txt" rows="8" dir="ltr" placeholder='{"segmentos":[{"num":"א","nikud":"...","traduccion":{"es":"..."},"explicacion":{"es":"..."}}]}'></textarea>
      <p class="error-login" id="imp-err"></p>
      <div class="hoja-botones"><button class="btn" id="imp-agregar">Agregar al final</button><button class="btn pri" id="imp-reemplazar">Reemplazar todo</button></div>`, () => {
      const hacer = (reemplazar) => {
        let lista;
        try {
          const d = JSON.parse(j.$("#imp-txt").value);
          lista = Array.isArray(d) ? d : d.segmentos;
          if (!Array.isArray(lista)) throw new Error("no hay lista de segmentos");
          if (!reemplazar && d.titulo && typeof d.titulo === "object") { /* se ignora el título al agregar */ }
          if (reemplazar && d.titulo && typeof d.titulo === "object") ctx.s.titulo = d.titulo;
        } catch (e) { j.$("#imp-err").textContent = "El JSON no es válido: " + e.message; return; }
        leerSegs();
        const conv = lista.map((g) => ({
          num: String(g.num || ""), nikud: String(g.nikud || g.texto || ""), original: String(g.original || ""),
          traduccion: g.traduccion || {}, explicacion: g.explicacion || {},
          frases: (Array.isArray(g.frases) ? g.frases : []).map((f) => {
            const tr = f.tr || {}; if (f.es) tr.es = f.es; if (f.en) tr.en = f.en;
            const r = { he: String(f.he || ""), tr };
            const ex = f.ex || f.explicacion; if (ex && typeof ex === "object") r.ex = ex;
            return r;
          })
        }));
        if (reemplazar) { segs.forEach((g) => { if (g.id) borrados.push(g.id); }); segs = conv; }
        else segs = segs.concat(conv);
        j.cerrarHoja(); pintarSeccion(); marcarSucio();
        j.aviso(`${conv.length} textos listos · tocá «Guardar todo»`);
      };
      j.$("#imp-agregar").onclick = () => hacer(false);
      j.$("#imp-reemplazar").onclick = () => hacer(true);
    });
  }

  window.Panel = { render };
})();
