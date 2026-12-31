// Jabruta · app (sin dependencias). Rutas con #/...
(function () {
  "use strict";

  /* =========================================================
     Almacenamiento local (después se sincroniza con Supabase)
     ========================================================= */
  const alm = {
    get(k, def) { try { const v = localStorage.getItem("jabruta." + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem("jabruta." + k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } }
  };
  const idiomaNavegador = () => {
    const l = (navigator.language || "es").slice(0, 2);
    return l === "he" || l === "iw" ? "he" : l === "en" ? "en" : "es";
  };
  const PREF_DEF = {
    idiomaApp: idiomaNavegador(), idiomaCapas: null, tema: "claro", tam: 23, interlinea: 1.9, letra: "frank",
    capas: { nikud: true, traduccion: true, explicacion: false },
    modoLectura: "frases", velocidad: 1, tono: 1, voces: {}, seguirTexto: true,
    lectura: "libro", papel: "crema"
  };
  let prefs = Object.assign({}, PREF_DEF, alm.get("prefs", {}));
  if (!prefs.idiomaCapas) prefs.idiomaCapas = prefs.idiomaApp;
  const guardarPrefs = () => { alm.set("prefs", prefs); aplicarPrefs(); };

  const datos = {
    fav: alm.get("favoritos", []),          // [{ref, obra, seccion, extracto, at}]
    notas: alm.get("notas", {}),            // {ref: {texto, obra, seccion, extracto, at}}
    cols: alm.get("colecciones", []),       // [{id, nombre, items: [{ref, obra, seccion, extracto}]}]
    hist: alm.get("historial", []),         // [{obra, seccion, pct, ref, at}]
    dias: alm.get("dias", []),              // ["2026-12-01", ...]
    busq: alm.get("busquedas", []),         // ["texto", ...]
    reportes: alm.get("reportes", []),      // pendientes de envío
    est: alm.get("estudiados", {})          // {ref: {obra, seccion, at}} párrafos marcados como estudiados
  };
  const persistir = (k) => {
    alm.set({ fav: "favoritos", notas: "notas", cols: "colecciones", hist: "historial", dias: "dias", busq: "busquedas", reportes: "reportes", est: "estudiados" }[k], datos[k]);
    if (["fav", "notas", "cols", "hist", "dias"].includes(k)) programarSubida();
  };

  /* =========================================================
     Cuenta (Supabase): login y sincronización
     ========================================================= */
  const SB_URL = "https://duqpkochtwukcktfbadv.supabase.co";
  const SB_KEY = "sb_publishable_zbBbEDx3RUFBwWFHXMRf6w_hB-mG0KI"; // clave pública (segura en el navegador; la protección está en RLS)
  const fetchConTiempo = (url, op = {}) => {
    const u = String((url && url.url) || url), ms = /\/functions\/v1\//.test(u) ? 60000 : /\/auth\/v1\//.test(u) ? 20000 : 12000;
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
    if (op.signal) { if (op.signal.aborted) ac.abort(); else op.signal.addEventListener("abort", () => ac.abort(), { once: true }); }
    return fetch(url, Object.assign({}, op, { signal: ac.signal })).finally(() => clearTimeout(t));
  };
  const sb = window.supabase ? window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }, global: { fetch: fetchConTiempo } }) : null;
  const sesionCta = { usuario: null, nombre: "", estado: "" }; // estado: "", "sync", "ok", "offline"
  let subidaTimer = null;

  /* ---------- Catálogo desde Supabase (con copia local para usar sin conexión) ---------- */
  const mapObra = (o) => ({
    id: o.id, categoria: o.categoria, comenta: o.comenta || (["shaj-yore-dea", "taz-yore-dea"].includes(o.id) ? "shulchan-aruj-yore-dea" : null), etiqueta: o.etiqueta || null, titulo: o.titulo || {}, autor: o.autor || {}, idiomaOriginal: o.idioma_original, ejemplo: o.ejemplo,
    secciones: (o.secciones || []).filter((x) => !x.estado || x.estado === "publicado").sort((a, b) => (a.orden || 0) - (b.orden || 0)).map((x) => ({ id: x.id, titulo: x.titulo || {} }))
  });
  function aplicarCatalogo(c) {
    if (!c) return;
    if (c.categorias && c.categorias.length) window.CATEGORIAS = c.categorias;
    const esCom = (o) => !!o.comenta || ["shaj-yore-dea", "taz-yore-dea"].includes(o.id);
    window.OBRAS = (c.obras || []).filter((o) => !esCom(o));
    window.COMENTARIOS = (c.obras || []).filter(esCom);
    if (window.SIDUR_LIBRO && !window.OBRAS.some((o) => o.id === "libro-sidur")) window.OBRAS.push({
      id: "libro-sidur", categoria: "tefila", idiomaOriginal: "he", titulo: { es: "Sidur completo, para estudiar", en: "Complete Siddur for study", he: "סידור · לעיון" },
      autor: { es: "Nusaj del Arizal (Jabad)", en: "Nusach Ari (Chabad)", he: "נוסח האריז״ל" }, secciones: window.SIDUR_LIBRO });
    // Los comentarios usan los títulos de sección de su obra base
    window.COMENTARIOS.forEach((cm) => {
      const b = window.OBRAS.find((o) => o.id === cm.comenta); if (!b) return;
      const t = {}; b.secciones.forEach((x) => { t[x.id] = x.titulo; });
      cm.secciones.forEach((x) => { if (!x.titulo || !Object.keys(x.titulo).length) x.titulo = t[x.id] || {}; });
    });
    aplicarTitulosEs();
    indice = null;
  }
  // Títulos en español de los libros que en la base los tienen en inglés (data/titulos_es.json)
  let titulosEs = null;
  function aplicarTitulosEs() {
    if (!titulosEs) return;
    (window.OBRAS || []).forEach((o) => {
      const t = titulosEs[o.id]; if (!t) return;
      (o.secciones || []).forEach((x) => { if (t[x.id]) x.titulo.es = t[x.id]; });
    });
  }
  // El catálogo completo pesa casi 2 MB: se baja sólo cuando cambió (la base lleva un número de versión)
  // y se guarda en IndexedDB, que se lee sin trabar la pantalla.
  const CAT_IDB = "catalogo:v1";
  let catVer = alm.get("catalogoVer", null), catFecha = alm.get("catalogoFecha", 0), catCargado = false, catBajando = null;
  function recargarCatalogo(forzar) {
    if (catBajando) return catBajando;
    catBajando = bajarCatalogo(forzar).finally(() => { catBajando = null; });
    return catBajando;
  }
  async function bajarCatalogo(forzar) {
    if (!sb || navigator.onLine === false) return false;
    try {
      let ver = null;
      try { const r = await sb.rpc("catalogo_version"); if (!r.error && r.data != null) ver = String(r.data); } catch (e) { ver = null; }
      if (!forzar && catCargado) {
        if (ver != null && ver === catVer) return false;
        if (ver == null && Date.now() - catFecha < 6 * 3600e3) return false; // sin versión: como mucho cada 6 horas
      }
      const [r1, r2] = await Promise.all([
        sb.from("categorias").select("id, heb, lomo, nombre, orden").order("orden"),
        sb.rpc("catalogo")
      ]);
      if (r1.error || r2.error) return false;
      const c = { categorias: r1.data, obras: (r2.data || []).map(mapObra).filter((o) => o.secciones.length) };
      aplicarCatalogo(c); catCargado = true;
      catVer = ver; catFecha = Date.now(); alm.set("catalogoVer", ver); alm.set("catalogoFecha", catFecha);
      idb.set(CAT_IDB, c);
      return true;
    } catch (e) { return false; }
  }
  // Guardado sin internet: IndexedDB dentro de la página (no descarga archivos)
  const idb = (() => {
    let dbp = null;
    const abrir = () => dbp || (dbp = new Promise((ok, mal) => { try { const r = indexedDB.open("jabruta", 1); r.onupgradeneeded = () => r.result.createObjectStore("sec"); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); } catch (e) { mal(e); } }));
    const tx = (modo, f) => abrir().then((db) => new Promise((ok, mal) => { const t = db.transaction("sec", modo); const st = t.objectStore("sec"); const r = f(st); t.oncomplete = () => ok(r && r.result); t.onerror = () => mal(t.error); }));
    return { get: (k) => tx("readonly", (st) => st.get(k)).catch(() => null), set: (k, v) => tx("readwrite", (st) => { st.put(v, k); }).catch(() => null),
      muchos: (pares) => tx("readwrite", (st) => { pares.forEach(([k, v]) => st.put(v, k)); }),
      borrar: (claves) => tx("readwrite", (st) => { claves.forEach((k) => st.delete(k)); }).catch(() => null) };
  })();
  const OFF = {
    es: { tit: "Usar sin internet", btn: "Descargar todo", act: "Actualizar descarga", nota: "Guarda todos los textos dentro de la app para leerlos sin conexión. No se descarga ningún archivo. La Guemará se guarda a medida que la leés.", baj: "Descargando", listo: "Listo: todo disponible sin internet", err: "No se pudo completar. Probá de nuevo con conexión." },
    en: { tit: "Use offline", btn: "Download everything", act: "Update download", nota: "Saves all texts inside the app to read without a connection. No file is downloaded. Talmud pages are saved as you read them.", baj: "Downloading", listo: "Done: everything available offline", err: "Could not finish. Try again while online." },
    he: { tit: "שימוש ללא אינטרנט", btn: "להוריד הכול", act: "לעדכן הורדה", nota: "שומר את כל הטקסטים בתוך האפליקציה לקריאה בלי חיבור. לא יורד שום קובץ. דפי הגמרא נשמרים בזמן הקריאה.", baj: "מוריד", listo: "מוכן: הכול זמין בלי אינטרנט", err: "לא הושלם. נסו שוב עם חיבור." }
  };
  const tOff = (k) => (OFF[prefs.idiomaApp] || OFF.es)[k];
  async function descargarTodo(alAvanzar) {
    if (!sb) throw new Error("sin-conexion");
    const obras = (window.OBRAS || []).concat(window.COMENTARIOS || []).filter((o) => o.categoria !== "guemara");
    const total = obras.reduce((n, o) => n + (o.secciones || []).length, 0); let hechas = 0;
    for (const o of obras) {
      const secs = o.secciones || []; if (!secs.length) continue;
      let filas = [], desde = 0;
      for (;;) {
        const { data, error } = await sb.from("segmentos").select("seccion_id, ref, num, orden, original, nikud, traduccion, explicacion, frases")
          .eq("obra_id", o.id).order("seccion_id").order("orden").range(desde, desde + 999);
        if (error) throw error;
        filas = filas.concat(data); if (data.length < 1000) break; desde += 1000;
      }
      const por = {}; filas.forEach((f) => { const k = f.seccion_id; delete f.seccion_id; (por[k] = por[k] || []).push(f); });
      await idb.muchos(secs.filter((x) => por[x.id]).map((x) => ["sec:" + o.id + "/" + x.id, { titulo: x.titulo || {}, segmentos: por[x.id] }]));
      hechas += secs.length; alAvanzar && alAvanzar(hechas, total);
    }
    try {
      const { data, error } = await sb.from("vinculos").select("base, coment").not("base", "like", "bavli-%").range(0, 9999);
      if (!error && data) {
        const pb = {}, pc = {};
        data.forEach((x) => { const [ob, sb2] = x.base.split("."), [oc, sc] = x.coment.split(".");
          ((pb["vinc3:" + ob + "/" + sb2]) = pb["vinc3:" + ob + "/" + sb2] || []).push(x);
          ((pc["vincC3:" + oc + "/" + sc]) = pc["vincC3:" + oc + "/" + sc] || []).push(x); });
        Object.entries(Object.assign(pb, pc)).forEach(([k, v]) => alm.set(k, v));
      }
    } catch (e) {}
    alm.set("offlineFecha", Date.now());
  }
  // ---------- Descargas por libro y por perek ----------
  // Lo descargado queda en IndexedDB (las mismas claves que usa la lectura) y se anota acá: { obraId: [secIds] }
  let descargas = alm.get("descargas", {});
  const guardarDescargas = () => alm.set("descargas", descargas);
  async function traerFilas(tabla, cols, filtro) {
    let filas = [], desde = 0;
    for (;;) {
      const { data, error } = await filtro(sb.from(tabla).select(cols)).range(desde, desde + 999);
      if (error) throw error;
      filas = filas.concat(data); if (data.length < 1000) break; desde += 1000;
    }
    return filas;
  }
  // ids: secciones a bajar (null = el libro entero). Baja también sus comentaristas y los vínculos entre ellos.
  async function descargarSecciones(o, ids, alAvanzar) {
    if (!sb) throw new Error("sin-conexion");
    const todas = (o.secciones || []).map((x) => x.id), lista = ids || todas, set = new Set(lista);
    if (o.id === "libro-sidur") {
      let n = 0; for (const id of lista) { if (!await traerSeccion(o.id, id)) throw new Error("sin-conexion"); alAvanzar && alAvanzar(++n, lista.length); }
      descargas[o.id] = [...new Set((descargas[o.id] || []).concat(lista))]; guardarDescargas(); return true;
    }
    const obras = [o].concat(comentariosDe(o.id));
    let hechas = 0; const total = lista.length * obras.length;
    for (const ob of obras) {
      const secsOb = new Set((ob.secciones || []).map((x) => x.id)), propias = lista.filter((id) => secsOb.has(id));
      if (!propias.length) { hechas += lista.length; alAvanzar && alAvanzar(hechas, total); continue; }
      const grupos = [];
      if (propias.length === secsOb.size || propias.length > 120) grupos.push(null); else for (let i = 0; i < propias.length; i += 40) grupos.push(propias.slice(i, i + 40));
      for (const g of grupos) {
        const filas = await traerFilas("segmentos", "seccion_id, ref, num, orden, original, nikud, traduccion, explicacion, frases",
          (q) => { q = q.eq("obra_id", ob.id); if (g) q = q.in("seccion_id", g); return q.order("seccion_id").order("orden"); });
        if (filas.some((f) => !f.nikud)) {
          try {
            const na = await traerFilas("nikud_auto", "seccion_id, ref, nikud", (q) => { q = q.eq("obra_id", ob.id); if (g) q = q.in("seccion_id", g); return q.order("ref"); });
            const m = {}; na.forEach((x) => (m[x.ref] = x.nikud));
            filas.forEach((f) => { if (!f.nikud && m[f.ref]) { f.nikud = limpiarAuto(m[f.ref]); f.nikudAuto = true; } });
          } catch (e) { /* se guarda igual, sin nekudot */ }
        }
        const por = {}; filas.forEach((f) => { const k = f.seccion_id; if (!set.has(k)) return; delete f.seccion_id; (por[k] = por[k] || []).push(f); });
        await idb.muchos(Object.keys(por).map((k) => { const sx = (ob.secciones || []).find((x) => x.id === k) || {}; return ["sec:" + ob.id + "/" + k, { titulo: sx.titulo || {}, segmentos: por[k] }]; }));
        if (ob === o) { const d = new Set(descargas[o.id] || []); (g || propias).forEach((k) => d.add(k)); descargas[o.id] = [...d]; guardarDescargas(); }
        hechas += g ? g.length : propias.length; alAvanzar && alAvanzar(Math.min(hechas, total), total);
      }
      hechas += lista.length - propias.length;
    }
    // Vínculos libro ↔ comentaristas, para ver los botones de comentarios sin conexión
    if (obras.length > 1) {
      try {
        const filas = await traerFilas("vinculos", "base, coment", (q) => q.like("base", o.id + ".%"));
        const por = {}; filas.forEach((x) => { const sid = x.base.split(".")[1]; if (set.has(sid)) (por["vinc3:" + o.id + "/" + sid] = por["vinc3:" + o.id + "/" + sid] || []).push(x); });
        await idb.muchos(Object.entries(por));
      } catch (e) { /* sin vínculos: los comentarios igual quedan guardados */ }
    }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    return true;
  }
  async function borrarDescarga(o, ids) {
    const lista = ids || descargas[o.id] || [], obras = [o].concat(comentariosDe(o.id));
    await idb.borrar(obras.flatMap((ob) => lista.map((id) => "sec:" + ob.id + "/" + id)).concat(lista.map((id) => "vinc3:" + o.id + "/" + id)));
    const quedan = (descargas[o.id] || []).filter((id) => !lista.includes(id));
    if (quedan.length) descargas[o.id] = quedan; else delete descargas[o.id];
    guardarDescargas();
  }
  const cargarSeccionEstatica = window.cargarSeccion;
  const enCamino = {}, revisada = {};
  // Restos que quedaron en algunos textos: «&lt;», «&amp;» y los asteriscos de negrita
  const sinRestos = (x) => (typeof x !== "string" || !/&[a-z]+;|\*\*/.test(x) ? x : x.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\*\*/g, ""));
  function limpiarSegs(segs) {
    (segs || []).forEach((g) => { g.original = sinRestos(g.original); g.nikud = sinRestos(g.nikud); ["traduccion", "explicacion"].forEach((k) => { const o = g[k]; if (o && typeof o === "object") Object.keys(o).forEach((l) => { o[l] = sinRestos(o[l]); }); }); });
    return segs;
  }
  // Un solo pedido por sección a la vez (si dos partes la piden juntas, comparten la respuesta)
  // El sidur de estudio (Biblioteca): lo de todos los días sale del mismo texto del sidur, con su explicación; lo demás está en data/sidur
  let expSidur = null;
  async function traerLibroSidur(secId) {
    const s = (window.SIDUR_LIBRO || []).find((x) => x.id === secId); if (!s) return null;
    const pedir = (u) => fetch(u).then((r) => { if (!r.ok) throw 0; return r.json(); });
    if (!s.de) { const d = await pedir("data/sidur/" + secId + ".json"); return { titulo: s.titulo, segmentos: d.segmentos }; }
    const [b, ex] = await Promise.all([window.cargarSeccion("sidur-jabad", secId), (expSidur = expSidur || pedir("data/sidur/exp.json").catch(() => { expSidur = null; return {}; }))]);
    const E = ex[secId] || {};
    return { titulo: s.titulo, segmentos: b.segmentos.map((g) => { const n = String(g.ref).split(".").pop(); return Object.assign({}, g, { ref: "libro-sidur." + secId + "." + n, explicacion: E[n] ? { es: E[n] } : {} }); }) };
  }
  function traerSeccion(obraId, secId) {
    const clave = "sec:" + obraId + "/" + secId;
    if (obraId === "libro-sidur") return traerLibroSidur(secId).then((r) => { if (r) { revisada[clave] = Date.now(); idb.set(clave, r); } return r; }, () => null);
    if (enCamino[clave]) return enCamino[clave];
    enCamino[clave] = (async () => {
      try {
        // El texto y las nekudot automáticas se piden juntos (antes uno esperaba al otro)
        const auto = Promise.resolve(sb.from("nikud_auto").select("ref, nikud").eq("obra_id", obraId).eq("seccion_id", secId)).then((x) => x.data, () => null);
        const { data, error } = await sb.from("segmentos").select("ref, num, orden, original, nikud, traduccion, explicacion, frases")
          .eq("obra_id", obraId).eq("seccion_id", secId).order("orden");
        if (error || !data || !data.length) return null;
        if (data.some((g) => !g.nikud)) mezclarNikudAuto(data, await auto);
        limpiarSegs(data);
        const o = obraPorId(obraId), sx = o && (o.secciones || []).find((x) => x.id === secId);
        const r = { titulo: (sx && sx.titulo) || {}, segmentos: data };
        revisada[clave] = Date.now(); idb.set(clave, r);
        return r;
      } catch (e) { return null; } finally { delete enCamino[clave]; }
    })();
    return enCamino[clave];
  }
  // Nekudot automáticas (Dicta): las que ya se generaron para esta sección se suman a los textos sin nikud
  const limpiarAuto = (x) => String(x || "").replace(/\u05BD/g, "");
  function mezclarNikudAuto(segs, data) {
    const m = {}; (data || []).forEach((x) => (m[x.ref] = x.nikud));
    segs.forEach((g) => { if (!g.nikud && m[g.ref]) { g.nikud = limpiarAuto(m[g.ref]); g.nikudAuto = true; } });
  }
  // Apenas se apoya el dedo en un capítulo se empieza a traer: cuando se suelta, ya está (o casi)
  document.addEventListener("pointerdown", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#/leer/"]'); if (!a || !enLinea()) return;
    const p = a.getAttribute("href").split("?")[0].split("/").slice(2).map(decodeURIComponent); if (!p[1] || p[0] === "jitas" || /^tefila-/.test(p[1])) return;
    idb.get("sec:" + p[0] + "/" + p[1]).then((g) => { if (!g) traerSeccion(p[0], p[1]); });
  }, { passive: true });
  const faltaNikud = () => !!(lec.d && !lec.tefila && (lec.d.segmentos || []).some((g) => !g.nikud && /[א-ת]/.test(g.original || "")));
  async function generarNikud(btn) {
    const o = lec.obra, s = lec.seccion; if (!o || !s || !lec.d) return;
    const T = { es: ["Generando nekudot…", "Listo: nekudot automáticas", "No se pudieron generar ahora. Probá más tarde.", "Esta sección es muy larga para generarla automáticamente."], en: ["Generating nikud…", "Done: automatic nikud", "Could not generate now. Try again later.", "This section is too long to generate automatically."], he: ["מנקד…", "הניקוד האוטומטי מוכן", "לא ניתן לנקד כעת. נסו שוב מאוחר יותר.", "הקטע ארוך מדי לניקוד אוטומטי."] }[prefs.idiomaApp] || [];
    if (btn) { btn.disabled = true; btn.textContent = T[0]; }
    try {
      const r = await fetch(SB_URL + "/functions/v1/nikud", { method: "POST", headers: { "Content-Type": "application/json", apikey: SB_KEY }, body: JSON.stringify({ obra: o.id, seccion: s.id }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.nikud) throw new Error(j.error || "error");
      if (lec.seccion !== s) return;
      lec.d.segmentos.forEach((g) => { if (!g.nikud && j.nikud[g.ref]) { g.nikud = limpiarAuto(j.nikud[g.ref]); g.nikudAuto = true; } });
      idb.set("sec:" + o.id + "/" + s.id, lec.d);
      prefs.capas = Object.assign({}, prefs.capas, { nikud: true }); guardarPrefs();
      cerrarHoja(); repintarConservandoScroll(); reconstruirVoz(); aviso(T[1]);
    } catch (e) {
      if (btn) { btn.disabled = false; btn.textContent = String(e.message) === "muy-larga" ? T[3] : T[2]; }
      window.Red.fallo("nikud");
    }
  }
  const enLinea = () => !!sb && navigator.onLine !== false;
  // op.fondo === false: no revisar en la red (por ejemplo, al armar el índice de búsqueda)
  window.cargarSeccion = async function (obraId, secId, op) {
    const clave = "sec:" + obraId + "/" + secId;
    const guardada = await idb.get(clave);
    if (guardada && guardada.segmentos && guardada.segmentos.length) {
      limpiarSegs(guardada.segmentos);
      // Lo guardado se muestra ya; la versión de la base se revisa por detrás (como mucho cada 2 minutos)
      if (enLinea() && !(op && op.fondo === false) && Date.now() - (revisada[clave] || 0) > 120000) {
        revisada[clave] = Date.now();
        traerSeccion(obraId, secId).then((r) => { if (r && JSON.stringify(r.segmentos) !== JSON.stringify(guardada.segmentos)) seccionActualizada(obraId, secId, r); });
      }
      return guardada;
    }
    if (enLinea()) { const r = await traerSeccion(obraId, secId); if (r) return r; }
    if (obraId === "libro-sidur") return traerSeccion(obraId, secId);
    const vieja = alm.get(clave, null);
    if (vieja) return vieja;
    return cargarSeccionEstatica(obraId, secId);
  };
  // Si la base tenía una versión más nueva de lo que se está leyendo, se cambia sin perder el lugar
  function seccionActualizada(obraId, secId, r) {
    if (!lec.d || !lec.obra || lec.obra.id !== obraId || !lec.seccion || lec.seccion.id !== secId || !location.hash.startsWith("#/leer/")) return;
    if (document.querySelector(".ml-coment") || !$hoja.hidden) return;
    lec.d.segmentos = r.segmentos; repintarConservandoScroll();
  }
  // La sección que sigue queda lista antes de que se pida
  function precargar(obraId, secId) {
    if (!enLinea() || !obraId || !secId) return;
    const ir = () => idb.get("sec:" + obraId + "/" + secId).then((g) => { if (!g) traerSeccion(obraId, secId); });
    ("requestIdleCallback" in window) ? requestIdleCallback(ir, { timeout: 3000 }) : setTimeout(ir, 1200);
  }

  function programarSubida() {
    if (!sb || !sesionCta.usuario) return;
    clearTimeout(subidaTimer);
    subidaTimer = setTimeout(() => { subidaTimer = null; subir(); }, 4000);
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && subidaTimer) { clearTimeout(subidaTimer); subidaTimer = null; subir(); } });
  // Mientras no se haya bajado lo que hay en la nube no se sube nada: si no, con mala señal se pisaría lo guardado en otro dispositivo
  let bajada = null;
  const bajarSiFalta = () => {
    if (!sb || !sesionCta.usuario || sesionCta.bajado) return Promise.resolve();
    return (bajada = bajada || alEntrar(sesionCta.usuario).catch(() => marcarEstado("offline")).finally(() => { bajada = null; }));
  };
  addEventListener("online", () => setTimeout(bajarSiFalta, 1500));
  async function subir() {
    if (!sb || !sesionCta.usuario) return;
    if (!sesionCta.bajado) return bajarSiFalta(); // al terminar de bajar y unir, sube solo
    marcarEstado("sync");
    const { error } = await sb.from("datos_usuario").upsert({
      user_id: sesionCta.usuario.id, favoritos: datos.fav, notas: datos.notas, colecciones: datos.cols,
      historial: datos.hist, dias: datos.dias, actualizado: new Date().toISOString(),
      ...(sesionCta.conCurso ? { curso: alm.get("curso", null) } : {}) // solo si la base ya tiene la columna
    });
    marcarEstado(error ? "offline" : "ok");
  }
  function marcarEstado(e) {
    sesionCta.estado = e;
    const el = document.getElementById("estado-sync");
    if (el) el.textContent = textoEstado();
  }
  const textoEstado = () => ({ sync: t("sincronizando"), ok: t("sincronizado"), offline: t("sinConexion") }[sesionCta.estado] || t("sincronizado"));

  // Une lo que hay en este dispositivo con lo que está en la nube (no se pierde nada)
  function unir(local, nube) {
    const porClave = (a, b, clave, gana) => {
      const m = new Map();
      [...(b || []), ...(a || [])].forEach((x) => { const k = clave(x), prev = m.get(k); m.set(k, prev ? gana(prev, x) : x); });
      return [...m.values()];
    };
    const masNuevo = (a, b) => ((b.at || 0) > (a.at || 0) ? b : a);
    const fav = porClave(local.fav, nube.favoritos, (x) => x.ref, masNuevo).sort((a, b) => (b.at || 0) - (a.at || 0));
    const notas = Object.assign({}, nube.notas || {});
    Object.entries(local.notas || {}).forEach(([k, v]) => { if (!notas[k] || (v.at || 0) > (notas[k].at || 0)) notas[k] = v; });
    const cols = porClave(local.cols, nube.colecciones, (x) => x.id, (a, b) => Object.assign({}, a, {
      items: porClave(a.items, b.items, (y) => y.ref, (y) => y)
    }));
    const hist = porClave(local.hist, nube.historial, (x) => x.obra + "|" + x.seccion, (a, b) => {
      const n = masNuevo(a, b); return Object.assign({}, n, { pct: Math.max(a.pct || 0, b.pct || 0) });
    }).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 60);
    const dias = [...new Set([...(nube.dias || []), ...(local.dias || [])])].sort().slice(-120);
    return { fav, notas, cols, hist, dias };
  }
  async function alEntrar(usuario) {
    sesionCta.usuario = usuario; sesionCta.bajado = false;
    marcarEstado("sync");
    const [{ data: fila, error: sinFila }, { data: perfil }] = await Promise.all([
      sb.from("datos_usuario").select("*").eq("user_id", usuario.id).maybeSingle(),
      sb.from("perfiles").select("nombre, rol, premium").eq("id", usuario.id).maybeSingle()
    ]);
    sesionCta.nombre = (perfil && perfil.nombre) || (usuario.user_metadata && usuario.user_metadata.nombre) || "";
    sesionCta.rol = (perfil && perfil.rol) || "usuario";
    if (sesionCta.rol === "admin") try { localStorage.setItem("jabruta.noMedir", "1"); } catch (e) { /* nada */ }
    sesionCta.premium = !!(perfil && (perfil.premium || perfil.rol === "admin"));
    if (sinFila || !sesionCta.usuario || sesionCta.usuario.id !== usuario.id) { if (sesionCta.usuario) marcarEstado("offline"); return; }
    const u = unir(datos, fila || {});
    sesionCta.bajado = true;
    sesionCta.conCurso = !!fila && "curso" in fila;
    if (window.Curso) alm.set("curso", window.Curso.unir(alm.get("curso", null), fila && fila.curso));
    Object.assign(datos, u);
    ["fav", "notas", "cols", "hist", "dias"].forEach((k) => alm.set({ fav: "favoritos", notas: "notas", cols: "colecciones", hist: "historial", dias: "dias" }[k], datos[k]));
    await subir();
    // Reportes que quedaron guardados sin conexión
    if (datos.reportes.length) {
      const { error } = await sb.from("reportes").insert(datos.reportes.map((r) => ({ ref: r.ref, obra: r.obra, seccion: r.seccion, texto: r.texto })));
      if (!error) { datos.reportes = []; persistir("reportes"); }
    }
  }
  async function salir() {
    if (subidaTimer) { clearTimeout(subidaTimer); subidaTimer = null; await Promise.race([subir(), new Promise((f) => setTimeout(f, 4000))]).catch(() => {}); } // lo último que se escribió
    if (sb) await sb.auth.signOut();
    const cursoEnNube = sesionCta.conCurso; sesionCta.bajado = false; sesionCta.conCurso = false;
    sesionCta.usuario = null; sesionCta.nombre = ""; sesionCta.estado = ""; sesionCta.rol = ""; sesionCta.premium = false;
    // En un dispositivo compartido no deben quedar los datos de la cuenta
    datos.fav = []; datos.notas = {}; datos.cols = []; datos.hist = []; datos.dias = [];
    ["favoritos", "notas", "colecciones", "historial", "dias"].forEach((k) => alm.set(k, k === "notas" ? {} : [])); if (cursoEnNube) alm.set("curso", {}); // si no está guardado en la cuenta, borrarlo sería perderlo
    aviso(t("sesionCerrada"));
    rutear();
  }

  /* =========================================================
     Utilidades
     ========================================================= */
  const L = () => I18N[prefs.idiomaApp] || I18N.es;
  const t = (k, n) => {
    const v = k.split(".").reduce((o, p) => (o ? o[p] : undefined), L());
    const s = v ?? k;
    return typeof s === "string" && n != null ? s.replace("{n}", n) : s;
  };
  const cuenta = (n, uno, varios) => (n === 1 ? t(uno) : t(varios, n));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nom = (o) => (o && (o[prefs.idiomaApp] || o.es || o.en || o.he)) || "";
  const sinNikud = (s) => String(s || "").replace(/[֑-ׇ]/g, "");
  const normal = (s) => sinNikud(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[״׳"'.,;:!?()\-–—]/g, " ").replace(/\s+/g, " ").trim();
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const obraPorId = (id) => (id === "jitas" && window.Diario ? window.Diario.obraBase() : OBRAS.find((o) => o.id === id) || (window.COMENTARIOS || []).find((o) => o.id === id));
  const catPorId = (id) => CATEGORIAS.find((c) => c.id === id);
  const colorDe = (o) => (catPorId(o.categoria) || {}).lomo || "#2F4A3B";
  const esRtl = () => prefs.idiomaApp === "he";

  // Números hebreos (gematria) para fechas y numeración
  function gem(n) {
    const u = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"], d = ["", "י", "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ"],
      c = ["", "ק", "ר", "ש", "ת", "תק", "תר", "תש", "תת", "תתק"];
    n = n % 1000;
    let s = c[Math.floor(n / 100)];
    const r = n % 100;
    s += r === 15 ? "טו" : r === 16 ? "טז" : d[Math.floor(r / 10)] + u[r % 10];
    return s.length > 1 ? s.slice(0, -1) + "״" + s.slice(-1) : s + "׳";
  }
  function partesHebreas(d) {
    try {
      const f = new Intl.DateTimeFormat("en-u-ca-hebrew", { day: "numeric", year: "numeric" }).formatToParts(d);
      const dia = +f.find((p) => p.type === "day").value, anio = +f.find((p) => p.type === "year").value;
      const mes = new Intl.DateTimeFormat("he-u-ca-hebrew", { month: "long" }).format(d);
      return { dia, mes, anio };
    } catch (e) { return null; }
  }
  function fechaHebrea(d) {
    const p = partesHebreas(d);
    return p ? `${gem(p.dia)} ${p.mes} ${gem(p.anio)}` : "";
  }

  /* =========================================================
     Íconos (trazo fino, hechos a mano)
     ========================================================= */
  const svg = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const I = {
    corazon: svg('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>'),
    inicio: svg('<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>'),
    biblioteca: svg('<path d="M5 4v16M9 4v16"/><path d="m13.5 4.8 4.2-1 3.3 15.6-4.2 1z"/>'),
    brujula: svg('<circle cx="12" cy="12" r="9"/><path d="m15.8 8.200-2.200 5.400-5.400 2.200 2.200-5.400z"/>'),
    buscar: svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8"/>'),
    estudio: svg('<path d="M12 6.5C10 5 7 4.3 4 4.8v13.6c3-.5 6 .2 8 1.6 2-1.4 5-2.1 8-1.6V4.8c-3-.5-6 .2-8 1.7z"/><path d="M12 6.5V20"/>'),
    mundo: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>'),
    ajustes: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
    aa: svg('<path d="M3 19 8 6l5 13M4.7 15h6.6"/><path d="M15 19v-5.5a2.5 2.5 0 0 1 5 0V19M15 16h5"/>'),
    atras: svg('<path d="M15 5l-7 7 7 7"/>'),
    flecha: svg('<path d="m9 5 7 7-7 7"/>'),
    check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 'stroke-width="3"'),
    copiar: svg('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
    compartir: svg('<path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M5 12v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-7"/>'),
    marcador: svg('<path d="M6.5 3.5h11v17L12 16.5l-5.5 4z"/>'),
    marcadorLleno: svg('<path d="M6.5 3.5h11v17L12 16.5l-5.5 4z" fill="currentColor"/>'),
    nota: svg('<path d="M14.5 4.5 19.5 9.5 9 20H4v-5z"/><path d="m12.5 6.5 5 5"/>'),
    coleccion: svg('<path d="M4 7.5A1.5 1.5 0 0 1 5.5 6H10l2 2h6.5A1.5 1.5 0 0 1 20 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><path d="M12 11v5M9.5 13.5h5"/>'),
    reportar: svg('<path d="M5 21V4.5M5 4.5h11l-2 4 2 4H5"/>'),
    historial: svg('<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5M12 8v4.5l3 2"/>'),
    sello: svg('<path d="M12 3.5 14.4 8.6l5.6.6-4.2 3.8 1.2 5.5L12 15.7l-5 2.8 1.2-5.5L4 9.2l5.6-.6z"/>'),
    info: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>'),
    mas: svg('<path d="M12 5v14M5 12h14"/>'),
    basura: svg('<path d="M4.5 7h15M10 11v6M14 11v6M6 7l1 12.5A1.5 1.5 0 0 0 8.5 21h7a1.5 1.5 0 0 0 1.5-1.5L18 7M9 7V4.5h6V7"/>'),
    rombo: svg('<path d="M12 3 21 12 12 21 3 12z" fill="currentColor" stroke="none"/>'),
    cerrar: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    pausa: svg('<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/>'),
    anterior: svg('<path d="M6 5v14" /><path d="M18 5.5v13L9 12z" fill="currentColor"/>'),
    siguienteIc: svg('<path d="M18 5v14" /><path d="M6 5.5v13L15 12z" fill="currentColor"/>'),
    parlante: svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
    stop: svg('<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>'),
    play: svg('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'),
    panel: svg('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><path d="M17 13.5v7M13.5 17h7"/>'),
    salir: svg('<path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M10 16.5 5.5 12 10 7.5M5.5 12H15"/>')
  };
  const flechaAtras = () => `<span class="espejo">${I.atras}</span>`;
  const flechaAdelante = () => `<span class="espejo">${I.flecha}</span>`;

  /* =========================================================
     Elementos y preferencias visuales
     ========================================================= */
  const $ = (s, r = document) => r.querySelector(s);
  const $app = $("#app"), $barra = $("#barra"), $nav = $("#nav"), $hoja = $("#hoja"), $hojaFondo = $("#hoja-fondo"), $aviso = $("#aviso");

  // ---------- Tipografías (propias; se cargan sólo cuando se eligen) ----------
  const FUENTES_HE = [
    ["frank", "Frank Ruhl Libre", "serif"], ["david", "David Libre", "serif"], ["noto", "Noto Serif Hebrew", "serif"],
    ["heebo", "Heebo", "sans-serif"], ["rashi", "Noto Rashi Hebrew", "serif"], ["notosans", "Noto Sans Hebrew", "sans-serif"], ["assistant", "Assistant", "sans-serif"],
    ["rubik", "Rubik", "sans-serif"], ["alef", "Alef", "sans-serif"], ["plex", "IBM Plex Sans Hebrew", "sans-serif"], ["varela", "Varela Round", "sans-serif"],
    ["miriam", "Miriam Libre", "sans-serif"], ["tinos", "Tinos", "serif"], ["arimo", "Arimo", "sans-serif"], ["bellefair", "Bellefair", "serif"],
    ["suez", "Suez One", "serif"], ["secular", "Secular One", "sans-serif"], ["bona", "Bona Nova", "serif"], ["playpen", "Playpen Sans Hebrew", "cursive"],
    ["karantina", "Karantina", "display"], ["amatic", "Amatic SC", "cursive"], ["solitreo", "Solitreo", "cursive"], ["cousine", "Cousine", "monospace"]
  ];
  const FUENTES_TR = [
    ["newsreader", "Newsreader", "serif"], ["garamond", "EB Garamond", "serif"], ["literata", "Literata", "serif"], ["sans", "Instrument Sans", "sans-serif"],
    ["lora", "Lora", "serif"], ["merriweather", "Merriweather", "serif"], ["sourceserif", "Source Serif 4", "serif"], ["crimson", "Crimson Pro", "serif"],
    ["baskerville", "Libre Baskerville", "serif"], ["spectral", "Spectral", "serif"], ["alegreya", "Alegreya", "serif"], ["ptserif", "PT Serif", "serif"],
    ["cormorant", "Cormorant Garamond", "serif"], ["playfair", "Playfair Display", "serif"], ["robotoslab", "Roboto Slab", "serif"], ["inter", "Inter", "sans-serif"],
    ["nunito", "Nunito", "sans-serif"], ["lexend", "Lexend", "sans-serif"], ["atkinson", "Atkinson Hyperlegible", "sans-serif"], ["notoserif", "Noto Serif", "serif"]
  ];
  // Todas las letras están adentro de Jabruta (tools/letras/bajar.py): no se le pide nada a Google
  const FUENTES_YA = ["Frank Ruhl Libre", "David Libre", "Noto Serif Hebrew", "Heebo", "Noto Rashi Hebrew", "Newsreader", "EB Garamond", "Literata", "Instrument Sans"];
  const fuentesPedidas = {};
  const hojaLetras = (n) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = `css/letras/${n}.css`; document.head.appendChild(l); };
  function cargarFuente(fam) {
    if (!fam || FUENTES_YA.includes(fam) || fuentesPedidas[fam]) return;
    fuentesPedidas[fam] = 1; hojaLetras(fam.toLowerCase().replace(/ /g, "-"));
  }
  // Para las muestras de la tira: sólo las letras que se ven (archivos chiquitos)
  let muestrasPedidas = false;
  function cargarMuestrasFuentes() { if (muestrasPedidas) return; muestrasPedidas = true; hojaLetras("muestras"); }
  const famDe = (lista, id) => lista.find((f) => f[0] === id) || lista[0];

  function aplicarPrefs() {
    const h = document.documentElement;
    h.lang = prefs.idiomaApp;
    document.querySelectorAll('nav[aria-label]').forEach((n) => { if (/^(Navegación principal|Main navigation|ניווט ראשי)$/.test(n.getAttribute("aria-label"))) n.setAttribute("aria-label", { es: "Navegación principal", en: "Main navigation", he: "ניווט ראשי" }[prefs.idiomaApp] || "Navegación principal"); });
    h.dir = esRtl() ? "rtl" : "ltr";
    h.dataset.tema = prefs.tema;
    h.dataset.letra = prefs.letra;
    h.dataset.letraTr = prefs.letraTr || "newsreader";
    { const fh = famDe(FUENTES_HE, prefs.letra), ft = famDe(FUENTES_TR, prefs.letraTr || "newsreader");
      cargarFuente(fh[1]); cargarFuente(ft[1]);
      h.style.setProperty("--f-heb", `"${fh[1]}", "Frank Ruhl Libre", ${fh[2] === "display" ? "serif" : fh[2]}`);
      h.style.setProperty("--f-serif", `"${ft[1]}", Georgia, ${ft[2]}`); }
    h.dataset.papel = prefs.papel || "crema";
    h.style.setProperty("--tam", prefs.tam + "px");
    h.style.setProperty("--interlinea", prefs.interlinea);
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = { claro: "#F4F0E6", oscuro: "#111412", pergamino: "#EADDBF" }[prefs.tema];
    if (window.Lectura) window.Lectura.marcar();
    $(".saltar").textContent = { es: "Saltar al contenido", en: "Skip to content", he: "מעבר לתוכן" }[prefs.idiomaApp];
  }

  let avisoTimer;
  function aviso(txt) {
    $aviso.innerHTML = I.check + `<span>${esc(txt)}</span>`;
    $aviso.classList.add("ver");
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => $aviso.classList.remove("ver"), 2200);
  }

  /* ---------- Navegación y barra ---------- */
  const marcaHTML = `<img class="logo logo-claro" src="assets/logo-h.webp" alt="Jabruta" width="168" height="36"><img class="logo logo-oscuro" loading="lazy" src="assets/logo-h-oscuro.webp" alt="Jabruta" width="168" height="36">`;
  function pintarNav(actual) {
    const items = [["#/", "inicio", I.inicio], ["#/explorar", "explora", I.brujula], ["#/biblioteca", "biblioteca", I.biblioteca], ["#/buscar", "buscar", I.buscar], ["#/mi-estudio", "misCosas", I.estudio]];
    if (sesionCta.rol === "admin") items.push(["#/panel", "panel", I.panel]);
    $nav.innerHTML = `<div class="nav-marca marca">${marcaHTML}</div>` +
      items.map(([h, k, ic]) => `<a href="${h}" aria-label="${esc(t(k))}" ${actual === k ? 'aria-current="page"' : ""}>${ic}<span>${esc(t(k))}</span></a>`).join("");
  }
  function barra(op = {}) {
    let html = "";
    op = { ...op, atras: flechaVuelve(op.atras) };
    if (op.atras) html += `<a class="btn-ic" data-flecha href="${esc(op.atras)}" aria-label="${esc(t("volver"))}">${flechaAtras()}</a>`;
    html += op.titulo
      ? `<div class="barra-titulo"><b>${esc(op.titulo)}</b>${op.sub ? `<small>${esc(op.sub)}</small>` : ""}</div>`
      : `<div class="marca-caja"><a class="marca" href="#/">${marcaHTML}</a></div>`;
    if (!op.lector) html += `<button class="btn-ic btn-idioma" id="b-idioma" aria-label="${esc({ es: "Cambiar idioma", en: "Change language", he: "החלפת שפה" }[prefs.idiomaApp])}">${I.mundo}<small ${prefs.idiomaApp === "he" ? 'lang="he"' : ""}>${prefs.idiomaApp === "he" ? "עב" : prefs.idiomaApp.toUpperCase()}</small><span class="flechita" aria-hidden="true"></span></button>`;
    if ((op.lector || op.libro) && window.Libro) html += window.Libro.htmlBarra(op);
    html += `<button class="btn-ic" id="b-ajustes" aria-label="${esc(t(op.lector ? "ajustesLectura" : "ajustes"))}">${op.lector ? I.aa : I.ajustes}</button>`;
    if (op.lector) html += `<div class="progreso-lectura"><i id="prog"></i></div>`;
    $barra.innerHTML = html;
    ajustarVolverConBarra(op.atras || "");
    $("#b-ajustes").onclick = abrirAjustes;
    if (window.Libro) window.Libro.atarBarra();
    const bi = $("#b-idioma");
    if (bi) bi.onclick = () => {
      const elegir = (l) => { prefs.idiomaApp = l; guardarPrefs(); rutear(); };
      if (window.UI) window.UI.menuIdioma(bi, prefs.idiomaApp, elegir, { titulo: esc({ es: "Idioma de la app", en: "App language", he: "שפת האפליקציה" }[prefs.idiomaApp]) });
      else { const o = ["es", "en", "he"]; elegir(o[(o.indexOf(prefs.idiomaApp) + 1) % 3]); }
    };
    pedirScroll();
  }
  // Barra de abajo: se achica al bajar y vuelve a su tamaño al subir (o al llegar arriba de todo)
  let navY = 0;
  function achicarNav(max) {
    max = Math.max(0, max);
    const y = Math.max(0, Math.min(max, window.scrollY)), d = y - navY; // sin contar el rebote de las puntas en iPhone
    if (y < 24) { $nav.classList.remove("chica"); navY = y; return; }
    if (Math.abs(d) < 10) return;
    $nav.classList.toggle("chica", d > 0); navY = y;
  }
  let ultimoY = 0, cuadroScroll = 0;
  function alScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight; // se mide antes de cambiar nada
    achicarNav(max);
    $barra.classList.toggle("solida", y > 6);
    if (document.body.classList.contains("inmersivo")) {
      if (y > ultimoY + 8 && y > 140) document.body.classList.add("ocultar");
      else if (y < ultimoY - 8 || y < 80) document.body.classList.remove("ocultar");
    }
    ultimoY = y;
    const p = $("#prog");
    if (p && !document.body.classList.contains("modo-libro")) {
      p.style.transform = `scaleX(${max > 0 ? Math.max(0, Math.min(1, y / max)).toFixed(4) : 1})`;
    }
  }
  // Como mucho una vez por cuadro
  function pedirScroll() { if (!cuadroScroll) cuadroScroll = requestAnimationFrame(() => { cuadroScroll = 0; alScroll(); }); }
  window.addEventListener("scroll", pedirScroll, { passive: true });

  const vacio = (ic, titulo, sub, extra = "") =>
    `<div class="vacio"><div class="vacio-ic">${ic}</div><b>${esc(titulo)}</b>${sub ? `<p>${esc(sub)}</p>` : ""}${extra}</div>`;

  /* =========================================================
     Registro de estudio (días, historial)
     ========================================================= */
  function marcarDia() {
    const hoy = iso(new Date());
    if (!datos.dias.includes(hoy)) { datos.dias.push(hoy); datos.dias = datos.dias.slice(-120); persistir("dias"); }
  }
  function registrarLectura(obra, seccion, pct, ref) {
    const prev = datos.hist.find((h) => h.obra === obra && h.seccion === seccion);
    const nuevo = { obra, seccion, pct: Math.max(pct, prev ? prev.pct : 0), ref: ref || (prev && prev.ref), at: Date.now() };
    datos.hist = [nuevo, ...datos.hist.filter((h) => h !== prev)].slice(0, 300);
    persistir("hist");
  }
  const progresoDe = (obra, seccion) => (datos.hist.find((h) => h.obra === obra && h.seccion === seccion) || {}).pct || 0;
  function semanaActual() {
    const hoy = new Date(); hoy.setHours(12, 0, 0, 0);
    const inicio = new Date(hoy); inicio.setDate(hoy.getDate() - hoy.getDay());
    return Array.from({ length: 7 }, (_, i) => { const d = new Date(inicio); d.setDate(inicio.getDate() + i); return d; });
  }
  const diasEstudiadosSemana = () => semanaActual().filter((d) => datos.dias.includes(iso(d))).length;
  function cuando(ts) {
    const d = new Date(ts), hoy = new Date();
    if (iso(d) === iso(hoy)) return t("hoy");
    const ayer = new Date(); ayer.setDate(hoy.getDate() - 1);
    if (iso(d) === iso(ayer)) return t("ayer");
    return d.toLocaleDateString(prefs.idiomaApp, { day: "numeric", month: "short" });
  }

  /* =========================================================
     Pantallas
     ========================================================= */
  let repintadoSilencioso = false; // al actualizar datos en segundo plano no se repiten las entradas
  function pintar(html, ancho) {
    $app.classList.toggle("ancho", !!ancho);
    $app.innerHTML = `<div class="vista ${repintadoSilencioso ? "sin-anim" : ""}">${html}</div>`;
  }

  // ---------- Inicio ----------
  function pantallaInicio() {
    barra();
    pintarNav("inicio");
    const ahora = new Date(), hora = ahora.getHours();
    const saludo = hora < 5 ? t("noche") : hora < 12 ? t("manana") : hora < 19 ? t("tarde") : t("noche");
    const civil = ahora.toLocaleDateString(prefs.idiomaApp, { weekday: "long", day: "numeric", month: "long" });
    const ultimo = datos.hist.find((h) => obraPorId(h.obra));
    const n = diasEstudiadosSemana();

    const D = window.Diario, JITAS = ["jumash", "tehilim", "tania"];
    const dias = semanaActual().map((d, i) => {
      const p = partesHebreas(d), h = D ? D.hechos(iso(d)) : [];
      const n = JITAS.filter((k) => h.includes(k)).length, futuro = iso(d) > iso(ahora);
      const cl = ["dia", iso(d) === iso(ahora) ? "hoy" : "", datos.dias.includes(iso(d)) ? "estudiado" : "", n === 3 ? "jitas" : "", futuro ? "futuro" : "", i === 6 ? "shabat" : ""].join(" ");
      return `<button class="${cl}" data-d="${iso(d)}" aria-label="${esc(d.toLocaleDateString(prefs.idiomaApp, { weekday: "long", day: "numeric", month: "long" }))}">
        <small>${esc(t("diasSemana")[i])}</small><b lang="he">${p ? gem(p.dia) : d.getDate()}</b>
        <span class="dia-jitas" aria-hidden="true">${JITAS.map((k) => `<i class="${h.includes(k) ? "si" : ""}"></i>`).join("")}</span></button>`;
    }).join("");
    const TD = D ? D.L() : null, racha = D ? D.racha() : 0;
    const hoyH = D ? D.hechos(iso(ahora)) : [];
    const claves = JITAS.concat(D ? D.prefs().rambam : []);
    // Tefilá según la hora (zmanim aproximados de Jerusalén)
    const TEF = [["shajarit", "שחרית", { es: "Shajarit", en: "Shacharit", he: "שחרית" }], ["minja", "מנחה", { es: "Minjá", en: "Mincha", he: "מנחה" }], ["maariv", "ערבית", { es: "Maariv", en: "Maariv", he: "ערבית" }]];
    const LUG = window.Extras ? window.Extras.lugar() : null;
    const z = LUG ? zmanim(ahora, LUG.lat, LUG.lon) : zmanim(ahora), hm = (d) => d.toLocaleTimeString(prefs.idiomaApp, { hour: "2-digit", minute: "2-digit", timeZone: LUG ? LUG.tz : undefined });
    const tefAhora = ahora >= z.alot && ahora < z.jatzot ? 0 : ahora >= z.jatzot && ahora < z.shkia ? 1 : 2;
    const tefSub = [
      { es: `Hasta ${hm(z.jatzot)}`, en: `Until ${hm(z.jatzot)}`, he: `עד ${hm(z.jatzot)}` },
      { es: `Hasta la shkiá · ${hm(z.shkia)}`, en: `Until sunset · ${hm(z.shkia)}`, he: `עד השקיעה · ${hm(z.shkia)}` },
      { es: `Desde la noche · ${hm(z.tzeit)}`, en: `From nightfall · ${hm(z.tzeit)}`, he: `מצאת הכוכבים · ${hm(z.tzeit)}` }];
    const tefila = `<section class="tile b-ancho tefila" data-i="${tefAhora}">
        <button class="tef-flecha" data-p="-1" aria-label="${esc({ es: "Anterior", en: "Previous", he: "הקודם" }[prefs.idiomaApp])}"><span class="espejo">${I.atras}</span></button>
        <a class="tef-centro" href="#/tefila/${TEF[tefAhora][0]}">
          <small class="tef-etq">${esc({ es: "Ahora", en: "Now", he: "עכשיו" }[prefs.idiomaApp])}</small>
          <b class="tef-he" lang="he">${TEF[tefAhora][1]}</b>
          <span class="tef-sub">${esc(TEF[tefAhora][2][prefs.idiomaApp] + " · " + tefSub[tefAhora][prefs.idiomaApp])}</span>
          <span class="tef-puntos" aria-hidden="true">${TEF.map((_, i) => `<i class="${i === tefAhora ? "si" : ""}"></i>`).join("")}</span>
        </a>
        <button class="tef-flecha" data-p="1" aria-label="${esc({ es: "Siguiente", en: "Next", he: "הבא" }[prefs.idiomaApp])}"><span class="espejo">${I.flecha}</span></button>
      </section>`;
    // Jitas: los libros del día parados en su estante
    const tapaJ = (k) => ({ jumash: "jumash", tehilim: "tehilim", tania: "tania" }[k] || "rambam");
    const nomJ = (k) => (k[0] === "r" ? (k === "r3" ? { es: "3 perakim", en: "3 chapters", he: "ג׳ פרקים" }[prefs.idiomaApp] : { es: "1 perek", en: "1 chapter", he: "פרק אחד" }[prefs.idiomaApp]) : TD[k]);
    const hrefJ = (k) => `#/leer/jitas/${k}_${iso(ahora)}`;
    const jitasHoy = TD ? `<section class="b-ancho jitas-hoy">
        <div class="semana-cab"><b>${esc(TD.titulo)}</b><a href="#/diario">${esc(TD.de(claves.filter((k) => hoyH.includes(k)).length, claves.length))}${flechaAdelante()}</a></div>
        <div class="jitas-est ${claves.length > 3 ? "muchos" : ""}" style="--n:${claves.length}">
          ${claves.map((k) => `<a class="lib ${TAPAS_CLARAS[tapaJ(k)] || ""}" href="${hrefJ(k)}" aria-label="${esc(nomJ(k))}"><img src="assets/tapas/${tapaJ(k)}.webp" alt="" width="400" height="600"><span class="lib-tit"><b lang="he">${esc(k[0] === "r" ? "רמב״ם" : D.HEB[k])}</b><i></i><small>${esc(nomJ(k))}</small></span>${hoyH.includes(k) ? `<span class="lib-hecho">${I.check}</span>` : ""}</a>`).join("")}
          <div class="est-tabla"></div>
          ${claves.map((k) => `<a class="jitas-pie ${hoyH.includes(k) ? "hecho" : ""}" href="${hrefJ(k)}" data-clave="${k}"><b>${esc(nomJ(k))}</b></a>`).join("")}
        </div></section>` : "";

    // La mesa: el libro abierto donde quedaste
    const tam = (s) => (s.length > 13 ? "t-s" : s.length > 7 ? "t-m" : "");
    const imgMesa = `<img src="assets/libro-abierto.webp" alt="" width="1000" height="556">`;
    let mesa;
    if (ultimo) {
      const o = obraPorId(ultimo.obra), secs = o.secciones || [], s = secs.find((x) => x.id === ultimo.seccion) || { titulo: { shajarit: { es: "Shajarit", en: "Shacharit", he: "שחרית" }, minja: { es: "Minjá", en: "Mincha", he: "מנחה" }, maariv: { es: "Maariv", en: "Maariv", he: "ערבית" } }[(ultimo.seccion || "").replace("tefila-", "")] || {} };
      const i = secs.indexOf(s), pct = i >= 0 ? Math.max(2, Math.round(((i + 1) / secs.length) * 100)) : Math.round(ultimo.pct || 0);
      const he = ((o.titulo || {}).he || nom(o.titulo)).split(/\s*[·(]\s*/)[0];
      const tefM = /^tefila-(\w+)/.exec(ultimo.seccion || "");
      const hrefMesa = tefM ? `#/tefila/${tefM[1]}` : `#/leer/${o.id}/${ultimo.seccion}${ultimo.ref ? "?s=" + encodeURIComponent(ultimo.ref) : ""}`;
      mesa = `<a class="mesa" href="${esc(hrefMesa)}">
        <span class="mesa-etq">${esc(t("continuar"))} · ${esc(cuando(ultimo.at))}</span>
        <span class="mesa-libro">${imgMesa}
          <span class="mesa-pag der ${tam(he)}" lang="he" dir="rtl"><b>${esc(he)}</b>${prefs.idiomaApp === "he" ? "" : `<i></i><small>${esc((s.titulo || {}).he || "")}</small>`}</span>
          <span class="mesa-pag izq ${tam(nom(o.titulo))}">${prefs.idiomaApp === "he" ? `<b>${esc(nom(s.titulo))}</b>` : `<b>${esc(nom(o.titulo))}</b><small>${esc(nom(s.titulo))}</small>`}</span>
        </span>
        <span class="mesa-pie"><span class="mesa-barra"><i style="width:${pct}%"></i></span><span class="btn pri mesa-btn">${esc(t("seguirLeyendo"))} ${flechaAdelante()}</span></span></a>`;
    } else {
      mesa = `<a class="mesa" href="#/biblioteca">
        <span class="mesa-libro">${imgMesa}
          <span class="mesa-pag der" lang="he" dir="rtl"><b>חברותא</b><i></i><small>בואו נלמד</small></span>
          <span class="mesa-pag izq t-s"><b>${esc(t("empezar"))}</b></span>
        </span>
        <span class="mesa-pie"><span class="btn pri mesa-btn">${esc(t("explorar"))} ${flechaAdelante()}</span></span></a>`;
    }

    // Un libro por categoría, para entrar a la biblioteca
    const lomos = CATEGORIAS.filter((c) => OBRAS.some((o) => o.categoria === c.id)).map((c) => {
      const tp = TAPA_CAT[c.id] || "guemara";
      return `<a class="lib ${TAPAS_CLARAS[tp] || ""}" href="#/biblioteca/${c.id}" aria-label="${esc(nom(c.nombre))}"><img src="assets/tapas/${tp}.webp" alt="" loading="lazy" width="400" height="600"><span class="lib-tit"><b lang="he">${esc(c.heb)}</b>${prefs.idiomaApp !== "he" ? `<i></i><small>${esc(nom(c.nombre))}</small>` : ""}</span></a>`;
    }).join("");

    const recientes = OBRAS.slice(-4).reverse();

    const nNotas = Object.keys(datos.notas).length;
    const atajo = (href, ic, num, txt, tono) => `<a class="tile atajo atajo-${tono}" href="${href}"><span class="atajo-ic">${ic}</span><span><b>${num}</b><small>${esc(txt)}</small></span><span class="atajo-flecha" aria-hidden="true">${flechaAdelante()}</span></a>`;
    pintar(`
      <div class="inicio-grid">
        <div class="inicio-col">
          <section class="saludo">
            <div class="saludo-fecha"><span class="heb" lang="he">${esc(fechaHebrea(ahora))}</span><i></i><span>${esc(civil)}</span></div>
            <h1>${prefs.idiomaApp !== "he" ? `<span lang="he">${hora < 12 && hora >= 5 ? "בוקר טוב" : hora < 19 && hora >= 5 ? "צהריים טובים" : "ערב טוב"}</span>` : ""}<span class="saludo-linea">${window.Extras ? window.Extras.htmlRacha() : ""}${esc(saludo)}</span></h1>
          </section>
          ${mesa}
          ${window.Mundo ? window.Mundo.htmlDestacado() : ""}
          ${window.Premium ? window.Premium.tarjetaPlanHoy() : ""}
        </div>
        <div class="bento">
          ${tarjetaJanuca()}
          ${jitasHoy}
          ${tefila}
          ${window.Extras ? window.Extras.htmlHorarios(zmanim) : ""}
          ${window.Ensen ? window.Ensen.htmlInicio() : ""}
          <div class="tile b-ancho semana"><img class="semana-velas" src="assets/ui/velas.webp" alt="" width="1100" height="345" loading="lazy">
            <div class="semana-cab"><b>${esc(t("semana"))}</b><span>${esc(n ? t("estudiasteDias", n) : t("empezaSemana"))}</span></div>
            <div class="dias">${dias}</div>
            <p class="dias-ayuda">${racha ? `<em class="racha">${esc({ es: `Jitas ${racha} días seguidos`, en: `Chitas ${racha} days in a row`, he: `חת״ת ${racha} ימים ברצף` }[prefs.idiomaApp] || "")}</em> · ` : ""}${esc({ es: "Tocá un día para ver qué estudiaste", en: "Tap a day to see what you studied", he: "לחצו על יום כדי לראות מה נלמד בו" }[prefs.idiomaApp] || "")}</p>
          </div>
          ${window.Extras ? window.Extras.htmlMedallas() : ""}
        </div>
      </div>

      <div class="estanteria">
        <section class="est">
          <div class="est-cab"><h2>${esc(t("biblioteca"))}</h2><a href="#/biblioteca">${esc(t("verTodo"))}${flechaAdelante()}</a></div>
          <div class="est-fila">${lomos}</div><div class="est-tabla"></div>
        </section>
        ${recientes.length ? `<section class="est">
          <div class="est-cab"><h2>${esc(t("recientes"))}</h2></div>
          <div class="est-fila">${recientes.map((o) => libro(o)).join("")}</div><div class="est-tabla"></div>
        </section>` : ""}
      </div>

      <section class="sec">${tarjetaDonar()}</section>
      <section class="sec">${tarjetaDedicaciones()}</section>
      ${pieApp()}`);
    document.querySelectorAll(".dias .dia").forEach((b) => (b.onclick = () => hojaDia(b.dataset.d)));
    if (window.Extras) { window.Extras.atarHorarios(() => { const y = scrollY; pantallaInicio(); scrollTo(0, y); }); window.Extras.atarRacha(); if (window.Ensen) window.Ensen.llenarInicio(); if (window.Mundo) { window.Mundo.atarCinta(); window.Mundo.llenarDestacado(); } window.Extras.alEntrar("inicio"); }
    const $tef = $(".tefila");
    if ($tef) $tef.querySelectorAll(".tef-flecha").forEach((b) => (b.onclick = () => {
      const i = (+$tef.dataset.i + +b.dataset.p + 3) % 3; $tef.dataset.i = i;
      const c = $tef.querySelector(".tef-centro");
      c.href = "#/tefila/" + TEF[i][0];
      c.querySelector(".tef-etq").textContent = i === tefAhora ? { es: "Ahora", en: "Now", he: "עכשיו" }[prefs.idiomaApp] : "\u00a0";
      c.querySelector(".tef-he").textContent = TEF[i][1];
      c.querySelector(".tef-sub").textContent = TEF[i][2][prefs.idiomaApp] + " · " + tefSub[i][prefs.idiomaApp];
      c.querySelectorAll(".tef-puntos i").forEach((x, j) => x.classList.toggle("si", j === i));
      c.classList.remove("cambia"); void c.offsetWidth; c.classList.add("cambia");
    }));
    if (D) D.plan(ahora).then((items) => {

    }).catch(() => {});
  }

  // Salida y puesta del sol aproximadas (algoritmo NOAA simplificado), Jerusalén por defecto
  function zmanim(fecha, lat = 31.778, lon = 35.235) {
    const rad = Math.PI / 180, d = new Date(fecha); d.setHours(12, 0, 0, 0);
    const n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
    const g = 2 * Math.PI / 365 * (n - 1);
    const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const ang = (alt) => Math.acos((Math.sin(alt * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec))) / rad;
    const mediodiaUTC = 720 - 4 * lon - eq; // minutos UTC
    const aHora = (minUTC) => { const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); x.setUTCMinutes(minUTC); return x; };
    const netz = mediodiaUTC - 4 * ang(-0.833), shkia = mediodiaUTC + 4 * ang(-0.833), hz = (shkia - netz) / 12; // hora zmanit (GR"A)
    return {
      alot: aHora(mediodiaUTC - 4 * ang(-16.1)),
      netz: aHora(netz), szt: aHora(netz + 4 * hz), minjaG: aHora(mediodiaUTC + hz / 2),
      jatzot: aHora(mediodiaUTC),
      shkia: aHora(mediodiaUTC + 4 * ang(-0.833)),
      tzeit: aHora(mediodiaUTC + 4 * ang(-8.5))
    };
  }

  // Detalle de un día de la semana: qué se estudió
  /* ---------- Donaciones ---------- */
  const TX_DON = {
    es: { tit: "Sumate a sostener Jabruta", sub: "Jabruta es gratis y sin publicidad. Tu donación ayuda a sumar libros, traducciones y audio para todos.", btn: "Donar", corto: "Apoyá el proyecto", gracias: "¿Te sirvió este estudio? Ayudá a que siga creciendo.", luego: "Ahora no", fiesta: "¡Completaste el día! Si Jabruta te acompaña, podés ayudar a sostenerlo." },
    en: { tit: "Help keep Jabruta going", sub: "Jabruta is free and ad-free. Your donation helps add books, translations and audio for everyone.", btn: "Donate", corto: "Support the project", gracias: "Did this study help you? Help it keep growing.", luego: "Not now", fiesta: "Day complete! If Jabruta is part of your learning, you can help sustain it." },
    he: { tit: "עזרו לקיים את חברותא", sub: "חברותא חינמית וללא פרסומות. התרומה שלכם מוסיפה ספרים, תרגומים ושמע לכולם.", btn: "לתרומה", corto: "תמכו בפרויקט", gracias: "הלימוד עזר לכם? עזרו לו להמשיך לגדול.", luego: "לא עכשיו", fiesta: "השלמתם את היום! אם חברותא מלווה אתכם, אפשר לעזור לקיים אותה." } };
  const txDon = () => TX_DON[prefs.idiomaApp] || TX_DON.es;
  const btnDonar = (cls = "") => `<a class="btn-donar ${cls}" href="#/donar" data-donar>${I.corazon || "♥"}<span>${esc(txDon().btn)}</span></a>`;
  // Quien ya donó no ve más los avisos: mensual para siempre, una vez durante 90 días (en este dispositivo)
  function esDonante() {
    try { const d = JSON.parse(localStorage.getItem("jabruta.donante") || "null"); return !!d && (d.mensual || Date.now() - d.t < 90 * 864e5); } catch (e) { return false; }
  }
  /* ---------- Dedicaciones (Leilui nishmat, Refuá shlemá, Hatzlajá, En honor de) ---------- */
  const DD = ["nishmat", "refua", "hatzlaja", "honor"];
  const TXD = {
    es: { tit: "Dedicaciones", sub: "El estudio en Jabruta se dedica a la memoria, la salud y el éxito de nuestros seres queridos.", dd: { nishmat: "Leilui nishmat", refua: "Refuá shlemá", hatzlaja: "Hatzlajá", honor: "En honor de" }, vacio: "Todavía no hay nombres. Podés ser el primero en dedicar.", dedicar: "Dedicar una donación", nombres: (n) => (n === 1 ? "1 nombre" : `${n} nombres`) },
    en: { tit: "Dedications", sub: "Learning on Jabruta is dedicated to the memory, health and success of our loved ones.", dd: { nishmat: "In memory of", refua: "For the healing of", hatzlaja: "For the success of", honor: "In honor of" }, vacio: "No names yet. You can be the first to dedicate.", dedicar: "Dedicate a donation", nombres: (n) => (n === 1 ? "1 name" : `${n} names`) },
    he: { tit: "הקדשות", sub: "הלימוד בחברותא מוקדש לזכר, לבריאות ולהצלחת יקירינו.", dd: { nishmat: "לעילוי נשמת", refua: "לרפואה שלמה", hatzlaja: "להצלחת", honor: "לכבוד" }, vacio: "עדיין אין שמות. אפשר להיות הראשונים להקדיש.", dedicar: "הקדשת תרומה", nombres: (n) => `${n} שמות` }
  };
  const txDed = () => TXD[prefs.idiomaApp] || TXD.es;
  let dedCache = null, dedAt = 0;
  async function cargarDedicaciones() {
    if (dedCache && Date.now() - dedAt < 300000) return dedCache;
    try {
      const { data, error } = await sb.rpc("dedicaciones_lista");
      if (error) throw error;
      dedCache = data || []; dedAt = Date.now();
      try { localStorage.setItem("jabruta.dedicaciones", JSON.stringify(dedCache)); } catch (e) { /* sin lugar */ }
    } catch (e) { try { dedCache = JSON.parse(localStorage.getItem("jabruta.dedicaciones") || "[]"); } catch (er) { dedCache = []; } }
    return dedCache;
  }
  function tarjetaDedicaciones() {
    const T = txDed();
    setTimeout(async () => {
      const l = await cargarDedicaciones();
      DD.forEach((k) => { const el = document.querySelector(`.dd-home [data-ddn="${k}"]`); const n = l.filter((x) => x.tipo === k).length; if (el) el.textContent = n ? T.nombres(n) : ""; });
    });
    return `<div class="dd-home">
      <div class="dd-home-cab"><h2>${esc(T.tit)}</h2><p>${esc(T.sub)}</p></div>
      <div class="dn-dd dd-home-op">${DD.map((k) => `<a href="#/dedicaciones?t=${k}" data-dd-ir="${k}"><img src="assets/ui/dd-${k}.webp" alt="" width="300" height="300" loading="lazy"><span>${esc(T.dd[k])}</span><small data-ddn="${k}"></small></a>`).join("")}</div>
    </div>`;
  }
  async function pantallaDedicaciones(tipo) {
    const T = txDed();
    if (!DD.includes(tipo)) tipo = "nishmat";
    barra({ titulo: T.tit, atras: "#/" });
    pintarNav("inicio");
    const pintarLista = (l) => {
      const ns = l.filter((x) => x.tipo === tipo);
      const $l = document.getElementById("dd-lista"); if (!$l) return;
      $l.innerHTML = ns.length ? ns.map((x) => `<li><img src="assets/ui/dd-${tipo}.webp" alt="" width="300" height="300"><span><small>${esc(T.dd[tipo])}</small><b>${esc(x.nombre)}</b></span></li>`).join("") : `<li class="dd-vacio">${esc(T.vacio)}</li>`;
    };
    pintar(`<div class="dd-pag">
      <p class="dd-pag-sub">${esc(T.sub)}</p>
      <div class="dn-dd dd-tabs" role="tablist">${DD.map((k) => `<button role="tab" data-ddt="${k}" aria-pressed="${k === tipo}"><img src="assets/ui/dd-${k}.webp" alt="" width="300" height="300"><span>${esc(T.dd[k])}</span></button>`).join("")}</div>
      <ul class="dd-lista" id="dd-lista"><li class="dd-vacio">…</li></ul>
      <a class="btn-donar dd-dedicar" href="#/dedicar?t=${tipo}">${I.corazon || "♥"}<span>${esc(T.dedicar)}</span></a>
    </div>`);
    $app.querySelectorAll("[data-ddt]").forEach((b) => (b.onclick = () => { history.replaceState(null, "", `#/dedicaciones?t=${b.dataset.ddt}`); pantallaDedicaciones(b.dataset.ddt); }));
    pintarLista(dedCache || []);
    pintarLista(await cargarDedicaciones());
  }

  // Corazones que suben al tocar el corazón de la tarjeta de donar
  function tirarCorazones(btn) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = btn.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const COL = ["#c0564b", "#e07a6e", "#d4a64a", "#b8423a", "#f0a59b"];
    for (let i = 0; i < 3; i++) {
      const h = document.createElement("span");
      h.className = "corazon-vuela"; h.textContent = "♥";
      const dx = (i - 1) * 16 + (Math.random() - .5) * 8, sube = 46 + Math.random() * 22, tam = 12 + Math.random() * 5;
      h.style.cssText = `left:${cx}px;top:${r.top}px;font-size:${tam}px;color:${COL[i]}`;
      document.body.appendChild(h);
      h.animate([
        { transform: "translate(-50%,-50%) scale(.4)", opacity: 0 },
        { transform: `translate(calc(-50% + ${dx * .4}px), calc(-50% - ${sube * .35}px)) scale(1)`, opacity: .95, offset: .3 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% - ${sube}px)) scale(.85)`, opacity: 0 }
      ], { duration: 1300, delay: i * 140, easing: "ease-out", fill: "both" }).onfinish = () => h.remove();
    }
    btn.animate([{ transform: "scale(1)" }, { transform: "scale(.93)" }, { transform: "scale(1.03)" }, { transform: "scale(1)" }], { duration: 400, easing: "ease-out" });
    if (window.UI && window.UI.sonido) try { window.UI.sonido("latido"); } catch (e) { /* sin sonido */ }
    if (navigator.vibrate) navigator.vibrate([20, 110, 15]);
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-corazones]"); if (b) tirarCorazones(b); });
  function tarjetaDonar(chica) {
    if (esDonante()) return "";
    const T = txDon();
    return chica
      ? `<div class="donar-tira"><span>${esc(T.gracias)}</span>${btnDonar()}</div>`
      : `<div class="donar2"><button type="button" class="donar2-ic" data-corazones aria-label="♥">${I.corazon || "♥"}</button><span class="donar2-txt"><b>${esc(T.tit)}</b><small>${esc(T.sub)}</small></span><div class="donar2-cont" data-contador></div>${btnDonar("grande")}</div>`;
  }
  // Aviso suave cada tanto: a la 5.ª visita, y después cada 12 visitas (nunca dos veces en 5 días)
  const TX_AV = {
    es: { banner: "Jabruta es gratis gracias a quienes donan. ¿Te sumás?", donar: "Donar", cerrar: "Cerrar" },
    en: { banner: "Jabruta is free thanks to people who give. Join them?", donar: "Donate", cerrar: "Close" },
    he: { banner: "חברותא חינמית בזכות התורמים. מצטרפים?", donar: "לתרומה", cerrar: "סגירה" } };
  const ahora = () => Date.now(), hora = 36e5;
  const leerN = (k) => +(localStorage.getItem(k) || 0);
  // Hoja grande al abrir la app (en Inicio): desde la 3.ª visita, cada 3 visitas y nunca dos veces en 30 horas
  // Nunca encima del tutorial: espera a que el de Inicio ya se haya visto (o estén apagados),
  // a que no haya ninguno abierto, y a que pasen al menos 2 días desde la primera visita
  const tutLibre = (k = "inicio") => { try { const v = alm.get("tutVistos", {}) || {}; return !document.querySelector(".tut-capa, .intro") && (alm.get("tutApagado", false) || (!!v.inicio && (k === "inicio" || !!v[k]))); } catch (e) { return false; } };
  const veteranoDon = () => { const p = leerN("jabruta.primeraVisita"); if (!p) { localStorage.setItem("jabruta.primeraVisita", ahora()); return false; } return ahora() - p > 48 * hora; };
  // El cartelito chico puede salir desde el primer día, pero solo a quien ya entró a un libro y salió, y un buen rato después del cartel del mail
  const yaLeyo = () => veteranoDon() || leerN("jabruta.salioDeLibro") > 0;
  const trasCorreo = () => !window.Correo || window.Correo.dejaDonar();
  function avisoDonar() {
    try {
      // Una visita cuenta una sola vez cada 30 minutos (recargar no suma)
      let n = leerN("jabruta.visitas");
      if (ahora() - leerN("jabruta.ultimaVisita") > 0.5 * hora) { n++; localStorage.setItem("jabruta.visitas", n); }
      localStorage.setItem("jabruta.ultimaVisita", ahora());
      if (!veteranoDon() || !trasCorreo() || esDonante() || n < 3 || n % 3 !== 0 || ahora() - leerN("jabruta.donarVisto") < 30 * hora) return;
      setTimeout(() => {
        if (location.hash && location.hash !== "#/") return;
        if (!tutLibre("inicio")) return;
        if (!$hoja.hidden && !$hoja.classList.contains("fuera")) return;
        localStorage.setItem("jabruta.donarVisto", ahora());
        const T = txDon();
        abrirHoja(`<div class="donar-hoja"><span class="donar2-ic grande">${I.corazon || "♥"}</span><h2>${esc(T.tit)}</h2><p>${esc(T.sub)}</p>${btnDonar("grande")}<button class="btn" data-cerrar-don>${esc(T.luego)}</button></div>`,
          () => { const c = document.querySelector("[data-cerrar-don]"); if (c) c.onclick = cerrarHoja; const d = document.querySelector("#hoja [data-donar]"); if (d) d.addEventListener("click", () => cerrarHoja()); });
        addEventListener("hashchange", () => { if (document.querySelector("#hoja .donar-hoja")) cerrarHoja(); }, { once: true });
      }, 4500);
    } catch (e) {}
  }
  // Cartelito chico al entrar a un libro o a la Biblioteca (nunca leyendo): como mucho cada 8 horas
  let bannerT = null;
  function bannerDonar() {
    try {
      if (!yaLeyo() || !trasCorreo() || esDonante() || ahora() - leerN("jabruta.bannerVisto") < 8 * hora) return;
      clearTimeout(bannerT);
      bannerT = setTimeout(() => {
        const h = location.hash;
        if (!(h.startsWith("#/obra/") || h.startsWith("#/biblioteca")) || document.querySelector(".donar-banner") || !tutLibre("biblioteca") || !trasCorreo() || (!$hoja.hidden && !$hoja.classList.contains("fuera"))) return;
        localStorage.setItem("jabruta.bannerVisto", ahora());
        const T = TX_AV[prefs.idiomaApp] || TX_AV.es, el = document.createElement("div");
        el.className = "donar-banner"; el.setAttribute("role", "status");
        el.innerHTML = `<img src="assets/ui/pushke.webp" alt="" width="420" height="412"><span>${esc(T.banner)}</span><a class="btn-donar" href="#/donar" data-donar>${I.corazon || "♥"}<span>${esc(T.donar)}</span></a><button class="donar-banner-x" aria-label="${esc(T.cerrar)}">×</button>`;
        document.body.appendChild(el);
        const fuera = () => { el.classList.add("sale"); setTimeout(() => el.remove(), 350); removeEventListener("hashchange", fuera); };
        el.querySelector(".donar-banner-x").onclick = fuera;
        el.querySelector("[data-donar]").addEventListener("click", fuera);
        addEventListener("hashchange", fuera);
        setTimeout(fuera, 12000);
      }, 1800);
    } catch (e) {}
  }
  // Redes de Jabruta (pie del inicio). Si "url" está vacía, el botón no se muestra.
  const REDES = [
    { id: "canal", nombre: "WhatsApp", txt: { es: "Canal", en: "Channel", he: "ערוץ" }, url: "https://whatsapp.com/channel/0029VbE7eMd0gcfIybddKU2m", svg: '<path fill="currentColor" d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm8.4-18.2A11.8 11.8 0 0 0 1.8 17.8L.1 24l6.3-1.7A11.8 11.8 0 0 0 24 12c0-3.2-1.2-6.1-3.6-8.4z"/>' },
    { id: "ig", nombre: "Instagram", txt: "@jabrutaoficial", url: "https://www.instagram.com/jabrutaoficial/", svg: '<path fill="none" stroke="currentColor" stroke-width="1.9" d="M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3z M12 7.9a4.1 4.1 0 1 0 0 8.2 4.1 4.1 0 0 0 0-8.2z"/><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor"/>' },
    { id: "fb", nombre: "Facebook", txt: "Jabruta", url: "https://www.facebook.com/share/19R73wnusa/", svg: '<path fill="currentColor" d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z"/>' },
  ];
  function pieApp() {
    const TODAS = OBRAS.concat(window.COMENTARIOS || []);
    const nSec = TODAS.reduce((a, o) => a + (o.secciones || []).length, 0);
    const T = { es: ["libros", "secciones", "idiomas", "Creada por", "Hecha con cariño para el estudio de la Torá"], en: ["books", "sections", "languages", "Created by", "Made with care for Torah study"], he: ["ספרים", "סימנים", "שפות", "נוצר על ידי", "נעשה באהבה ללימוד התורה"] }[prefs.idiomaApp] || [];
    const num = (n) => n.toLocaleString(prefs.idiomaApp === "he" ? "he-IL" : prefs.idiomaApp);
    return `<footer class="pie2">
      <img class="adorno" src="assets/ui/adorno.webp" alt="" width="900" height="97" loading="lazy">
      <img class="logo logo-claro" src="assets/logo.png" alt="Jabruta" width="120" height="83" loading="lazy"><img class="logo logo-oscuro" src="assets/logo-oscuro.png" alt="Jabruta" width="120" height="83" loading="lazy">
      <p class="pie2-ver"><span lang="he">חברותא</span> · ${esc(prefs.idiomaApp === "he" ? "גרסה" : prefs.idiomaApp === "en" ? "Version" : "Versión")} 1.0</p>
      <div class="pie2-datos"><span><b>${num(totalLibros())}</b>${esc(T[0])}</span><span><b>${num(nSec)}</b>${esc(T[1])}</span><span><b>3</b>${esc(T[2])}</span></div>
      <p class="pie2-frase">${esc(T[4])}</p>
      ${btnDonar()}
      <a class="pie2-wa" href="https://wa.me/972539325551?text=${encodeURIComponent({ es: "Hola, les escribo por Jabruta", en: "Hi, I'm writing about Jabruta", he: "שלום, זה לגבי חברותא" }[prefs.idiomaApp] || "Hola")}" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm8.4-18.2A11.8 11.8 0 0 0 1.8 17.8L.1 24l6.3-1.7A11.8 11.8 0 0 0 24 12c0-3.2-1.2-6.1-3.6-8.4z"/></svg>
        <span><b>${esc({ es: "Escribinos por WhatsApp", en: "Message us on WhatsApp", he: "כתבו לנו בוואטסאפ" }[prefs.idiomaApp])}</b><small dir="ltr">+972 53-932-5551</small></span></a>
      <div class="pie2-mas">
        <a class="pie2-btn" href="mailto:contact@jabruta.com"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M4 6h16v12H4z M4 7l8 6 8-6"/></svg><span><b>${esc({ es: "Escribinos un mail", en: "Email us", he: "שלחו לנו מייל" }[prefs.idiomaApp])}</b><small dir="ltr">contact@jabruta.com</small></span></a>
        <a class="pie2-btn pie2-err" href="https://wa.me/972539325551?text=${encodeURIComponent({ es: "Hola, quiero reportar un error en Jabruta:\n\nDónde (libro y sección): \nQué pasa: ", en: "Hi, I want to report an error in Jabruta:\n\nWhere (book and section): \nWhat happens: ", he: "שלום, ברצוני לדווח על טעות בחברותא:\n\nאיפה (ספר ופרק): \nמה קורה: " }[prefs.idiomaApp] || "")}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M12 3 2.5 20h19L12 3z M12 10v4.5 M12 17.3v.2"/></svg><span><b>${esc({ es: "Reportar un error", en: "Report an error", he: "דיווח על טעות" }[prefs.idiomaApp])}</b><small>${esc({ es: "Te lleva a WhatsApp", en: "Opens WhatsApp", he: "נפתח בוואטסאפ" }[prefs.idiomaApp])}</small></span></a>
      </div>
      <p class="pie2-seg">${esc({ es: "Seguinos", en: "Follow us", he: "עקבו אחרינו" }[prefs.idiomaApp] || "Seguinos")}</p>
      <div class="pie2-mas pie2-redes">${REDES.filter((r) => r.url).map((r) => `<a class="pie2-btn pie2-${r.id}" href="${r.url}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">${r.svg}</svg><span><b>${esc(r.nombre)}</b><small dir="ltr">${esc(r.txt.es ? r.txt[prefs.idiomaApp] || r.txt.es : r.txt)}</small></span></a>`).join("")}</div>
      <details class="pie2-sobre">
        <summary>${esc({ es: "Sobre Jabruta", en: "About Jabruta", he: "על חברותא" }[prefs.idiomaApp])}</summary>
        ${({ es: ["Jabruta es una app gratuita y sin publicidad para estudiar Torá en español, inglés y hebreo. Reúne el Tanaj, la Guemará, la Mishná, el Shulján Aruj, el Rambam, el Tania, sidurim de distintos nusajim y el Jitas diario, con el texto original siempre al lado de la traducción.",
            "Muchas traducciones y explicaciones se hicieron con ayuda de herramientas automáticas y se van revisando de a poco. No todos los textos fueron verificados por un rav: pueden tener errores. Usá Jabruta para estudiar, compará siempre con el texto original y, en cuestiones prácticas de halajá, consultá a tu rav.",
            "Si encontrás un error, tocá los tres puntitos del párrafo y reportalo, o escribinos por WhatsApp: nos ayuda muchísimo.",
            "Jabruta se sostiene con donaciones. Cada aporte ayuda a sumar libros, traducciones, revisión y audio para todos."],
          en: ["Jabruta is a free, ad-free app to study Torah in Spanish, English and Hebrew, with the original text always next to the translation.",
            "Many translations and explanations were made with the help of automatic tools and are being reviewed gradually. Not every text has been checked by a rabbi and some may contain errors. Use Jabruta to study, always compare with the original, and ask your rabbi on practical halakhic questions.",
            "If you find an error, tap the three dots of the paragraph to report it, or message us on WhatsApp.",
            "Jabruta is supported by donations."],
          he: ["חברותא היא אפליקציה חינמית וללא פרסומות ללימוד תורה, עם הטקסט המקורי לצד התרגום.",
            "חלק מהתרגומים נעשו בעזרת כלים אוטומטיים ונבדקים בהדרגה. לא כל הטקסטים נבדקו על ידי רב. בשאלות הלכה למעשה יש לשאול רב.",
            "מצאתם טעות? דווחו דרך שלוש הנקודות או בוואטסאפ.",
            "חברותא מתקיימת מתרומות."] }[prefs.idiomaApp] || []).map((x) => `<p>${esc(x)}</p>`).join("")}
      </details>
      <a class="pie2-biner" href="https://binerstudio.pages.dev/" target="_blank" rel="noopener"><small>${esc(T[3])}</small><img src="assets/ui/biner.webp" alt="" width="240" height="218" loading="lazy"><b>Biner Studio</b></a>
      <div class="pie2-der"><b>© ${new Date().getFullYear()} Jabruta</b><p>${esc(txDerechos())}</p><a href="#/creditos">${esc({ es: "Créditos y licencias", en: "Credits and licenses", he: "קרדיטים ורישיונות" }[prefs.idiomaApp] || "Créditos y licencias")}</a> <span aria-hidden="true">·</span> <a href="#/privacidad">${esc(L_PRIV())}</a></div>
    </footer>`;
  }
  const EMBLEMA = { jumash: "jumash", tehilim: "tehilim", tania: "tania", r3: "rambam", r1: "rambam", sm: "smitzvot" };
  function hojaDia(isoD) {
    const D = window.Diario; if (!D) return;
    const [y, m, dd] = isoD.split("-").map(Number), d = new Date(y, m - 1, dd, 12), TD = D.L();
    const h = D.hechos(isoD), claves = ["jumash", "tehilim", "tania"].concat(D.prefs().rambam);
    const futuro = isoD > iso(new Date()), lib = datos.dias.includes(isoD);
    const fila = (ok, txt, k) => `<li class="dia-fila ${ok ? "si" : ""}">${k ? `<img class="dia-em" src="assets/ui/em-${EMBLEMA[k]}.webp" alt="" width="200" height="200">` : `<span class="dia-em dia-em-ic">${I.biblioteca}</span>`}<span class="dia-nom">${esc(txt)}</span><span class="dia-marca">${ok ? I.check : ""}</span></li>`;
    const nJ = ["jumash", "tehilim", "tania"].filter((k) => h.includes(k)).length;
    const resumen = futuro ? { es: "Todavía no llegó este día", en: "This day hasn't come yet", he: "היום הזה עוד לא הגיע" }
      : nJ === 3 ? { es: "Hiciste el Jitas completo", en: "You did the full Chitas", he: "השלמת חת״ת" }
      : nJ ? { es: `Hiciste ${nJ} de 3 del Jitas`, en: `You did ${nJ} of 3 of Chitas`, he: `נלמדו ${nJ} מתוך 3 בחת״ת` }
      : { es: "No marcaste Jitas este día", en: "No Chitas marked this day", he: "לא סומן חת״ת ביום זה" };
    const tot = claves.length + 1, hechasD = claves.filter((k) => h.includes(k)).length + (lib ? 1 : 0);
    abrirHoja(`<div class="dia-cab ${nJ === 3 ? "completo" : ""}">
        <div class="dia-cab-txt"><small>${esc(d.toLocaleDateString(prefs.idiomaApp, { weekday: "long", day: "numeric", month: "long" }))}</small><h2 lang="he">${esc(fechaHebrea(d))}</h2><p>${esc(resumen[prefs.idiomaApp] || resumen.es)}</p></div>
        <div class="dia-num"><b>${hechasD}</b><small>/ ${tot}</small></div>
      </div>
      <div class="dia-barra" aria-hidden="true"><i style="width:${Math.round(hechasD * 100 / tot)}%"></i></div>
      <ul class="dia-lista">${claves.map((k) => fila(h.includes(k), TD[k], k)).join("")}
      ${fila(lib, { es: "Estudio en la biblioteca", en: "Library study", he: "לימוד בספרייה" }[prefs.idiomaApp] || "")}</ul>
      <a class="btn pri dia-abrir" href="#/diario?d=${isoD}">${esc({ es: "Abrir el Jitas de ese día", en: "Open that day's Chitas", he: "לחת״ת של היום הזה" }[prefs.idiomaApp] || "")} ${flechaAdelante()}</a>`);
  }

  function primeraVezSesion(clave) {
    try { if (sessionStorage.getItem("jabruta.visto." + clave)) return false; sessionStorage.setItem("jabruta.visto." + clave, "1"); } catch (e) { return false; }
    return true;
  }
  // ---------- Libros con tapa ----------
  const TAPAS_CLARAS = { tania: "clara", sidur: "clara", tehilim: "azul" };
  const TAPA_CAT = { tefila: "sidur", halaja: "halaja", guemara: "guemara", mishna: "mishna", tanaj: "jumash", jasidut: "tania", musar: "tehilim", midrash: "maamarim", kabala: "maamarim", majshava: "rambam" };
  function tapaDe(o) {
    const id = o.id || "", he = (o.titulo && o.titulo.he) || "";
    if (o.categoria === "tefila" || /^sidur/.test(id)) return "sidur";
    if (/^rambam/.test(id)) return "rambam";
    if (o.categoria === "tanaj") return /תהי?לים/.test(he) ? "tehilim" : /^midrash/.test(id) ? "maamarim" : "jumash";
    if (o.categoria === "jasidut") return /tania|tora-or|likutei-tora/.test(id) ? "tania" : "maamarim";
    return TAPA_CAT[o.categoria] || "guemara";
  }
  const tamTitulo = (s) => (s.length > 13 ? "t-s" : s.length > 7 ? "t-m" : "");
  // El título hebreo va sobre la tapa; lo que sigue a un "·" baja como segunda línea
  function partesTitulo(o) {
    const [a, b] = String(o.titulo.he || nom(o.titulo)).split(/\s*[·(]\s*/);
    return { a, b: b || "", sub: prefs.idiomaApp !== "he" && o.titulo.he ? nom(o.titulo) : "" };
  }
  // En la biblioteca va el sidur completo para estudiar; el de rezar se abre desde el inicio (#/tefila/…)
  const obrasDeCat = (id) => id === "tefila"
    ? OBRAS.filter((o) => o.categoria === "tefila" && !/^sidur-/.test(o.id)).sort((a, b) => (b.id === "libro-sidur") - (a.id === "libro-sidur"))
    : OBRAS.filter((o) => o.categoria === id);
  // La única cuenta de "libros" de la app: lo que se ve en la Biblioteca (los comentarios van dentro de su libro)
  const totalLibros = () => CATEGORIAS.reduce((n, c) => n + obrasDeCat(c.id).length, 0);
  function libro(o) {
    const tapa = tapaDe(o), p = partesTitulo(o);
    if (o.tef) return `<a class="lib ${TAPAS_CLARAS[tapa] || ""} ${tamTitulo(p.a)}" href="#/tefila/${o.tef}" data-tapa="${tapa}" aria-label="${esc(nom(o.titulo))}">
      <img src="assets/tapas/${tapa}.webp" alt="" loading="lazy" width="400" height="600">
      <span class="lib-tit"><b lang="he">${esc(p.a)}</b>${p.sub ? `<i></i><small>${esc(p.sub)}</small>` : ""}</span></a>`;
    const leyendo = datos.hist.length && datos.hist[0].obra === o.id;
    return `<a class="lib ${TAPAS_CLARAS[tapa] || ""} ${tamTitulo(p.a)}" href="#/obra/${esc(o.id)}" ${/^sidur-/.test(o.id) ? "" : "data-abre"} data-tapa="${tapa}" aria-label="${esc(nom(o.titulo))}">
      <img src="assets/tapas/${tapa}.webp" alt="" loading="lazy" width="400" height="600">
      <span class="lib-tit"><b lang="he">${esc(p.a)}</b>${p.b ? `<em lang="he">${esc(p.b)}</em>` : ""}${p.sub ? `<i></i><small>${esc(p.sub)}</small>` : ""}</span>${leyendo ? '<i class="lib-cinta"></i>' : ""}</a>`;
  }

  // Al tocar un libro: se acerca, se abre y aparecen sus dos páginas (js/libro.js)
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a.lib[data-abre]");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (window.Libro && window.Libro.abrir(a)) e.preventDefault();
  });

  // ---------- Biblioteca ----------
  // Subcategorías (data/subcategorias.json): las vacías no se muestran y lo que no tiene una va al final, en «Otros»
  let subcats = {};
  function gruposDe(catId, obras) {
    const subs = subcats[catId];
    if (!subs) return [{ obras }];
    const usadas = new Set(subs.flatMap((s) => s.obras));
    const otros = subs.find((s) => s.id === "otros") || { id: "otros", nombre: { es: "Otros", en: "Others", he: "אחרים" }, obras: [] };
    return subs.filter((s) => s !== otros).concat(otros)
      .map((s) => ({ id: s.id, nombre: s.nombre, obras: obras.filter((o) => s.obras.includes(o.id) || (s === otros && !usadas.has(o.id))) }))
      .filter((g) => g.obras.length);
  }
  const librosPorFila = () => Math.max(3, Math.min(8, Math.floor((Math.min(innerWidth, 1100) - 30) / 118)));
  function pantallaBiblioteca(catId) {
    const cat = catPorId(catId);
    barra({ titulo: cat ? nom(cat.nombre) : t("biblioteca"), sub: cuenta(cat ? obrasDeCat(cat.id).length : totalLibros(), "obra1", "obras"), atras: cat ? "#/biblioteca" : null });
    pintarNav("biblioteca");
    const chips = `<div class="chips" role="group">
      <a class="chip" href="#/biblioteca" aria-pressed="${!cat}">${esc(t("todo"))}</a>
      ${CATEGORIAS.map((c) => `<a class="chip" href="#/biblioteca/${c.id}" aria-pressed="${cat === c}" style="--c:${c.lomo}"><span class="punto"></span>${esc(nom(c.nombre))}</a>`).join("")}
    </div>`;
    if (cat) {
      // Una categoría: todos sus libros, estante por estante (separados por subcategoría si las tiene)
      const obras = obrasDeCat(cat.id), n = librosPorFila();
      const estantes = (lista) => {
        let h = "";
        for (let i = 0; i < lista.length; i += n) h += `<div class="est"><div class="est-fila fija" style="--n:${n}">${lista.slice(i, i + n).map(libro).join("")}</div><div class="est-tabla"></div></div>`;
        return h;
      };
      pintar(`${chips}<div class="estanteria">${obras.length
        ? gruposDe(cat.id, obras).map((g) => (g.nombre ? `<section class="sub-cat" data-sub="${esc(g.id)}"><div class="est-cab"><h2>${esc(nom(g.nombre))}<small>${g.obras.length}</small></h2></div>${estantes(g.obras)}</section>` : estantes(g.obras))).join("")
        : vacio(I.biblioteca, t("sinObrasCat"), t("sinObrasCatSub"))}</div>`);
      return;
    }
    // Toda la biblioteca: un estante por categoría, que se desliza de costado
    pintar(`${chips}<div class="estanteria">${CATEGORIAS.map((c) => {
      const obras = obrasDeCat(c.id); if (!obras.length) return "";
      const ver = obras.slice(0, 10), resto = obras.length - ver.length;
      return `<section class="est">
        <div class="est-cab"><h2>${esc(nom(c.nombre))}<small>${obras.length}</small></h2><a href="#/biblioteca/${c.id}">${esc(t("verTodo"))}${flechaAdelante()}</a></div>
        <div class="est-fila">${ver.map(libro).join("")}${resto > 0 ? `<a class="lib-mas" href="#/biblioteca/${c.id}" aria-label="${esc(t("verTodo"))}"><b>+${resto}</b><small>${esc(t("verTodo"))}</small></a>` : ""}</div>
        <div class="est-tabla"></div></section>`;
    }).join("") || vacio(I.biblioteca, t("sinObrasCat"), t("sinObrasCatSub"))}</div>`);
  }

  // ---------- Obra: el libro abierto, con portada e índice (js/libro.js) ----------
  function pantallaObra(obraId) {
    const o = obraPorId(obraId);
    pintarNav("biblioteca");
    if (!o || !window.Libro) { barra({ titulo: t("biblioteca"), atras: "#/biblioteca" }); pintar(vacio(I.biblioteca, t("textoNoDisp"))); return; }
    barra({ titulo: nom(o.titulo), atras: "#/biblioteca/" + o.categoria, libro: true });
    window.Libro.pantallaObra(o);
  }

  // ---------- Créditos y licencias (una sola página; los libros muestran sólo el autor) ----------
  const CREDITOS = [
    ["Talmud Bavli", "Traducción al inglés: Koren–Steinsaltz (CC BY-NC)"],
    ["Talmud Ierushalmi", "Traducción al inglés: Heinrich Guggenheimer (CC BY)"],
    ["Mishná", "Traducción al inglés: Mishnah Yomit, Dr. Joshua Kulp (CC BY)"],
    ["Midrash Rabá", "Traducción al inglés: Midrash Rabbah, edición colaborativa (CC BY)"],
    ["Mishné Torá", "Texto hebreo: Wikisource (CC BY-SA) · Traducción al inglés: Eliyahu Touger, Moznaim (CC BY-NC)"],
    ["Sefer HaMitzvot · Shaarei Teshuvá", "Traducción al inglés: Rabbi Francis Nataf (CC0)"],
    ["Tania · Torá Or · Likutei Torá · Shulján Aruj HaRav · Derej Mitzvoteja", "Kehot Publication Society (CC BY-NC)"],
    ["Likutei Sijot", "Kehot Publication Society"],
    ["Shaar HaIjud", "Traducción al inglés: Rabbi Amiram Markel (CC BY)"],
    ["Kuntres HaHitpaalut", "Fundación Neirot"],
    ["Mesilat Iesharim · Jovot HaLevavot", "Traducción al inglés: Rabbi Yosef Sebag (CC BY)"],
    ["Orjot Tzadikim", "Texto hebreo con nekudot (CC BY-SA) · Traducción al inglés: Seymour J. Cohen (CC BY)"],
    ["Kuzari", "Texto hebreo: Proyecto Ben Yehuda (CC BY-SA) · Traducción al inglés: Hirschfeld, 1905"],
    ["Kitzur Shulján Aruj", "Traducción al inglés: Rabbi Avrohom Davis, Metsudah (CC BY)"],
    ["Zohar", "Traducción al inglés: Soncino, 1933 (parcial)"],
    ["Moré Nevujim", "Texto hebreo: Ibn Tibon · Traducción al inglés: Friedländer, 1903"],
    ["Ein Iaakov", "Traducción al inglés: S. H. Glick, 1916"],
    ["Tanaj", "Traducción al inglés: JPS 1917"],
    ["Sidurim", "Sidur Metsudá (1981) · Torat Emet · Edición Shaliehsaboo · Open Siddur Project (transcripción de Shmuel Gonzales)"],
    ["Diccionario", "Klein (CC BY-NC) y Jastrow"],
    ["Calendario de estudio diario", "Hebcal (CC BY 4.0)"],
    ["Voz", "ElevenLabs · BlueTTS, de Maxim Melichov (MIT; decodificador basado en Supertonic, OpenRAIL-M; condiciones en jabruta.com/assets/voz/LICENCIAS.txt) · Voces de LibriTTS-R (CC BY 4.0) · Voces libres del proyecto Piper: davefx (CC0) y carlfm, dominio público · Para escucharte en las charlas: Whisper, de OpenAI (MIT)"]
  ];
  const txDerechos = () => ({ es: "El diseño, el código y los contenidos propios son de Jabruta. Los textos originales y las traducciones de terceros pertenecen a sus autores.",
    en: "The design, code and original content belong to Jabruta. Original texts and third-party translations belong to their authors.",
    he: "העיצוב, הקוד והתכנים המקוריים שייכים לחברותא. טקסטי המקור ותרגומים של אחרים שייכים ליוצריהם." }[prefs.idiomaApp] || "");
  const CRED_HE = { "Talmud Bavli": "תלמוד בבלי", "Talmud Ierushalmi": "תלמוד ירושלמי", "Mishná": "משנה", "Midrash Rabá": "מדרש רבה", "Mishné Torá": "משנה תורה", "Sefer HaMitzvot · Shaarei Teshuvá": "ספר המצוות · שערי תשובה", "Tania · Torá Or · Likutei Torá · Shulján Aruj HaRav · Derej Mitzvoteja": "תניא · תורה אור · לקוטי תורה · שולחן ערוך הרב · דרך מצוותיך", "Likutei Sijot": "לקוטי שיחות", "Shaar HaIjud": "שער היחוד", "Kuntres HaHitpaalut": "קונטרס ההתפעלות", "Mesilat Iesharim · Jovot HaLevavot": "מסילת ישרים · חובות הלבבות", "Orjot Tzadikim": "אורחות צדיקים", "Kuzari": "ספר הכוזרי", "Kitzur Shulján Aruj": "קיצור שולחן ערוך", "Zohar": "זוהר", "Moré Nevujim": "מורה נבוכים", "Ein Iaakov": "עין יעקב", "Tanaj": "תנ״ך", "Sidurim": "סידורים", "Diccionario": "מילון", "Calendario de estudio diario": "לוח הלימוד היומי", "Voz": "קול" };
  const creditoHe = ([a, b]) => [CRED_HE[a] || a, [["Traducción al inglés", "תרגום לאנגלית"], ["Texto hebreo con nekudot", "טקסט עברי מנוקד"], ["Texto hebreo", "טקסט עברי"], ["Wikisource", "ויקיטקסט"], ["Proyecto Ben Yehuda", "פרויקט בן־יהודה"], ["Fundación Neirot", "קרן נרות"], [", edición colaborativa", ", מהדורה שיתופית"], ["(parcial)", "(חלקי)"], ["Ibn Tibon", "אבן תיבון"], ["Sidur Metsudá", "סידור מצודה"], ["Torat Emet", "תורת אמת"], ["Edición Shaliehsaboo", "מהדורת Shaliehsaboo"], ["transcripción de", "הקלדה:"], [" y Jastrow", " ו־Jastrow"]].reduce((s, [x, y]) => s.replace(x, y), b)];
  const creditoEn = (c) => c.map((x) => [["Traducción al inglés", "English translation"], ["Texto hebreo con nekudot", "Hebrew text with vowels"], ["Texto hebreo", "Hebrew text"], ["Proyecto Ben Yehuda", "Project Ben-Yehuda"], ["Fundación Neirot", "Neirot Foundation"], [", edición colaborativa", ", community edition"], ["(parcial)", "(partial)"], ["Edición Shaliehsaboo", "Shaliehsaboo edition"], ["transcripción de", "transcribed by"], [" y Jastrow", " and Jastrow"], ["Diccionario", "Dictionary"], ["Calendario de estudio diario", "Daily study calendar"], ["Mishná", "Mishnah"], ["Mishné Torá", "Mishneh Torah"], ["Midrash Rabá", "Midrash Rabbah"], ["Talmud Ierushalmi", "Jerusalem Talmud"], ["Tanaj", "Tanakh"]].reduce((s, [p, q]) => s.replace(p, q), x).replace(/^Voz$/, "Voice"));
  // Cada licencia, con el link a su resumen oficial
  const LICENCIAS = { "CC BY-NC": "licenses/by-nc/4.0/", "CC BY-SA": "licenses/by-sa/4.0/", "CC BY 4.0": "licenses/by/4.0/", "CC BY": "licenses/by/4.0/", CC0: "publicdomain/zero/1.0/" };
  const conLicencias = (txt) => esc(txt).replace(/\((CC BY-NC|CC BY-SA|CC BY 4\.0|CC BY|CC0)\)/g, (_, l) => `<a class="cr-lic" href="https://creativecommons.org/${LICENCIAS[l]}" target="_blank" rel="noopener license">${l}</a>`);
  function pantallaCreditos() {
    const T = { es: ["Créditos y licencias", "Jabruta reúne textos de dominio público y textos publicados con licencias libres. Estas son las ediciones y traducciones que usamos, con su licencia."],
      en: ["Credits and licenses", "Jabruta brings together public-domain texts and texts released under open licenses. These are the editions and translations we use, with their licenses."],
      he: ["קרדיטים ורישיונות", "חברותא מאגדת טקסטים בנחלת הכלל וטקסטים שפורסמו ברישיונות פתוחים. אלה המהדורות והתרגומים שבהם אנו משתמשים, עם הרישיון של כל אחד."] }[prefs.idiomaApp] || [];
    pintarNav("inicio");
    barra({ titulo: T[0], atras: "#/" });
    pintar(`<div class="creditos"><p class="cr-intro">${esc(T[1])}</p><dl>${CREDITOS.map((c) => (prefs.idiomaApp === "he" ? creditoHe(c) : prefs.idiomaApp === "en" ? creditoEn(c) : c)).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${conLicencias(b)}</dd>`).join("")}</dl>
      <p class="cr-nota">${esc({ es: "Tocá una licencia para ver qué permite. El link lleva al resumen de la versión actual; algunas ediciones pueden usar una anterior.", en: "Tap a license to see what it allows. The link opens the summary of the current version; some editions may use an earlier one.", he: "לחצו על רישיון כדי לראות מה הוא מתיר. הקישור מוביל לתקציר הגרסה הנוכחית; ייתכן שחלק מהמהדורות משתמשות בגרסה קודמת." }[prefs.idiomaApp] || "")}</p>
      <div class="pie2-der"><b>© ${new Date().getFullYear()} Jabruta</b><p>${esc(txDerechos())}</p></div></div>`);
  }

  // ---------- Privacidad: qué se guarda y para qué. Si cambia lo que guarda la app, hay que cambiar esto ----------
  const L_PRIV = () => ({ es: "Privacidad", en: "Privacy", he: "פרטיות" }[prefs.idiomaApp] || "Privacidad");
  const MAIL_J = '<a class="cr-lic" href="mailto:contact@jabruta.com" dir="ltr">contact@jabruta.com</a>';
  const PRIVACIDAD = {
    es: ["Jabruta es para estudiar, no para juntar datos. No vendemos información de nadie ni ponemos rastreadores de publicidad. Acá está todo lo que se guarda y para qué.", [
      ["Si usás la app sin cuenta", "Tus favoritos, tus notas, lo que venías leyendo y tus ajustes quedan guardados en tu teléfono o computadora, no en nuestros servidores."],
      ["Si creás una cuenta", "Guardamos tu mail, tu nombre si lo ponés, y tus favoritos, notas, colecciones, historial y días de estudio, para que los tengas en todos tus dispositivos. La contraseña se guarda cifrada: nosotros no la podemos ver."],
      ["Visitas", "Contamos las visitas con un sistema propio. Anotamos qué pantalla o libro se abrió, el país, la zona horaria, el tipo de teléfono o computadora, el navegador, el idioma, el tamaño de pantalla y desde qué página llegaste. Va con un número al azar que identifica al navegador, no a vos. No guardamos tu dirección IP en esas estadísticas ni grabamos lo que hacés en la pantalla."],
      ["Mails", "Si te anotás para recibir Torá en tu mail, guardamos tu dirección, el idioma, la zona horaria y que aceptaste. Te podés dar de baja cuando quieras desde el link que va en cada mail."],
      ["Donaciones y dedicatorias", "El pago se hace en PayPal o Mercado Pago. Nosotros nunca vemos los datos de tu tarjeta. Guardamos el monto, la moneda, si se acreditó y el nombre de la dedicatoria, que se muestra en la app porque para eso se pone."],
      ["Ubicación", "Se usa solo si la permitís, para los horarios del día y para saber hacia dónde queda Jerusalem. Se guarda en tu dispositivo y no nos llega."],
      ["Errores y preguntas", "Si reportás un error, guardamos lo que escribiste. Si usás Jabruta IA, tu pregunta se manda a Anthropic, la empresa que hace esa IA, para poder responderte; guardamos solo cuántas preguntas hiciste por día."],
      ["Con quién trabajamos", "La app funciona con Cloudflare (la página) y Supabase (la base de datos). El calendario judío y el diccionario de palabras consultan servicios externos: les llega la fecha o la palabra que tocaste. Como en cualquier página de internet, esas empresas reciben la dirección IP de quien se conecta."],
      ["Menores", "Jabruta es para toda la familia y se puede usar sin cuenta. Si sos menor, pedile permiso a tus padres antes de crear una cuenta o dejar tu mail. Si sos padre o madre y querés que borremos los datos de tu hijo, escribinos."],
      ["Ver o borrar tus datos", "Escribinos a @ y te decimos qué tenemos tuyo, lo corregimos o lo borramos."]], "Última actualización: 29 de diciembre de 2026."],
    en: ["Jabruta is for studying, not for collecting data. We don't sell anyone's information and we don't use advertising trackers. Here is everything that is stored, and why.", [
      ["If you use the app without an account", "Your favorites, notes, reading position and settings are kept on your phone or computer, not on our servers."],
      ["If you create an account", "We store your email, your name if you give it, and your favorites, notes, collections, history and study days, so you have them on all your devices. Your password is stored encrypted: we can't see it."],
      ["Visits", "We count visits with our own system. We record which screen or book was opened, the country, time zone, type of device, browser, language, screen size and which site you came from. This goes with a random number that identifies the browser, not you. We don't store your IP address in these statistics and we don't record what you do on the screen."],
      ["Emails", "If you sign up for Torah in your inbox, we store your address, language, time zone and the fact that you agreed. You can unsubscribe at any time from the link in every email."],
      ["Donations and dedications", "Payment takes place on PayPal or Mercado Pago. We never see your card details. We store the amount, the currency, whether it went through and the name in the dedication, which is shown in the app because that is its purpose."],
      ["Location", "Used only if you allow it, for the times of the day and the direction of Jerusalem. It is kept on your device and never reaches us."],
      ["Error reports and questions", "If you report an error, we store what you wrote. If you use Jabruta AI, your question is sent to Anthropic, the company behind that AI, so it can be answered; we only store how many questions you asked per day."],
      ["Who we work with", "The app runs on Cloudflare (the site) and Supabase (the database). The Jewish calendar and the word dictionary query outside services: they receive the date or the word you tapped. As with any website, these companies receive the IP address of whoever connects."],
      ["Minors", "Jabruta is for the whole family and can be used without an account. If you are a minor, ask your parents before creating an account or leaving your email. If you are a parent and want us to delete your child's data, write to us."],
      ["See or delete your data", "Write to @ and we'll tell you what we have, correct it or delete it."]], "Last updated: December 29, 2026."],
    he: ["חברותא נועדה ללימוד, לא לאיסוף מידע. איננו מוכרים מידע של אף אחד ואין אצלנו מעקב לצורכי פרסום. הנה כל מה שנשמר, ולשם מה.", [
      ["שימוש בלי חשבון", "המועדפים, ההערות, המקום שבו עצרתם וההגדרות נשמרים בטלפון או במחשב שלכם, ולא בשרתים שלנו."],
      ["אם פותחים חשבון", "אנו שומרים את כתובת המייל, את השם אם נתתם, ואת המועדפים, ההערות, האוספים, ההיסטוריה וימי הלימוד, כדי שיהיו לכם בכל המכשירים. הסיסמה נשמרת מוצפנת ואיננו יכולים לראות אותה."],
      ["ביקורים", "אנו סופרים ביקורים במערכת משלנו: איזה מסך או ספר נפתח, המדינה, אזור הזמן, סוג המכשיר, הדפדפן, השפה, גודל המסך ומאיזה אתר הגעתם. לכך מצורף מספר אקראי שמזהה את הדפדפן, לא אתכם. איננו שומרים את כתובת ה-IP בנתונים האלה ואיננו מקליטים את מה שעושים על המסך."],
      ["מיילים", "אם נרשמתם לקבל תורה למייל, אנו שומרים את הכתובת, השפה, אזור הזמן ואת הסכמתכם. אפשר להסיר את עצמכם בכל עת דרך הקישור שבכל מייל."],
      ["תרומות והקדשות", "התשלום נעשה ב-PayPal או ב-Mercado Pago. איננו רואים לעולם את פרטי הכרטיס. אנו שומרים את הסכום, המטבע, אם התשלום התקבל ואת השם שבהקדשה, שמוצג באפליקציה כי זו מטרתו."],
      ["מיקום", "משמש רק אם אישרתם, לזמני היום ולכיוון ירושלים. הוא נשמר במכשיר שלכם ואינו מגיע אלינו."],
      ["דיווחים ושאלות", "אם דיווחתם על טעות, אנו שומרים את מה שכתבתם. אם השתמשתם ב-AI של חברותא, השאלה נשלחת ל-Anthropic, החברה שמפעילה אותו, כדי שיוכל לענות; אנו שומרים רק כמה שאלות נשאלו בכל יום."],
      ["עם מי אנו עובדים", "האפליקציה פועלת על Cloudflare (האתר) ו-Supabase (מסד הנתונים). הלוח העברי והמילון פונים לשירותים חיצוניים, שמקבלים את התאריך או את המילה שנגעתם בה. כמו בכל אתר, חברות אלה מקבלות את כתובת ה-IP של מי שמתחבר."],
      ["קטינים", "חברותא מיועדת לכל המשפחה ואפשר להשתמש בה בלי חשבון. אם אתם קטינים, בקשו רשות מההורים לפני פתיחת חשבון או השארת מייל. הורים שרוצים שנמחק את נתוני ילדם מוזמנים לכתוב לנו."],
      ["לראות או למחוק את הנתונים", "כתבו לנו אל @ ונאמר לכם מה שמור אצלנו, נתקן או נמחק."]], "עדכון אחרון: 29 בדצמבר 2026."]
  };
  function pantallaPrivacidad() {
    const T = PRIVACIDAD[prefs.idiomaApp] || PRIVACIDAD.es;
    pintarNav("inicio");
    barra({ titulo: L_PRIV(), atras: "#/" });
    pintar(`<div class="creditos privacidad"><p class="cr-intro">${esc(T[0])}</p><dl>${T[1].map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b).replace("@", MAIL_J)}</dd>`).join("")}</dl><p class="cr-nota">${esc(T[2])}</p></div>`);
  }

  // ---------- Lector ----------
  const lec = { obra: null, seccion: null, d: null, q: "", obs: null };

  // Dedicaciones de este libro: se muestran al final de cada apartado mientras estén vigentes
  const dedObra = {};
  async function llenarDedLec(obraId) {
    let l = dedObra[obraId];
    if (!l || Date.now() - l.t > 600000) {
      try { const { data } = await sb.rpc("dedicaciones_obra", { p_obra: obraId }); l = dedObra[obraId] = { t: Date.now(), d: data || [] }; } catch (e) { return; }
    }
    for (let i = 0; i < 30; i++) {
      if (!lec.obra || lec.obra.id !== obraId) return; // ya se pasó a otro libro
      const el = document.getElementById("ded-lec");
      if (el) {
        const LN = { es: "Dedicá este libro en memoria de un ser querido", en: "Dedicate this book in memory of a loved one", he: "הקדישו ספר זה לעילוי נשמת יקיריכם" }[prefs.idiomaApp] || "";
        const lnk = `<a class="ln-inv" href="#/dedicar?t=nishmat&lugar=${encodeURIComponent(obraId)}"><span lang="he">לעילוי נשמת</span>${esc(LN)}</a>`;
        if (!l.d.length) { el.innerHTML = lnk; el.classList.add("ln-solo"); el.hidden = false; if (window.Libro) window.Libro.reacomodar(); return; }
        el.classList.remove("ln-solo");
        const T = txDed(), HE = TXD.he.dd;
        el.innerHTML = `<small>${esc({ es: "Este estudio está dedicado", en: "This learning is dedicated", he: "לימוד זה מוקדש" }[prefs.idiomaApp] || "Este estudio está dedicado")}</small>` +
          l.d.map((x) => `<p><span lang="he">${esc(HE[x.tipo] || "")}</span><b>${esc(x.nombre)}</b>${prefs.idiomaApp !== "he" ? `<i>${esc(T.dd[x.tipo] || "")}</i>` : ""}</p>`).join("") + lnk;
        el.hidden = false; if (window.Libro) window.Libro.reacomodar(); return;
      }
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  async function pantallaLector(obraId, seccionId, params) {
    const tefL = /^tefila-(\w+)/.exec(String(seccionId || ""));
    if (tefL && /^sidur-/.test(obraId)) {
      const n = NUSAJIM.find((x) => x.obra === obraId); if (n && !prefs.nusaj) { prefs.nusaj = n.id; guardarPrefs(); }
      reenviar("#/tefila/" + tefL[1]); return;
    }
    let o = obraPorId(obraId);
    pintarNav("biblioteca");
    const esJitas = obraId === "jitas", atrasJ = "#/diario?d=" + String(seccionId).split("_")[1];
    let s = o && (o.secciones || []).find((x) => x.id === seccionId);
    const esComent = !!(o && o.comenta), vuelta = params.get("v");
    const atrasC = "#/leer/" + (o && o.comenta) + "/" + encodeURIComponent(seccionId) + (vuelta ? "?s=" + encodeURIComponent(vuelta) : "");
    barra({ titulo: o ? nom(o.titulo) : t("biblioteca"), sub: s ? nom(s.titulo) : "", atras: esJitas ? atrasJ : esComent ? atrasC : o ? "#/obra/" + o.id : "#/biblioteca", lector: true });
    let d = null;
    if (esJitas) {
      const hashAhora = location.hash;
      try { const r = await window.Diario.cargar(seccionId); o = r.obra; d = r.d; s = o.secciones.find((x) => x.id === seccionId); } catch (e) { d = null; }
      if (location.hash !== hashAhora) return;
      if (d) barra({ titulo: nom(o.titulo), sub: nom(s.titulo), atras: atrasJ, lector: true });
    } else {
    // Si tarda (primera vez o wifi lento), se avisa que está cargando en vez de dejar la pantalla quieta
    const hashC = location.hash;
    const tCarga = setTimeout(() => { if (location.hash === hashC) pintar(`<div class="cargando" role="status"><span class="cargando-pt" aria-hidden="true"><i></i><i></i><i></i></span>${esc(t("cargando") === "cargando" ? { es: "Cargando…", en: "Loading…", he: "טוען…" }[prefs.idiomaApp] : t("cargando"))}</div>`); }, 250);
    try { d = await cargarSeccion(obraId, seccionId); } catch (e) { d = null; }
    clearTimeout(tCarga);
    if (location.hash !== hashC) return;
    }
    if (!d) {
      if (navigator.onLine === false) { window.Red.cartel("leer"); pintar(vacio(I.estudio, { es: "Estás sin internet y esta parte todavía no está guardada en el celu. Cuando tengas conexión, abrila una vez (o descargala en Ajustes → Sin internet) y después vas a poder leerla offline.", en: "You're offline and this part isn't saved on your device yet. Open it once while connected (or download it in Settings → Offline) to read it offline.", he: "אין חיבור לאינטרנט והחלק הזה עוד לא נשמר במכשיר. פתחו אותו פעם אחת עם חיבור (או הורידו בהגדרות ← ללא אינטרנט) כדי לקרוא בלי אינטרנט." }[prefs.idiomaApp])); return; }
      pintar(vacio(I.estudio, t("textoNoDisp"))); window.Red.fallo("leer"); return;
    }
    Object.assign(lec, { obra: o, seccion: s || { id: seccionId, titulo: d.titulo || {} }, d, q: params.get("q") || "", tefila: null });
    marcarDia();
    // La primera vez que se abre el sidur de estudio, la explicación ya viene prendida
    if (obraId === "libro-sidur" && !alm.get("sidurExp", 0)) { alm.set("sidurExp", 1); prefs.capas = Object.assign({}, prefs.capas, { explicacion: true, traduccion: true }); guardarPrefs(); }
    if (o) registrarLectura(o.id, seccionId, progresoDe(o.id, seccionId));
    pintarLector();
    if (o && !esJitas) { const ss = o.secciones || [], i = ss.findIndex((x) => x.id === seccionId); if (i >= 0 && ss[i + 1]) precargar(o.id, ss[i + 1].id); }
    enlazarReferencias();
    if (window.Libro && window.Libro.activo()) { window.Libro.alAbrir(params); setTimeout(() => marcarDestino(params), 200); return; }
    const destino = params.get("s");
    if (destino) {
      const el = document.getElementById("s-" + destino);
      if (el) { setTimeout(() => { el.scrollIntoView({ block: "center", behavior: "smooth" }); el.classList.add("destello"); }, 120); }
    }
    marcarDestino(params);
  }

  function resaltar(textoEsc, q, hebreo) {
    if (!q) return textoEsc;
    const nq = sinNikud(q).trim();
    if (!nq) return textoEsc;
    const patron = nq.split("").map((c) => (/\s/.test(c) ? "\\s+" : c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + (hebreo ? "[\\u0591-\\u05C7]*" : ""))).join("");
    try { return textoEsc.replace(new RegExp(`(${patron})`, hebreo ? "g" : "gi"), '<mark class="marcado">$1</mark>'); }
    catch (e) { return textoEsc; }
  }

  // ---------- Janucá ----------
  function nocheJanuca() {
    if (!window.Luach) return null;
    const d = new Date(); if (d.getHours() < 4) d.setDate(d.getDate() - 1); // pasada la medianoche sigue siendo la misma noche
    const L = window.Luach.info(d);
    return { noche: L.janucaNoche, dia: L.januca ? window.Luach.diaJanuca(d) + 1 : null, viernes: d.getDay() === 5, sabado: d.getDay() === 6 };
  }
  function tarjetaJanuca() {
    const J = nocheJanuca(); if (!J || (!J.noche && !J.dia)) return "";
    const lg = prefs.idiomaApp;
    const sub = J.noche ? { es: `Esta noche: ${J.noche} ${J.noche === 1 ? "vela" : "velas"}`, en: `Tonight: ${J.noche} ${J.noche === 1 ? "candle" : "candles"}`, he: `הלילה: ${gem(J.noche)} נרות` }[lg]
      : { es: "Último día de Janucá", en: "Last day of Chanukah", he: "היום האחרון של חנוכה" }[lg];
    return `<a class="tile b-ancho januca-tile" href="#/januca"><span class="jan-mini" aria-hidden="true">${menora(J.noche || 8, true)}</span>
      <span class="fila-txt"><b lang="he">חנוכה שמח</b><small>${esc(sub)} · ${esc({ es: "Brajot y velas", en: "Blessings and candles", he: "ברכות והדלקה" }[lg])}</small></span></a>`;
  }
  function menora(n, mini) {
    // 8 velas de derecha a izquierda + el shamash en el medio; se encienden las n de la derecha
    const v = Array.from({ length: 8 }, (_, i) => 8 - i).map((pos) => `<i class="vela ${pos <= n ? "on" : ""}"></i>`);
    v.splice(4, 0, `<i class="vela shamash on"></i>`);
    return `<span class="menora ${mini ? "mini" : ""}">${v.join("")}</span>`;
  }
  function pantallaJanuca() {
    const lg = prefs.idiomaApp, J = nocheJanuca() || {};
    barra({ titulo: { es: "Janucá", en: "Chanukah", he: "חנוכה" }[lg], atras: "#/" });
    const n = J.noche;
    const B = [
      { he: "בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו, וְצִוָּנוּ לְהַדְלִיק נֵר חֲנֻכָּה.",
        es: "Bendito eres Tú, Hashem nuestro Di-s, Rey del universo, que nos santificó con Sus mitzvot y nos ordenó encender la vela de Janucá.",
        en: "Blessed are You, L-rd our G-d, King of the universe, who has sanctified us with His commandments and commanded us to kindle the Chanukah light." },
      { he: "בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, שֶׁעָשָׂה נִסִּים לַאֲבוֹתֵינוּ, בַּיָּמִים הָהֵם בַּזְּמַן הַזֶּה.",
        es: "Bendito eres Tú, Hashem nuestro Di-s, Rey del universo, que hizo milagros a nuestros padres en aquellos días, en esta época.",
        en: "Blessed are You, L-rd our G-d, King of the universe, who performed miracles for our forefathers in those days, at this time." },
      { he: "בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, שֶׁהֶחֱיָנוּ וְקִיְּמָנוּ וְהִגִּיעָנוּ לַזְּמַן הַזֶּה.",
        es: "Bendito eres Tú, Hashem nuestro Di-s, Rey del universo, que nos dio vida, nos sostuvo y nos hizo llegar a este momento.",
        en: "Blessed are You, L-rd our G-d, King of the universe, who has granted us life, sustained us, and enabled us to reach this occasion.", primera: true }
    ];
    const hanerot = { he: "הַנֵּרוֹת הַלָּלוּ אָנוּ מַדְלִיקִין עַל הַנִּסִּים וְעַל הַנִּפְלָאוֹת וְעַל הַתְּשׁוּעוֹת וְעַל הַמִּלְחָמוֹת שֶׁעָשִׂיתָ לַאֲבוֹתֵינוּ בַּיָּמִים הָהֵם בַּזְּמַן הַזֶּה, עַל יְדֵי כֹּהֲנֶיךָ הַקְּדוֹשִׁים. וְכָל שְׁמוֹנַת יְמֵי חֲנֻכָּה הַנֵּרוֹת הַלָּלוּ קֹדֶשׁ הֵם, וְאֵין לָנוּ רְשׁוּת לְהִשְׁתַּמֵּשׁ בָּהֶם אֶלָּא לִרְאוֹתָם בִּלְבָד, כְּדֵי לְהוֹדוֹת לְשִׁמְךָ עַל נִסֶּיךָ וְעַל נִפְלְאוֹתֶיךָ וְעַל יְשׁוּעוֹתֶיךָ.",
      es: "Estas velas las encendemos por los milagros, las maravillas, las salvaciones y las batallas que hiciste por nuestros padres en aquellos días, en esta época, por medio de Tus santos kohanim. Durante los ocho días de Janucá estas velas son sagradas y no tenemos permiso de usarlas, sino solo de mirarlas, para agradecer a Tu Nombre por Tus milagros, Tus maravillas y Tus salvaciones.",
      en: "We kindle these lights for the miracles, the wonders, the salvations and the battles You performed for our forefathers in those days, at this time, through Your holy kohanim. Throughout the eight days of Chanukah these lights are sacred; we may not make use of them, only look at them, in order to thank Your Name for Your miracles, Your wonders and Your salvations." };
    const como = {
      es: ["Se encienden al atardecer (en Jabad, a la shkiá). El viernes, antes de las velas de Shabat; el sábado, después de Havdalá.",
        "Las velas se ponen de derecha a izquierda: cada noche se agrega una a la izquierda.",
        "Primero se encienden el shamash y las brajot; después se enciende la vela nueva (la de la izquierda) y se sigue hacia la derecha.",
        "Después de encender se dice הנרות הללו."],
      en: ["Light at sunset (Chabad custom). On Friday, before the Shabbat candles; on Saturday night, after Havdalah.",
        "Candles are placed from right to left: each night one more is added on the left.",
        "Light the shamash, say the blessings, then light the newest candle (leftmost) and continue to the right.",
        "After lighting, say HaNerot Halalu."],
      he: ["מדליקים בשקיעה (מנהג חב״ד). ביום שישי – לפני נרות שבת; במוצאי שבת – אחרי הבדלה.",
        "מסדרים את הנרות מימין לשמאל: בכל לילה מוסיפים נר אחד משמאל.",
        "מדליקים את השמש, מברכים, ומדליקים קודם את הנר החדש (השמאלי) וממשיכים ימינה.",
        "אחרי ההדלקה אומרים הנרות הללו."]
    };
    const estado = n ? { es: `Esta noche se encienden ${n} ${n === 1 ? "vela" : "velas"} (más el shamash).`, en: `Tonight: ${n} ${n === 1 ? "candle" : "candles"} (plus the shamash).`, he: `הלילה מדליקים ${gem(n)} נרות (ועוד השמש).` }[lg]
      : J.dia ? { es: "Hoy es el último día de Janucá: ya no se encienden velas.", en: "Today is the last day of Chanukah: no more candles.", he: "היום היום האחרון של חנוכה." }[lg]
      : { es: "Ahora no es Janucá. Las brajot quedan acá para cuando llegue.", en: "It's not Chanukah now. The blessings are here for when it comes.", he: "עכשיו לא חנוכה." }[lg];
    const brajot = B.filter((b) => !b.primera || n === 1 || !n);
    pintar(`<section class="januca">
      <div class="tile jan-hero">${menora(n || 8)}<b lang="he">${n ? `לילה ${gem(n)} של חנוכה` : "חנוכה"}</b><p>${esc(estado)}</p></div>
      <h2 class="jan-tit">${esc({ es: "Brajot", en: "Blessings", he: "ברכות" }[lg])}</h2>
      ${brajot.map((b, i) => `<div class="tile jan-braja"><p class="original" lang="he" dir="rtl">${esc(b.he)}</p>${lg !== "he" ? `<p class="jan-tr">${esc(b[lg] || b.es)}</p>` : ""}${b.primera ? `<small>${esc({ es: "Solo la primera noche", en: "First night only", he: "רק בלילה הראשון" }[lg])}</small>` : ""}</div>`).join("")}
      <h2 class="jan-tit" lang="he">הנרות הללו</h2>
      <div class="tile jan-braja"><p class="original" lang="he" dir="rtl">${esc(hanerot.he)}</p>${lg !== "he" ? `<p class="jan-tr">${esc(hanerot[lg] || hanerot.es)}</p>` : ""}</div>
      <h2 class="jan-tit">${esc({ es: "Cómo se encienden", en: "How to light", he: "סדר ההדלקה" }[lg])}</h2>
      <ol class="tile jan-como">${(como[lg] || como.es).map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
    </section>`);
  }

  // ---------- Tefilá continua (sidur) ----------
  const TEF_DE = (id) => id.startsWith("minja-") ? "minja" : id.startsWith("maariv-") ? "maariv" : "shajarit";
  const sinPrefijo = (h) => String(h || "").replace(/^(שחרית|מנחה|ערבית) · /, "");
  // Costumbres (nusajim) del sidur
  const NUSAJIM = [
    { id: "jabad", obra: "sidur-jabad", he: "נוסח האריז״ל", es: "Jabad", en: "Chabad", d: { es: "Nusaj Arizal", en: "Nusach Ari", he: "חב״ד" } },
    { id: "ashkenaz", obra: "sidur-ashkenaz", he: "נוסח אשכנז", es: "Ashkenaz", en: "Ashkenaz", d: { es: "Ashkenazí", en: "Ashkenazi", he: "אשכנז" } },
    { id: "sefard", obra: "sidur-sefard", he: "נוסח ספרד", es: "Sefard", en: "Sefard", d: { es: "Jasídico", en: "Chassidic", he: "חסידי" } },
    { id: "edot", obra: "sidur-edot", he: "עדות המזרח", es: "Edot HaMizraj", en: "Edot HaMizrach", d: { es: "Sefaradí", en: "Sephardi", he: "ספרדי" } }];
  const nusajimDisp = () => NUSAJIM.filter((n) => n.id === "jabad" || obraPorId(n.obra));
  const nusajActual = () => nusajimDisp().find((n) => n.id === prefs.nusaj) || NUSAJIM[0];
  const TEF_LISTA = [["shajarit", "שחרית", { es: "Shajarit", en: "Shacharit", he: "שחרית" }, "manana"], ["minja", "מנחה", { es: "Minjá", en: "Mincha", he: "מנחה" }, "tarde"], ["maariv", "ערבית", { es: "Maariv", en: "Maariv", he: "ערבית" }, "noche"]];
  function tefilaDeAhora() { const a = new Date(), z = zmanim(a); return a >= z.alot && a < z.jatzot ? 0 : a >= z.jatzot && a < z.shkia ? 1 : 2; }
  // Cartel en el medio de la pantalla: qué tefilá y con qué costumbre
  function elegirTefila(inicial) {
    const lg = prefs.idiomaApp, ahoraI = tefilaDeAhora();
    let cual = inicial || TEF_LISTA[ahoraI][0], nus = nusajActual().id;
    const viejo = document.getElementById("tef-modal"); if (viejo) viejo.remove();
    const foco = document.activeElement;
    const el = document.createElement("div");
    el.id = "tef-modal"; el.className = "tm-fondo"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
    const T = { tit: { es: "¿Qué vas a rezar?", en: "What are you praying?", he: "מה מתפללים?" }, nus: { es: "¿Con qué costumbre?", en: "Which nusach?", he: "באיזה נוסח?" },
      ir: { es: "Empezar a rezar", en: "Start praying", he: "להתחיל להתפלל" }, ahora: { es: "Ahora", en: "Now", he: "עכשיו" },
      nota: { es: "La app recuerda la costumbre que elegiste.", en: "The app remembers your choice.", he: "האפליקציה זוכרת את הבחירה." } };
    el.innerHTML = `<div class="tm-caja" tabindex="-1">
      <button class="tm-cerrar btn-ic" type="button" aria-label="${esc(t("cerrar"))}">${I.cerrar}</button>
      <h2>${esc(T.tit[lg])}</h2>
      <div class="tm-tefs">${TEF_LISTA.map(([id, he, nm, foto], i) => `<button type="button" class="tm-tef" data-tef="${id}" data-foto="${foto}" aria-pressed="${id === cual}">
        ${i === ahoraI ? `<em>${esc(T.ahora[lg])}</em>` : ""}<b lang="he">${he}</b><small>${esc(nm[lg])}</small></button>`).join("")}</div>
      <h3>${esc(T.nus[lg])}</h3>
      <div class="tm-nusajim">${nusajimDisp().map((n) => `<button type="button" class="tm-nus" data-nus="${n.id}" aria-pressed="${n.id === nus}">
        <span class="tm-check" aria-hidden="true">${I.check}</span><b lang="he">${esc(n.he)}</b><small>${esc((n[lg] || n.es) + " · " + n.d[lg])}</small></button>`).join("")}</div>
      <button type="button" class="btn pri tm-ir">${esc(T.ir[lg])}</button>
      <p class="tm-nota">${esc(T.nota[lg])}</p></div>`;
    document.body.appendChild(el); if (window.Extras) window.Extras.bloquear("sidur", true);
    if (window.UI && window.UI.sonido) try { window.UI.sonido("abrir"); } catch (e) { /* sin sonido */ }
    const cerrar = () => { if (window.Extras) window.Extras.bloquear("sidur", false); el.classList.add("sale"); document.removeEventListener("keydown", tecla); setTimeout(() => el.remove(), 220); if (foco && foco.focus) try { foco.focus({ preventScroll: true }); } catch (e) { /* nada */ } };
    const tecla = (e) => { if (e.key === "Escape") { e.stopPropagation(); cerrar(); } };
    document.addEventListener("keydown", tecla);
    el.onclick = (e) => { if (e.target === el) cerrar(); };
    el.querySelector(".tm-cerrar").onclick = cerrar;
    el.querySelectorAll(".tm-tef").forEach((b) => b.onclick = () => { cual = b.dataset.tef; el.querySelectorAll(".tm-tef").forEach((x) => x.setAttribute("aria-pressed", x === b)); });
    el.querySelectorAll(".tm-nus").forEach((b) => b.onclick = () => { nus = b.dataset.nus; el.querySelectorAll(".tm-nus").forEach((x) => x.setAttribute("aria-pressed", x === b)); });
    el.querySelector(".tm-ir").onclick = () => {
      prefs.nusaj = nus; prefs.nusajElegido = true; guardarPrefs(); cerrar();
      const h = "#/tefila/" + cual;
      if (location.hash === h) rutear(); else location.hash = h;
    };
    requestAnimationFrame(() => el.querySelector(".tm-caja").focus({ preventScroll: true }));
  }
  // Cualquier enlace a una tefilá (inicio, biblioteca, búsqueda) abre primero el cartel
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#/tefila/"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    // Si ya eligió su nusaj, se abre directo (el nusaj se cambia desde adentro del sidur)
    if (prefs.nusajElegido && prefs.nusaj) { const h = a.getAttribute("href"); if (location.hash === h) rutear(); else location.hash = h; return; }
    elegirTefila(a.getAttribute("href").split("/")[2]);
  });
  // Qué secciones (de los sidurim que no son de Jabad) corresponden hoy, según la etiqueta de cada sección
  function tocaHoy(tag, L, cual) {
    if (!tag || !L) return true;
    switch (tag) {
      case "tajanun": return !(cual === "minja" ? L.sinTajanunMinja : L.sinTajanun);
      case "lunesjueves": return !!L.lunesJueves && !L.sinTajanun;
      case "tora": return !!L.toira;
      case "avinu": return !!L.avinuMalkenu;
      case "ayt": return !!L.ayt;
      case "rj": return !!L.rj;
      case "motzash": return !!L.motzaeiShabat;
      default: return true;
    }
  }
  async function pantallaTefila(o, cual, nomT) {
    const secs = (o.secciones || []).filter((x) => TEF_DE(x.id) === cual);
    barra({ titulo: nomT, sub: nom(o.titulo), atras: "#/", lector: true });
    if (!secs.length) { pintar(vacio(I.estudio, t("textoNoDisp"))); window.Red.fallo("leer"); return; }
    const hashAhora = location.hash;
    let partes = [];
    // Todo el texto de la tefilá queda guardado en el teléfono: la primera vez se baja de una sola vez, y después abre al instante
    const claves = secs.map((x) => "sec:" + o.id + "/" + x.id);
    let guardadas = await Promise.all(claves.map((k) => idb.get(k)));
    const faltan = secs.filter((x, i) => !(guardadas[i] && guardadas[i].segmentos && guardadas[i].segmentos.length)).map((x) => x.id);
    if (faltan.length) {
      pintar(`<div class="tef-cargando"><div class="tef-cargando-luz"></div><b lang="he">${esc(nomT)}</b><small>${esc(nom(o.titulo))}</small></div>`);
      try { await descargarSecciones(o, faltan); } catch (e) { /* se piden de a una abajo */ }
      if (location.hash !== hashAhora) return;
      guardadas = await Promise.all(claves.map((k) => idb.get(k)));
    } else if (enLinea() && Date.now() - alm.get("tefRev:" + o.id, 0) > 86400000) {
      alm.set("tefRev:" + o.id, Date.now());
      setTimeout(() => descargarSecciones(o, secs.map((x) => x.id)).catch(() => {}), 4000); // se actualiza por detrás una vez por día
    }
    try { partes = await Promise.all(secs.map((x, i) => guardadas[i] && guardadas[i].segmentos && guardadas[i].segmentos.length ? guardadas[i] : cargarSeccion(o.id, x.id, { fondo: false }))); } catch (e) { partes = []; }
    if (location.hash !== hashAhora) return;
    if (!partes.length || partes.some((x) => !x)) { pintar(vacio(I.estudio, t("textoNoDisp"))); window.Red.fallo("leer"); return; }
    // Lo que corresponde decir hoy (Tajanún, Torá, Halel, Iaalé veIavó, Al HaNisim, etc.)
    const LU = window.Luach, L = LU ? LU.paraTefila(cual) : null;
    const esJabad = o.id === "sidur-jabad";
    let bloques = secs.filter((x) => esJabad || tocaHoy(x.titulo && x.titulo.tag, L, cual)).map((x) => ({ x, p: partes[secs.indexOf(x)] })).map(({ x, p }) => ({ id: x.id, he: sinPrefijo(x.titulo.he || nom(x.titulo)),
      segs: (p.segmentos || []).filter((g) => !L || !esJabad || LU.filtrar(x.id, g, L, cual))
        .map((g) => L ? Object.assign({}, g, { nikud: LU.texto(g.nikud, L), original: LU.texto(g.original, L) }) : g) }));
    if (L && L.halel && cual === "shajarit") {
      try {
        const caps = await Promise.all([113, 114, 115, 116, 117, 118].map((c) => cargarSeccion("tanaj-27", String(c))));
        if (location.hash !== hashAhora) return;
        const medio = L.halel === "medio", segsH = [];
        const brajaA = "בָּרוּךְ אַתָּה יְיָ אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם, אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו, וְצִוָּנוּ לִגְמוֹר אֶת הַהַלֵּל:";
        const brajaB = "יְהַלְלוּךָ יְיָ אֱלֹהֵינוּ כָּל מַעֲשֶׂיךָ, וַחֲסִידֶיךָ צַדִּיקִים עוֹשֵׂי רְצוֹנֶךָ, וְכָל עַמְּךָ בֵּית יִשְׂרָאֵל בְּרִנָּה יוֹדוּ וִיבָרְכוּ וִישַׁבְּחוּ וִיפָאֲרוּ וִירוֹמְמוּ וְיַעֲרִיצוּ וְיַקְדִּישׁוּ וְיַמְלִיכוּ אֶת שִׁמְךָ מַלְכֵּנוּ, כִּי לְךָ טוֹב לְהוֹדוֹת וּלְשִׁמְךָ נָאֶה לְזַמֵּר, כִּי מֵעוֹלָם וְעַד עוֹלָם אַתָּה אֵל. בָּרוּךְ אַתָּה יְיָ, מֶלֶךְ מְהֻלָּל בַּתִּשְׁבָּחוֹת:";
        const add = (nik, tr) => segsH.push({ ref: o.id + ".shajarit-halel." + (segsH.length + 1), num: "", orden: segsH.length + 1, nikud: nik, original: sinNikud(nik), traduccion: tr || {}, explicacion: {} });
        add(brajaA);
        caps.forEach((c, i) => (c && c.segmentos || []).forEach((g) => {
          if (medio && (i === 2 || i === 3) && g.orden <= 11) return; // medio Halel: sin תהלים קט״ו א-יא ni קט״ז א-יא
          add(g.nikud || g.original, g.traduccion);
        }));
        add(brajaB);
        const iA = esJabad ? bloques.findIndex((b) => b.id === "shajarit-amida") : (() => { let k = -1; bloques.forEach((b, i) => { if (/amid|concluding-passage/.test(b.id)) k = i; }); return k; })();
        if (segsH.length > 2 && iA >= 0) bloques.splice(iA + 1, 0, { id: "shajarit-halel", he: L.halel === "medio" ? "חצי הלל" : "הלל", segs: segsH });
      } catch (e) { /* sin Halel si no se pudo cargar Tehilim */ }
    }
    bloques = bloques.filter((b) => b.segs.length);
    const segmentos = [].concat(...bloques.map((b) => b.segs));
    Object.assign(lec, { obra: o, seccion: { id: "tefila-" + cual, titulo: { es: nomT, en: nomT, he: nomT } }, d: { titulo: { he: nomT }, segmentos }, q: "",
      tefila: { cual, dia: L, obraId: o.id, nusaj: nusajActual(), secs: bloques.map((b) => ({ id: b.id, he: b.he })) } });
    marcarDia();
    pintarLector();
  }
  // Partes importantes de cada tefilá (para el botón "lo que sigue")
  const HITOS = {
    shajarit: [["ברכות השחר","asher-iatzar"],["ברכות התורה","birjot-hatora"],["תפילין","tefilin"],["קרבנות","trumat-hadeshen"],["הודו","shajarit-hodu"],["ברוך שאמר","shajarit-hodu","ברוך שאמר"],["אשרי","shajarit-mizmor-letoda","אשרי"],["ישתבח","shajarit-ishtabaj"],["ברכו","shajarit-ishtabaj","ברכו"],["קריאת שמע","shajarit-kriat-shema"],["שמונה עשרה","shajarit-amida"],["תחנון","shajarit-tajanun"],["קריאת התורה","shajarit-kriat-hatora"],["אשרי","shajarit-ashrei-uva-letzion"],["שיר של יום","shajarit-shir-shel-iom"],["עלינו","shajarit-ein-kelokeinu-aleinu","עלינו"]],
    minja: [["קרבן התמיד","minja-korban-tamid"],["אשרי","minja-ashrei"],["שמונה עשרה","minja-amida"],["תחנון","minja-tajanun"],["עלינו","minja-aleinu","עלינו"]],
    maariv: [["ברכו","maariv-vehu-rajum","ברכו"],["קריאת שמע","maariv-kriat-shema"],["שמונה עשרה","maariv-amida"],["עלינו","maariv-aleinu","עלינו"]]
  };
  const AMIDA = { shajarit: "shajarit-amida", minja: "minja-amida", maariv: "maariv-amida" };
  // En los otros nusajim, las partes importantes se buscan por el nombre de la sección
  const HITOS_GEN = [["ברכות השחר", /ברכות השחר/], ["קרבנות", /קרבנות|תמיד|הקטורת/], ["הודו", /^הודו/], ["ברוך שאמר", /ברוך שאמר|פסוקי/], ["ישתבח", /ישתבח/], ["ברכו", /^ברכו/],
    ["קריאת שמע", /^שמע|ק"ש|קריאת שמע/], ["שמונה עשרה", /עמידה|^אבות$/], ["תחנון", /תחנון|וידוי|נפילת/], ["קריאת התורה", /קריאת התורה|ספר תורה|ויהי בנסוע/], ["אשרי", /^אשרי/], ["עלינו", /^עלינו/]];
  function hitosGen(T) {
    const out = []; let desde = 0;
    HITOS_GEN.forEach(([et, re]) => { const i = T.secs.findIndex((s, k) => k >= desde && re.test(s.he)); if (i >= 0) { out.push([et, T.secs[i].id]); desde = i + 1; } });
    return out;
  }
  function elemHito(vista, sec, empieza) {
    if (!empieza) return document.getElementById("tc-" + sec);
    const arts = vista.querySelectorAll(`article.seif[data-ref^="${(lec.tefila && lec.tefila.obraId) || "sidur-jabad"}.${sec}."]`);
    for (const a of arts) if (sinNikud(a.textContent).trim().replace(/\s+/g, " ").startsWith(empieza)) return a;
    return document.getElementById("tc-" + sec);
  }
  function decorarTefila() {
    const T = lec.tefila; if (!T || !location.hash.startsWith("#/tefila/")) return;
    const vista = document.querySelector("#app .vista"); if (!vista) return;
    document.body.classList.add("en-tefila");
    vista.querySelectorAll(".lector-pie").forEach((x) => x.remove());
    const lc = vista.querySelector(".lector"); if (lc) lc.classList.add("tef-unico");
    if (T.dia && window.Luach && !vista.querySelector(".tef-dia")) {
      const L = T.dia, et = window.Luach.etiquetas(L), lg = prefs.idiomaApp;
      const avisoDia = L.shabat || L.iomTov ? { es: "Hoy es Shabat o Iom Tov: este sidur es el de entre semana.", en: "Today is Shabbat or Yom Tov: this is the weekday siddur.", he: "היום שבת או יום טוב: זה סידור של חול." }[lg]
        : (L.rj || L.jolHamoed) && T.cual === "shajarit" ? { es: "Después de Halel se reza Musaf (todavía no está en la app).", en: "Musaf follows Hallel (not in the app yet).", he: "אחרי ההלל מתפללים מוסף (עדיין לא באפליקציה)." }[lg] : "";
      const html = `<div class="tef-dia"><button type="button" class="tef-nusaj" id="tef-nusaj"><b lang="he">${esc(T.nusaj ? T.nusaj.he : "")}</b><small>${esc({ es: "Cambiar", en: "Change", he: "שינוי" }[lg])}</small></button><span class="heb" lang="he">${esc(fechaHebrea(new Date()))}</span>${et.map((x, i) => `<button type="button" class="chip tef-chip" data-et="${i}">${esc(x[lg] || x.es)}</button>`).join("")}${avisoDia ? `<p>${esc(avisoDia)}</p>` : ""}</div>`;
      const ref = lc || vista.firstElementChild; if (ref) ref.insertAdjacentHTML("afterbegin", html);
      const bn = document.getElementById("tef-nusaj"); if (bn) bn.onclick = () => elegirTefila(T.cual);
      // Cada etiqueta del día lleva a lo que cambia hoy en el sidur
      const DESTINO = { "קריאת התורה": ["קריאת התורה", "הוצאת ספר תורה", "ספר תורה"], "הלל שלם": ["הלל"], "חצי הלל": ["הלל"], "ראש חודש": ["יעלה ויבוא", "הלל"], "חול המועד": ["יעלה ויבוא", "הלל"],
        "חנוכה": ["על הניסים", "הלל"], "פורים": ["על הניסים"], "תענית": ["עננו", "אבינו מלכנו"], "עשרת ימי תשובה": ["אבינו מלכנו", "המלך הקדוש"], "שבת": [], "יום טוב": ["הלל"] };
      vista.querySelectorAll(".tef-chip").forEach((b) => (b.onclick = () => {
        const claves = DESTINO[et[+b.dataset.et].he] || [];
        for (const k of claves) {
          const h = (T.hitos || []).find((x) => x.et.includes(k)); if (h) return irAElemento(h.el);
          const sc = T.secs.find((x) => (x.he || "").includes(k)); if (sc) return irAElemento(document.getElementById("tc-" + sc.id));
          const kk = sinNikud(k);
          const art = [...vista.querySelectorAll("article.seif")].find((a) => sinNikud(a.textContent).includes(kk)); if (art) return irAElemento(art);
        }
        aviso({ es: "Hoy no cambia nada en esta tefilá por esto.", en: "Nothing changes in this prayer for this today.", he: "אין שינוי בתפילה זו בגלל זה." }[lg]);
      }));
    }
    T.secs.forEach((x) => {
      const art = vista.querySelector(`article.seif[data-ref^="${T.obraId}.${x.id}."]`);
      if (art) art.insertAdjacentHTML("beforebegin", `<h2 class="tef-cab" id="tc-${esc(x.id)}" lang="he" dir="rtl">${esc(x.he)}</h2>`);
    });
    const jab = T.obraId === "sidur-jabad";
    T.hitos = (jab ? HITOS[T.cual] || [] : hitosGen(T)).map(([et, sec, emp]) => ({ et, el: elemHito(vista, sec, emp) })).filter((h) => h.el);
    const iAm = jab ? T.secs.findIndex((x) => x.id === AMIDA[T.cual]) : T.secs.findIndex((x) => /amid|patriarchs/.test(x.id));
    let iFin = iAm; if (!jab) T.secs.forEach((x, i) => { if (i >= iAm && /amid|patriarchs|divine-might|holiness|kedus|knowledge|repentance|forgiveness|redemption|healing|prosperity|exiles|justice|enemies|righteous|jerusalem|david|response|temple-service|thanksgiving|birkat-kohanim|peace|concluding-passage/.test(x.id)) iFin = i; });
    T.amida = iAm >= 0 ? document.getElementById("tc-" + T.secs[iAm].id) : null;
    const amidaFin = iFin >= 0 && T.secs[iFin + 1] ? document.getElementById("tc-" + T.secs[iFin + 1].id) : null;
    T.amidaFin = amidaFin;
    // botón arriba a la derecha
    const b = $("#b-ajustes");
    if (b) { b.outerHTML = `<button class="tef-sigue" id="tef-sigue" lang="he" dir="rtl" hidden></button>`; }
    const sig = $("#tef-sigue");
    sig.onclick = () => menuPartes(T);
    vista.insertAdjacentHTML("beforeend", `<button class="brujula" id="brujula" hidden aria-label="Jerusalén"><span class="brj-rosa"><svg class="brj-flecha" viewBox="0 0 24 24"><path d="M12 2l5 14-5-3-5 3z" fill="currentColor"/></svg></span><small id="brj-txt">ירושלים</small></button>`);
    $("#brujula").onclick = activarBrujula;
    limpiarSidur(vista);
    actualizarTefila();
  }
  /* ---------- Sidur: página limpia y letra a gusto ---------- */
  // La letra del sidur se guarda aparte: se agranda o achica pellizcando con dos dedos
  const TEF_MIN = 20, TEF_MAX = 42;
  const enRango = (px) => Math.max(TEF_MIN, Math.min(TEF_MAX, px));
  const tamTef = () => enRango(prefs.tamTef || Math.max(27, (prefs.tam || 23) + 3));
  const ponerTamTef = (px) => document.documentElement.style.setProperty("--tam-tef", px + "px");
  // Ashrei viene con un párrafo por versículo: se junta para leerlo de corrido (con traducción queda versículo por versículo)
  function juntarAshrei(vista) {
    const A = [...vista.querySelectorAll("article.seif")], tx = (x) => sinNikud((x.querySelector(".original") || x).textContent).replace(/[^א-ת ]/g, "").trim();
    A.forEach((x, i) => {
      if (x.parentElement.classList.contains("tef-parr") || !tx(x).startsWith("אשרי יושבי ביתך") || tx(x).length > 120) return;
      const f = A.slice(i, i + 26).findIndex((y) => /^תהלת (יי|יהוה|ה) ידבר/.test(tx(y))); if (f < 2) return;
      const d = document.createElement("div"); d.className = "tef-parr"; x.before(d);
      A.slice(i, i + f + 1).forEach((y) => d.append(y, " "));
    });
  }
  function limpiarSidur(vista) {
    juntarAshrei(vista);
    ponerTamTef(tamTef());
    // Lo que contesta el público, las fuentes y las indicaciones van más chicas y suaves; lo que se reza queda bien negro
    const conNikud = /[\u05B0-\u05BC\u05C1\u05C2\u05C7]/, letra = /[א-ת]/;
    const conNik = conNikud.test((vista.querySelector(".original") || {}).textContent || "");
    vista.querySelectorAll(".original").forEach((p) => {
      const ws = [...p.querySelectorAll(".w")]; if (!ws.length) return;
      const nik = ws.filter((w) => conNikud.test(w.textContent)).length, hay = nik >= ws.length / 2;
      // Una indicación suelta en su propio renglón («בימות החמה:»), corta y sin nikud
      if (!nik && conNik && ws.length <= 12 && /:\s*$/.test(p.textContent)) { ws.forEach((w) => w.classList.add("w-ind")); return; }
      let prof = 0;
      // el texto entre palabras puede traer el paréntesis, así que se recorre todo en orden
      const tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      for (let n = tw.nextNode(); n; n = tw.nextNode()) {
        const tx = n.data, w = n.parentElement && n.parentElement.closest(".w"), abre = (tx.match(/[(\[]/g) || []).length, cierra = (tx.match(/[)\]]/g) || []).length;
        if (w && letra.test(tx)) {
          const s = sinNikud(tx).replace(/[^א-ת]/g, "");
          if (hay && !conNikud.test(tx) && !(/^(יי|יהוה|ה)$/.test(s) && !prof && !abre)) w.classList.add("w-ind");
          else if (prof > 0 || abre) w.classList.add("w-par");
        }
        prof = Math.max(0, prof + abre - cierra);
      }
    });
  }
  // El Jitas se lee con la misma página y la misma letra que el sidur
  function decorarJitas() {
    const es = !!(lec.obra && lec.obra.id === "jitas" && location.hash.startsWith("#/leer/jitas/"));
    document.body.classList.toggle("en-jitas", es); if (!es) return;
    const vista = document.querySelector("#app .vista"), lc = vista && vista.querySelector(".lector"); if (!lc) return;
    lc.classList.add("tef-unico");
    const s = lec.seccion || {}, he = (vista.querySelector(".lector-cab .heb-grande") || {}).textContent || "", sub = nom(s.titulo) || "";
    lc.insertAdjacentHTML("afterbegin", `<h2 class="tef-cab" lang="he" dir="rtl">${esc(he)}<small dir="auto">${esc(sub)}</small></h2>`);
    // El número va chiquito al empezar el versículo, como en el libro impreso
    lc.querySelectorAll("article.seif").forEach((a) => {
      const n = a.querySelector(".seif-num, .seif-etiqueta"), p = a.querySelector(".original, .fonetica, .capa"); if (!n || !p) return;
      p.insertAdjacentHTML("afterbegin", `<span class="jit-num" lang="he" dir="rtl" aria-hidden="true">${esc(n.textContent.trim())}</span>`);
    });
    limpiarSidur(vista);
  }
  // Pellizco: cambia el tamaño de la letra (no hace zoom de la pantalla) y el texto que estás leyendo queda en su lugar
  let pz = null, pzCuadro = 0, pzTm = 0;
  const distDedos = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
  const enSidur = () => (!!lec.tefila && document.body.classList.contains("en-tefila")) || document.body.classList.contains("en-jitas");
  function carteltam(px) {
    let c = document.getElementById("tef-tam"); if (!c) { c = document.createElement("div"); c.id = "tef-tam"; c.lang = "he"; c.setAttribute("aria-hidden", "true"); document.body.appendChild(c); }
    c.innerHTML = `<b style="font-size:${Math.round(20 + px * .5)}px">א</b><span dir="ltr">${Math.round(px / 27 * 100)}%</span>`;
    c.classList.add("ver"); clearTimeout(pzTm); pzTm = setTimeout(() => c.classList.remove("ver"), 700);
  }
  // Aplica el tamaño sosteniendo un punto del texto a la misma altura
  function tamConAncla(px, ancla) {
    ponerTamTef(px);
    if (ancla && ancla.el.isConnected) { const b = ancla.el.getBoundingClientRect(); const d = b.top + b.height * ancla.f - ancla.y; if (Math.abs(d) > .5) window.scrollBy({ top: d, behavior: "instant" }); }
  }
  function anclaEn(x, y) {
    const e = document.elementFromPoint(x, y), el = e && (e.closest(".w") || e.closest("article.seif, .tef-cab"));
    if (!el) return null;
    const b = el.getBoundingClientRect(); return { el, y, f: b.height ? Math.max(0, Math.min(1, (y - b.top) / b.height)) : 0 };
  }
  document.addEventListener("touchstart", (e) => {
    if (!enSidur() || e.touches.length !== 2 || !e.target.closest("#app")) { if (e.touches.length !== 2) pz = null; return; }
    const y = (e.touches[0].clientY + e.touches[1].clientY) / 2, x = (e.touches[0].clientX + e.touches[1].clientX) / 2;
    pz = { d: distDedos(e) || 1, base: tamTef(), px: tamTef(), ancla: anclaEn(x, y) };
    clearTimeout(fijarTm);
  }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    if (!pz || e.touches.length !== 2) return;
    if (e.cancelable) e.preventDefault();
    // Suave: un movimiento chico no hace nada, y abrir los dedos el doble agranda la letra un 40 %, no el doble
    let z = distDedos(e) / pz.d; if (!pz.ya) { if (Math.abs(z - 1) < .1) return; pz.ya = true; pz.d = distDedos(e); z = 1; }
    const px = Math.round(enRango(pz.base * Math.sqrt(z)));
    if (px === pz.px) return;
    pz.px = px;
    if (!pzCuadro) pzCuadro = requestAnimationFrame(() => { pzCuadro = 0; if (!pz) return; tamConAncla(pz.px, pz.ancla); carteltam(pz.px); });
  }, { passive: false });
  const soltarPz = () => {
    if (!pz) return; const { px, base, ancla } = pz; pz = null;
    if (px === base) return;
    prefs.tamTef = px; guardarPrefs(); tamConAncla(px, ancla);
  };
  document.addEventListener("touchend", soltarPz, { passive: true }); document.addEventListener("touchcancel", soltarPz, { passive: true });
  document.addEventListener("gesturestart", (e) => { if (enSidur()) e.preventDefault(); }); // iPhone: que no agrande toda la pantalla
  function pasoTam(d) {
    const px = enRango(tamTef() + d), a = anclaEn(innerWidth / 2, 120);
    prefs.tamTef = px; guardarPrefs(); tamConAncla(px, a); carteltam(px);
  }
  // Al bajar, la barra se esconde y queda sólo el texto; al subir un poco, vuelve
  let yAntes = 0;
  window.addEventListener("scroll", () => {
    if (!enSidur()) { document.body.classList.remove("tef-solo"); return; }
    const y = scrollY, d = y - yAntes; if (Math.abs(d) < 6) return;
    if (!pz) document.body.classList.toggle("tef-solo", d > 0 && y > 160 && !document.querySelector(".tef-menu"));
    yAntes = y;
  }, { passive: true });

  // Menú con todas las partes de la tefilá: las importantes arriba y, debajo, cada sección
  // Lleva un elemento a cierta altura de la pantalla y lo sostiene ahí mientras los párrafos de alrededor
  // terminan de medirse (en el sidur se dibujan recién al acercarse y cambian de alto)
  let fijarTm = 0;
  function fijarScroll(dameEl, off) {
    clearTimeout(fijarTm);
    let n = 0, quieto = 0;
    const paso = () => {
      const el = dameEl(); if (!el) return;
      const d = el.getBoundingClientRect().top - off;
      if (Math.abs(d) > 1.5) { window.scrollTo({ top: scrollY + d, behavior: "instant" }); quieto = 0; } else quieto++;
      if (++n < 40 && (n < 24 || quieto < 4)) fijarTm = setTimeout(paso, 50);
    };
    paso();
    // si la persona toca o mueve la pantalla, se deja de corregir
    const soltar = () => { clearTimeout(fijarTm); removeEventListener("touchstart", soltar); removeEventListener("wheel", soltar); };
    addEventListener("touchstart", soltar, { once: true, passive: true }); addEventListener("wheel", soltar, { once: true, passive: true });
  }
  function irAElemento(el) {
    if (!el) return;
    fijarScroll(() => el, 84);
  }
  function menuPartes(T) {
    const lg = prefs.idiomaApp, vista = document.querySelector("#app .vista");
    const ya = document.querySelector(".tef-menu"); if (ya) { ya.remove(); if (window.Extras) window.Extras.bloquear("partes", false); return; }
    const actual = (() => { let k = -1; T.secs.forEach((x, i) => { const e = document.getElementById("tc-" + x.id); if (e && e.getBoundingClientRect().top < 140) k = i; }); return k; })();
    const m = document.createElement("div");
    m.className = "tef-menu"; m.setAttribute("role", "menu");
    m.innerHTML = `<div class="tef-menu-cab"><b>${esc({ es: "Ir a", en: "Go to", he: "מעבר אל" }[lg])}</b>
        <div class="tef-pron" role="group" aria-label="${esc(t("fonetica"))}"><small>${esc(t("fonetica"))}</small>
          <button data-pron="sef" aria-pressed="${!pronAshk()}">${esc({ es: "Sefaradí", en: "Sephardi", he: "ספרדי" }[lg])}</button><button data-pron="ashk" aria-pressed="${pronAshk()}">${esc({ es: "Ashkenazí", en: "Ashkenazi", he: "אשכנזי" }[lg])}</button></div></div>
      <button class="tef-menu-idi" id="tef-menu-idi">${I.mundo}<span>${esc({ es: "Idiomas, traducción y fonética", en: "Languages, translation and phonetics", he: "שפות, תרגום ותעתיק" }[lg])}</span></button>
      <div class="tef-menu-tam"><button data-tam="-2" aria-label="${esc({ es: "Letra más chica", en: "Smaller text", he: "הקטנת האותיות" }[lg])}" lang="he"><span style="font-size:17px">א</span>−</button><small>${esc({ es: "También podés pellizcar la pantalla", en: "You can also pinch the screen", he: "אפשר גם לצבוט את המסך" }[lg])}</small><button data-tam="2" aria-label="${esc({ es: "Letra más grande", en: "Larger text", he: "הגדלת האותיות" }[lg])}" lang="he"><span style="font-size:25px">א</span>+</button>
        ${document.getElementById("voz-todo") ? `<button class="tef-menu-oir" id="tef-menu-oir">${I.play || "▶"}<span>${esc({ es: "Escuchar la tefilá", en: "Listen", he: "האזנה" }[lg])}</span></button>` : ""}</div>
      ${T.hitos && T.hitos.length ? `<div class="tef-menu-hitos">${T.hitos.map((h, i) => `<button data-hito="${i}" lang="he" dir="rtl">${esc(h.et)}</button>`).join("")}</div>` : ""}
      <ol class="tef-menu-lista">${T.secs.map((x, i) => `<li><button data-sec="${i}" lang="he" dir="rtl" ${i === actual ? 'aria-current="true"' : ""}>${esc(x.he)}</button></li>`).join("")}</ol>`;
    document.body.appendChild(m); if (window.Extras) window.Extras.bloquear("partes", true);
    const cerrar = () => { if (window.Extras) window.Extras.bloquear("partes", false); m.remove(); document.removeEventListener("pointerdown", fuera, true); };
    const fuera = (e) => { if (!m.contains(e.target) && !e.target.closest("#tef-sigue, #b-lado")) cerrar(); };
    setTimeout(() => document.addEventListener("pointerdown", fuera, true), 0);
    m.querySelectorAll("[data-tam]").forEach((b) => (b.onclick = () => pasoTam(+b.dataset.tam)));
    const oir = m.querySelector("#tef-menu-oir"); if (oir) oir.onclick = () => { cerrar(); const v = document.getElementById("voz-todo"); if (v) v.click(); };
    m.querySelector("#tef-menu-idi").onclick = () => { cerrar(); hojaIdiomas(); };
    m.querySelectorAll("[data-hito]").forEach((b) => (b.onclick = () => { cerrar(); const h = T.hitos[+b.dataset.hito]; if (h) irAElemento(h.el); }));
    m.querySelectorAll("[data-sec]").forEach((b) => (b.onclick = () => { cerrar(); irAElemento(document.getElementById("tc-" + T.secs[+b.dataset.sec].id)); }));
    m.querySelectorAll("[data-pron]").forEach((b) => (b.onclick = () => {
      prefs.pron = b.dataset.pron; guardarPrefs(); cerrar();
      prefs.capasTef = Object.assign({ nikud: true, traduccion: false }, prefs.capasTef, { fonetica: true }); guardarPrefs();
      repintarConservandoScroll();
    }));
    const cur = m.querySelector('[aria-current="true"]'); if (cur) cur.scrollIntoView({ block: "center" });
  }
  function actualizarTefila() {
    const T = lec.tefila; if (!T || !document.body.classList.contains("en-tefila")) return;
    const sig = $("#tef-sigue");
    if (sig && T.hitos) {
      const i = T.hitos.findIndex((h) => h.el.getBoundingClientRect().top > 130);
      sig.hidden = false; sig.dataset.i = i;
      const et = i < 0 ? (T.hitos.length ? T.hitos[T.hitos.length - 1].et : "") : T.hitos[i].et;
      sig.innerHTML = `<span>${esc(et || { es: "Partes", en: "Sections", he: "חלקים" }[prefs.idiomaApp])}</span><i aria-hidden="true">▾</i>`;
    }
    const brj = $("#brujula");
    if (brj && T.amida) {
      const ini = T.amida.getBoundingClientRect().top, fin = T.amidaFin ? T.amidaFin.getBoundingClientRect().top : Infinity;
      brj.hidden = !(ini < innerHeight * 0.6 && fin > innerHeight * 0.3);
    }
  }
  window.addEventListener("scroll", () => { if (lec.tefila) actualizarTefila(); }, { passive: true });
  // Brújula hacia Jerusalén (con compensación de inclinación y suavizado, sin giros bruscos al pasar por el norte)
  const brj = { rumbo: null, heading: null, suave: null, escuchando: false, cuadro: 0, precision: null, ultimo: 0 };
  function rumboAJerusalen(lat, lon) {
    const r = Math.PI / 180, la1 = lat * r, la2 = 31.7781 * r, dl = (35.2353 - lon) * r;
    const y = Math.sin(dl) * Math.cos(la2), x = Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dl);
    return (Math.atan2(y, x) / r + 360) % 360;
  }
  function distanciaAJerusalen(lat, lon) {
    const r = Math.PI / 180, dLa = (31.7781 - lat) * r, dLo = (35.2353 - lon) * r;
    const a = Math.sin(dLa / 2) ** 2 + Math.cos(lat * r) * Math.cos(31.7781 * r) * Math.sin(dLo / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(a));
  }
  // Rumbo del teléfono a partir de alpha/beta/gamma (fórmula del W3C), así no se mueve al inclinarlo
  function rumboDispositivo(alpha, beta, gamma) {
    const d = Math.PI / 180, x = beta * d, y = gamma * d, z = alpha * d;
    const cX = Math.cos(x), cY = Math.cos(y), cZ = Math.cos(z), sX = Math.sin(x), sY = Math.sin(y), sZ = Math.sin(z);
    const Vx = -cZ * sY - sZ * sX * cY, Vy = -sZ * sY + cZ * sX * cY;
    let h = Math.atan(Vx / Vy);
    if (Vy < 0) h += Math.PI; else if (Vx < 0) h += 2 * Math.PI;
    return h / d;
  }
  function pintarBrujula() {
    brj.cuadro = 0;
    const f = document.querySelector(".brj-flecha"), rosa = document.querySelector(".brj-rosa"), tx = $("#brj-txt");
    if (!f || brj.rumbo == null) return;
    if (brj.suave == null) { if (rosa) rosa.style.transform = ""; f.style.transform = `rotate(${brj.rumbo}deg)`; return; }
    if (rosa) rosa.style.transform = `rotate(${-brj.suave}deg)`;
    f.style.transform = `rotate(${brj.rumbo}deg)`;
    if (tx) {
      const dif = Math.abs((((brj.rumbo - brj.suave) % 360) + 540) % 360 - 180);
      tx.textContent = brj.cerca ? "ירושלים ✓" : brj.precision != null && (brj.precision < 0 || brj.precision > 30) ? "∞ " + ({ es: "calibrar", en: "calibrate", he: "כיול" }[prefs.idiomaApp] || "") : dif < 12 ? "✓ ירושלים" : "ירושלים";
    }
    const b = $("#brujula"); if (b) b.classList.toggle("ok", !!brj.cerca || (brj.suave != null && Math.abs((((brj.rumbo - brj.suave) % 360) + 540) % 360 - 180) < 12));
  }
  function alOrientar(e) {
    let h = null;
    if (typeof e.webkitCompassHeading === "number" && e.webkitCompassHeading >= 0) {
      h = e.webkitCompassHeading; brj.precision = typeof e.webkitCompassAccuracy === "number" ? e.webkitCompassAccuracy : null;
    } else if ((e.absolute || e.type === "deviceorientationabsolute") && typeof e.alpha === "number") {
      if (e.type === "deviceorientation" && brj.absoluta) return; // ya llegan los eventos absolutos
      if (e.type === "deviceorientationabsolute") brj.absoluta = true;
      // apoyado (casi horizontal): 360 − alpha; parado: con compensación de inclinación
      h = typeof e.beta === "number" && typeof e.gamma === "number" && Math.abs(e.beta) > 30 ? rumboDispositivo(e.alpha, e.beta, e.gamma) : 360 - e.alpha;
    }
    if (h == null || isNaN(h)) return;
    h = (h + (screen.orientation ? screen.orientation.angle || 0 : (window.orientation || 0)) + 360) % 360;
    brj.heading = h;
    // suavizado por el camino corto: nunca da la vuelta entera al cruzar 0°/360°
    if (brj.suave == null) brj.suave = h;
    else { const d = ((h - brj.suave) % 360 + 540) % 360 - 180; brj.suave += d * 0.2; }
    if (!brj.cuadro) brj.cuadro = requestAnimationFrame(pintarBrujula);
  }
  async function activarBrujula() {
    try {
      if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") await DeviceOrientationEvent.requestPermission();
    } catch (e) {}
    if (!brj.escuchando) {
      window.addEventListener("deviceorientationabsolute", alOrientar, true);
      window.addEventListener("deviceorientation", alOrientar, true);
      brj.escuchando = true;
    }
    const usar = (u) => { brj.rumbo = rumboAJerusalen(u.lat, u.lon); brj.cerca = distanciaAJerusalen(u.lat, u.lon) < 0.3; pintarBrujula(); };
    const guardado = alm.get("ubicacion", null);
    if (guardado) usar(guardado);
    if (navigator.geolocation) navigator.geolocation.getCurrentPosition((pos) => {
      const u = { lat: pos.coords.latitude, lon: pos.coords.longitude }; alm.set("ubicacion", u); usar(u);
    }, () => { const tx = $("#brj-txt"); if (tx && brj.rumbo == null) tx.textContent = "?"; }, { enableHighAccuracy: true, maximumAge: 600000, timeout: 15000 });
  }

  // Comentarios (Shaj, Taz, Rashi, Tosafot…): botones arriba de cada texto de la obra base
  const etiquetaDe = (c) => c.etiqueta || c.titulo || {};
  const comentariosDe = (baseId) => (window.COMENTARIOS || []).filter((c) => c.comenta === baseId);
  const CAB = {
    es: (k, b) => `Seif katan ${k} · comenta el seif ${b} del Shulján Aruj, en las palabras:`,
    en: (k, b) => `Se'if katan ${k} · on se'if ${b} of the Shulchan Aruch, at the words:`,
    he: (k, b) => `ס״ק ${k} · על סעיף ${b} בשולחן ערוך, בדיבור:`
  };
  const CAB2 = {
    es: (n, k, b, base) => `${n} ${k} · sobre el fragmento ${b} de ${base}:`,
    en: (n, k, b, base) => `${n} ${k} · on passage ${b} of ${base}:`,
    he: (n, k, b, base) => `${n} ${k} · על קטע ${b} ב${base}:`
  };
  async function cabecerasComentario() {
    const o = lec.obra, s = lec.seccion;
    const clave = "vincC3:" + o.id + "/" + s.id;
    let v = alm.get(clave, null) || (o.id === "shaj-yore-dea" || o.id === "taz-yore-dea" ? alm.get("vincC2:" + o.id + "/" + s.id, null) : null);
    if (!v && sb) { try { const r = await sb.from("vinculos").select("base, coment").like("coment", `${o.id}.${s.id}.%`); if (!r.error) { v = r.data; alm.set(clave, v); } } catch (e) {} }
    if (!v || lec.seccion !== s) return;
    const base = {}; v.forEach(({ base: b, coment: c }) => { if (!base[c] || +b.split(".")[2] < +base[c].split(".")[2]) base[c] = b; });
    const segs = {}; (lec.d.segmentos || []).forEach((g) => { segs[g.ref] = g; });
    const L = prefs.idiomaApp, obB = obraPorId(o.comenta), esSA = o.comenta === "shulchan-aruj-yore-dea";
    document.querySelectorAll("article.seif").forEach((art) => {
      const ref = art.dataset.ref, b = base[ref]; if (!b || art.querySelector(".coment-cab")) return;
      const g = segs[ref] || {}, k = g.num || gem(+ref.split(".")[2]);
      const orig = sinNikud(g.original || ""), m = orig.match(/^(.+?)(\s[–-]\s|[.:](\s|$))/), dh = m ? m[1] : orig.split(" ").slice(0, 6).join(" ");
      const ir = `#/leer/${esc(o.comenta)}/${esc(s.id)}?s=${encodeURIComponent(b)}&m=${encodeURIComponent(dh)}`;
      const txt = esSA ? (CAB[L] || CAB.es)(k, gem(+b.split(".")[2]))
        : (CAB2[L] || CAB2.es)(nom(etiquetaDe(o)), k, gem(+b.split(".")[2]), obB ? nom(obB.titulo) + " " + nom(s.titulo) : "");
      art.insertAdjacentHTML("afterbegin", `<a class="coment-cab" data-salto href="${ir}"><span dir="${L === "he" ? "rtl" : "ltr"}">${esc(txt).replace(/[א-ת][א-ת׳״'"]*/g, "<bdi>$&</bdi>")}</span><b lang="he" dir="rtl">${esc(dh)}</b></a>`);
    });
    document.querySelectorAll(".coment-cab").forEach((a) => a.addEventListener("click", (e) => e.stopPropagation()));
  }
  async function decorarComentarios() {
    const o = lec.obra, s = lec.seccion; if (!o || !s) return;
    if (o.comenta) return cabecerasComentario();
    const disp = comentariosDe(o.id).filter((c) => (c.secciones || []).some((x) => x.id === s.id));
    if (!disp.length) return;
    const clave = "vinc3:" + o.id + "/" + s.id;
    let v = alm.get(clave, null) || (o.id === "shulchan-aruj-yore-dea" ? alm.get("vinc2:" + s.id, null) : null) || (await idb.get(clave));
    if (!v && sb) {
      try { const r = await sb.from("vinculos").select("base, coment").like("base", `${o.id}.${s.id}.%`); if (!r.error) { v = r.data; alm.set(clave, v); } } catch (e) {}
    }
    if (!v || lec.seccion !== s) return;
    const mapa = {};
    v.forEach(({ base, coment }) => { const id = coment.split(".")[0]; ((mapa[base] = mapa[base] || {})[id] = mapa[base][id] || []).push(coment); });
    Object.values(mapa).forEach((m) => Object.values(m).forEach((l) => l.sort((a, b) => +a.split(".")[2] - +b.split(".")[2])));
    lec.comMapa = mapa; lec.comDisp = disp;
    if (prefs.verComent === "boton") {
      const TV = { es: "Ver comentarios", en: "View commentaries", he: "מפרשים" }[prefs.idiomaApp] || "Ver comentarios";
      document.querySelectorAll("article.seif").forEach((art) => {
        const m = mapa[art.dataset.ref]; if (!m || art.querySelector(".coment-btns")) return;
        const n = disp.filter((c) => m[c.id]).reduce((a, c) => a + m[c.id].length, 0); if (!n) return;
        art.insertAdjacentHTML("afterbegin", `<div class="coment-btns"><button class="coment-ver" data-vc="${esc(art.dataset.ref)}">${I.nota}<span>${esc(TV)}</span><small>${n}</small></button></div>`);
      });
      document.querySelectorAll(".coment-ver").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); hojaComentarios(b.dataset.vc); }));
      return;
    }
    document.querySelectorAll("article.seif").forEach((art) => {
      const m = mapa[art.dataset.ref]; if (!m || art.querySelector(".coment-btns")) return;
      // Un botón por comentarista, con la cantidad; al tocarlo se abre la lista de sus comentarios
      const btns = disp.filter((c) => m[c.id]).map((cm) => `<button type="button" class="coment-btn" dir="${prefs.idiomaApp === "he" ? "rtl" : "ltr"}" data-vc="${esc(art.dataset.ref)}" data-vccm="${esc(cm.id)}" aria-haspopup="dialog"><bdi>${esc(nom(etiquetaDe(cm)))}</bdi><span aria-hidden="true">·</span><span>${m[cm.id].length}</span></button>`).join("");
      if (btns) art.insertAdjacentHTML("afterbegin", `<div class="coment-btns">${btns}</div>`);
    });
    document.querySelectorAll(".coment-btn").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); hojaComentarios(b.dataset.vc, b.dataset.vccm); }));
  }

  // Los comentarios de un solo seif/pasuk, juntos en una hoja: todos, o sólo los de un comentarista
  async function hojaComentarios(baseRef, soloCm) {
    const o = lec.obra, s = lec.seccion, m = (lec.comMapa || {})[baseRef]; if (!o || !s || !m) return;
    const disp = (lec.comDisp || []).filter((c) => m[c.id] && (!soloCm || c.id === soloCm)), g = segPorRef(baseRef), lg = prefs.idiomaApp;
    const T = { tit: { es: "Comentarios", en: "Commentaries", he: "מפרשים" }, abrir: { es: "Abrir completo", en: "Open in full", he: "לפתיחה מלאה" }, err: { es: "No pude cargar este comentario.", en: "This commentary could not be loaded.", he: "לא ניתן לטעון את הפירוש." } };
    const cab = `<div class="aj-cab"><span class="aj-cab-ic">${I.nota}</span><h2>${esc(T.tit[lg])}</h2></div>
      ${g ? `<blockquote class="vc-base" lang="he" dir="rtl">${esc(prefs.capas.nikud && g.nikud ? g.nikud : (g.original || sinNikud(g.nikud || "")))}</blockquote>` : ""}
      ${disp.length > 1 ? `<div class="chips vc-chips">${disp.map((cm) => `<button class="chip" data-vcir="${esc(cm.id)}">${esc(nom(etiquetaDe(cm)))}</button>`).join("")}</div>` : ""}`;
    abrirHoja(cab + `<div id="vc-lista"><p class="h-nota">…</p></div>`, () => {
      $hoja.querySelectorAll("[data-vcir]").forEach((b) => (b.onclick = () => { const el = document.getElementById("vc-" + b.dataset.vcir); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }));
    });
    const LC = prefs.idiomaCapas, c = prefs.capas;
    const partes = await Promise.all(disp.map(async (cm) => {
      let d = null; try { d = await window.cargarSeccion(cm.id, s.id); } catch (e) { d = null; }
      const lista = m[cm.id], segs = d ? (d.segmentos || []).filter((x) => lista.includes(x.ref)) : [];
      const et = etiquetaDe(cm), ruta = `#/leer/${cm.id}/${encodeURIComponent(s.id)}?s=${encodeURIComponent(lista[0])}&v=${encodeURIComponent(baseRef)}`;
      return `<section class="vc-com" id="vc-${esc(cm.id)}"><h3><b lang="he">${esc(et.he || "")}</b><span>${esc(nom(et))}</span></h3>
        ${segs.length ? segs.map((x) => {
          const he = c.nikud && x.nikud ? x.nikud : (x.original || sinNikud(x.nikud || ""));
          const tr = c.traduccion && x.traduccion ? x.traduccion[LC] || null : null;
          return `<div class="vc-seg"><a class="vc-n" lang="he" href="#/leer/${esc(cm.id)}/${encodeURIComponent(s.id)}?s=${encodeURIComponent(x.ref)}&v=${encodeURIComponent(baseRef)}">${esc(x.num || gem(+x.ref.split(".")[2]))}</a><p lang="he" dir="rtl">${esc(he)}</p>${tr ? `<p class="vc-tr">${esc(tr)}</p>` : ""}</div>`;
        }).join("") : `<p class="h-nota">${esc(T.err[lg])}</p>`}
        <a class="btn vc-abrir" href="${esc(ruta)}">${esc(T.abrir[lg])} · ${esc(nom(et))}</a></section>`;
    }));
    const el = document.getElementById("vc-lista"); if (el) el.innerHTML = partes.join("");
    $hoja.querySelectorAll(".vc-abrir, a.vc-n").forEach((a) => (a.onclick = () => cerrarHoja()));
  }

  function pintarLector() {
    const Lb = window.Libro;
    if (!lec.tefila || !location.hash.startsWith("#/tefila/")) {
      lec.tefila = null; document.body.classList.remove("en-tefila"); pintarLectorBase(); decorarJitas();
      if (Lb) Lb.montar();
      if (Lb && Lb.activo() && !(lec.obra && lec.obra.comenta)) Lb.comentarios(); else decorarComentarios();
      return;
    }
    // El sidur tiene sus propias capas (nikud, traducción, fonética), separadas de las del resto de los libros
    const cap = prefs.capas; prefs.capas = Object.assign({ nikud: true, traduccion: false, fonetica: false }, prefs.capasTef, { explicacion: false });
    try { pintarLectorBase(); } finally { prefs.capas = cap; }
    decorarTefila();
    if (Lb) Lb.montar();
  }
  // En hebreo, sin elegir otro idioma, no hay traducción para mostrar: los botones «תרגום» y «ביאור» llevan a elegirlo
  const sinTrad = () => prefs.idiomaCapas === "he" && !lec.tefila && !((lec.d || {}).segmentos || []).some((g) => g.traduccion && g.traduccion.he);
  function pintarLectorBase() {
    const { obra: o, seccion: s, d } = lec, c = prefs.capas, LC = prefs.idiomaCapas;
    const capaBtn = (k) => `<button class="capa-btn" data-capa="${k}" aria-pressed="${!!c[k] && !(k !== "nikud" && sinTrad())}"><span class="ind" aria-hidden="true"></span>${esc(t(k))}</button>`;
    const segs = d.segmentos || [];
    const idx = o ? (o.secciones || []).findIndex((x) => x.id === s.id) : -1;
    const prev = idx > 0 ? o.secciones[idx - 1] : null, next = o && idx >= 0 && idx < o.secciones.length - 1 ? o.secciones[idx + 1] : null;
    const favSet = new Set(datos.fav.map((f) => f.ref));
    const hayFrases = segs.some((g) => Array.isArray(g.frases) && g.frases.length);
    const modoFrases = hayFrases && prefs.modoLectura !== "bloques";
    const doble = !modoFrases && (c.traduccion || c.explicacion);

    pintar(`
      ${capasArriba() ? htmlIdiomaArriba() : ""}
      <div class="capas-flotante" ${capasArriba() ? "hidden" : ""} role="toolbar" aria-label="${esc(t("ajustesLectura"))}">
        ${capaBtn("nikud")}${capaBtn("traduccion")}${lec.tefila ? "" : capaBtn("explicacion")}
        <button class="lc-btn lc-idiomas" id="lc-idiomas" aria-haspopup="dialog">${I.mundo}<b>${esc({ es: "Idiomas", en: "Languages", he: "שפות" }[prefs.idiomaApp])}</b></button>
      </div>
      <div hidden>
        <button class="lc-btn mas-btn" id="mas-btn" aria-label="${esc(OPC.mas[prefs.idiomaApp] || OPC.mas.es)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4.5l5 5L9 20H4v-5z"/><path d="M12.5 6.5l5 5"/></svg></button>
        <button class="lc-btn" id="lc-ciclo" hidden aria-label="${esc(t("idiomaCapas"))}: ${LC}">${I.mundo}<b ${LC === "he" ? 'lang="he"' : ""}>${LC === "he" ? "עב" : LC.toUpperCase()}</b><span class="flechita" aria-hidden="true"></span></button>
      </div>
      <header class="lector-cab">
        <div class="eyebrow">${esc(o ? nom((catPorId(o.categoria) || {}).nombre) : "")}</div>
        <div class="heb-grande" lang="he">${esc((o && o.titulo.he) || "")}</div>
        <small>${s.titulo && s.titulo.he ? `<span lang="he">${esc(s.titulo.he)}</span>` : ""}${prefs.idiomaApp !== "he" ? (o && o.id === "jitas" ? `<span class="cab-sub" dir="ltr">${esc(nom(s.titulo))}</span>` : ` · ${esc(nom(s.titulo))}`) : ""}</small>
        <div class="ornamento" aria-hidden="true">${I.rombo}</div>
        <div class="lector-acciones">
          ${hayVoz ? `<button class="voz-todo" id="voz-todo">${I.play}<span>${esc(t("escucharTodo"))}</span></button>` : ""}
          ${hayFrases ? `<div class="seg" role="group" aria-label="${esc(t("modoLectura"))}">
            <button data-modo="frases" aria-pressed="${modoFrases}">${esc(t("fraseAFrase"))}</button>
            <button data-modo="bloques" aria-pressed="${!modoFrases}">${esc(t("porBloques"))}</button></div>` : ""}
        </div>
        ${o && o.ejemplo ? `<div class="aviso-ejemplo">${I.info}<span>${esc(t("ejemploAviso"))}</span></div>` : ""}
      </header>
      <div class="lector ${doble ? "doble" : ""} ${modoFrases ? "frases" : ""}">
      ${segs.map((g, k) => {
        const nota = datos.notas[g.ref];
        return `${g.encabezado ? `<h3 class="seif-encab" lang="he" dir="rtl">${esc(g.encabezado)}</h3>` : ""}<article class="seif ${window.Libro ? window.Libro.claseSeif(g.ref) : ""}" id="s-${esc(g.ref)}" data-ref="${esc(g.ref)}" tabindex="0" aria-label="${esc(t("acciones"))} ${esc(g.num || "")}">
          <div class="seif-cab" dir="ltr">
            ${hayVoz ? `<button class="voz-btn" data-voz="${esc(g.ref)}" aria-pressed="false" aria-label="${esc(t("escuchar"))}">${I.parlante}</button>` : ""}
            <span class="seif-marcas">${favSet.has(g.ref) ? I.marcadorLleno : ""}${nota ? I.nota : ""}</span>
            ${g.num ? `<span class="${g.num.length > 4 ? "seif-etiqueta" : "seif-num"}" lang="he" dir="rtl">${esc(g.num)}</span>` : ""}
            ${lec.tefila || (lec.obra && lec.obra.id === "jitas") ? "" : `<button class="seif-est" data-est="${esc(g.ref)}" aria-pressed="${!!datos.est[g.ref]}" aria-label="${esc({ es: "Marcar como estudiado", en: "Mark as studied", he: "סימון כנלמד" }[prefs.idiomaApp])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`}
            <button class="seif-med" data-med="${esc(g.ref)}" aria-label="${esc(OPC.tit[prefs.idiomaApp] || OPC.tit.es)}"><i></i><i></i><i></i></button>
          </div>
          ${bloquesSeif(g, k).map(htmlBloque).join("")}
          ${nota ? `<div class="nota-pegada"><small>${esc(t("notas"))}</small>${esc(nota.texto)}</div>` : ""}
        </article>`;
      }).join("")}
      </div>
      <nav class="lector-pie" aria-label="${esc(t("contenido"))}">
        <a ${prev ? `href="#/leer/${esc(o.id)}/${esc(prev.id)}"` : 'aria-disabled="true"'}><small>${esc(t("anterior"))}</small><b>${prev ? esc(nom(prev.titulo)) : "—"}</b></a>
        <a ${next ? `href="#/leer/${esc(o.id)}/${esc(next.id)}"` : 'aria-disabled="true"'}><small>${esc(t("siguiente"))}</small><b>${next ? esc(nom(next.titulo)) : "—"}</b></a>
      </nav>
      ${o && o.id === "jitas" && window.Diario ? (() => { const [cl, di] = s.id.split("_"), ya = window.Diario.hechos(di).includes(cl);
        return `<div class="jitas-fin"><button class="btn pri" id="jitas-hecho" aria-pressed="${ya}">${ya ? I.check + " " + esc(window.Diario.L().hecho) : esc(window.Diario.L().marcar)}</button></div>`; })() : ""}
      ${o && o.id !== "jitas" && window.PDF ? `<div class="pdf-fin">${window.PDF.boton(o.id, s.id)}</div>` : ""}
      <p class="fin">${esc(t("finSeccion"))}</p>${window.Premium ? window.Premium.botonFinCapitulo() : ""}
      <div class="ded-lec" id="ded-lec" hidden></div>`, doble);
    const jh = $("#jitas-hecho");
    if (jh) jh.onclick = () => {
      const [cl, di] = s.id.split("_"), ya = window.Diario.hechos(di).includes(cl);
      window.Diario.marcar(di, cl, !ya);
      if (!ya) { aviso(window.Diario.L().hecho); location.hash = "#/diario?d=" + di; } else repintarConservandoScroll();
    };

    $app.querySelectorAll("[data-capa]").forEach((b) => b.onclick = () => {
      if (window.UI && window.UI.sonido) try { window.UI.sonido("cambio"); } catch (er) { /* sin sonido */ }
      const k = b.dataset.capa;
      if (k !== "nikud" && sinTrad()) { hojaIdiomas(); aviso({ es: "Elegí en qué idioma querés la traducción", en: "Choose a language for the translation", he: "בחרו באיזו שפה להציג את התרגום והביאור" }[prefs.idiomaApp]); return; }
      if (lec.tefila) { const ct = Object.assign({ nikud: true, traduccion: false, fonetica: false }, prefs.capasTef); ct[k] = !ct[k]; prefs.capasTef = ct; }
      else prefs.capas = Object.assign({}, prefs.capas, { [k]: !prefs.capas[k] });
      guardarPrefs(); repintarConservandoScroll(); reconstruirVoz();
    });
    $("#mas-btn").onclick = () => hojaResaltarMas();
    $("#lc-idiomas").onclick = hojaIdiomas;
    // El selector de idioma va arriba en el Jitas y el sidur que se abren desde el inicio
    const ca = $app.querySelector("#idi1"), cab = $app.querySelector(".lector-cab");
    if (ca && cab) cab.appendChild(ca);
    if (ca) {
      const bt = $("#idi1-btn"), mn = $("#idi1-menu");
      const cerrarM = () => { mn.hidden = true; bt.setAttribute("aria-expanded", "false"); document.removeEventListener("pointerdown", fueraM, true); };
      const fueraM = (e) => { if (!ca.contains(e.target)) cerrarM(); };
      bt.onclick = () => { const ab = mn.hidden; mn.hidden = !ab; bt.setAttribute("aria-expanded", String(ab)); if (ab) setTimeout(() => document.addEventListener("pointerdown", fueraM, true), 0); else cerrarM(); };
      mn.querySelectorAll("[data-idi1]").forEach((b) => (b.onclick = () => { cerrarM(); ponerIdiomaArriba(b.dataset.idi1); }));
    }
    // Casilla: marcar el párrafo como estudiado
    $app.querySelectorAll("[data-est]").forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      const ref = b.dataset.est, ya = !!datos.est[ref];
      if (ya) delete datos.est[ref];
      else { const ob = ref.split(".")[0]; datos.est[ref] = { obra: obraPorId(ob) ? ob : (lec.obra ? lec.obra.id : ob), seccion: lec.seccion ? lec.seccion.id : "", at: Date.now() }; }
      persistir("est"); b.setAttribute("aria-pressed", String(!ya));
      if (!ya && window.UI && window.UI.sonido) try { window.UI.sonido("marcar"); } catch (er) { /* sin sonido */ }
    });
    $("#lc-ciclo").onclick = (e) => {
      const elegir = (l) => {
        prefs.idiomaCapas = l;
        guardarPrefs(); repintarConservandoScroll(); reconstruirVoz();
        aviso(t("idiomaCapas") + ": " + { es: "Español", en: "English", he: "עברית" }[l]);
      };
      if (window.UI) window.UI.menuIdioma(e.currentTarget, prefs.idiomaCapas, elegir, { arriba: true, titulo: esc(t("idiomaCapas")) });
      else { const o = ["es", "en", "he"]; elegir(o[(o.indexOf(prefs.idiomaCapas) + 1) % 3]); }
    };
    $app.querySelectorAll("[data-modo]").forEach((b) => b.onclick = () => { prefs.modoLectura = b.dataset.modo; guardarPrefs(); repintarConservandoScroll(); reconstruirVoz(); });
    $app.querySelectorAll("[data-voz]").forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      if (voz.activa && voz.ref === b.dataset.voz && !voz.todo) { voz.pausado ? reanudarVoz() : pausarVoz(); }
      else empezarVoz(b.dataset.voz, false);
    });
    const vt = $("#voz-todo");
    if (vt) vt.onclick = () => {
      if (voz.activa && voz.todo) { voz.pausado ? reanudarVoz() : pausarVoz(); return; }
      empezarVoz(segs[0] && segs[0].ref, true);
    };
    marcarVoz();
    $app.querySelectorAll(".seif").forEach((el) => {
      el.onkeydown = (e) => { if (e.target === el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); abrirFilaSeif(el.dataset.ref); } };
    });
    observarLectura();
    alScroll();
    if (o && !lec.tefila) llenarDedLec(o.id); // con la página ya pintada: así también queda al volver o cambiar de capa
  }

  // En el Jitas y en el sidur abiertos desde el inicio, los idiomas van arriba (sin barra abajo)
  const capasArriba = () => !!(lec.tefila || (lec.obra && lec.obra.id === "jitas"));
  // Fonética: en el sidur, el Jitas (Jumash, Tehilim, Tania, Rambam) y el Tanaj
  const conFonetica = () => !!(lec.tefila || (lec.obra && (lec.obra.id === "jitas" || /^(tanaj-|sidur-)/.test(lec.obra.id) || lec.obra.categoria === "tefila" || (lec.d && (lec.d.segmentos || []).some((g) => g.nikud)))));
  // Pronunciación de la fonética: sefaradí salvo que el usuario elija ashkenazí
  const pronAshk = () => prefs.pron === "ashk"; // por defecto sefaradí («Baruj»); se cambia en Ajustes
  /* ---------- Bloques que se muestran (y se leen) de cada seif ---------- */
  // Qué idiomas se ven: {he, es, en, fon}. Español e inglés dependen además de la capa «Traducción»
  // En el Jitas y el sidur que se abren desde el inicio se lee en un solo idioma por vez
  const IDI1 = { he: { es: "Hebreo", en: "Hebrew", he: "עברית", b: "עב" }, es: { es: "Español", en: "Spanish", he: "ספרדית", b: "ES" }, en: { es: "Inglés", en: "English", he: "אנגלית", b: "EN" }, fon: { es: "Fonética", en: "Phonetics", he: "תעתיק", b: "Aa" } };
  const idiomaArriba = () => {
    const u = prefs.idiomaArriba || (lec.tefila ? "he" : prefs.idiomaApp === "en" ? "en" : prefs.idiomaApp === "he" ? "he" : "es");
    return u === "fon" && !conFonetica() ? "he" : u;
  };
  function ponerIdiomaArriba(u) {
    prefs.idiomaArriba = u; guardarPrefs(); repintarConservandoScroll(); reconstruirVoz();
  }
  function htmlIdiomaArriba() {
    const lg = prefs.idiomaApp, u = idiomaArriba(), ops = ["he", "es", "en"].concat(conFonetica() ? ["fon"] : []);
    return `<div class="idi1" id="idi1">
      <button class="idi1-btn" id="idi1-btn" aria-haspopup="listbox" aria-expanded="false"><span class="idi1-ic">${esc(IDI1[u].b)}</span><span class="idi1-txt"><small>${esc({ es: "Leer en", en: "Read in", he: "קריאה ב" }[lg])}</small><b>${esc(IDI1[u][lg])}</b></span><i class="idi1-fl" aria-hidden="true">▾</i></button>
      <div class="idi1-menu" id="idi1-menu" role="listbox" hidden>${ops.filter((k) => k !== u).map((k) => `<button role="option" data-idi1="${k}"><span class="idi1-ic">${esc(IDI1[k].b)}</span><b>${esc(IDI1[k][lg])}</b></button>`).join("")}</div>
    </div>`;
  }
  function idiomasLec() {
    if (capasArriba()) { const u = idiomaArriba(); return { he: u === "he", es: u === "es", en: u === "en", fon: u === "fon", sel: { es: u === "es", en: u === "en" } }; }
    const c = lec.tefila ? Object.assign({ nikud: true, traduccion: false, fonetica: false }, prefs.capasTef) : prefs.capas;
    const sel = Object.assign({ es: prefs.idiomaCapas === "es" || (prefs.idiomaCapas === "he" && prefs.idiomaApp !== "en"), en: prefs.idiomaCapas === "en" }, prefs.idiomasSel);
    return { he: prefs.verHebreo !== false, es: !!c.traduccion && !!sel.es && prefs.idiomaCapas !== "he", en: !!c.traduccion && !!sel.en, fon: !!c.fonetica, sel };
  }
  function ponerIdiomas(nuevo) {
    const ahora = idiomasLec(), v = Object.assign({ he: ahora.he, es: ahora.es, en: ahora.en, fon: ahora.fon }, nuevo);
    if (!v.he && !v.es && !v.en && !v.fon) v.he = true; // siempre queda algo para leer
    prefs.verHebreo = v.he;
    prefs.idiomasSel = { es: v.es || (!v.en && ahora.sel.es), en: v.en };
    if (v.es || v.en) prefs.idiomaCapas = v.es ? "es" : "en";
    const cambio = { traduccion: v.es || v.en, fonetica: v.fon };
    if (lec.tefila) prefs.capasTef = Object.assign({ nikud: true, traduccion: false, fonetica: false }, prefs.capasTef, cambio);
    else prefs.capas = Object.assign({}, prefs.capas, cambio);
    guardarPrefs(); repintarConservandoScroll(); reconstruirVoz();
  }
  // Hoja con las capas y los idiomas (desde el botón «Idiomas», el de arriba o las tres rayitas)
  function hojaJitas() {
    const lg = prefs.idiomaApp, D = window.Diario, m = /^#\/leer\/jitas\/([a-z0-9]+)_(\d{4}-\d{2}-\d{2})/.exec(location.hash);
    const act = m ? m[1] : "", dia = m ? m[2] : iso(new Date());
    const TD = D ? D.L() : null, claves = ["jumash", "tehilim", "tania"].concat(D ? D.prefs().rambam : []), hechos = D ? D.hechos(dia) : [];
    const nomJ = (k) => (TD && TD[k]) || k, u = idiomaArriba(), ops = ["he", "es", "en"].concat(conFonetica() ? ["fon"] : []);
    abrirHoja(`<div class="aj-cab"><span class="aj-cab-ic">${I.estudio}</span><h2>${esc(TD ? TD.titulo : "Jitas")}</h2></div>
      <ul class="lista hj-lista">${claves.map((k) => `<li><a class="fila ${k === act ? "hj-act" : ""}" href="#/leer/jitas/${k}_${dia}"><span class="fila-ic">${hechos.includes(k) ? I.check : I.biblioteca}</span><span class="fila-txt"><b>${esc(nomJ(k))}</b>${k === act ? `<small>${esc({ es: "Estás acá", en: "You're here", he: "אתם כאן" }[lg])}</small>` : ""}</span>${flechaAdelante()}</a></li>`).join("")}</ul>
      <h3 class="aj-grupo">${esc({ es: "Leer en", en: "Read in", he: "קריאה ב" }[lg])}</h3>
      <div class="hj-idi">${ops.map((k) => `<button data-hji="${k}" aria-pressed="${k === u}"><span class="idi1-ic">${esc(IDI1[k].b)}</span>${esc(IDI1[k][lg])}</button>`).join("")}</div>`, () => {
      $hoja.querySelectorAll(".hj-lista a").forEach((a) => (a.onclick = () => cerrarHoja()));
      $hoja.querySelectorAll("[data-hji]").forEach((b) => (b.onclick = () => { cerrarHoja(); ponerIdiomaArriba(b.dataset.hji); }));
    });
  }
  function hojaIdiomas() {
    if (capasArriba()) {
      // en el sidur: un solo idioma, elegido de la lista
      const lg = prefs.idiomaApp, u = idiomaArriba(), ops = ["he", "es", "en"].concat(conFonetica() ? ["fon"] : []);
      abrirHoja(`<div class="aj-cab"><span class="aj-cab-ic">${I.mundo}</span><h2>${esc({ es: "Leer en", en: "Read in", he: "קריאה ב" }[lg])}</h2></div>
        <div class="hj-idi">${ops.map((k) => `<button data-hji="${k}" aria-pressed="${k === u}"><span class="idi1-ic">${esc(IDI1[k].b)}</span>${esc(IDI1[k][lg])}</button>`).join("")}</div>`, () => {
        $hoja.querySelectorAll("[data-hji]").forEach((b) => (b.onclick = () => { cerrarHoja(); ponerIdiomaArriba(b.dataset.hji); }));
      });
      return;
    }
    const c = lec.tefila ? Object.assign({ nikud: true, traduccion: false, fonetica: false }, prefs.capasTef) : prefs.capas, L = idiomasLec(), lg = prefs.idiomaApp;
    const T = { tit: { es: "Idiomas y capas", en: "Languages and layers", he: "שפות ושכבות" }, cap: { es: "Qué mostrar", en: "Show", he: "מה להציג" }, idi: { es: "Idiomas · combiná los que quieras", en: "Languages · combine any", he: "שפות · אפשר לשלב" },
      he: { es: "Hebreo", en: "Hebrew", he: "עברית" }, es: { es: "Español", en: "Spanish", he: "ספרדית" }, en: { es: "Inglés", en: "English", he: "אנגלית" }, fon: { es: "Fonética", en: "Phonetics", he: "תעתיק" },
      fonSub: { es: "Cómo se lee, en letras latinas (automática)", en: "How it sounds, in Latin letters (automatic)", he: "איך קוראים, באותיות לטיניות" }, mas: { es: "Resaltar y más opciones", en: "Highlight and more", he: "הדגשה ועוד" } };
    const MAS = { he: ["עב", "El texto original", "The original text", "הטקסט המקורי"], es: ["ES", "La traducción al español", "The Spanish translation", "התרגום לספרדית"], en: ["EN", "La traducción al inglés", "The English translation", "התרגום לאנגלית"], fon: ["Aa"],
      nikud: ["אָ", "Los puntitos que marcan las vocales", "The dots that mark the vowels", "הנקודות שמסמנות את התנועות"], explicacion: ["?", "Un comentario corto debajo de cada párrafo", "A short note under each paragraph", "הערה קצרה מתחת לכל פסקה"] };
    const fila = (k, txt, on, sub, extra) => `<label class="ajuste aj-fila aj-switch"><i class="aj-ic aj-ic-tx" aria-hidden="true">${MAS[k][0]}</i><span class="aj-tx"><b ${extra || ""}>${esc(txt)}</b><small>${esc(sub || MAS[k][lg === "en" ? 2 : lg === "he" ? 3 : 1])}</small></span><input type="checkbox" class="d-switch" data-hi="${k}" ${on ? "checked" : ""}></label>`;
    abrirHoja(`<div class="aj-cab"><span class="aj-cab-ic">${I.mundo}</span><h2>${esc(T.tit[lg])}</h2></div>
      <h3 class="aj-grupo">${esc(T.idi[lg])}</h3>
      ${fila("he", T.he[lg], L.he, "", 'lang="he"')}${fila("es", T.es[lg], L.es)}${fila("en", T.en[lg], L.en)}${conFonetica() ? fila("fon", T.fon[lg], L.fon, T.fonSub[lg]) : ""}
      <h3 class="aj-grupo">${esc(T.cap[lg])}</h3>
      ${fila("nikud", t("nikud"), c.nikud)}${lec.tefila ? "" : fila("explicacion", t("explicacion"), c.explicacion)}
      ${faltaNikud() && sb ? `<div class="aj-genik"><button class="btn" id="hi-genik">${esc({ es: "Generar nekudot automáticas", en: "Generate automatic nikud", he: "ניקוד אוטומטי" }[lg])}</button><small>${esc({ es: "Este texto no tiene nekudot. Se agregan con un nakdan automático (Dicta) y también activan la fonética. Pueden tener errores.", en: "This text has no nikud. It is added by an automatic nakdan (Dicta) and also enables phonetics. It may contain mistakes.", he: "לטקסט זה אין ניקוד. הניקוד נוסף בנקדן אוטומטי (דיקטה) ומאפשר גם תעתיק. ייתכנו טעויות." }[lg])}</small></div>` : ""}
      <button class="btn hi-mas" id="hi-mas">${esc(T.mas[lg])}</button>`, () => {
      $hoja.querySelectorAll("[data-hi]").forEach((x) => (x.onchange = () => {
        const k = x.dataset.hi;
        if (["he", "es", "en", "fon"].includes(k)) ponerIdiomas({ [k]: x.checked });
        else {
          if (lec.tefila) prefs.capasTef = Object.assign({ nikud: true, traduccion: false, fonetica: false }, prefs.capasTef, { [k]: x.checked });
          else prefs.capas = Object.assign({}, prefs.capas, { [k]: x.checked });
          guardarPrefs(); repintarConservandoScroll(); reconstruirVoz();
        }
        // si quedó todo apagado, se vuelve a prender el hebreo: se refleja en la hoja
        const n = idiomasLec(); $hoja.querySelectorAll("[data-hi=he]").forEach((y) => (y.checked = n.he));
      }));
      $("#hi-mas").onclick = () => hojaResaltarMas();
      const gn = $("#hi-genik"); if (gn) gn.onclick = () => generarNikud(gn);
    });
  }
  function bloquesSeif(g, k) {
    let c = prefs.capas, LC = prefs.idiomaCapas;
    if (capasArriba()) { const u = idiomaArriba(); c = Object.assign({}, c, { nikud: true, traduccion: u === "es" || u === "en", explicacion: false, fonetica: u === "fon" }); if (u === "es" || u === "en") LC = u; }
    const en = (obj) => obj && obj[LC];
    const ID = idiomasLec(), L2 = ID.es && ID.en ? (LC === "es" ? "en" : "es") : null; // segundo idioma de traducción
    const heb = (x) => (c.nikud ? x : sinNikud(x));
    const frases = Array.isArray(g.frases) && g.frases.length && prefs.modoLectura !== "bloques";
    const B = [];
    if (frases) {
      g.frases.forEach((f, i) => {
        if (ID.he) B.push({ id: `b${k}-f${i}`, tipo: "frase-he", lang: "he", txt: heb(f.he || "") });
        if (c.traduccion && LC !== "he" && en(f.tr)) B.push({ id: `b${k}-f${i}t`, tipo: "frase-tr", lang: LC, txt: f.tr[LC] });
        if (L2 && f.tr && f.tr[L2]) B.push({ id: `b${k}-f${i}t2`, tipo: "frase-tr", lang: L2, txt: f.tr[L2] });
        if (c.explicacion && en(f.ex)) B.push({ id: `b${k}-f${i}e`, tipo: "ex", lang: LC, txt: f.ex[LC] });
      });
      if (c.explicacion && en(g.explicacion)) B.push({ id: `b${k}-e`, tipo: "ex", lang: LC, txt: g.explicacion[LC] });
    } else {
      // En el Jitas y el sidur (un solo idioma): si ese párrafo no está traducido, se muestra el hebreo en su lugar
      const faltaArriba = capasArriba() && c.traduccion && !(g.traduccion && g.traduccion[LC]);
      if (ID.he || (!c.traduccion && !c.fonetica) || faltaArriba) B.push({ id: `b${k}-o`, tipo: "orig", lang: "he", txt: c.nikud && g.nikud ? g.nikud : (g.original || sinNikud(g.nikud)) });
      if (c.fonetica && conFonetica() && window.Fonetica && window.Fonetica.conNikud(g.nikud)) B.push({ id: `b${k}-p`, tipo: "fon", lang: "es", txt: window.Fonetica.texto(g.nikud, pronAshk()) });
      else if (c.fonetica && !ID.he && !c.traduccion) B.push({ id: `b${k}-o`, tipo: "orig", lang: "he", txt: g.nikud || g.original || "" }); // sin nikud no hay fonética: se muestra el hebreo
      // En ivrit, si el texto ya es hebreo no hay תרגום: no se muestra
      // Si la capa no está en el idioma elegido pero sí en otro, se muestra la que hay
      // En español o inglés se muestra sólo ese idioma (si falta, se avisa); en hebreo se muestra la que haya
      const pick = (obj) => (!obj ? null : obj[LC] ? [obj[LC], LC] : LC !== "he" ? null : obj.es ? [obj.es, "es"] : obj.en ? [obj.en, "en"] : null);
      const tr = pick(g.traduccion), ex = pick(g.explicacion);
      if (c.traduccion && !faltaArriba && !(LC === "he" && !en(g.traduccion)) && !(tr && tr[1] === "he")) B.push({ id: `b${k}-t`, tipo: "tr", lang: tr ? tr[1] : LC, txt: tr ? tr[0] : "", falta: !tr });
      if (L2) B.push({ id: `b${k}-t2`, tipo: "tr", lang: L2, txt: (g.traduccion || {})[L2] || "", falta: !(g.traduccion || {})[L2] });
      if (c.explicacion && ex) B.push({ id: `b${k}-e`, tipo: "ex", lang: ex[1], txt: ex[0] });
      // Jumash del día: Rashi abajo de cada versículo, en el idioma elegido (si falta, en hebreo)
      if (g.rashi && capasArriba() && idiomaArriba() !== "fon") {
        const u = idiomaArriba();
        g.rashi.forEach((x, i) => { const l = x[u] ? u : "he"; B.push({ id: `b${k}-r${i}`, tipo: "rashi", lang: l, txt: x[l], primero: !i }); });
      }
    }
    B.forEach((b) => { b.ref = g.ref; if (g._auto && g._auto[b.tipo]) b.auto = true; });
    return B;
  }
  // Cada palabra en su <span> con su posición: así la voz puede ir marcándolas
  function palabras(txt, q, marcas) {
    const nq = q ? normal(q) : "", partes = nq.split(" ").filter((x) => x.length > 1);
    let o = 0, html = "";
    String(txt || "").split(/(\s+)/).forEach((tok) => {
      if (!tok) return;
      if (/^\s+$/.test(tok)) { html += tok; o += tok.length; return; }
      const nt = normal(tok);
      const m = nq && (nt.includes(nq) || (partes.length > 1 && partes.includes(nt))) ? " marcado" : "";
      const res = marcas && marcas.find((x) => o >= x.a && o < x.z);
      html += `<span class="w${m}${res ? " res res-" + res.color : ""}" data-o="${o}">${esc(tok)}</span>`;
      o += tok.length;
    });
    return html;
  }
  function htmlBloque(b) {
    const dir = b.lang === "he" ? "rtl" : "ltr";
    const Lb = window.Libro;
    const pal = (x) => { const h = palabras(b.txt, lec.q, x); return (b.tipo === "orig" || b.tipo === "frase-he") && Lb && Lb.claseSeif(b.ref) ? `<span class="trazo">${h}</span>` : h; };
    const cuerpo = b.falta ? `<em>${esc(t("capaNoDisp"))}</em>${Lb ? Lb.htmlFalta(b) : ""}`
      : pal(Lb ? Lb.marcasDe(b.ref, b.id.replace(/^b\d+-/, "")) : null) + (Lb ? (b.auto ? Lb.htmlAuto(b) : (Lb.htmlRehacer ? Lb.htmlRehacer(b) : "")) : "");
    if (b.tipo === "orig") return `<div class="original-caja"><p class="original" id="${b.id}" lang="he" dir="rtl">${cuerpo}</p></div>`;
    if (b.tipo === "frase-he") return `<p class="original frase-he" id="${b.id}" lang="he" dir="rtl">${cuerpo}</p>`;
    if (b.tipo === "fon") return `<p class="fonetica" id="${b.id}" lang="und-Latn" dir="ltr">${esc(b.txt)}</p>`;
    if (b.tipo === "frase-tr") return `<p class="frase-tr" id="${b.id}" lang="${b.lang}" dir="${dir}">${cuerpo}</p>`;
    if (b.tipo === "rashi") return `<div class="rashi-dia${b.primero ? " primero" : ""}" lang="${b.lang}" dir="${dir}">${b.primero ? `<b class="rashi-etq">${b.lang === "he" ? "רש״י" : "Rashi"}</b>` : ""}<p id="${b.id}">${cuerpo}</p></div>`;
    const cls = b.tipo === "tr" ? "traduccion" : "explicacion";
    return `<div class="capa ${cls}" lang="${b.lang}" dir="${dir}"><span class="capa-etq">${esc(I18N[prefs.idiomaApp === "he" ? "he" : prefs.idiomaCapas][cls])}</span><span id="${b.id}">${cuerpo}</span></div>`;
  }
  function repintarConservandoScroll() {
    // Mantiene a la vista el mismo seif después de cambiar capas
    if (window.Libro && window.Libro.activo()) {
      const refL = window.Libro.refVisible();
      pintarLector(); $app.firstElementChild.classList.add("sin-anim"); marcarVoz();
      window.Libro.irARef(refL, false);
      return;
    }
    const visibles = [...$app.querySelectorAll(".seif")].find((el) => el.getBoundingClientRect().bottom > 140);
    const ref = visibles && visibles.dataset.ref, off = visibles ? visibles.getBoundingClientRect().top : 0;
    pintarLector();
    $app.firstElementChild.classList.add("sin-anim");
    marcarVoz();
    if (ref) { const el = document.getElementById("s-" + ref); if (el) window.scrollBy(0, el.getBoundingClientRect().top - off); }
  }
  function observarLectura() {
    if (lec.obs) lec.obs.disconnect();
    if (!lec.obra || !("IntersectionObserver" in window)) return;
    const segs = [...$app.querySelectorAll(".seif")];
    let max = -1;
    lec.obs = new IntersectionObserver((ents) => {
      ents.forEach((e) => {
        if (!e.isIntersecting) return;
        const i = segs.indexOf(e.target);
        if (i > max) { max = i; registrarLectura(lec.obra.id, lec.seccion.id, ((i + 1) / segs.length) * 100, e.target.dataset.ref); }
      });
    }, { threshold: .6 });
    segs.forEach((s) => lec.obs.observe(s));
  }

  /* =========================================================
     Lectura en voz alta (voces del dispositivo, gratis)
     - Elegir voz por idioma (prefiere voz de hombre), tono y velocidad
     - Marca palabra por palabra mientras lee
     - Reproductor: pausa, seif anterior/siguiente, velocidad
     ========================================================= */
  const hayVoz = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
  const voz = { activa: false, pausado: false, todo: false, ref: null, items: [], i: 0, pos: 0, turno: 0, timer: null, bordes: false,
    motor: "ia", iaFalla: false, tiempo: 0, inicios: [], raf: 0, cargando: false, ultimoIdx: -1, ritmo: {}, corte: 0, marcas: [], meta: null };
  // Si ElevenLabs no puede (tope del día o sin créditos), se va directo a la voz propia por una hora, aunque se cierre la app;
  // si fue un corte suelto, por dos minutos. Así no se espera un error cada vez que se toca «Escuchar».
  const IA_NO = "jabruta-ia-no";
  const iaPausada = (hasta) => { try { if (hasta === undefined) return +localStorage.getItem(IA_NO) || 0; localStorage.setItem(IA_NO, hasta); } catch (e) { /* sin guardar */ } return 0; };
  const usarIA = () => !!sb && navigator.onLine !== false && prefs.motor !== "dispositivo" && Date.now() > Math.max(iaPausada(), voz.iaFalla ? voz.iaFalla + 120000 : 0);
  // Estos no se arreglan reintentando: 429 tope del día, 502 lo rechazó ElevenLabs, 503 sin clave, 4xx ese texto no va
  const codigoIA = (e) => (e && e.context && e.context.status) || 0;
  // REGLA DE JABRUTA: siempre voz de hombre, nunca de mujer ni «neutra», ni con IA ni con la del teléfono.
  // Si el teléfono no tiene una voz que sea seguro de hombre, no se lee (nunca se deja que elija él).
  // Voz de ElevenLabs por defecto: Tomás (hombre, argentino)
  const VOZ_IA = "QK4xDwo9ESPHA4JNUpX3";
  if (prefs.vozBase !== VOZ_IA) { prefs.vozBase = VOZ_IA; delete prefs.vozIA; guardarPrefs(); }
  const vozIA = () => prefs.vozIA || VOZ_IA;
  const VELOCIDADES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
  const HOMBRES = /(?<![\p{L}])(jorge|juan|diego|carlos|pablo|enrique|[aá]lvaro|ra[uú]l|andr[eé]s|jos[eé]|miguel|alberto|eduardo|federico|tom[aá]s|lorenzo|sergio|gonzalo|daniel|david|alex|aaron|arthur|fred|tom|oliver|james|guy|ryan|eric|thomas|reed|rocko|eddy|grandpa|abuelo|asaf|avri|hemant|manuel|javier|roberto|mario|emilio|mateo|sebasti[aá]n|luis|rodrigo|marcelo|alonso|v[ií]ctor|mark|george|richard|sean|nathan|evan|rishi|gordon|jamie|male|hombre|masculin[oa])(?![\p{L}])/iu;
  const MUJERES = /(?<![\p{L}])(female|woman|mujer|femenin[oa]|grandma|abuela|flo|sandy|shelley)(?![\p{L}])/iu;
  // Voces de Google que no dicen el nombre pero se sabe que son de hombre (lista de readium/speech)
  const HOMBRES_ID = /^(google español|google español [35] \(natural\)|google español de estados unidos [34] \(natural\)|google us english [346] \(natural\)|google uk english [135] \(natural\)|chrome os español [35]|chrome os us english [346])$|(es-es-x-ee[df]|es-us-x-es[df]|en-us-x-(iol|iom|tpd)|en-gb-x-(gbb|gbd|rjs)|he-il-x-he[bd])-(local|network)/i;
  // El iPhone traduce algunos nombres («Abuelo»), por eso se mira también el código interno de la voz
  const esHombre = (v) => { const id = v.name + " " + (v.voiceURI || ""); return !MUJERES.test(id) && (HOMBRES.test(id) || HOMBRES_ID.test(v.name)); };
  let vocesCache = [];
  const cargarVoces = () => { if (hayVoz) { const l = speechSynthesis.getVoices(); if (l.length) vocesCache = l; } return vocesCache; };
  if (hayVoz) { cargarVoces(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", cargarVoces); [300, 1200, 4000].forEach((m) => setTimeout(cargarVoces, m)); }
  // Voces propias (js/vozpropia.js): de hombre, gratis y sin internet, en español y hebreo. Van primero; las del teléfono quedan como opción.
  const VP = () => (window.VozPropia && window.VozPropia.hay() ? window.VozPropia : null);
  const puedeLeer = () => hayVoz || !!VP();
  // Sin voz de hombre no se lee: en vez de un cartel que no ayuda, se abre la guía paso a paso
  const nombresHombre = () => { cargarVoces(); return ["es", "en", "he"].flatMap((l) => vocesDe(l).filter((v) => !v.propia).map((v) => v.name.replace(/\s*\(.*?\)\s*/g, " ").trim() + " (" + l + ")")); };
  function faltaVoz(l) {
    if (l === "he" && vozPara(prefs.idiomaApp === "en" ? "en" : "es")) return aviso(t("sinVozHeSolo"));
    if (window.Instalar && window.Instalar.guiaVoz) window.Instalar.guiaVoz(nombresHombre()); else aviso(t("sinVozHombre"));
  }
  function vocesDe(l) {
    const pref = l === "he" ? ["he", "iw"] : [l];
    const calidad = (v) => (/natural|neural|premium|enhanced|mejorad|siri/i.test(v.name) ? 2 : 0) + (/google/i.test(v.name) ? 1 : 0) - (/reed|rocko|eddy|grandpa/i.test(v.name) ? 1 : 0);
    const propias = VP() ? VP().VOCES.filter((v) => (v.lenguas || ["es"]).includes(l)) : [];
    return propias.concat(cargarVoces()
      .filter((v) => pref.some((p) => v.lang.toLowerCase().replace("_", "-").startsWith(p)) && esHombre(v))
      .sort((a, b) => calidad(b) - calidad(a)));
  }
  function vozPara(l) {
    const lista = vocesDe(l), elegida = (prefs.voces || {})[l];
    // Sin elegir voz y sin la grande bajada, el español arranca con la liviana (baja mucho menos y habla antes)
    return (elegida && lista.find((v) => v.name === elegida)) || (l === "es" && !b3Baja && lista.find((v) => v.propia && !v.b3 && !v.grave)) || lista[0] || null;
  }
  let b3Baja = false;
  const verB3 = () => { try { if (window.caches) caches.open("jabruta-voz-1").then((c) => c.match("assets/voz/b3-son-2.bin")).then((x) => { b3Baja = !!x; }).catch(() => {}); } catch (e) { /* nada */ } };
  verB3();
  // A quien escucha seguido se le deja la voz lista al abrir una lectura, así al tocar arranca enseguida (sólo si ya está bajada)
  const VOZ_USO = "jabruta-voz-uso"; let entibiada = false;
  const usoVoz = (v) => { try { localStorage.setItem(VOZ_USO, Date.now() + "|" + v.name); } catch (e) { /* nada */ } };
  function entibiar() {
    if (entibiada || voz.activa || usarIA() || !VP() || (navigator.deviceMemory || 8) < 4 || !/^#\/(leer|ensenanzas\/|maasiot|estudio)/.test(location.hash)) return;
    let u; try { u = (localStorage.getItem(VOZ_USO) || "").split("|"); } catch (e) { return; }
    const v = Date.now() - u[0] < 3 * 864e5 && VP().VOCES.find((x) => x.name === u[1]); if (!v) return;
    caches.open("jabruta-voz-1").then((c) => c.match("assets/voz/" + (v.b3 ? "b3-son-2.bin" : v.archivo))).then((x) => { if (x && !entibiada && !voz.activa) { entibiada = true; return VP().preparar(v); } }).catch(() => {});
  }
  setTimeout(entibiar, 2500); addEventListener("hashchange", () => setTimeout(entibiar, 1500));
  // Partes de ~200 letras, cortando en signos de puntuación; cada una sabe dónde empieza
  function trozos(txt, v) {
    // Frases más cortas, y la primera más todavía: la voz propia arranca antes
    const res = [], re = /[^.;!?׃]+[.;!?׃]*\s*/g;
    let m;
    while ((m = re.exec(txt))) {
      let f = m[0], base = m.index;
      for (;;) {
        const tope = v && v.propia && !res.length ? 70 : v && v.b3 ? 140 : 200; if (f.length <= tope + 20) break;
        let corte = Math.max(f.lastIndexOf(", ", tope) + 1, 0); if (corte < tope / 2) corte = f.lastIndexOf(" ", tope); if (corte < 40) corte = tope;
        res.push({ txt: f.slice(0, corte), base }); base += corte; f = f.slice(corte);
      }
      if (f.trim()) res.push({ txt: f, base });
    }
    return res;
  }
  // Si también se lee hebreo hace falta la voz grande igual: que hable una sola en los dos idiomas
  function unaSola(items) {
    const g = items.find((x) => x.v && x.v.b3); if (!g || (prefs.voces || {}).es) return;
    items.forEach((x) => { if (x.lang === "es" && x.v && x.v.propia) x.v = g.v; });
  }
  function itemsDesde(refInicio, todo) {
    if (voz.motor === "ia") return itemsIA(refInicio, todo);
    const segs = (lec.d && lec.d.segmentos) || [];
    let k0 = Math.max(0, segs.findIndex((g) => g.ref === refInicio));
    const lista = todo ? segs.slice(k0) : segs.slice(k0, k0 + 1);
    const items = []; let sinHebreo = false, sinHombre = false;
    lista.forEach((g) => {
      const k = segs.indexOf(g);
      bloquesSeif(g, k).forEach((b) => {
        if (b.falta || !b.txt) return;
        const v = vozPara(b.lang);
        if (!v) { if (b.lang === "he") sinHebreo = true; else sinHombre = true; return; }
        trozos(b.txt, v).forEach((tz) => items.push({ ref: g.ref, el: b.id, lang: b.lang, v, txt: tz.txt, base: tz.base }));
      });
    });
    unaSola(items);
    if (!items.length && (sinHebreo || sinHombre)) faltaVoz(sinHombre ? "es" : "he"); else if (sinHebreo) aviso(t("sinVozHe"));
    return items;
  }
  function empezarVoz(ref, todo) {
    if (!ref) return;
    voz.motor = usarIA() ? "ia" : "dispositivo";
    if (voz.motor === "dispositivo" && !puedeLeer()) { if (window.Red.sin()) window.Red.cartel("voz"); else aviso(t("sinVoz")); return; }
    pararAudio();
    if (voz.motor === "ia" || VP()) desbloquearAudio();
    if (voz.motor !== "ia") destrabarAudio(true);
    const items = itemsDesde(ref, todo);
    if (!items.length) { if (window.Red.sin()) window.Red.cartel("voz"); return; }
    if (window.Red.sin() && prefs.motor !== "dispositivo" && !items[0].v.propia) aviso({ es: "Sin internet: leo con la voz del teléfono", en: "Offline: using your phone's voice", he: "אין אינטרנט: קריאה בקול של המכשיר" }[prefs.idiomaApp] || "Sin internet: leo con la voz del teléfono");
    Object.assign(voz, { activa: true, pausado: false, todo, items, i: 0, pos: 0, ref: items[0].ref });
    pintarReproductor();
    hablarActual();
  }
  function hablarActual() {
    if (voz.motor === "ia") return hablarActualIA();
    const turno = ++voz.turno;
    clearInterval(voz.timer);
    const it = voz.items[voz.i];
    if (!it) { detenerVoz(); return; }
    if (it.ref !== voz.ref) voz.ref = it.ref;
    marcarVoz(true);
    const inicio = voz.pos, texto = it.txt.slice(inicio);
    if (!texto.trim() || !it.v) { voz.i++; voz.pos = 0; hablarActual(); return; }
    if (it.v.propia) return hablarPropia(it, turno);
    const u = new SpeechSynthesisUtterance(texto);
    u.voice = it.v; u.lang = it.v.lang;
    u.rate = prefs.velocidad || 1;
    u.pitch = Math.min(1, prefs.tono || 1);
    voz.bordes = false;
    let t0 = 0, ult = 0;
    const seguir = () => {
      if (turno !== voz.turno || voz.pausado) return;
      clearInterval(voz.timer);
      voz.i++; voz.pos = 0;
      hablarActual();
    };
    u.onstart = () => {
      if (turno !== voz.turno) return;
      t0 = Date.now(); iluminar(it, inicio);
      // Si la voz no avisa palabra por palabra, se estima el ritmo
      setTimeout(() => { if (turno === voz.turno && !voz.bordes) seguirEstimado(it, inicio, turno, t0); }, 700);
    };
    u.onboundary = (e) => {
      if (turno !== voz.turno || (e.name && e.name !== "word")) return;
      // El iPhone a veces manda avisos de la frase anterior: se descartan los que van para atrás o muy adelante de lo que se pudo leer
      const c = e.charIndex, seg = t0 ? (Date.now() - t0) / 1000 : 0;
      if (c < ult || c >= texto.length || c > 45 + seg * 40 * (prefs.velocidad || 1)) return;
      ult = c;
      voz.bordes = true; clearInterval(voz.timer);
      voz.pos = inicio + c;
      iluminar(it, voz.pos);
    };
    u.onend = u.onerror = () => {
      if (turno !== voz.turno || voz.pausado) return;
      const seg = t0 ? (Date.now() - t0) / 1000 : 0;
      // Un final instantáneo es de la frase que se cortó al saltar: se espera a ver si de verdad terminó
      if (seg < .3 && texto.length > 12) { setTimeout(() => { if (turno === voz.turno && !speechSynthesis.speaking && !speechSynthesis.pending) seguir(); }, 500); return; }
      if (seg > 1.5) voz.ritmo[it.lang] = Math.max(3, Math.min(30, letras(texto) / seg / (prefs.velocidad || 1)));
      seguir();
    };
    // Si recién se cortó otra frase, el iPhone necesita un instante antes de hablar la nueva
    const espera = 220 - (Date.now() - voz.corte);
    const hablar = () => { if (turno === voz.turno && !voz.pausado) speechSynthesis.speak(u); };
    if (espera > 0) { iluminar(it, inicio); setTimeout(hablar, espera); } else hablar();
  }
  // Nekudot para leer bien el hebreo: primero las de ese mismo seif, después las de toda la biblioteca
  async function ayudaHe(txt, ref) {
    if (/[\u05B0-\u05BB]/.test(txt)) return null;
    const M = new Map(), g = ref ? segPorRef(ref) : null, pon = (x) => { for (const w of String(x || "").split(/[\s־]+/)) { const k = w.replace(/[^א-ת]/g, ""); if (k && /[\u05B0-\u05BB]/.test(w) && !M.has(k)) M.set(k, w); } };
    if (g) pon(g.nikud);
    const N = window.Jabruta.mapaNik ? await window.Jabruta.mapaNik().catch(() => null) : null;
    return { get: (k) => M.get(k) || (N && N.get(k)) };
  }
  const sonidoDe = async (it) => window.VozPropia.decir(it.txt, it.lang, it.v, it.lang === "he" ? await ayudaHe(it.txt, it.ref) : null);
  const TXV = { baja: { es: "Bajando la voz (una sola vez)…", en: "Downloading the voice (just once)…", he: "מוריד את הקול (פעם אחת)…" }, falla: { es: "No se pudo preparar la voz. Probá otra vez.", en: "The voice couldn't be prepared. Try again.", he: "הכנת הקול נכשלה. נסו שוב." },
    propias: { es: "Voces de Jabruta · gratis y sin internet", en: "Jabruta voices · free and offline", he: "קולות חברותא · חינם ובלי אינטרנט" }, tel: { es: "De este teléfono", en: "This device", he: "של המכשיר" },
    nota: { es: "La voz se baja la primera vez que la usás (mejor con wifi) y queda guardada para escuchar sin internet.", en: "The voice downloads the first time you use it (Wi-Fi is best) and stays saved for offline listening.", he: "הקול יורד בשימוש הראשון (עדיף ב-Wi-Fi) ונשמר להאזנה בלי אינטרנט." },
    todas: { es: "Bajar todas las voces", en: "Download all voices", he: "להוריד את כל הקולות" }, ya: { es: "Todas las voces guardadas", en: "All voices saved", he: "כל הקולות נשמרו" }, gratis: { es: "Gratis, sin internet", en: "Free, offline", he: "חינם, בלי אינטרנט" } };
  const tv = (k) => TXV[k][prefs.idiomaApp] || TXV[k].es;
  if (window.VozPropia) window.VozPropia.alBajar((d) => {
    const e = document.querySelector("#reproductor .repro-info small"); if (!e || !voz.activa || !voz.cargando || !d.total) return;
    e.textContent = tv("baja") + " " + window.VozPropia.pct(d) + "%";
  });
  async function hablarPropia(it, turno) {
    cancelAnimationFrame(voz.raf); voz.cargando = true; pintarReproductor(); iluminar(it, voz.pos);
    let d;
    try { d = await sonidoDe(it); } catch (e) {
      if (turno !== voz.turno) return;
      // Sin internet y todavía sin bajar: si el teléfono tiene una de hombre, sigue con esa
      const tel = vocesDe(it.lang).find((v) => !v.propia);
      if (tel) { voz.items.forEach((x) => { if (x.v && x.v.propia && x.lang === it.lang) x.v = tel; }); voz.cargando = false; pintarReproductor(); return hablarActual(); }
      detenerVoz(); if (window.Red.sin()) window.Red.cartel("voz"); else aviso(tv("falla")); return;
    }
    if (turno !== voz.turno || voz.pausado) return;
    const sigue = () => { if (turno !== voz.turno || voz.pausado) return; voz.i++; voz.pos = 0; hablarActual(); };
    if (it.v.b3 && !b3Baja) verB3();
    entibiada = true; usoVoz(it.v);
    [1, 2].forEach((k) => { const sig = voz.items[voz.i + k]; if (sig && sig.v && sig.v.propia) sonidoDe(sig).catch(() => {}); });
    voz.cargando = false; pintarReproductor();
    if (!d.url) return sigue();
    voz.inicios = d.inicios; voz.marcas = tiemposPalabras(it.txt, it.txt, d.inicios); voz.ultimoIdx = -1; voz.meta = null;
    const desde = voz.pos ? tiempoDe(voz.pos) : 0;
    audioEl.onended = sigue; audioEl.onerror = () => { if (turno === voz.turno && audioEl.src.startsWith("blob:")) sigue(); };
    audioEl.src = d.url; audioEl.playbackRate = prefs.velocidad || 1; audioEl.preservesPitch = true; audioEl.webkitPreservesPitch = true;
    if (desde) audioEl.addEventListener("loadedmetadata", () => { try { audioEl.currentTime = desde; } catch (e) { /* nada */ } }, { once: true });
    if (desde) voz.meta = { t: desde, o: voz.pos, hasta: Date.now() + 2500 };
    try { await audioEl.play(); } catch (e) { if (turno === voz.turno) { voz.pausado = true; pintarReproductor(); marcarVoz(); } return; }
    seguirAudio(it, turno);
  }
  const esPropia = () => voz.motor !== "ia" && voz.items[voz.i] && voz.items[voz.i].v && voz.items[voz.i].v.propia;
  const letras = (x) => sinNikud(x).length;
  function cortarHabla() { if (hayVoz) { if (speechSynthesis.speaking || speechSynthesis.pending) voz.corte = Date.now(); speechSynthesis.cancel(); } }
  function seguirEstimado(it, inicio, turno, t0) {
    // Cada palabra dura según su largo; el ritmo se va aprendiendo de las frases que ya se leyeron
    const ps = palabrasDe(it.txt).filter((x) => x.o >= inicio), base = letras(it.txt.slice(0, inicio));
    let ult = -1;
    clearInterval(voz.timer);
    voz.timer = setInterval(() => {
      if (turno !== voz.turno || voz.bordes || !ps.length) { clearInterval(voz.timer); return; }
      const van = (Date.now() - t0) / 1000 * (voz.ritmo[it.lang] || (it.lang === "he" ? 10 : 14)) * (prefs.velocidad || 1);
      let j = 0; while (j + 1 < ps.length && letras(it.txt.slice(0, ps[j + 1].o)) - base <= van) j++;
      if (j === ult) return;
      ult = j; voz.pos = ps[j].o; iluminar(it, voz.pos);
    }, 120);
  }
  const palabrasDe = (txt) => [...String(txt || "").matchAll(/\S+/g)].map((m) => ({ o: m.index, w: m[0] }));
  // El audio puede venir de un texto escrito distinto al de la pantalla (con o sin nekudot): se empareja palabra por palabra
  function tiemposPalabras(txt, dicho, ini) {
    if (!ini || !ini.length) return [];
    const A = palabrasDe(dicho || txt), B = palabrasDe(txt), limpia = (x) => sinNikud(x).replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
    if (!A.length || !B.length) return [];
    const t = (k) => ini[Math.min(A[k].o, ini.length - 1)] || 0;
    if (A.length === B.length) return B.map((x, k) => ({ o: x.o, t: t(k) }));
    const NA = A.map((x) => limpia(x.w)); let i = 0;
    return B.map((x, k) => {
      const w = limpia(x.w); let h = -1;
      if (w) for (let d = 0; d < 8 && i + d < A.length; d++) if (NA[i + d] === w) { h = i + d; break; }
      if (h >= 0) { i = h + 1; return { o: x.o, t: t(h) }; }
      return { o: x.o, t: t(Math.min(A.length - 1, Math.max(i, 0))) };
    });
  }
  function iluminar(it, posEnTrozo) {
    const abs = it.base + posEnTrozo;
    document.querySelectorAll(".w.dicha").forEach((x) => x.classList.remove("dicha"));
    document.querySelectorAll(".bloque-activo").forEach((x) => x.classList.remove("bloque-activo"));
    const el = document.getElementById(it.el); if (!el) return;
    el.classList.add("bloque-activo");
    let elegido = null;
    for (const s of el.querySelectorAll(".w")) { if (+s.dataset.o <= abs) elegido = s; else break; }
    if (!elegido) return;
    elegido.classList.add("dicha");
    const r = elegido.getBoundingClientRect();
    if (prefs.seguirTexto === false) return;
    if (window.Libro && window.Libro.activo()) window.Libro.mostrar(elegido);
    else if (r.top < 90 || r.bottom > innerHeight - 170) elegido.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  function pausarVoz() {
    if (!voz.activa) return;
    voz.pausado = true; voz.turno++; clearInterval(voz.timer);
    if (voz.motor === "ia") { if (audioEl) { audioEl.pause(); voz.tiempo = audioEl.currentTime; } cancelAnimationFrame(voz.raf); }
    else if (esPropia()) { if (audioEl && !voz.cargando) { audioEl.pause(); if (voz.ultimoIdx > 0) voz.pos = voz.ultimoIdx; } cancelAnimationFrame(voz.raf); voz.cargando = false; }
    else cortarHabla();
    pintarReproductor(); marcarVoz();
  }
  function reanudarVoz() {
    if (!voz.activa) return;
    voz.pausado = false;
    pintarReproductor(); hablarActual();
  }
  function saltarSeif(paso) {
    if (!voz.activa) return;
    if (voz.extra) { const k = voz.i + paso; if (k < 0 || k >= voz.items.length) return; pararAudio(); voz.i = k; voz.tiempo = 0; voz.pausado = false; hablarActual(); return; }
    const segs = (lec.d && lec.d.segmentos) || [];
    const k = segs.findIndex((g) => g.ref === voz.ref) + paso;
    if (k < 0 || k >= segs.length) return;
    empezarVoz(segs[k].ref, voz.todo);
  }
  function cambiarVelocidad(v) {
    prefs.velocidad = v; guardarPrefs(); pintarReproductor();
    if (voz.motor === "ia" || esPropia()) { if (audioEl) audioEl.playbackRate = v; return; }
    if (voz.activa && !voz.pausado) { voz.turno++; cortarHabla(); hablarActual(); } // sigue desde la misma palabra
  }
  // Si cambian las capas o el modo, se rearma la lista desde el seif actual
  function reconstruirVoz() {
    if (!voz.activa) return;
    const ref = voz.ref, todo = voz.todo, pausado = voz.pausado;
    pararAudio();
    const items = itemsDesde(ref, todo);
    if (!items.length) { detenerVoz(); return; }
    Object.assign(voz, { activa: true, pausado, todo, items, i: 0, pos: 0, ref, tiempo: 0 });
    pintarReproductor();
    pausado ? marcarVoz() : hablarActual();
  }
  function pararAudio() {
    voz.turno++; clearInterval(voz.timer); cancelAnimationFrame(voz.raf);
    cortarHabla();
    if (window.VozPropia) window.VozPropia.olvidar();
    if (audioEl) { try { audioEl.pause(); } catch (e) { /* nada */ } }
    voz.tiempo = 0; voz.cargando = false; voz.ultimoIdx = -1; voz.meta = null; voz.desdeChar = null;
  }

  /* ---------- Motor de voces IA (ElevenLabs, vía función de Supabase) ---------- */
  let audioEl = null;
  const audioCache = new Map();
  function silencioWav() {
    const n = 800, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
    const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF"); v.setUint32(4, 36 + n, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
    v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
    w(36, "data"); v.setUint32(40, n, true); for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
    let bin = ""; new Uint8Array(buf).forEach((b) => (bin += String.fromCharCode(b)));
    return "data:audio/wav;base64," + btoa(bin);
  }
  // iPhone solo deja reproducir si se empieza con un toque: se "desbloquea" el reproductor en ese momento
  function desbloquearAudio() {
    if (!audioEl) { audioEl = new Audio(); audioEl.preload = "auto"; audioEl.setAttribute("playsinline", ""); }
    try { audioEl.src = silencioWav(); const pr = audioEl.play(); if (pr) pr.catch(() => {}); } catch (e) { /* nada */ }
  }
  function itemsIA(refInicio, todo) {
    const segs = (lec.d && lec.d.segmentos) || [];
    const k0 = Math.max(0, segs.findIndex((g) => g.ref === refInicio));
    const items = [];
    (todo ? segs.slice(k0) : segs.slice(k0, k0 + 1)).forEach((g) => {
      bloquesSeif(g, segs.indexOf(g)).forEach((b) => {
        if (b.falta || !b.txt || !b.txt.trim()) return;
        items.push({ ref: g.ref, el: b.id, lang: b.lang, txt: b.txt, base: 0, parte: b.id.split("-")[1] });
      });
    });
    return items;
  }
  function pedirAudio(it) {
    if (it.extra) {
      const k = ["x", it.extra.tipo, it.extra.id, it.extra.parte, it.lang, vozIA()].join("|");
      if (audioCache.has(k)) return audioCache.get(k);
      const pr = sb.functions.invoke("voz", { body: { accion: "extra", tipo: it.extra.tipo, id: it.extra.id, parte: it.extra.parte, lang: it.lang, voz: vozIA() } })
        .then(({ data, error }) => { if (error || !data || data.error || !data.url) throw error || new Error((data && data.error) || "voz"); return data; });
      audioCache.set(k, pr); pr.catch(() => audioCache.delete(k));
      return pr;
    }
    // «t2» es la traducción en el segundo idioma: para el servidor es la traducción en ese idioma
    const parte = it.parte.replace(/t2$/, "t"), nikud = /[\u05B0-\u05BB]/.test(it.txt);
    const clave = [it.ref, parte, it.lang, nikud ? 1 : 0, vozIA()].join("|");
    if (audioCache.has(clave)) return audioCache.get(clave);
    const pr = sb.functions.invoke("voz", { body: { accion: "audio", ref: it.ref, parte, lang: it.lang, nikud, voz: vozIA() } })
      .then(({ data, error }) => { if (error || !data || data.error || !data.url) throw error || new Error((data && data.error) || "voz"); return data; });
    audioCache.set(clave, pr);
    pr.catch(() => audioCache.delete(clave));
    return pr;
  }
  async function hablarActualIA() {
    const turno = ++voz.turno;
    cancelAnimationFrame(voz.raf);
    const it = voz.items[voz.i];
    if (!it) { detenerVoz(); return; }
    voz.ref = it.ref;
    marcarVoz(true);
    voz.cargando = true; pintarReproductor();
    let d;
    try { d = await pedirAudio(it); }
    catch (e) {
      if (turno !== voz.turno) return;
      const cod = codigoIA(e);
      if (cod >= 400) { if (cod === 429 || cod === 502 || cod === 503) iaPausada(Date.now() + 36e5); return pasarADispositivo(cod < 429); }
      // Un corte de red o una demora no alcanza para dejar ElevenLabs: se reintenta una vez
      await new Promise((r) => setTimeout(r, 900));
      if (turno !== voz.turno) return;
      try { d = await pedirAudio(it); } catch (e2) { if (turno === voz.turno) pasarADispositivo(); return; }
    }
    if (turno !== voz.turno || voz.pausado) return;
    voz.cargando = false; pintarReproductor();
    const sig = voz.items[voz.i + 1]; if (sig) pedirAudio(sig).catch(() => {});
    voz.inicios = d.inicios || []; voz.marcas = tiemposPalabras(it.txt, d.texto, voz.inicios); voz.ultimoIdx = -1;
    audioEl.onended = () => { if (turno !== voz.turno) return; voz.i++; voz.tiempo = 0; hablarActualIA(); };
    let reintento = false;
    audioEl.onerror = () => {
      if (turno !== voz.turno || !audioEl.src.startsWith("http")) return;
      if (!reintento) { reintento = true; const t0 = audioEl.currentTime || voz.tiempo || 0; audioEl.src = d.url; audioEl.addEventListener("loadedmetadata", () => { try { audioEl.currentTime = t0; } catch (e) { /* nada */ } }, { once: true }); audioEl.play().catch(() => {}); return; }
      pasarADispositivo();
    };
    audioEl.src = d.url;
    audioEl.playbackRate = prefs.velocidad || 1;
    audioEl.preservesPitch = true; audioEl.webkitPreservesPitch = true;
    let desde = voz.tiempo || 0;
    if (voz.desdeChar != null) { desde = tiempoDe(voz.desdeChar); voz.meta = { t: desde, o: voz.desdeChar, hasta: Date.now() + 4000 }; iluminar(it, voz.desdeChar); voz.desdeChar = null; }
    // En iPhone a veces no hace caso al primer salto: se repite cuando ya está sonando
    if (desde > .5) audioEl.addEventListener("playing", () => { if (turno === voz.turno && audioEl.currentTime < desde - .5) try { audioEl.currentTime = desde; } catch (e) { /* nada */ } }, { once: true });
    if (desde) audioEl.addEventListener("loadedmetadata", () => { try { audioEl.currentTime = desde; } catch (e) { /* nada */ } }, { once: true });
    try { await audioEl.play(); }
    catch (e) { if (turno === voz.turno) { voz.pausado = true; pintarReproductor(); marcarVoz(); } return; }
    seguirAudio(it, turno);
  }
  const tiempoDe = (o) => { let t = 0; for (const m of voz.marcas) { if (m.o <= o) t = m.t; else break; } return t; };
  function seguirAudio(it, turno) {
    const paso = () => {
      if (turno !== voz.turno || voz.pausado) return;
      const tt = audioEl.currentTime, M = voz.marcas;
      // Recién se saltó a una palabra: lo amarillo se queda en ella hasta que el audio llega ahí
      if (voz.meta) {
        if ((audioEl.seeking || Math.abs(tt - voz.meta.t) > 1) && Date.now() < voz.meta.hasta) { voz.raf = requestAnimationFrame(paso); return; }
        if (tt < voz.meta.t && voz.meta.t - tt < 1) { voz.raf = requestAnimationFrame(paso); return; }
        voz.meta = null;
      }
      let o = 0;
      if (M.length) { let lo = 0, hi = M.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (M[m].t <= tt + .03) lo = m; else hi = m - 1; } o = M[lo].o; }
      else if (audioEl.duration) o = Math.floor(it.txt.length * tt / audioEl.duration);
      if (o !== voz.ultimoIdx) { voz.ultimoIdx = o; iluminar(it, o); }
      voz.raf = requestAnimationFrame(paso);
    };
    voz.raf = requestAnimationFrame(paso);
  }
  // Si ElevenLabs no responde (sin clave, sin créditos, sin conexión), se usan las voces del dispositivo
  function pasarADispositivo(soloEste) {
    if (!soloEste) voz.iaFalla = Date.now();
    if (!VP()) aviso(t("iaNoDisp"));
    if (voz.extra) { const ex = voz.extra, k = voz.extra.partes ? voz.items[voz.i] && voz.items[voz.i].extra ? voz.items[voz.i].extra.parte : 0 : 0; if (!puedeLeer()) { detenerVoz(); return; } empezarExtra(ex.partes.slice(k), ex.btn, ex.def, "dispositivo"); return; }
    if (!puedeLeer()) { detenerVoz(); return; }
    const ref = voz.ref, todo = voz.todo;
    pararAudio();
    voz.motor = "dispositivo";
    const items = itemsDesde(ref, todo);
    if (!items.length) { detenerVoz(); return; }
    Object.assign(voz, { activa: true, pausado: false, items, i: 0, pos: 0, ref });
    pintarReproductor(); hablarActual();
  }
  // Tocar una palabra mientras suena el audio: la voz salta hasta esa palabra
  function saltarAPalabra(w, otraVez) {
    const o = +w.dataset.o; if (isNaN(o)) return false;
    let blk = w.parentElement;
    while (blk && !(blk.id && voz.items.some((it) => it.el === blk.id))) blk = blk.parentElement;
    if (!blk) {
      const s = w.closest(".seif[data-ref]");
      if (otraVez || !s) return false;
      empezarVoz(s.dataset.ref, voz.todo);
      return saltarAPalabra(w, true);
    }
    const idx = voz.items.findIndex((it) => it.el === blk.id && (voz.motor === "ia" || (o >= it.base && o < it.base + it.txt.length)));
    if (idx < 0) return false;
    const it = voz.items[idx];
    if (voz.motor === "ia") {
      if (idx === voz.i && voz.marcas.length && audioEl && !voz.cargando && !voz.pausado) {
        const t = tiempoDe(o);
        voz.meta = { t, o, hasta: Date.now() + 2500 }; voz.ultimoIdx = o;
        try { audioEl.currentTime = t; } catch (e) { voz.meta = null; }
        iluminar(it, o);
      } else {
        voz.turno++; cancelAnimationFrame(voz.raf);
        if (audioEl) { try { audioEl.pause(); } catch (e) { /* nada */ } }
        Object.assign(voz, { i: idx, tiempo: 0, pausado: false, ref: it.ref });
        voz.desdeChar = o; voz.meta = null; iluminar(it, o);
        pintarReproductor(); hablarActualIA();
      }
    } else {
      voz.turno++; clearInterval(voz.timer); cancelAnimationFrame(voz.raf); cortarHabla(); if (audioEl) { try { audioEl.pause(); } catch (e) { /* nada */ } }
      Object.assign(voz, { i: idx, pos: o - it.base, pausado: false, ref: it.ref });
      pintarReproductor(); hablarActual();
    }
    return true;
  }
  let toqueIni = 0;
  document.addEventListener("pointerdown", () => { toqueIni = Date.now(); }, { capture: true, passive: true });
  document.addEventListener("click", (e) => {
    if (!voz.activa || voz.pausado || Date.now() - toqueIni > 450) return; // en pausa, tocar una palabra abre su traducción
    const w = e.target && e.target.closest && e.target.closest(".w");
    if (!w) return;
    if (window.getSelection && String(window.getSelection()).trim()) return;
    if (saltarAPalabra(w)) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  function detenerVoz() {
    pararAudio(); destrabarAudio(false);
    if (voz.extra && voz.extra.btn) voz.extra.btn.classList.remove("sonando");
    voz.extra = null;
    Object.assign(voz, { activa: false, pausado: false, items: [], i: 0, pos: 0 });
    document.querySelectorAll(".w.dicha").forEach((x) => x.classList.remove("dicha"));
    document.querySelectorAll(".bloque-activo").forEach((x) => x.classList.remove("bloque-activo"));
    pintarReproductor(); marcarVoz();
  }
  function marcarVoz(desplazar) {
    const ref = voz.activa ? voz.ref : null;
    document.querySelectorAll(".seif.leyendo").forEach((x) => x.classList.toggle("leyendo", x.dataset.ref === ref));
    document.querySelectorAll("[data-voz]").forEach((b) => {
      const on = !!ref && b.dataset.voz === ref && !voz.todo;
      b.setAttribute("aria-pressed", String(!!ref && b.dataset.voz === ref));
      b.innerHTML = on && !voz.pausado ? I.pausa : I.parlante;
    });
    const vt = document.getElementById("voz-todo");
    if (vt) vt.innerHTML = voz.activa && voz.todo
      ? (voz.pausado ? `${I.play}<span>${esc(t("reanudar"))}</span>` : `${I.pausa}<span>${esc(t("pausar"))}</span>`)
      : `${I.play}<span>${esc(t("escucharTodo"))}</span>`;
    if (!ref) return;
    const el = document.getElementById("s-" + ref);
    if (el) {
      el.classList.add("leyendo");
      const r = el.getBoundingClientRect();
      if (desplazar && voz.i === 0 && voz.pos === 0) {
        if (window.Libro && window.Libro.activo()) window.Libro.mostrar(el);
        else if (r.top < 80 || r.top > innerHeight * .6) el.scrollIntoView({ block: "start", behavior: "smooth" });
      }
    }
  }

  /* ---------- Reproductor flotante ---------- */
  const $repro = document.createElement("div");
  $repro.className = "reproductor fuera"; $repro.id = "reproductor"; $repro.hidden = true;
  let reproTimer = null;
  document.body.appendChild($repro);
  function pintarReproductor() {
    document.body.classList.toggle("con-audio", voz.activa);
    clearTimeout(reproTimer);
    if (!voz.activa) {
      $repro.classList.add("fuera");
      reproTimer = setTimeout(() => { if (!voz.activa) { $repro.hidden = true; $repro.style.display = "none"; $repro.innerHTML = ""; } }, 420);
      return;
    }
    if ($repro.hidden) {
      $repro.hidden = false; $repro.style.display = "";
      $repro.classList.add("fuera"); void $repro.offsetWidth;
    }
    $repro.classList.remove("fuera");
    const g = voz.extra ? { num: (voz.i + 1) + "/" + voz.extra.n } : ((lec.d && lec.d.segmentos) || []).find((x) => x.ref === voz.ref);
    const vel = prefs.velocidad || 1;
    $repro.innerHTML = `
      <div class="repro-info"><span class="ondas ${voz.pausado || voz.cargando ? "quietas" : ""}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <span><small>${esc(voz.cargando ? t("cargandoVoz") : voz.pausado ? t("enPausa") : t("leyendo"))}</small><b lang="he">${esc(g && g.num ? g.num : "")}</b>${voz.motor === "ia" ? `<em class="atrib">ElevenLabs</em>` : ""}</span></div>
      <div class="repro-botones">
        <button class="r-btn" id="r-ant" aria-label="${esc(t("seifAnterior"))}">${I.anterior}</button>
        <button class="r-btn r-play" id="r-play" aria-label="${esc(voz.pausado ? t("reanudar") : t("pausar"))}">${voz.pausado ? I.play : I.pausa}</button>
        <button class="r-btn" id="r-sig" aria-label="${esc(t("seifSiguiente"))}">${I.siguienteIc}</button>
        <button class="r-vel" id="r-vel" aria-label="${esc(t("velocidad"))}">${String(vel).replace(".", ",")}×</button>
        <button class="r-btn" id="r-voz" aria-label="${esc(t("vozAudio"))}">${I.ajustes}</button>
        <button class="r-btn" id="r-cerrar" aria-label="${esc(t("detener"))}">${I.cerrar}</button>
      </div>`;
    $repro.querySelector("#r-play").onclick = () => (voz.pausado ? reanudarVoz() : pausarVoz());
    $repro.querySelector("#r-ant").onclick = () => saltarSeif(-1);
    $repro.querySelector("#r-sig").onclick = () => saltarSeif(1);
    $repro.querySelector("#r-cerrar").onclick = (e) => { e.preventDefault(); e.stopPropagation(); detenerVoz(); };
    $repro.querySelector("#r-voz").onclick = abrirAjustesVoz;
    $repro.querySelector("#r-vel").onclick = () => {
      const i = VELOCIDADES.findIndex((v) => v >= vel);
      cambiarVelocidad(VELOCIDADES[(i + 1) % VELOCIDADES.length]);
    };
  }

  /* ---------- Ajustes de voz ---------- */
  let vocesIA = null;
  async function cargarVocesIA() {
    if (vocesIA) return vocesIA;
    try {
      const { data, error } = await sb.functions.invoke("voz", { body: { accion: "voces" } });
      if (error || !data || data.error) throw error || new Error("voces");
      vocesIA = data; return data;
    } catch (e) { return null; }
  }
  function abrirAjustesVoz() {
    cargarVoces();
    const ia = !!sb && prefs.motor !== "dispositivo";
    const nombreIdioma = { he: t("vozHe"), es: t("vozEs"), en: t("vozEn") };
    const muestra = { he: "שָׁלוֹם, כָּךְ נִשְׁמַע הַקּוֹל הַזֶּה.", es: "Hola, así suena esta voz.", en: "Hello, this is how this voice sounds." };
    const bloque = (l) => {
      const lista = vocesDe(l), actual = vozPara(l);
      return `<div class="ajuste voz-ajuste"><span>${esc(nombreIdioma[l])}</span>
        ${lista.length ? `<div class="voz-fila"><select class="entrada" data-vozl="${l}">
          ${lista.some((v) => v.propia) ? `<optgroup label="${esc(tv("propias"))}">${lista.filter((v) => v.propia).map((v) => `<option value="${esc(v.name)}" ${actual && v.name === actual.name ? "selected" : ""}>${esc(VP().etiqueta(v, prefs.idiomaApp))}</option>`).join("")}</optgroup>` : ""}
          ${lista.some((v) => v.propia) && lista.some((v) => !v.propia) ? `<optgroup label="${esc(tv("tel"))}">` : ""}${lista.filter((v) => !v.propia).map((v) => `<option value="${esc(v.name)}" ${actual && v.name === actual.name ? "selected" : ""}>${esc(v.name.replace(/\s*\(.*?\)\s*/g, " ").trim())} · ${esc(v.lang)}${esc(esHombre(v) ? " · " + t("hombre") : "")}</option>`).join("")}${lista.some((v) => v.propia) && lista.some((v) => !v.propia) ? "</optgroup>" : ""}
        </select><button class="btn" data-probar="${l}">${I.play}${esc(t("probar"))}</button></div>`
        : `<p class="nota-voz">${esc(t("sinVocesIdioma"))}</p>`}</div>`;
    };
    const vel = prefs.velocidad || 1, tono = Math.min(1, prefs.tono || 1);
    abrirHoja(`<h2>${esc(t("vozAudio"))}</h2>
      ${sb ? `<div class="ajuste"><span>${esc(t("tipoVoz"))}</span><div class="seg" role="group">
        <button data-motor="ia" aria-pressed="${ia}">${esc(t("vocesIA"))}</button>
        <button data-motor="dispositivo" aria-pressed="${!ia}">${esc(VP() ? tv("gratis") : t("vocesDispositivo"))}</button></div></div>` : ""}
      ${ia ? `<div class="ajuste voz-ajuste"><span>${esc(t("vozIA"))}</span><div id="voces-ia"><p class="nota-voz">${esc(t("cargandoVoz"))}</p></div>
        <p class="nota-voz">${esc(t("notaIA"))}</p></div>` : (puedeLeer() ? ["he", "es", "en"].filter((l) => !VP() || l !== "en" || prefs.idiomaApp === "en" || vocesDe(l).length).map(bloque).join("") + (VP() ? `<p class="nota-voz">${esc(tv("nota"))}</p><button class="btn" type="button" id="voz-todas" style="margin-bottom:14px">${esc(tv("todas"))}</button>` : "") : `<p class="nota-voz">${esc(t("sinVoz"))}</p>`)}
      <div class="ajuste"><span>${esc(t("velocidad"))} <b id="v-vel">${vel.toFixed(2).replace(".", ",")}×</b></span>
        <div class="rango"><small>0,5×</small><input type="range" id="r-velocidad" min="0.5" max="2" step="0.05" value="${vel}" aria-label="${esc(t("velocidad"))}"><small>2×</small></div></div>
      ${ia || VP() ? "" : `<div class="ajuste"><span>${esc(t("tono"))}</span>
        <div class="rango"><small>${esc(t("grave"))}</small><input type="range" id="r-tono" min="0.5" max="1" step="0.05" value="${tono}" aria-label="${esc(t("tono"))}"><small>${esc(t("normal"))}</small></div></div>`}
      <label class="ajuste check"><input type="checkbox" id="c-seguir" ${prefs.seguirTexto !== false ? "checked" : ""}> ${esc(t("seguirTexto"))}</label>
      <button class="btn" type="button" id="voz-guia" ${VP() ? "hidden" : ""}>${esc(t("guiaVoz"))}</button>
      <div class="hoja-botones"><button class="btn pri" id="voz-listo">${esc(t("listo"))}</button></div>`, () => {
      $("#voz-listo").onclick = cerrarHoja;
      if ($("#voz-guia")) $("#voz-guia").onclick = () => { const n = nombresHombre(); cerrarHoja(); window.Instalar.guiaVoz(n); };
      $hoja.querySelectorAll("[data-motor]").forEach((b) => b.onclick = () => {
        prefs.motor = b.dataset.motor; voz.iaFalla = false; iaPausada(0); guardarPrefs();
        const y = $hoja.scrollTop; abrirAjustesVoz(); $hoja.scrollTop = y;
        if (voz.activa) { const r = voz.ref, td = voz.todo; detenerVoz(); aviso(t("tocaEscuchar")); voz.ref = r; voz.todo = td; }
      });
      if (ia) cargarVocesIA().then((d) => {
        const $v = document.getElementById("voces-ia"); if (!$v) return;
        if (!d || !d.voces || !d.voces.length) { $v.innerHTML = `<p class="nota-voz">${esc(t("iaNoDisp"))}</p>`; return; }
        const actual = vozIA();
        const orden = d.voces.filter((v) => v.genero === "male").sort((a, b) => (b.id === VOZ_IA) - (a.id === VOZ_IA) || a.nombre.localeCompare(b.nombre));
        $v.innerHTML = `<div class="voz-fila"><select class="entrada" id="sel-vozia">${orden.map((v) => `<option value="${esc(v.id)}" ${v.id === actual ? "selected" : ""}>${esc(v.nombre)}${v.genero === "male" ? " · " + esc(t("hombre")) : ""}${v.acento ? " · " + esc(v.acento) : ""}</option>`).join("")}</select>
          <button class="btn" id="probar-ia">${I.play}${esc(t("probar"))}</button></div>`;
        $("#sel-vozia").onchange = (e) => { prefs.vozIA = e.target.value; guardarPrefs(); audioCache.clear(); reconstruirVoz(); };
        $("#probar-ia").onclick = () => {
          const v = d.voces.find((x) => x.id === $("#sel-vozia").value);
          if (!v || !v.muestra) return;
          if (voz.activa && !voz.pausado) pausarVoz();
          const a = new Audio(v.muestra); a.play().catch(() => {});
        };
      });
      $hoja.querySelectorAll("[data-vozl]").forEach((s) => s.onchange = () => {
        voz.motor = "dispositivo";
        prefs.voces = Object.assign({}, prefs.voces, { [s.dataset.vozl]: s.value }); guardarPrefs(); reconstruirVoz();
      });
      $hoja.querySelectorAll("[data-probar]").forEach((b) => b.onclick = () => {
        const l = b.dataset.probar, v = vozPara(l); if (!v) return;
        if (voz.activa && !voz.pausado) pausarVoz();
        if (v.propia) {
          const era = b.innerHTML, no = VP().alBajar((d) => { if (d.total) b.textContent = VP().pct(d) + "%"; });
          b.disabled = true; b.textContent = "…"; desbloquearAudio();
          VP().decir(muestra[l], l, v).then((d) => { audioEl.onended = audioEl.onerror = null; audioEl.src = d.url; audioEl.playbackRate = prefs.velocidad || 1; return audioEl.play(); }).catch(() => { if (window.Red.sin()) window.Red.cartel("voz"); else aviso(tv("falla")); }).finally(() => { no(); b.disabled = false; b.innerHTML = era; });
          return;
        }
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(muestra[l]);
        u.voice = v; u.lang = v.lang;
        u.rate = prefs.velocidad || 1; u.pitch = Math.min(1, prefs.tono || 1);
        speechSynthesis.speak(u);
      });
      const vt = $("#voz-todas");
      if (vt) {
        const ver = () => VP().guardadas().then((g) => { if (Object.values(g).every(Boolean)) { vt.textContent = "✓ " + tv("ya"); vt.disabled = true; } }).catch(() => {});
        ver();
        vt.onclick = async () => {
          if (window.Red.sin()) return window.Red.cartel("voz");
          vt.disabled = true; const bs = VP().PACKS; let k = 0;
          const no = VP().alBajar((d) => { if (d.total) vt.textContent = `${Math.min(99, Math.floor((k + d.van / d.total) / bs.length * 100))}%`; });
          try { for (; k < bs.length; k++) await VP().bajar(bs[k]); if (window.Jabruta.mapaNik) await window.Jabruta.mapaNik(); } catch (e) { aviso(tv("falla")); }
          no(); vt.disabled = false; vt.textContent = tv("todas"); ver();
        };
      }
      $("#r-velocidad").oninput = (e) => { $("#v-vel").textContent = (+e.target.value).toFixed(2).replace(".", ",") + "×"; };
      $("#r-velocidad").onchange = (e) => cambiarVelocidad(+e.target.value);
      if ($("#r-tono")) $("#r-tono").onchange = (e) => { prefs.tono = +e.target.value; guardarPrefs(); if (voz.activa && !voz.pausado) hablarActual(); };
      $("#c-seguir").onchange = (e) => { prefs.seguirTexto = e.target.checked; guardarPrefs(); };
    });
  }
  window.addEventListener("pagehide", () => { if (hayVoz) speechSynthesis.cancel(); });


  const segPorRef = (ref) => (lec.d && (lec.d.segmentos || []).find((g) => g.ref === ref)) || null;
  const extracto = (g) => sinNikud(g.nikud || g.original || "").slice(0, 90);

  /* ---------- Hoja inferior ---------- */
  let focoPrevio = null, cierreHoja = null;
  // Todas las ventanas que suben desde abajo pasan por acá: el título y la cruz quedan siempre a la vista,
  // se arrastran desde cualquier lado y, si cambia lo de adentro, el alto se acomoda suave.
  let tituloHoja = "", altoAnim = null;
  const suave = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;
  function abrirHoja(html, alAbrir) {
    const yaAbierta = !$hoja.hidden && !$hoja.classList.contains("fuera"), alto0 = yaAbierta ? $hoja.offsetHeight : 0;
    if (!yaAbierta) focoPrevio = document.activeElement;
    $hoja.classList.remove("alta");
    $hoja.innerHTML = `<div class="hoja-tope"><div class="asa" aria-hidden="true"></div><button class="hoja-cerrar btn-ic" type="button" aria-label="${esc(t("cerrar"))}">${I.cerrar}</button></div>${html}`;
    const tope = $hoja.firstElementChild, prim = tope.nextElementSibling, esTit = (x) => x && x.matches("h2, .aj-cab");
    const tit = esTit(prim) ? prim : prim && prim.matches(".desc-hoja, .pdf-hoja") && esTit(prim.firstElementChild) ? prim.firstElementChild : null;
    if (tit) { tope.insertBefore(tit, tope.lastElementChild); tope.classList.add("con-titulo"); }
    const h2 = $hoja.querySelector("h2"), nuevo = h2 ? h2.textContent : "", otra = nuevo !== tituloHoja; tituloHoja = nuevo;
    if (h2) $hoja.setAttribute("aria-label", nuevo); else $hoja.removeAttribute("aria-label");
    $hoja.querySelector(".hoja-cerrar").onclick = cerrarHoja;
    clearTimeout(cierreHoja); arrastre = null; $hoja.classList.remove("arrastrando"); $hojaFondo.classList.remove("arrastrando");
    $hoja.style.transitionDuration = ""; $hoja.style.transform = ""; $hojaFondo.style.opacity = "";
    const bd = document.querySelector(".donar-banner:not(.sale) .donar-banner-x"); if (bd) bd.onclick(); // nunca encima de una ventana
    if (!yaAbierta) {
      $hoja.hidden = $hojaFondo.hidden = false;
      $hoja.classList.add("fuera"); $hojaFondo.classList.add("oculta");
      void $hoja.offsetWidth; // fija el punto de partida antes de animar
      $hoja.classList.remove("fuera"); $hojaFondo.classList.remove("oculta");
    }
    $hoja.dataset.en = location.hash;
    if (window.Extras) window.Extras.bloquear("hoja", true);
    if (!yaAbierta || otra) $hoja.scrollTop = 0;
    if (alAbrir) alAbrir();
    if (window.UI) window.UI.mejorar($hoja);
    if (yaAbierta && otra && $hoja.animate && suave()) {
      const alto1 = $hoja.offsetHeight; if (altoAnim) altoAnim.cancel();
      if (Math.abs(alto1 - alto0) > 6) altoAnim = $hoja.animate([{ height: alto0 + "px" }, { height: alto1 + "px" }], { duration: 340, easing: "cubic-bezier(.32,.72,0,1)" });
      [...$hoja.children].forEach((x) => { if (x !== tope) x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" }); });
    }
    marcarTope();
    $hoja.focus({ preventScroll: true });
  }
  const marcarTope = () => { const x = $hoja.querySelector(".hoja-tope"); if (x) x.classList.toggle("bajo", $hoja.scrollTop > 3); };
  $hoja.tabIndex = -1;
  $hoja.addEventListener("scroll", marcarTope, { passive: true });
  function cerrarHoja(ms) {
    if ($hoja.hidden || $hoja.classList.contains("fuera")) return;
    if (window.UI && window.UI.sonido) try { window.UI.sonido("cerrar"); } catch (er) { /* sin sonido */ }
    if (window.UI && window.UI.cerrarMenu) window.UI.cerrarMenu();
    // Sale por el mismo borde por el que entró; si la soltaron con envión, sigue a esa velocidad
    const dur = typeof ms === "number" ? ms : 320;
    $hoja.style.transitionDuration = dur + "ms"; $hoja.style.transform = ""; $hojaFondo.style.opacity = "";
    $hoja.classList.add("fuera"); $hojaFondo.classList.add("oculta");
    clearTimeout(cierreHoja);
    cierreHoja = setTimeout(() => { if ($hoja.classList.contains("fuera")) $hoja.hidden = $hojaFondo.hidden = true; }, dur + 30);
    if (window.Extras) window.Extras.bloquear("hoja", false);
    $app.querySelectorAll(".seif.activo").forEach((x) => x.classList.remove("activo"));
    if (focoPrevio && focoPrevio.focus) focoPrevio.focus({ preventScroll: true });
  }
  $hojaFondo.onclick = () => cerrarHoja();
  // Arrastrar para cerrar: sigue al dedo desde el título o desde cualquier parte cuando el contenido está arriba de todo
  let arrastre = null;
  $hoja.addEventListener("touchstart", (e) => {
    arrastre = null;
    if (innerWidth >= 700 || e.touches.length > 1 || e.target.closest("input[type=range], textarea, select")) return;
    for (let n = e.target; n && n !== $hoja; n = n.parentElement) if (n.scrollTop > 0) return; // una lista de adentro a medio bajar
    const d = e.touches[0];
    arrastre = { x: d.clientX, y: d.clientY, tope: !!e.target.closest(".hoja-tope"), va: false, dy: 0, alto: $hoja.offsetHeight, m: [], t: performance.now() };
  }, { passive: true });
  $hoja.addEventListener("touchmove", (e) => {
    const a = arrastre; if (!a) return;
    const d = e.touches[0], dx = d.clientX - a.x, dy = d.clientY - a.y;
    if (!a.va) {
      if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) { arrastre = null; return; } // está moviendo una tira de costado
      if (!a.tope && ($hoja.scrollTop > 0 || dy < 0)) { a.y = d.clientY; a.t = performance.now(); return; }        // está bajando por el contenido
      if (!e.cancelable) { arrastre = null; return; }
      if (dy > 0 || a.tope) e.preventDefault();
      if (Math.abs(dy) < 4) return;
      a.va = true; a.y = d.clientY; a.m = [[a.t, d.clientY - dy], [performance.now(), d.clientY]]; $hoja.classList.add("arrastrando"); $hojaFondo.classList.add("arrastrando");
      return;
    }
    e.preventDefault();
    a.dy = dy < 0 ? -Math.pow(-dy, 0.6) : dy; // hacia arriba ofrece resistencia
    a.m.push([performance.now(), d.clientY]); if (a.m.length > 6) a.m.shift();
    $hoja.style.transform = `translate3d(0, ${a.dy}px, 0)`;
    $hojaFondo.style.opacity = String(Math.max(0, 1 - Math.max(a.dy, 0) / a.alto));
  }, { passive: false });
  const soltarHoja = (e) => {
    const a = arrastre; arrastre = null; if (!a || !a.va) return;
    const p = a.m[0], u = a.m[a.m.length - 1], v = p && u && u[0] > p[0] && performance.now() - u[0] < 90 ? (u[1] - p[1]) / (u[0] - p[0]) : 0;
    $hoja.classList.remove("arrastrando"); $hojaFondo.classList.remove("arrastrando");
    void $hoja.offsetWidth;
    // Decide por dónde iba a terminar: cuánto la bajó más el envión
    if (e.type !== "touchcancel" && a.dy > 10 && v > -0.1 && ((v > 0.45 && a.dy > 36) || a.dy + v * 220 > a.alto * 0.38)) cerrarHoja(Math.round(Math.max(200, Math.min(340, (a.alto - a.dy) / Math.max(v, 0.9)))));
    else { $hoja.style.transform = ""; $hojaFondo.style.opacity = ""; }
  };
  $hoja.addEventListener("touchend", soltarHoja);
  $hoja.addEventListener("touchcancel", soltarHoja);

  /* =========================================================
     Opciones de cada seif: medallón en el seif que se está leyendo + mantener apretado
     ========================================================= */
  const OPC = {
    tit: { es: "Opciones del texto", en: "Text options", he: "אפשרויות" },
    mas: { es: "Resaltar y más", en: "Highlight and more", he: "הדגשה ועוד" },
    traducir: { es: "Traducir", en: "Translate", he: "תרגום" },
    refs: { es: "Referencias", en: "References", he: "מקורות" },
    guardar: { es: "Guardar", en: "Save", he: "שמירה" },
    nota: { es: "Nota", en: "Note", he: "הערה" },
    col: { es: "Colección", en: "Collection", he: "אוסף" },
    volver: { es: "Volver", en: "Back", he: "חזרה" },
    resaltar: { es: "Resaltar", en: "Highlight", he: "הדגשה" },
    quitar: { es: "Quitar resaltado", en: "Remove highlight", he: "הסרת הדגשה" },
    sobre: { es: "Sobre el texto que estás leyendo", en: "On the passage you're reading", he: "על הקטע שאתם קוראים" },
    ia: { es: "Preguntar a Jabruta IA", en: "Ask Jabruta AI", he: "לשאול את חברותא AI" }
  };
  const opc = (k) => OPC[k][prefs.idiomaApp] || OPC[k].es;
  let $fila = null, filaRef = null;
  function cerrarFilaSeif() {
    if (!$fila) return;
    const f = $fila; $fila = null; filaRef = null;
    f.classList.add("sale"); setTimeout(() => f.remove(), 180);
    document.querySelectorAll(".seif.fila-abierta").forEach((x) => x.classList.remove("fila-abierta"));
  }
  function abrirFilaSeif(ref) {
    const g = segPorRef(ref), art = document.getElementById("s-" + ref); if (!g || !art) return;
    if ($fila && filaRef === ref) { cerrarFilaSeif(); return; }
    if (window.UI && window.UI.sonido) try { window.UI.sonido("desliz"); } catch (er) { /* sin sonido */ }
    cerrarFilaSeif();
    const esFav = datos.fav.some((f) => f.ref === ref), tieneNota = !!datos.notas[ref];
    const items = [
      ["escuchar", "escuchar", t("escuchar")], ["compartir", "compartir", t("compartir")],
      ["fav", "guardar", esFav ? t("quitarFav") : opc("guardar"), esFav], ["nota", "nota", opc("nota"), tieneNota],
      ["col", "coleccion", opc("col")], ["traducir", "traducir", opc("traducir")],
      ["refs", "referencias", opc("refs")], ["reportar", "reportar", t("reportar")]
    ];
    const f = document.createElement("div");
    f.className = "seif-fila"; f.setAttribute("role", "menu"); f.setAttribute("aria-label", opc("tit"));
    f.innerHTML = items.map(([a, ic, txt, on]) => `<button role="menuitem" data-fa="${a}" class="${on ? "on" : ""}"><img src="assets/ui/acc-${ic}.webp" alt="" width="44" height="44" draggable="false"><span>${esc(txt)}</span></button>`).join("");
    document.body.appendChild(f);
    $fila = f; filaRef = ref; art.classList.add("fila-abierta"); filaY = art.getBoundingClientRect().top;
    // arriba del seif si entra; si no, abajo del encabezado del seif
    const cab = art.querySelector(".seif-cab") || art, rc = cab.getBoundingClientRect(), alto = f.offsetHeight, ancho = f.offsetWidth;
    const arriba = rc.top - alto - 10 > 70;
    f.style.top = (arriba ? rc.top - alto - 8 : Math.min(innerHeight - alto - 90, rc.bottom + 8)) + "px";
    f.style.left = Math.max(10, Math.min(innerWidth - ancho - 10, innerWidth / 2 - ancho / 2)) + "px";
    f.classList.toggle("abajo", !arriba);
    f.addEventListener("click", (e) => {
      const b = e.target.closest("[data-fa]"); if (!b) return;
      const a = b.dataset.fa; cerrarFilaSeif();
      if (window.UI && window.UI.sonido) try { window.UI.sonido(a === "fav" ? "marcar" : "toque"); } catch (er) { /* sin sonido */ }
      if (a === "traducir") hojaTraducir(g);
      else if (a === "refs") { if (window.Libro) window.Libro.accion("refs", g); }
      else accion(a, g, b);
    });
    const p0 = f.querySelector("button"); if (p0) p0.focus({ preventScroll: true });
  }
  // Traducir: muestra la traducción y la explicación de ese texto, aunque estén apagadas en la barra
  function hojaTraducir(g) {
    const LC = prefs.idiomaCapas === "he" ? (prefs.idiomaApp === "he" ? "es" : prefs.idiomaApp) : prefs.idiomaCapas;
    const tr = g.traduccion && g.traduccion[LC], ex = g.explicacion && g.explicacion[LC], dir = LC === "he" ? "rtl" : "ltr";
    abrirHoja(`<h2>${esc(opc("traducir"))}</h2><div class="cita" lang="he">${esc(extracto(g))}…</div>
      ${tr ? `<div class="capa traduccion" dir="${dir}"><span class="capa-etq">${esc(I18N[prefs.idiomaCapas === "he" ? LC : prefs.idiomaCapas].traduccion)}</span>${esc(tr)}</div>` : `<p class="h-nota">${esc(t("capaNoDisp"))}</p>`}
      ${ex ? `<div class="capa explicacion" dir="${dir}"><span class="capa-etq">${esc(I18N[prefs.idiomaCapas === "he" ? LC : prefs.idiomaCapas].explicacion)}</span>${esc(ex)}</div>` : ""}`);
  }
  // El seif que está en el centro de la pantalla muestra su medallón
  let tCentro = 0;
  function marcarCentro() {
    tCentro = 0;
    if (!location.hash.startsWith("#/leer/")) return;
    const el = document.elementFromPoint(innerWidth / 2, innerHeight * 0.42), art = el && el.closest && el.closest("article.seif");
    document.querySelectorAll("article.seif.centro").forEach((x) => { if (x !== art) x.classList.remove("centro"); });
    if (art) art.classList.add("centro");
  }
  const pedirCentro = () => { if (!tCentro) tCentro = requestAnimationFrame(marcarCentro); };
  // (en modo libro el texto se desplaza dentro de un contenedor: por eso se escucha en captura)
  document.addEventListener("scroll", () => {
    pedirCentro();
    if ($fila && filaRef) { const a = document.getElementById("s-" + filaRef); if (!a || Math.abs(a.getBoundingClientRect().top - filaY) > 60) cerrarFilaSeif(); }
  }, { passive: true, capture: true });
  addEventListener("resize", pedirCentro);
  setInterval(() => { if (location.hash.startsWith("#/leer/") && !document.hidden) pedirCentro(); }, 900);
  let filaY = 0;
  document.addEventListener("click", (e) => {
    const med = e.target.closest && e.target.closest("[data-med]");
    if (med) { e.preventDefault(); e.stopPropagation(); abrirFilaSeif(med.dataset.med); return; }
    if ($fila && !e.target.closest(".seif-fila")) { cerrarFilaSeif(); }
  }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $fila) cerrarFilaSeif(); });

  // Botón "Resaltar y más" (barra de abajo): actúa sobre el seif que se está leyendo
  function hojaResaltarMas() {
    marcarCentro();
    const art = document.querySelector("article.seif.centro") || document.querySelector("article.seif");
    const g = art && segPorRef(art.dataset.ref); if (!g) return;
    document.querySelectorAll(".seif.activo").forEach((x) => x.classList.remove("activo")); art.classList.add("activo");
    const L3 = (es, en, he) => esc({ es, en, he }[prefs.idiomaApp] || es);
    const fila = (id, ic, txt, que) => `<button class="ajuste aj-fila aj-abre" type="button" data-a="${id}"><i class="aj-ic" aria-hidden="true">${ic}</i><span class="aj-tx"><b>${txt}</b><small>${que}</small></span></button>`;
    abrirHoja(`<h2>${esc(opc("resaltar"))}</h2><p class="h-nota">${L3("Elegí un color y se pinta el párrafo que estás leyendo", "Pick a color to paint the paragraph you're reading", "בחרו צבע והפסקה שאתם קוראים תודגש")}</p>
      ${window.Libro.htmlMuestra(g)}${window.Libro.htmlEstuche(g)}
      <p class="res-pista">${L3("Para pintar solo unas palabras, dejá el dedo apretado sobre el texto.", "To paint just a few words, press and hold on the text.", "להדגשת כמה מילים בלבד, לחצו לחיצה ארוכה על הטקסט.")}</p>
      ${fila("copiar", I.copiar, esc(t("copiar")), L3("El párrafo, con su traducción y la fuente", "The paragraph, with translation and source", "הפסקה עם התרגום והמקור"))}
      ${sesionCta.rol === "admin" && lec.obra && lec.obra.id !== "jitas" ? fila("editar", I.nota, "Editar en el panel", "Solo lo ves vos") : ""}`, () => { $hoja.querySelectorAll("[data-a]").forEach((b) => b.onclick = () => accion(b.dataset.a, g, b)); });
  }

  /* =========================================================
     Saltos dentro de la biblioteca: "como vimos en…", palabras verdes de los comentaristas
     El lugar de destino queda marcado en verde y arriba a la izquierda aparece "Volver"
     ========================================================= */
  const VUELTA = "jabruta.vuelta";
  const leerVuelta = () => { try { return JSON.parse(sessionStorage.getItem(VUELTA) || "[]"); } catch (e) { return []; } };
  const guardarVuelta = (v) => { try { sessionStorage.setItem(VUELTA, JSON.stringify(v.slice(-12))); } catch (e) { /* nada */ } };
  const rutaDe = (h) => String(h || "").replace(/^#/, "").split("?")[0];
  function saltar(href, desde) {
    const v = leerVuelta(), ref = desde && desde.closest && desde.closest("article.seif");
    const vuelta = location.hash.split("?")[0] + (ref ? "?s=" + encodeURIComponent(ref.dataset.ref) : "");
    v.push({ vuelta, destino: rutaDe(href) }); guardarVuelta(v);
    location.hash = href;
  }
  // Al volver, deja la pantalla a la altura en la que estaba (espera a que el texto termine de cargar)
  function volverAltura(y, ruta) {
    let n = 0, quieto = 0; const cortar = () => { n = 99; }; ["touchstart", "wheel"].forEach((k) => window.addEventListener(k, cortar, { once: true, passive: true }));
    const paso = () => {
      if (++n > 40 || rutaDe(location.hash || "#/") !== ruta) return;
      if (document.documentElement.scrollHeight >= y + innerHeight) { if (Math.abs(scrollY - y) > 4) { window.scrollTo({ top: y, behavior: "instant" }); quieto = 0; } else if (++quieto > 8) return; }
      setTimeout(paso, 100);
    };
    setTimeout(paso, 150);
  }
  /* ---- La flecha de arriba vuelve al lugar de donde se vino ----
     Cada pantalla tiene su "de arriba" fijo (un tzadik → la lista). Pero si se entró desde otro apartado (del daf a la Guemará,
     de una fiesta a un libro), la flecha vuelve ahí, a la misma altura, aunque en el medio se haya pasado de capítulo. */
  const CAMINO = "jabruta.camino", RAICES = ["", "biblioteca", "buscar", "mi-estudio", "explorar"];
  const leerCamino = () => { try { return JSON.parse(sessionStorage.getItem(CAMINO) || "[]"); } catch (e) { return []; } };
  const guardarCamino = (v) => { try { sessionStorage.setItem(CAMINO, JSON.stringify(v.slice(-15))); } catch (e) { /* nada */ } };
  function apartadoDe(ruta) {
    const p = ruta.split("/").filter(Boolean);
    if (p[0] === "leer" || p[0] === "obra") return { g: "libro/" + p[1], n: p[0] === "obra" ? 1 : 2 };
    if (/^(dedicar|recibo|dedicaciones)$/.test(p[0])) return { g: "dedicaciones", n: p[0] === "dedicaciones" ? 1 : 2 };
    if (p[0] === "daf" && /^masej/.test(p[1] || "")) return { g: "daf/lista", n: p[1] === "masejtot" ? 1 : 2 };
    if (p[0] === "daf") return { g: "daf", n: 1 };
    return { g: p[0] || "", n: p.length + (/-jugar$/.test(p[1] || "") ? 1 : 0) };
  }
  const esRaiz = (ruta) => { const p = ruta.split("/").filter(Boolean); return p.length < 2 && RAICES.includes(p[0] || ""); };
  let camRuta = null, camHash = "", camY = 0, camModo = "", camAntes = null, camSube = null;
  // Antes de que cambie la pantalla: de dónde se sale (con lo buscado incluido) y a qué altura
  window.addEventListener("hashchange", (e) => { camY = Math.round(scrollY); const i = (e.oldURL || "").indexOf("#"); camHash = i < 0 ? "#/" : e.oldURL.slice(i); }, true);
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a, button"); if (!a) return;
    const modo = a.hasAttribute("data-flecha") ? "flecha" : a.closest("#nav") || a.classList.contains("marca") ? "nav" : a.hasAttribute("data-salto") || a.id === "volver-flota" ? "salto" : "";
    camModo = modo; if (modo) setTimeout(() => { if (camModo === modo) camModo = ""; }, 600);
  }, true);
  // Una dirección que sólo reenvía a otra no cuenta como parada
  function reenviar(h) { camModo = "reenvio"; location.replace(h); }
  function anotarCamino(ruta) {
    if (ruta === camRuta) return;
    let de = camRuta, hash = camHash || "#" + camRuta, y = camY, v = leerCamino();
    const modo = camModo; camModo = ""; camSube = null;
    if (modo === "reenvio" && camAntes) { v = camAntes.v; de = camAntes.de; hash = camAntes.hash; y = camAntes.y; }
    camAntes = { v: v.slice(), de, hash, y }; camRuta = ruta; camHash = "";
    if (de === null) { if (esRaiz(ruta)) guardarCamino([]); return; }
    const A = apartadoDe(de), B = apartadoDe(ruta), u = v[v.length - 1];
    if (u && u.g === A.g && rutaDe(u.de) === ruta) { v.pop(); if (modo === "flecha") camSube = u.y; } // volvió
    else if (modo === "nav" || ruta === "/" || (esRaiz(ruta) && esRaiz(de))) v = [];
    else if (!modo || modo === "reenvio") { if (A.g !== B.g && A.g !== "panel" && B.g !== "panel") v.push({ g: B.g, n: B.n, de: hash, y }); }
    guardarCamino(v);
    if (camSube > 150) volverAltura(camSube, ruta);
  }
  function flechaVuelve(fija) {
    const ruta = rutaDe(location.hash || "#/"), u = leerCamino().slice(-1)[0], B = apartadoDe(ruta);
    if (ruta === "/" || !u || u.g !== B.g || B.n > u.n) return fija;
    // Si las dos llevan al mismo libro o pantalla queda la fija, que apunta al lugar justo
    if (fija && (rutaDe(fija) === rutaDe(u.de) || (/^#\/leer\//.test(fija) && apartadoDe(rutaDe(fija)).g === apartadoDe(rutaDe(u.de)).g))) return fija;
    return u.de;
  }
  function revisarVuelta(ruta) {
    const v = leerVuelta(); let b = document.getElementById("volver-flota");
    const ultimo = v[v.length - 1];
    if (!ultimo || ultimo.destino !== ruta) {
      // se fue a otro lado (o volvió): el botón ya no corresponde
      if (ultimo && rutaDe(ultimo.vuelta) === ruta) v.pop(); else if (ultimo) v.length = 0;
      guardarVuelta(v);
      if (b) b.remove();
      document.body.classList.remove("con-volver");
      return;
    }
    if (!b) {
      b = document.createElement("button"); b.id = "volver-flota"; b.className = "volver-flota";
      b.innerHTML = `<span class="espejo">${I.atras}</span><span>${esc(opc("volver"))}</span>`;
      b.onclick = () => { const w = leerVuelta(), u = w.pop(); guardarVuelta(w); b.remove(); document.body.classList.remove("con-volver"); if (u) { location.hash = u.vuelta; if (u.y > 150) volverAltura(u.y, rutaDe(u.vuelta)); } };
      document.body.appendChild(b);
    }
    b.dataset.fuera = /^\/(leer|tefila)\b/.test(ruta) ? "" : "1"; // fuera del lector se le hace lugar arriba
    aplicarVolverFlota();
  }
  // El "Volver" flotante sólo aparece en los saltos de los comentarios (data-salto) y en enlaces marcados con data-volver
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#/"][data-volver]');
    if (!a || a.hasAttribute("data-salto") || e.metaKey || e.ctrlKey || a.closest("#barra")) return;
    const dest = rutaDe(a.getAttribute("href")), aqui = rutaDe(location.hash || "#/");
    if (!dest || dest === aqui) return;
    const tipo = (r) => r.split("/")[1] || "", obraDe = (r) => r.split("/")[2] || "";
    // Moverse dentro del mismo apartado (pasar de capítulo, otra brajá, otra historia) no cuenta
    if (tipo(dest) === tipo(aqui) && (tipo(aqui) !== "leer" || obraDe(dest) === obraDe(aqui))) return;
    const v = leerVuelta(); v.push({ vuelta: location.hash || "#/", destino: dest.split("?")[0], y: Math.round(scrollY) }); guardarVuelta(v);
  }, true);
  // Si la flecha de arriba ya vuelve al mismo lugar, el botón flotante sobra
  // (se guarda la flecha de la pantalla actual, porque el botón puede crearse después de pintar la barra)
  let atrasBarra = "";
  function ajustarVolverConBarra(atras) { atrasBarra = atras || ""; aplicarVolverFlota(); }
  function aplicarVolverFlota() {
    const b = document.getElementById("volver-flota"); if (!b) { document.body.classList.remove("con-volver"); return; }
    const u = leerVuelta().slice(-1)[0];
    b.hidden = !!(u && atrasBarra && rutaDe(atrasBarra) === rutaDe(u.vuelta));
    document.body.classList.toggle("con-volver", !b.hidden && b.dataset.fuera === "1");
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[data-salto]");
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); e.stopPropagation(); saltar(a.getAttribute("href"), a);
  }, true);
  const soloLetras = (w) => sinNikud(w).replace(/[^א-ת]/g, "");
  // Marca en verde las palabras citadas (m) dentro del seif de destino, o todo el seif si es una referencia (x)
  function marcarDestino(params) {
    const ref = params.get("s"), m = params.get("m"), x = params.get("x");
    if (!ref || (!m && !x)) return;
    const art = document.getElementById("s-" + ref); if (!art) return;
    art.querySelectorAll(".cita-v").forEach((w) => w.classList.remove("cita-v"));
    let hecho = false;
    if (m) {
      const ws = [...art.querySelectorAll(".original .w")];
      const pal = sinNikud(m).split(/\s+/).map(soloLetras).filter((w) => w && !/^ו?כו$|^וגו$|^וכו$/.test(w));
      let cat = ""; const ini = ws.map((w) => { const o = cat.length; cat += soloLetras(w.textContent); return o; });
      for (const n of [Math.min(8, pal.length), 4, 3, 2]) {
        if (n < 2 && pal.length >= 2) continue;
        const q = pal.slice(0, Math.max(1, n)).join(""); if (!q) continue;
        const k = cat.indexOf(q); if (k < 0) continue;
        let i = 0; while (i + 1 < ini.length && ini[i + 1] <= k) i++;
        let j = i; while (j + 1 < ini.length && ini[j + 1] < k + q.length) j++;
        for (let z = i; z <= j; z++) ws[z].classList.add("cita-v");
        hecho = true; break;
      }
    }
    if (!hecho) art.classList.add("cita-seif");
    setTimeout(() => { const el = art.querySelector(".cita-v") || art; el.scrollIntoView({ block: "center", behavior: "smooth" }); }, 160);
  }
  // Convierte "como vimos en el siman 32, seif 3", "לעיל סי׳ ל״ב סעיף ג׳", "ס״ק ד׳"… en links a ese lugar de la misma obra
  const valorHeb = (s) => { const v = { א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9, י: 10, כ: 20, ך: 20, ל: 30, מ: 40, ם: 40, נ: 50, ן: 50, ס: 60, ע: 70, פ: 80, ף: 80, צ: 90, ץ: 90, ק: 100, ר: 200, ש: 300, ת: 400 }; return [...String(s)].reduce((n, c) => n + (v[c] || 0), 0); };
  const NUM_H = `([א-ת]{1,3}(?:["״'׳][א-ת]?)?)`;
  const RE_HE = new RegExp(`(?:לעיל|לקמן|ועיין|עיין|כדלעיל|כדלקמן|כמ["״]ש|כמש["״]כ|כמו שנתבאר|כמו שכתבתי|כמבואר|כנ["״]ל)\\s+(?:ב|ל)?(?:(?:סי(?:מן|['׳]))\\s*${NUM_H}\\s*)?(?:(?:סעיף|סעי['׳]|ס["״]ק|סק['׳])\\s*${NUM_H})?`, "g");
  const RE_ES = /(?:como (?:vimos|dijimos|se explicó|se dijo|explicamos|mencionamos|está escrito|escribimos|se mencionó)|(?:ver|véase|vea|mirá)\b)[^.;:()«»\d]{0,24}?(?:(?:siman|simán|capítulo)\s+(\d{1,3})(?:\s*,?\s*(?:y\s+|en\s+)?(?:el\s+)?(?:seif|se'if|párrafo|inciso)(?:\s+katan)?\s+(\d{1,3}))?|(?:seif|se'if|párrafo|inciso)(?:\s+katan)?\s+(\d{1,3}))/gi;
  function enlazarReferencias() {
    const o = lec.obra, s = lec.seccion; if (!o || !s || lec.tefila || o.id === "jitas") return;
    const secs = o.secciones || [];
    const destino = (sim, seif) => {
      const sec = sim ? secs.find((x) => x.id === String(sim)) : s; if (!sec) return null;
      return { href: `#/leer/${o.id}/${encodeURIComponent(sec.id)}` + (seif ? `?s=${encodeURIComponent(`${o.id}.${sec.id}.${seif}`)}&x=1` : ""), mismo: sec.id === s.id && !seif };
    };
    document.querySelectorAll(".lector article.seif").forEach((art) => {
      art.querySelectorAll(".original, .capa > span[id]").forEach((bl) => {
        if (bl.querySelector(".xref")) return;
        const ws = [...bl.querySelectorAll(":scope > .w")]; if (!ws.length) return;
        const he = bl.classList.contains("original");
        let txt = ""; const ini = ws.map((w) => { const o0 = txt.length; txt += (he ? sinNikud(w.textContent) : w.textContent) + " "; return o0; });
        const re = he ? RE_HE : RE_ES; re.lastIndex = 0;
        const hallados = []; let m;
        while ((m = re.exec(txt))) {
          const nSeif = m[2] || m[3];
          if (!m[1] && !nSeif) { if (m.index === re.lastIndex) re.lastIndex++; continue; }
          const sim = m[1] ? (he ? valorHeb(m[1]) : +m[1]) : 0, seif = nSeif ? (he ? valorHeb(nSeif) : +nSeif) : 0;
          const d = destino(sim, seif); if (!d || d.mismo) continue;
          hallados.push({ a: m.index, z: m.index + m[0].trimEnd().length, href: d.href });
        }
        hallados.reverse().forEach(({ a, z, href }) => {
          let i = 0; while (i + 1 < ini.length && ini[i + 1] <= a) i++;
          let j = i; while (j + 1 < ini.length && ini[j + 1] < z) j++;
          try {
            const r = document.createRange(); r.setStartBefore(ws[i]); r.setEndAfter(ws[j]);
            const link = document.createElement("a"); link.className = "xref"; link.href = href; link.setAttribute("data-salto", "");
            r.surroundContents(link);
          } catch (e) { /* no se pudo envolver: se deja como texto */ }
        });
      });
    });
  }

  function abrirAcciones(ref) {
    const g = segPorRef(ref); if (!g) return;
    $app.querySelectorAll(".seif.activo").forEach((x) => x.classList.remove("activo"));
    const el = document.getElementById("s-" + ref); if (el) el.classList.add("activo");
    const esFav = datos.fav.some((f) => f.ref === ref), tieneNota = !!datos.notas[ref];
    const acc = (id, ic, txt, cl = "") => `<button class="accion ${cl}" data-a="${id}"><span>${ic}</span>${esc(txt)}</button>`;
    abrirHoja(`
      ${window.Libro ? window.Libro.htmlMuestra(g) : ""}
      <div class="acciones">
        ${acc("copiar", I.copiar, t("copiar"))}
        ${acc("compartir", I.compartir, t("compartir"))}
        ${acc("fav", esFav ? I.marcadorLleno : I.marcador, esFav ? t("quitarFav") : t("guardarFav"), esFav ? "on" : "")}
        ${acc("nota", I.nota, tieneNota ? t("editarNota") : t("agregarNota"), tieneNota ? "on" : "")}
        ${acc("col", I.coleccion, t("agregarCol"))}
        ${hayVoz || usarIA() ? acc("escuchar", I.parlante, t("escuchar")) : ""}
        ${window.Libro ? window.Libro.htmlAcciones(g, acc) : ""}
        ${acc("reportar", I.reportar, t("reportar"), "peligro")}
      </div>`, () => {
      $hoja.querySelectorAll("[data-a]").forEach((b) => b.onclick = () => accion(b.dataset.a, g, b));
    });
  }
  function enlaceDe(g) {
    return `${location.origin}${location.pathname}#/leer/${lec.obra ? lec.obra.id : ""}/${lec.seccion.id}?s=${encodeURIComponent(g.ref)}`;
  }
  function textoParaCopiar(g) {
    const LC = prefs.idiomaCapas, partes = [prefs.capas.nikud && g.nikud ? g.nikud : (g.original || sinNikud(g.nikud))];
    if (g.traduccion && g.traduccion[LC]) partes.push(g.traduccion[LC]);
    partes.push(`— ${lec.obra ? (lec.obra.titulo.he || nom(lec.obra.titulo)) : ""} ${lec.seccion.titulo.he || ""}${g.num ? ", " + g.num : ""}`);
    return partes.join("\n\n");
  }
  async function copiarTexto(txt) {
    try { await navigator.clipboard.writeText(txt); return true; }
    catch (e) {
      const ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
      ta.remove(); return ok;
    }
  }
  async function accion(a, g, boton) {
    if (a === "escuchar") { cerrarHoja(); empezarVoz(g.ref, false); return; }
    if (window.Libro && window.Libro.accion(a, g, boton)) return;
    if (a === "editar") { cerrarHoja(); location.hash = `#/panel/seccion/${encodeURIComponent(lec.obra.id)}/${encodeURIComponent(lec.seccion.id)}?s=${encodeURIComponent(g.ref)}`; return; }
    if (a === "copiar") { if (await copiarTexto(textoParaCopiar(g))) aviso(t("copiado")); cerrarHoja(); }
    else if (a === "compartir") {
      const url = enlaceDe(g);
      if (navigator.share) { try { await navigator.share({ title: "Jabruta", text: textoParaCopiar(g), url }); } catch (e) { /* cancelado */ } }
      else if (await copiarTexto(url)) aviso(t("copiado"));
      cerrarHoja();
    }
    else if (a === "fav") {
      const i = datos.fav.findIndex((f) => f.ref === g.ref);
      if (i >= 0) { datos.fav.splice(i, 1); aviso(t("quitado")); }
      else { datos.fav.unshift({ ref: g.ref, obra: lec.obra.id, seccion: lec.seccion.id, extracto: extracto(g), at: Date.now() }); aviso(t("guardado")); }
      persistir("fav"); cerrarHoja(); repintarConservandoScroll();
    }
    else if (a === "nota") hojaNota(g);
    else if (a === "col") hojaColeccion(g);
    else if (a === "reportar") hojaReporte(g);
  }
  function hojaNota(g) {
    const n = datos.notas[g.ref];
    abrirHoja(`<h2>${esc(n ? t("editarNota") : t("agregarNota"))}</h2>
      <div class="cita" lang="he">${esc(extracto(g))}…</div>
      <label class="oculto" for="nota-txt">${esc(t("notas"))}</label>
      <textarea id="nota-txt" placeholder="${esc(t("notaPlaceholder"))}">${esc(n ? n.texto : "")}</textarea>
      <div class="hoja-botones">
        ${n ? `<button class="btn" id="nota-borrar">${I.basura}${esc(t("eliminar"))}</button>` : `<button class="btn" id="nota-cancelar">${esc(t("cancelar"))}</button>`}
        <button class="btn pri" id="nota-ok">${esc(t("guardar"))}</button>
      </div>`, () => {
      $("#nota-ok").onclick = () => {
        const v = $("#nota-txt").value.trim();
        if (v) datos.notas[g.ref] = { texto: v, obra: lec.obra.id, seccion: lec.seccion.id, extracto: extracto(g), at: Date.now() };
        else delete datos.notas[g.ref];
        persistir("notas"); cerrarHoja(); aviso(t("notaGuardada")); repintarConservandoScroll();
      };
      const b = $("#nota-borrar"); if (b) b.onclick = () => { delete datos.notas[g.ref]; persistir("notas"); cerrarHoja(); aviso(t("quitado")); repintarConservandoScroll(); };
      const c = $("#nota-cancelar"); if (c) c.onclick = cerrarHoja;
    });
  }
  function hojaColeccion(g) {
    const filas = datos.cols.filter((c) => c.id !== "resaltados" && c.id !== "marcadores").map((c) => {
      const dentro = c.items.some((x) => x.ref === g.ref);
      return `<li><button class="fila" data-col="${esc(c.id)}"><span class="fila-ic">${I.coleccion}</span><span class="fila-txt"><b>${esc(c.nombre)}</b><small>${c.items.length} ${esc(t("fuentes"))}</small></span>${dentro ? `<span style="color:var(--verde)">${I.check}</span>` : ""}</button></li>`;
    }).join("");
    abrirHoja(`<h2>${esc(t("agregarCol"))}</h2>
      ${filas ? `<ul class="lista" style="margin-block-end:14px">${filas}</ul>` : ""}
      <label class="oculto" for="col-nombre">${esc(t("nombreColeccion"))}</label>
      <div style="display:flex;gap:10px"><input class="entrada" id="col-nombre" placeholder="${esc(t("nuevaColeccion"))}" maxlength="60"><button class="btn pri" id="col-crear">${esc(t("crear"))}</button></div>`, () => {
      const item = { ref: g.ref, obra: lec.obra.id, seccion: lec.seccion.id, extracto: extracto(g) };
      $hoja.querySelectorAll("[data-col]").forEach((b) => b.onclick = () => {
        const c = datos.cols.find((x) => x.id === b.dataset.col);
        if (!c.items.some((x) => x.ref === g.ref)) c.items.push(item);
        persistir("cols"); cerrarHoja(); aviso(t("agregadoCol"));
      });
      const crear = () => {
        const v = $("#col-nombre").value.trim(); if (!v) return;
        datos.cols.push({ id: "c" + Date.now().toString(36), nombre: v, items: [item] });
        persistir("cols"); cerrarHoja(); aviso(t("agregadoCol"));
      };
      $("#col-crear").onclick = crear;
      $("#col-nombre").onkeydown = (e) => { if (e.key === "Enter") crear(); };
    });
  }
  function hojaReporte(g) {
    abrirHoja(`<h2>${esc(t("reportar"))}</h2><p>${esc(t("reportarSub"))}</p>
      <div class="cita" lang="he">${esc(extracto(g))}…</div>
      <label class="oculto" for="rep-txt">${esc(t("reportar"))}</label>
      <textarea id="rep-txt" placeholder="${esc(t("reportarPlaceholder"))}"></textarea>
      <div class="hoja-botones"><button class="btn" id="rep-no">${esc(t("cancelar"))}</button><button class="btn pri" id="rep-ok">${esc(t("enviar"))}</button></div>`, () => {
      $("#rep-no").onclick = cerrarHoja;
      $("#rep-ok").onclick = () => {
        const v = $("#rep-txt").value.trim(); if (!v) { $("#rep-txt").focus(); return; }
        const rep = { ref: g.ref, obra: lec.obra.id, seccion: lec.seccion.id, texto: v.slice(0, 2000) };
        cerrarHoja();
        if (sb && sesionCta.usuario) {
          sb.from("reportes").insert(rep).then(({ error }) => {
            if (error) { datos.reportes.push(Object.assign(rep, { at: Date.now() })); persistir("reportes"); }
            aviso(t("reporteEnviado"));
          });
        } else {
          // Sin sesión queda guardado y se envía al iniciar sesión
          datos.reportes.push(Object.assign(rep, { at: Date.now() })); persistir("reportes"); aviso(t("reporteGuardado"));
        }
      };
    });
  }

  /* ---------- Login ---------- */
  function traducirError(e) {
    const m = String((e && e.message) || "").toLowerCase();
    if (m.includes("invalid login")) return t("errCred");
    if (m.includes("not confirmed")) return t("errConfirmar");
    if (m.includes("already registered") || m.includes("already been registered")) return t("errExiste");
    if (m.includes("password")) return t("errCorto");
    if (m.includes("email")) return t("errCorreo");
    return t("errGeneral");
  }
  // Después de crear la cuenta o pedir contraseña: a qué mail se mandó y dónde buscarlo si no aparece
  function hojaMiraMail(correo, modo) {
    const L = (es, en, he) => esc({ es, en, he }[prefs.idiomaApp] || es);
    abrirHoja(`<div class="mira-mail"><span class="mira-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5.500" width="18" height="13.500" rx="2.500"/><path d="M3.800 7.500 12 13.500l8.200-6"/></svg></span>
      <h2>${L("Mirá tu mail", "Check your email", "בדקו את המייל")}</h2>
      <p>${modo === "crear" ? L("Te mandamos un mail para confirmar la cuenta a:", "We sent an email to confirm your account to:", "שלחנו מייל לאישור החשבון אל:") : L("Si hay una cuenta con este mail, te llega el link para cambiar la contraseña a:", "If this email has an account, a link to change the password will arrive at:", "אם יש חשבון עם המייל הזה, קישור לשינוי הסיסמה יגיע אל:")}</p>
      <b class="mira-dir" dir="ltr">${esc(correo)}</b>
      <p class="mira-spam">${L("¿No lo ves? Fijate en Spam o Correo no deseado y tocá “No es spam”.", "Can't see it? Look in Spam or Junk and tap “Not spam”.", "לא רואים? חפשו בתיקיית הספאם ולחצו על „לא ספאם”.")}</p>
      <button class="btn pri" data-mm-ok>${L("Entendido", "Got it", "הבנתי")}</button>
      <button class="mira-otro" data-mm-otro>${L("Me equivoqué de mail", "That email is wrong", "טעיתי במייל")}</button></div>`, () => {
      $hoja.querySelector("[data-mm-ok]").onclick = cerrarHoja;
      $hoja.querySelector("[data-mm-otro]").onclick = () => { hojaLogin(modo); const c = $("#l-correo"); if (c) c.value = correo; };
    });
  }
  // Los mails de la cuenta traen a jabruta.com/?token_hash=…&type=…
  function linkDeMail() {
    const q = new URLSearchParams(location.search), h = q.get("token_hash"), tipo = q.get("type");
    if (!sb || !h || !["signup", "email", "recovery"].includes(tipo)) return;
    window.vieneDeBaja = true; // que el tutorial no tape el aviso
    history.replaceState(null, "", location.pathname + location.hash);
    const malo = () => setTimeout(() => {
      const L = (es, en, he) => esc({ es, en, he }[prefs.idiomaApp] || es);
      abrirHoja(`<div class="mira-mail"><h2>${L("Este link ya no sirve", "This link no longer works", "הקישור כבר לא בתוקף")}</h2>
        <p>${tipo === "recovery" ? L("Se venció o ya lo usaste. Pedí uno nuevo.", "It expired or was already used. Ask for a new one.", "פג תוקפו או שכבר נעשה בו שימוש. בקשו קישור חדש.") : L("Se venció o ya lo usaste. Si ya confirmaste, entrá con tu mail y tu contraseña.", "It expired or was already used. If you already confirmed, sign in with your email and password.", "פג תוקפו או שכבר נעשה בו שימוש. אם כבר אישרתם, היכנסו עם המייל והסיסמה.")}</p>
        <button class="btn pri" data-mm-ir>${esc(tipo === "recovery" ? t("enviarEnlace") : t("entrarCorto"))}</button></div>`, () => {
        $hoja.querySelector("[data-mm-ir]").onclick = () => hojaLogin(tipo === "recovery" ? "olvide" : "entrar");
      });
    }, 900);
    sb.auth.verifyOtp({ token_hash: h, type: tipo === "signup" ? "email" : tipo }).then((r) => {
      if (!r.error) { if (tipo !== "recovery") setTimeout(() => aviso(t("bienvenido")), 900); }
      else if (r.error.status >= 400 && r.error.status < 500) malo();
      else setTimeout(() => aviso(t("errGeneral")), 900);
    }).catch(() => setTimeout(() => aviso(t("errGeneral")), 900));
  }
  function hojaLogin(modo) {
    if (!sb) { aviso(t("errGeneral")); return; }
    const titulos = { entrar: t("entrar"), crear: t("crearCuenta"), olvide: t("olvide"), nueva: t("nuevaContrasena") };
    const campo = (id, tipo, etq, extra = "") => `<label class="campo"><span>${esc(etq)}</span><input class="entrada" id="${id}" type="${tipo}" ${extra}></label>`;
    abrirHoja(`<h2>${esc(titulos[modo])}</h2>
      <form id="f-login" class="form-login" novalidate>
        ${modo === "crear" ? campo("l-nombre", "text", t("nombre"), 'autocomplete="name" maxlength="80"') : ""}
        ${modo !== "nueva" ? campo("l-correo", "email", t("correo"), 'autocomplete="email" inputmode="email" required') : ""}
        ${modo !== "olvide" ? campo("l-pass", "password", modo === "entrar" ? t("contrasena") : t("contrasenaMin"), `autocomplete="${modo === "entrar" ? "current-password" : "new-password"}" minlength="8" required`) : ""}
        <p class="error-login" id="l-error" role="alert"></p>
        <button class="btn pri" type="submit" id="l-ok" style="width:100%">${esc({ entrar: t("entrarCorto"), crear: t("crearCuenta"), olvide: t("enviarEnlace"), nueva: t("cambiar") }[modo])}</button>
      </form>
      <div class="login-links">
        ${modo === "entrar" ? `<button data-modo="crear">${esc(t("noTengo"))}</button><button data-modo="olvide">${esc(t("olvide"))}</button>` : ""}
        ${modo === "crear" || modo === "olvide" ? `<button data-modo="entrar">${esc(t("tengoCuenta"))}</button>` : ""}
      </div>`, () => {
      $hoja.querySelectorAll("[data-modo]").forEach((b) => b.onclick = () => hojaLogin(b.dataset.modo));
      const $err = $("#l-error"), $ok = $("#l-ok");
      $("#f-login").onsubmit = async (e) => {
        e.preventDefault();
        $err.textContent = "";
        const correo = ($("#l-correo") || {}).value, pass = ($("#l-pass") || {}).value;
        if (modo !== "nueva" && !/^\S+@\S+\.\S+$/.test((correo || "").trim())) { $err.textContent = t("errCorreo"); return; }
        if (modo !== "olvide" && (pass || "").length < 8) { $err.textContent = t("errCorto"); return; }
        $ok.disabled = true;
        const volver = location.origin + location.pathname;
        let r;
        try {
          if (modo === "entrar") r = await sb.auth.signInWithPassword({ email: correo.trim(), password: pass });
          else if (modo === "crear") r = await sb.auth.signUp({ email: correo.trim(), password: pass, options: { data: { nombre: ($("#l-nombre").value || "").trim() }, emailRedirectTo: volver } });
          else if (modo === "olvide") r = await sb.auth.resetPasswordForEmail(correo.trim(), { redirectTo: volver });
          else r = await sb.auth.updateUser({ password: pass });
        } catch (x) { r = { error: x }; }
        $ok.disabled = false;
        if (r.error) { $err.textContent = traducirError(r.error); window.Red.fallo("cuenta"); return; }
        if (modo === "olvide") { hojaMiraMail(correo.trim(), "olvide"); return; }
        if (modo === "nueva") { cerrarHoja(); aviso(t("contrasenaCambiada")); return; }
        if (modo === "crear" && !r.data.session) { hojaMiraMail(correo.trim(), "crear"); return; }
        cerrarHoja(); aviso(t("bienvenido"));
      };
    });
  }

  /* ---------- Ajustes ---------- */
  let pestAj = "";
  function abrirAjustes() {
    const L = (es, en, he) => esc({ es, en, he }[prefs.idiomaApp] || es), enLibro = /^#\/(leer|tefila)/.test(location.hash);
    pestAj = enLibro ? "lectura" : "general";
    const seg = (nombre, ops, actual) => `<div class="seg" role="group">${ops.map(([v, txt, extra]) =>
      `<button data-${nombre}="${v}" aria-pressed="${String(actual) === String(v)}" ${extra || ""}>${txt}</button>`).join("")}</div>`;
    const DIB = {
      mundo: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3 12h18 M12 3c2.5 2.600 3.800 5.600 3.800 9s-1.300 6.400-3.800 9c-2.500-2.600-3.800-5.600-3.800-9S9.500 5.600 12 3z",
      tema: "M12 4V2.500 M12 21.500V20 M4 12H2.500 M21.500 12H20 M6.300 6.300l-1-1 M18.700 18.700l-1-1 M17.700 6.300l1-1 M5.300 18.700l1-1 M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9z",
      intro: "M12 3l1.900 5.600L19.500 10.500l-5.600 1.900L12 18l-1.900-5.600L4.500 10.500l5.600-1.900z M18.500 16.500v4 M16.500 18.500h4",
      son: "M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z M15.500 9a4 4 0 0 1 0 6 M18 6.500a7.500 7.500 0 0 1 0 11",
      lec: "M12 6.500C10 5 7 4.500 3.500 4.800v13.400c3.500-.3 6.500.2 8.500 1.800 2-1.600 5-2.100 8.500-1.800V4.800C17 4.500 14 5 12 6.500z M12 6.500V20",
      fondo: "M12 3.500s6.500 6.700 6.500 11a6.500 6.500 0 0 1-13 0c0-4.300 6.500-11 6.500-11z",
      tam: "M3.500 18.500 8.500 6l5 12.500 M5.200 14.500h6.600 M15 18.500l3-7.500 3 7.500 M16 16.200h4",
      lin: "M10 6h10.500 M10 12h10.500 M10 18h10.500 M5 5v14 M3 7l2-2 2 2 M3 17l2 2 2-2",
      com: "M4.500 5.500h15v10.500h-8l-4 3.500V16h-3z M8 9.200h8 M8 12.300h5",
      pron: "M12 3.500a3 3 0 0 0-3 3V11a3 3 0 0 0 6 0V6.500a3 3 0 0 0-3-3z M6 11a6 6 0 0 0 12 0 M12 17v3.500",
      baja: "M12 4v11 M7.500 11 12 15.500 16.500 11 M5 19.500h14",
    };
    const ic = (k) => `<i class="aj-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="${DIB[k]}"/></svg></i>`;
    // Cada opción: dibujito, nombre, para qué sirve y el control
    const fila = (k, tit, que, control, ancho) => `<div class="ajuste aj-fila ${ancho ? "ancha" : ""}">${ic(k)}<span class="aj-tx"><b>${tit}</b><small>${que}</small></span>${control}</div>`;
    const llave = (k, tit, que, id, si) => `<label class="ajuste aj-fila aj-switch">${ic(k)}<span class="aj-tx"><b>${tit}</b><small>${que}</small></span><input type="checkbox" class="d-switch" id="${id}" ${si ? "checked" : ""}></label>`;
    const letras = (attr, lista, act, muestra, he) => `<div class="tira-letras" role="group">${lista.map(([v, fam]) => `<button data-${attr}="${v}" aria-pressed="${act === v}" title="${esc(fam)}"><b style="font-family:'${fam}'" ${he ? 'lang="he"' : ""}>${muestra}</b><small>${esc(he ? fam.replace(/ (Libre|Hebrew|CLM|One|SC|Round|Sans Hebrew)$/, "") : fam)}</small></button>`).join("")}</div>`;
    const PEST = [["general", L("General", "General", "כללי")], ["lectura", L("Lectura", "Reading", "קריאה")]].concat(sb ? [["baja", L("Descargas", "Downloads", "הורדות")]] : [], [["ayuda", L("Ayuda", "Help", "עזרה")]]);
    const panel = (k, html) => `<section class="aj-panel" data-panel="${k}" role="tabpanel" ${pestAj === k ? "" : "hidden"}>${html}</section>`;
    abrirHoja(`<div class="aj-cab"><span class="aj-cab-ic">${I.ajustes}</span><h2>${esc(t("ajustes"))}</h2></div>
      ${panel("general", `
        ${fila("mundo", esc(t("idiomaApp")), L("En qué idioma ves los botones y los menús", "The language of buttons and menus", "שפת הכפתורים והתפריטים"), seg("app", [["es", "Español"], ["en", "English"], ["he", "עברית", 'lang="he"']], prefs.idiomaApp), true)}
        ${fila("tema", esc(t("tema")), L("Los colores de toda la app. Noche cansa menos la vista a oscuras.", "Colors for the whole app. Night is easier on the eyes in the dark.", "הצבעים של כל האפליקציה. לילה נוח יותר בחושך."), seg("tema", [["claro", esc(t("claro"))], ["pergamino", esc(t("pergamino"))], ["oscuro", esc(t("oscuro"))]], prefs.tema), true)}
        ${llave("intro", L("Intro al abrir", "Intro on launch", "פתיח בכניסה"), L("La animación del logo al entrar", "The logo animation when opening", "אנימציית הלוגו בפתיחה"), "aj-intro", prefs.intro !== false)}
        ${llave("son", L("Sonidos", "Sounds", "צלילים"), L("Ruiditos al tocar, pasar de página y bajar", "Little sounds on tap, page turn and scroll", "צלילים בלחיצה, בהעברת דף ובגלילה"), "aj-son", prefs.sonidos !== false)}
        ${window.Correo ? window.Correo.htmlAjustes() : ""}
        ${window.Instalar ? window.Instalar.htmlAjustes() : ""}
        ${tarjetaDonar(true)}
        <a class="aj-creditos" href="#/creditos">${L("Créditos y licencias", "Credits and licenses", "קרדיטים ורישיונות")}</a>
        <a class="aj-creditos" href="#/privacidad">${esc(L_PRIV())}</a>`)}
      ${panel("lectura", `
        <div class="aj-previa"><div><small>${L("Así se va a ver", "This is how it will look", "כך זה ייראה")}</small><p class="aj-pre-he" lang="he" dir="rtl">וּקְנֵה לְךָ חָבֵר</p><p class="aj-pre-tr">${prefs.idiomaApp === "en" ? "And acquire a friend for yourself" : "Y conseguite un compañero"}</p></div></div>
        ${window.Lectura ? `<button class="ajuste aj-fila aj-abre" type="button" data-tipolec>${ic("lec")}<span class="aj-tx"><b>${L("Tipo de lectura", "Reading style", "סוג קריאה")}</b><small>${L("Cómo se acomoda la página", "How the page is laid out", "איך הדף מסודר")}</small></span><span class="aj-val">${esc(window.Lectura.nombre(window.Lectura.actual()))}</span></button>` : ""}
        ${fila("tam", esc(t("tamano")), L("Mové el punto y mirá la muestra de arriba", "Move the dot and watch the sample above", "הזיזו את הנקודה וראו את הדוגמה למעלה"), `<div class="rango"><span class="a1" aria-hidden="true">א</span><input type="range" id="r-tam" min="18" max="34" step="1" value="${prefs.tam}" aria-label="${esc(t("tamano"))}"><span class="a2" aria-hidden="true">א</span></div>`, true)}
        ${fila("lin", esc(t("interlineado")), L("El aire entre un renglón y otro", "The room between lines", "הרווח בין השורות"), seg("int", [[1.6, esc(t("compacto"))], [1.9, esc(t("normal"))], [2.2, esc(t("amplio"))]], prefs.interlinea), true)}
        ${window.Libro ? window.Libro.htmlAjustes(ic("fondo"), L("El color de la hoja", "The color of the page", "צבע הדף")) : ""}
        ${fila("lec", esc(t("letraHeb")), L("Deslizá para ver todas", "Swipe to see them all", "החליקו כדי לראות את כולן"), letras("letra", FUENTES_HE, prefs.letra, "אבג", true), true)}
        ${fila("tam", L("Letra de la traducción", "Translation font", "גופן התרגום"), L("Deslizá para ver todas", "Swipe to see them all", "החליקו כדי לראות את כולן"), letras("letratr", FUENTES_TR, prefs.letraTr || "newsreader", "Aa"), true)}
        ${fila("com", L("Comentarios en el texto", "Commentaries in the text", "מפרשים בטקסט"), L("Etiquetas: el nombre de cada comentarista. Botón: todos juntos en uno solo.", "Tags: each commentator by name. Button: all of them in one.", "תגיות: שם של כל מפרש. כפתור: כולם יחד."), seg("vcom", [["etiquetas", L("Etiquetas", "Tags", "תגיות")], ["boton", L("Un botón", "One button", "כפתור אחד")]], prefs.verComent === "boton" ? "boton" : "etiquetas"), true)}
        ${fila("pron", L("Pronunciación de la fonética", "Phonetics pronunciation", "הגייה בתעתיק"), L("Cómo se escribe el hebreo en letras latinas", "How Hebrew is written in Latin letters", "איך העברית נכתבת באותיות לטיניות"), seg("pron", [["sef", L("Sefaradí (Baruj)", "Sephardi (Baruch)", "ספרדית (Baruj)")], ["ashk", L("Ashkenazí (Boruj)", "Ashkenazi (Boruch)", "אשכנזית (Boruj)")]], prefs.pron === "ashk" ? "ashk" : "sef"), true)}
        ${hayVoz ? `<button class="ajuste aj-fila aj-abre" type="button" id="b-voz">${ic("son")}<span class="aj-tx"><b>${esc(t("vozAudio"))}</b><small>${L("Quién te lee, y a qué velocidad", "Who reads to you, and how fast", "מי מקריא ובאיזו מהירות")}</small></span></button>` : ""}`)}
      ${sb ? panel("baja", `
        <div class="aj-explica">${ic("baja")}<b>${esc(tOff("tit"))}</b><p>${esc(window.Libro ? window.Libro.txDesc("nota") : tOff("nota"))}</p>
        <button class="btn pri" id="b-offline">${esc(window.Libro ? window.Libro.txDesc("elegir") : tOff(alm.get("offlineFecha", 0) ? "act" : "btn"))}</button><p class="nota-voz" id="n-offline" hidden></p></div>`) : ""}
      ${panel("ayuda", `<p class="aj-nota">${L("Cada uno te lleva a su pantalla y te muestra paso a paso cómo se usa.", "Each one takes you to its screen and shows you step by step.", "כל מדריך לוקח אתכם למסך שלו ומראה צעד אחר צעד.")}</p>${window.Extras ? window.Extras.htmlAjustesTut() : ""}`)}`, () => {
      $hoja.classList.add("alta");
      // Pestañas, siempre a la vista debajo del título
      $hoja.querySelector(".hoja-tope").insertAdjacentHTML("beforeend", `<div class="seg aj-pest" role="tablist">${PEST.map(([k, n]) => `<button role="tab" data-pest="${k}" aria-pressed="${k === pestAj}" aria-selected="${k === pestAj}">${n}</button>`).join("")}</div>`);
      const centrar = () => $hoja.querySelectorAll(".tira-letras").forEach((x) => { const b = x.querySelector('[aria-pressed="true"]'); if (b) x.scrollLeft = b.offsetLeft - x.offsetLeft - (x.clientWidth - b.offsetWidth) / 2; });
      $hoja.style.setProperty("--alto-tope", $hoja.querySelector(".hoja-tope").offsetHeight + "px");
      cargarMuestrasFuentes(); centrar();
      $hoja.querySelectorAll("[data-pest]").forEach((b) => b.onclick = () => {
        const de = PEST.findIndex((x) => x[0] === pestAj), a = PEST.findIndex((x) => x[0] === b.dataset.pest); if (de === a) return;
        pestAj = b.dataset.pest;
        $hoja.querySelectorAll("[data-pest]").forEach((x) => { x.setAttribute("aria-pressed", x === b); x.setAttribute("aria-selected", x === b); });
        $hoja.querySelectorAll(".aj-panel").forEach((x) => { x.hidden = x.dataset.panel !== pestAj; });
        $hoja.scrollTop = 0; centrar(); window.UI.mejorar($hoja);
        const v = $hoja.querySelector(`[data-panel="${pestAj}"]`), lado = (a > de ? 1 : -1) * (esRtl() ? -1 : 1);
        if (v.animate && suave()) v.animate([{ opacity: 0, transform: `translateX(${lado * 22}px)` }, { opacity: 1, transform: "none" }], { duration: 300, easing: "cubic-bezier(.32,.72,0,1)" });
      });
      // Al elegir algo cambia solo lo que hace falta: la ventana no se vuelve a dibujar
      const sinc = () => {
        const v = { tema: prefs.tema, letra: prefs.letra, letratr: prefs.letraTr || "newsreader", int: prefs.interlinea, pron: prefs.pron === "ashk" ? "ashk" : "sef", vcom: prefs.verComent === "boton" ? "boton" : "etiquetas", papel: prefs.papel || "crema" };
        Object.keys(v).forEach((k) => $hoja.querySelectorAll(`[data-${k}]`).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset[k]) === String(v[k]))));
      };
      const pone = (k, fn, luego) => $hoja.querySelectorAll(`[data-${k}]`).forEach((b) => b.onclick = () => { fn(b.dataset[k]); guardarPrefs(); sinc(); if (luego) luego(); });
      const enTexto = () => { if (/^#\/(leer|tefila)\//.test(location.hash)) repintarConservandoScroll(); };
      pone("tema", (x) => { prefs.tema = x; }); pone("letra", (x) => { prefs.letra = x; }); pone("letratr", (x) => { prefs.letraTr = x; }); pone("int", (x) => { prefs.interlinea = +x; });
      pone("pron", (x) => { prefs.pron = x; }, enTexto); pone("vcom", (x) => { prefs.verComent = x; }, () => { if (lec.obra && location.hash.startsWith("#/leer/")) enTexto(); });
      if (window.Libro) window.Libro.atarAjustes(sinc);
      $hoja.querySelectorAll("[data-app]").forEach((b) => b.onclick = () => { prefs.idiomaApp = b.dataset.app; guardarPrefs(); cerrarHoja(); rutear(); });
      const bo = $("#b-offline");
      if (bo && window.Libro) bo.onclick = () => window.Libro.abrirDescargas();
      else if (bo) bo.onclick = async () => {
        bo.disabled = true; const n = $("#n-offline"); if (n) n.hidden = false;
        try { await descargarTodo((h, tot) => { if (n) n.textContent = `${tOff("baj")}… ${Math.round(h * 100 / tot)}%`; });
          if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
          if (n) n.textContent = tOff("listo"); bo.textContent = tOff("act");
        } catch (e) { if (n) n.textContent = tOff("err"); }
        bo.disabled = false;
      };
      const bv = $("#b-voz"); if (bv) bv.onclick = abrirAjustesVoz;
      if (window.Extras) window.Extras.atarAjustesTut();
      const bin = $("#aj-intro"); if (bin) bin.onchange = () => { prefs.intro = bin.checked; guardarPrefs(); };
      const bson = $("#aj-son"); if (bson) bson.onchange = () => { prefs.sonidos = bson.checked; guardarPrefs(); };
      $("#r-tam").oninput = (e) => { prefs.tam = +e.target.value; guardarPrefs(); if (window.Libro) window.Libro.reacomodar(); };
    });
  }

  /* ---------- Búsqueda ---------- */
  let indice = null;
  async function construirIndice() {
    if (indice) return indice;
    const lista = [];
    await Promise.all(OBRAS.filter((o) => o.categoria !== "guemara" && (o.secciones || []).length <= 120 || o.id === "shulchan-aruj-yore-dea").flatMap((o) => (o.secciones || []).map(async (s) => {
      try {
        const d = await window.cargarSeccion(o.id, s.id, { fondo: false });
        (d.segmentos || []).forEach((g) => lista.push({
          o, s, g,
          orig: normal(g.nikud || g.original),
          otros: normal([...Object.values(g.traduccion || {}), ...Object.values(g.explicacion || {})].join(" "))
        }));
      } catch (e) { /* sección sin cargar */ }
    })));
    indice = lista;
    return lista;
  }
  function buscarReferencia(q) {
    const am = q.match(/^(.+?)\s+(\d+)\s*([abאב])$/i);
    if (am) {
      const nm = normal(am[1]), lado = /[aא]/i.test(am[3]) ? "a" : "b";
      const og = OBRAS.find((x) => x.categoria === "guemara" && Object.values(x.titulo).some((v) => normal(v).includes(nm) || nm.includes(normal(v)))) || (window.Buscador && window.Buscador.obraDe(am[1], true));
      const sg = og && (og.secciones || []).find((x) => x.id === am[2] + lado);
      if (sg) return { o: og, s: sg, ref: null };
    }
    const m = q.match(/^(.+?)\s+(\d+)\s*[:.,\s]\s*(\d+)$/) || q.match(/^(.+?)\s+(\d+)$/);
    if (!m) return null;
    const nombre = normal(m[1]);
    // Primero el título exacto; después, por cómo suena o por otro nombre («salmos 23», «kiddushin 2»); y al final, lo que lo contenga
    const o = OBRAS.find((x) => Object.values(x.titulo).some((v) => normal(v) === nombre)) || (window.Buscador && window.Buscador.obraDe(m[1], false))
      || OBRAS.find((x) => Object.values(x.titulo).some((v) => normal(v).includes(nombre) || nombre.includes(normal(v))));
    if (!o) return null;
    const SS = o.secciones || [];
    const s = SS.find((x) => x.id === m[2] + "a") || SS.find((x) => new RegExp("(^|\\s)" + m[2] + "$").test((x.titulo || {}).es || "")) || SS[+m[2] - 1];
    if (!s) return null;
    return { o, s, ref: m[3] ? `${o.id}.${s.id}.${m[3]}` : null };
  }

  const vacioBusq = (tit, sub) => `<div class="busq-vacio"><img src="assets/ui/buscar.webp" alt="" width="520" height="407"><b>${esc(tit)}</b><p>${esc(sub)}</p></div>`;
  const SUGERIDAS = {
    es: ["Jumash", "Shabat", "Tehilim 23", "Kashrut", "Brajot", "Berajot 2", "Tzedaká", "Tefilín", "Mashíaj", "Pirkei Avot", "Casamiento", "Por dónde empezar"],
    en: ["Berakhot 2", "Genesis 1", "Psalms 23", "Shabbat", "Pirkei Avot", "Tanya"],
    he: ["ברכות 2", "בראשית 1", "תהילים 23", "שבת", "אבות", "תניא"]
  };
  function pantallaBuscar(q0, cat0) {
    barra({ titulo: t("buscar") });
    pintarNav("buscar");
    let cat = cat0 || "";
    const catsConObras = CATEGORIAS.filter((c) => OBRAS.some((o) => o.categoria === c.id));
    pintar(`
      <form class="campo-busqueda" role="search" id="f-busq">
        ${I.buscar}<label class="oculto" for="q">${esc(t("buscar"))}</label>
        <input id="q" type="search" value="${esc(q0)}" placeholder="${esc({ es: "Libro, tema, fiesta, mitzvá…", en: "Book, topic, holiday, mitzvah…", he: "חיפוש ספר, פרק או סימן…" }[prefs.idiomaApp])}" autocomplete="off" enterkeyhint="search">
        <button type="button" class="btn-ic" id="q-limpiar" aria-label="${esc(t("borrar"))}" ${q0 ? "" : "hidden"}>${I.cerrar}</button>
      </form>
      <div class="chips" style="margin-block-start:14px" role="group" id="filtros">
        <button class="chip" data-cat="" aria-pressed="${!cat}">${esc(t("todo"))}</button>
        ${catsConObras.map((c) => `<button class="chip" data-cat="${c.id}" aria-pressed="${cat === c.id}" style="--c:${c.lomo}"><span class="punto"></span>${esc(nom(c.nombre))}</button>`).join("")}
      </div>
      <div id="res"></div>`);
    const $q = $("#q"), $res = $("#res"), $limpiar = $("#q-limpiar");
    let timer, ultimaGuardada = "", turnoB = 0;

    const guardarBusqueda = (v) => {
      if (!v || v === ultimaGuardada) return;
      ultimaGuardada = v;
      datos.busq = [v, ...datos.busq.filter((x) => x !== v)].slice(0, 8); persistir("busq");
    };
    async function buscar() {
      const v = $q.value.trim(), turno = ++turnoB;
      $limpiar.hidden = !v;
      history.replaceState(null, "", "#/buscar" + (v ? "?q=" + encodeURIComponent(v) : ""));
      if (!v) {
        const lg = prefs.idiomaApp;
        const cab = (txt, extra = "") => `<div class="sec-cab" style="margin-block:24px 10px"><h2 style="font-size:18px">${esc(txt)}</h2>${extra}</div>`;
        const chips = (l, ic) => `<div class="chips" style="flex-wrap:wrap">${l.map((b) => `<button class="chip" data-rec="${esc(b)}">${ic}${esc(b)}</button>`).join("")}</div>`;
        $res.innerHTML = cab(t("recientesBusq"), datos.busq.length ? `<button class="chip" id="b-borrar">${esc(t("borrar"))}</button>` : "")
          + (datos.busq.length ? chips(datos.busq, I.historial) : `<p class="busq-nada">${esc({ es: "Acá van a aparecer tus últimas búsquedas.", en: "Your latest searches will show up here.", he: "כאן יופיעו החיפושים האחרונים." }[lg])}</p>`)
          + cab({ es: "Sugerencias", en: "Suggestions", he: "הצעות" }[lg]) + chips(SUGERIDAS[lg] || SUGERIDAS.es, I.buscar);
        $res.querySelectorAll("[data-rec]").forEach((b) => b.onclick = () => {
          // la sugerencia busca en toda la biblioteca, sin el filtro que haya quedado puesto
          cat = ""; $("#filtros").querySelectorAll("[data-cat]").forEach((x) => x.setAttribute("aria-pressed", !x.dataset.cat));
          $q.value = b.dataset.rec; buscar();
        });
        const bb = $("#b-borrar"); if (bb) bb.onclick = () => { datos.busq = []; ultimaGuardada = ""; persistir("busq"); buscar(); };
        return;
      }
      // Temas y palabras de referencia (js/buscador.js)
      const B = window.Buscador ? await window.Buscador.buscar(v).catch(() => null) : null;
      if (turno !== turnoB) return; // siguió escribiendo: vale la búsqueda más nueva
      const nq = normal(v), palabras = nq.split(" ").filter(Boolean);
      const ref = buscarReferencia(v);
      const coincide = (txt) => { const n = normal(txt || ""); return palabras.every((w) => n.includes(w)); };
      const libros = [], secs = [];
      OBRAS.forEach((o) => {
        if (cat && o.categoria !== cat) return;
        const c = catPorId(o.categoria) || {};
        const nomObra = [o.titulo.es, o.titulo.en, o.titulo.he, o.id.replace(/-/g, " "), (c.nombre || {}).es, (c.nombre || {}).en, c.heb].join(" ");
        if (coincide(nomObra) || (B && B.obras.includes(o))) libros.push(o);
        else (o.secciones || []).forEach((x) => {
          if (secs.length < 60 && coincide(nomObra + " " + [(x.titulo || {}).es, (x.titulo || {}).en, (x.titulo || {}).he].join(" "))) secs.push({ o, s: x });
        });
      });
      let html = "";
      if (ref) html += `<a class="busq-ref" href="#/leer/${esc(ref.o.id)}/${esc(ref.s.id)}${ref.ref ? "?s=" + encodeURIComponent(ref.ref) : ""}">
          <span class="busq-ref-ic">${I.libroAbierto || I.biblioteca}</span><span class="fila-txt"><small>${esc({ es: "Ir directo a", en: "Go straight to", he: "מעבר ישיר אל" }[prefs.idiomaApp])}</small><b>${esc(nom(ref.o.titulo))} · ${esc(nom(ref.s.titulo))}</b><small lang="he">${esc(ref.o.titulo.he || "")} ${esc(ref.s.titulo.he || "")}</small></span>${flechaAdelante()}</a>`;
      // Los grupos del tema: sus libros en un estante y los lugares justos donde se habla de eso
      const deCat = (o) => !cat || (o && o.categoria === cat), vistos = new Set(), lgB = prefs.idiomaApp;
      const filaTema = (x) => `<li><a class="fila" href="${esc(x.href)}">${x.o ? `<span class="busq-mini"><img src="assets/tapas/${tapaDe(x.o)}.webp" alt="" loading="lazy" width="400" height="600"></span>` : `<span class="busq-mini busq-app">${I.libroAbierto || I.biblioteca}</span>`}
          <span class="fila-txt"><b>${esc(x.t)}</b>${x.sub && x.sub !== x.t ? `<small>${esc(x.sub)}</small>` : ""}</span>${flechaAdelante()}</a></li>`;
      if (B) B.grupos.forEach((g) => {
        const obs = g.obras.filter(deCat), lug = g.lug.filter((x) => !cat || deCat(x.o));
        if (!obs.length && !lug.length) return;
        html += `<section class="busq-tema"><div class="busq-cab"><h2>${esc(lgB === "es" ? g.n : v)}</h2>${obs.length > 1 ? `<span>${obs.length} ${esc({ es: "libros", en: "books", he: "ספרים" }[lgB])}</span>` : ""}</div>
          ${obs.length ? `<div class="${obs.length <= 6 ? "busq-libros" : "busq-tira"}">${obs.slice(0, 24).map((o) => { vistos.add(o.id); return `<div class="busq-libro">${libro(o)}</div>`; }).join("")}</div>` : ""}
          ${lug.length ? `<ul class="lista busq-secs">${lug.slice(0, 4).map(filaTema).join("")}</ul>${lug.length > 4 ? `<details class="busq-mas"><summary>${esc({ es: "Ver más", en: "See more", he: "עוד" }[lgB])} (${lug.length - 4})</summary><ul class="lista busq-secs">${lug.slice(4).map(filaTema).join("")}</ul></details>` : ""}` : ""}</section>`;
      });
      const partes = B ? B.partes.filter((x) => deCat(x.o)) : [];
      if (partes.length) html += `<div class="busq-cab"><h2>${esc({ es: "En los índices", en: "In the contents", he: "בתוכן העניינים" }[lgB])}</h2></div><ul class="lista busq-secs">${partes.slice(0, 5).map(filaTema).join("")}</ul>${partes.length > 5 ? `<details class="busq-mas"><summary>${esc({ es: "Ver más", en: "See more", he: "עוד" }[lgB])} (${partes.length - 5})</summary><ul class="lista busq-secs">${partes.slice(5).map(filaTema).join("")}</ul></details>` : ""}`;
      const hayTema = html.includes("busq-tema") || partes.length;
      for (let i = libros.length - 1; i >= 0; i--) if (vistos.has(libros[i].id)) libros.splice(i, 1);
      const masTemas = B && B.otros.length && lgB === "es" ? `<div class="busq-cab"><h2>También te puede servir</h2></div><div class="chips busq-chips">${B.otros.map((n) => `<button class="chip" data-tema-b="${esc(n)}">${I.buscar}${esc(n)}</button>`).join("")}</div>` : "";
      if (!libros.length && !secs.length && !ref && !hayTema) { $res.innerHTML = vacioBusq(t("sinResultados"), t("sinResultadosSub")); return; }
      if (libros.length) html += `<div class="busq-cab"><h2>${esc({ es: "Libros", en: "Books", he: "ספרים" }[prefs.idiomaApp])}</h2><span>${libros.length}</span></div>
        <div class="busq-libros">${libros.slice(0, 40).map((o) => `<div class="busq-libro">${libro(o)}<small>${esc(nom((catPorId(o.categoria) || {}).nombre))}</small></div>`).join("")}</div>`;
      if (secs.length) html += `<div class="busq-cab"><h2>${esc({ es: "Capítulos y secciones", en: "Chapters and sections", he: "פרקים וסימנים" }[prefs.idiomaApp])}</h2><span>${secs.length}</span></div>
        <ul class="lista busq-secs">${secs.map(({ o, s: x }) => `<li><a class="fila" href="#/leer/${esc(o.id)}/${esc(x.id)}"><span class="busq-mini"><img src="assets/tapas/${tapaDe(o)}.webp" alt="" loading="lazy" width="400" height="600"></span>
          <span class="fila-txt"><b>${esc(nom(x.titulo))}</b><small>${esc(nom(o.titulo))}${x.titulo && x.titulo.he ? ` · <span lang="he">${esc(x.titulo.he)}</span>` : ""}</small></span>${flechaAdelante()}</a></li>`).join("")}</ul>`;
      $res.innerHTML = html + masTemas;
      $res.querySelectorAll("[data-tema-b]").forEach((b) => b.onclick = () => { $q.value = b.dataset.temaB; buscar(); scrollTo(0, 0); });
      clearTimeout(timer); timer = setTimeout(() => guardarBusqueda(v), 1200);
    }
    // si se toca un resultado antes de que pase el tiempo de guardado, igual queda en recientes
    $res.addEventListener("click", (e) => { if (e.target.closest("a[href]")) guardarBusqueda($q.value.trim()); });
    $q.oninput = () => { clearTimeout(timer); timer = setTimeout(buscar, 180); };
    $("#f-busq").onsubmit = (e) => { e.preventDefault(); buscar().then(() => guardarBusqueda($q.value.trim())); $q.blur(); };
    $limpiar.onclick = () => { $q.value = ""; buscar(); $q.focus(); };
    $("#filtros").querySelectorAll("[data-cat]").forEach((b) => b.onclick = () => {
      cat = b.dataset.cat;
      $("#filtros").querySelectorAll("[data-cat]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      buscar();
    });
    buscar();
    if (!q0) setTimeout(() => $q.focus(), 60);
  }

  /* ---------- Mi estudio ---------- */
  let pestana = "fav";
  function pantallaMiEstudio() {
    barra({ titulo: t("misCosas") });
    pintarNav("misCosas");
    const nNotas = Object.keys(datos.notas).length;
    const tabs = [["fav", t("favoritos"), datos.fav.length], ["notas", t("notas"), nNotas], ["cols", t("colecciones"), datos.cols.length], ["hist", t("historial"), datos.hist.length]];
    const sinDatos = tabs.every((x) => !x[2]) && !Object.keys(datos.est).length;
    const lg = prefs.idiomaApp;
    const invitacion = `<section class="empezar-est">
      <img src="assets/ui/buscar.webp" alt="" width="520" height="407">
      <h2>${esc({ es: "Tu estudio empieza acá", en: "Your study starts here", he: "הלימוד שלכם מתחיל כאן" }[lg])}</h2>
      <p>${esc({ es: "Abrí un libro y en esta pantalla vas a encontrar lo que guardes, tus notas y por dónde vas.", en: "Open a book and this screen will keep what you save, your notes and where you are.", he: "פתחו ספר, וכאן יישמרו הסימניות, ההערות וההתקדמות שלכם." }[lg])}</p>
      <a class="btn pri" href="#/biblioteca">${esc({ es: "Elegir un libro", en: "Choose a book", he: "בחירת ספר" }[lg])} ${flechaAdelante()}</a>
      <a class="btn" href="#/diario">${esc({ es: "Estudiar el Jitas de hoy", en: "Study today's Chitas", he: "חת״ת להיום" }[lg])}</a>
      <a class="empezar-plan" href="#/planes">${esc({ es: "Armar un plan de estudio", en: "Make a study plan", he: "בניית תוכנית לימוד" }[lg])}</a></section>`;
    pintar(`
      ${sesionCta.usuario
        ? `<div class="perfil perfil2"><span class="avatar">${esc((sesionCta.nombre || sesionCta.usuario.email || "?").trim().charAt(0).toUpperCase())}</span>
            <div style="flex:1;min-width:0"><b>${esc(sesionCta.nombre || sesionCta.usuario.email)}</b><p id="estado-sync">${esc(textoEstado())}</p></div>
            <button class="btn-ic" id="b-salir" aria-label="${esc(t("salir"))}" style="color:inherit">${I.salir}</button></div>`
        : `<div class="perfil perfil2"><span class="avatar" lang="he">ח</span><div style="flex:1;min-width:0"><b>${esc(t("cuenta"))}</b><p class="perfil-sub">${esc(t("entrarSub2"))}</p></div>
            <button class="btn" id="b-entrar" style="background:var(--laton-claro);color:#1B1A12;box-shadow:none;position:relative;z-index:1">${esc(t("entrarCorto"))}</button></div>`}
      ${sinDatos ? invitacion : `<div class="numeros numeros2" role="tablist">${tabs.map(([id, txt, n]) => `<button class="numero" role="tab" data-tab="${id}" aria-selected="${pestana === id}"><span class="numero-ic">${{ fav: I.marcador, notas: I.nota, cols: I.coleccion, hist: I.historial }[id]}</span>${n ? `<b>${n}</b>` : ""}<small>${esc(txt)}</small></button>`).join("")}</div>
      <div id="tab-cont" class="tab-cont" role="tabpanel"></div>
      ${htmlEstudiados()}
      ${window.Premium ? window.Premium.accesosMiEstudio() : ""}`}
      <div style="margin-block:14px">${tarjetaDonar()}</div>`);
    const be = $("#b-entrar"); if (be) be.onclick = () => hojaLogin("entrar");
    const bs = $("#b-salir"); if (bs) bs.onclick = salir;
    $app.querySelectorAll("[data-tab]").forEach((b) => b.onclick = () => {
      pestana = b.dataset.tab;
      $app.querySelectorAll("[data-tab]").forEach((x) => x.setAttribute("aria-selected", x === b));
      pintarPestana();
    });
    if (!sinDatos) pintarPestana();
  }
  function htmlEstudiados() {
    const por = {};
    Object.entries(datos.est).forEach(([ref, v]) => { const k = v.obra; (por[k] = por[k] || { n: 0, secs: new Set(), at: 0 }); por[k].n++; por[k].secs.add(v.seccion); por[k].at = Math.max(por[k].at, v.at || 0); });
    const lg = prefs.idiomaApp, T = { tit: { es: "Libros que estudiaste", en: "Books you studied", he: "ספרים שנלמדו" }, sub: { es: "Marcá la casilla de cada párrafo cuando lo termines de estudiar.", en: "Tick the box on each paragraph when you finish it.", he: "סמנו את התיבה בכל פסקה כשסיימתם." },
      par: (n) => ({ es: `${n} ${n === 1 ? "párrafo" : "párrafos"}`, en: `${n} paragraph${n === 1 ? "" : "s"}`, he: `${n} פסקאות` }[lg]) };
    const filas = Object.entries(por).sort((a, b) => b[1].at - a[1].at).map(([id, v]) => {
      const o = obraPorId(id); if (!o) return "";
      const tot = (o.secciones || []).length || 1, pct = Math.min(100, Math.round((v.secs.size / tot) * 100));
      return `<li><a class="fila est-libro" href="#/obra/${esc(o.id)}"><span class="fila-ic">${I.check}</span><span class="fila-txt"><b>${esc(nom(o.titulo))}</b><small>${esc(T.par(v.n))} · ${v.secs.size}/${tot}</small><span class="est-barra"><i style="width:${Math.max(pct, 2)}%"></i></span></span>${flechaAdelante()}</a></li>`;
    }).join("");
    return `<section class="est-sec"><h2>${esc(T.tit[lg])}</h2>${filas ? `<ul class="lista">${filas}</ul>` : `<p class="est-vacio">${esc(T.sub[lg])}</p>`}</section>`;
  }
  // Agregar a una colección desde la colección misma: libro → capítulo
  function agregarAColeccion(c, volver) {
    const lg = prefs.idiomaApp, T = { tit: { es: "Agregar a", en: "Add to", he: "הוספה אל" }, q: { es: "Buscá un libro…", en: "Search a book…", he: "חיפוש ספר…" }, cap: { es: "Elegí el capítulo", en: "Choose the chapter", he: "בחרו פרק" }, ok: { es: "Agregado", en: "Added", he: "נוסף" } };
    const libros = (q) => OBRAS.filter((o) => !q || normal(Object.values(o.titulo).join(" ")).includes(normal(q))).slice(0, 40);
    const pintarLibros = (q) => `<ul class="lista ac-lista">${libros(q).map((o) => `<li><button class="fila" data-acl="${esc(o.id)}"><span class="fila-txt"><b>${esc(nom(o.titulo))}</b><small lang="he">${esc(o.titulo.he || "")}</small></span>${flechaAdelante()}</button></li>`).join("")}</ul>`;
    abrirHoja(`<h2>${esc(T.tit[lg])} «${esc(c.nombre)}»</h2>
      <input class="entrada" id="ac-q" type="search" placeholder="${esc(T.q[lg])}" autocomplete="off">
      <div id="ac-res">${pintarLibros("")}</div>
      <div class="hoja-botones"><button class="btn" id="ac-no">${esc(t("cancelar"))}</button></div>`, () => {
      const atar = () => $hoja.querySelectorAll("[data-acl]").forEach((b) => (b.onclick = () => {
        const o = obraPorId(b.dataset.acl);
        $("#ac-res").innerHTML = `<h3 class="aj-grupo">${esc(nom(o.titulo))} · ${esc(T.cap[lg])}</h3><div class="ac-caps">${(o.secciones || []).slice(0, 400).map((x) => `<button data-acs="${esc(x.id)}">${esc(nom(x.titulo) || x.id)}</button>`).join("")}</div>`;
        $("#ac-q").hidden = true;
        $hoja.querySelectorAll("[data-acs]").forEach((y) => (y.onclick = () => {
          c.items.push({ ref: null, obra: o.id, seccion: y.dataset.acs, extracto: "" }); persistir("cols");
          aviso(T.ok[lg]); volver();
        }));
      }));
      $("#ac-q").oninput = (e) => { $("#ac-res").innerHTML = pintarLibros(e.target.value); atar(); };
      $("#ac-no").onclick = volver; atar();
    });
  }
  const filaFuente = (x, ic, sub) => {
    const o = obraPorId(x.obra), s = o && (o.secciones || []).find((y) => y.id === x.seccion);
    if (!o) return "";
    return `<li><a class="fila" href="#/leer/${esc(o.id)}/${esc(x.seccion)}${x.ref ? "?s=" + encodeURIComponent(x.ref) : ""}">
      <span class="fila-ic">${ic}</span>
      <span class="fila-txt"><b>${esc(nom(o.titulo))}${s ? " · " + esc(nom(s.titulo)) : ""}</b>${x.extracto ? `<div class="heb-linea" lang="he">${esc(x.extracto)}</div>` : ""}${sub ? `<small>${esc(sub)}</small>` : ""}</span>${flechaAdelante()}</a></li>`;
  };
  function pintarPestana() {
    const $c = $("#tab-cont");
    if (pestana === "fav") {
      $c.innerHTML = datos.fav.length ? `<ul class="lista">${datos.fav.map((f) => filaFuente(f, I.marcadorLleno, cuando(f.at))).join("")}</ul>` : vacio(I.marcador, t("nadaFav"), t("nadaFavSub"));
    } else if (pestana === "notas") {
      const ns = Object.entries(datos.notas).sort((a, b) => b[1].at - a[1].at);
      $c.innerHTML = ns.length ? `<ul class="lista">${ns.map(([ref, n]) => filaFuente(Object.assign({ ref }, n), I.nota, n.texto)).join("")}</ul>` : vacio(I.nota, t("nadaNotas"), t("nadaNotasSub"));
    } else if (pestana === "cols") {
      $c.innerHTML = `<button class="btn" id="col-nueva" style="margin-block-end:14px">${I.mas}${esc(t("nuevaColeccion"))}</button>` +
        (datos.cols.length ? `<ul class="lista">${datos.cols.map((c) => `<li><button class="fila" data-vercol="${esc(c.id)}"><span class="fila-ic">${I.coleccion}</span><span class="fila-txt"><b>${esc(c.nombre)}</b><small>${c.items.length} ${esc(t("fuentes"))}</small></span>${flechaAdelante()}</button></li>`).join("")}</ul>`
          : vacio(I.coleccion, t("nadaCol"), t("nadaColSub")));
      $("#col-nueva").onclick = () => abrirHoja(`<h2>${esc(t("nuevaColeccion"))}</h2>
        <label class="oculto" for="nc">${esc(t("nombreColeccion"))}</label><input class="entrada" id="nc" placeholder="${esc(t("nombreColeccion"))}" maxlength="60">
        <div class="hoja-botones"><button class="btn" id="nc-no">${esc(t("cancelar"))}</button><button class="btn pri" id="nc-ok">${esc(t("crear"))}</button></div>`, () => {
        const ok = () => { const v = $("#nc").value.trim(); if (!v) return; datos.cols.push({ id: "c" + Date.now().toString(36), nombre: v, items: [] }); persistir("cols"); cerrarHoja(); pantallaMiEstudio(); };
        $("#nc-ok").onclick = ok; $("#nc").onkeydown = (e) => { if (e.key === "Enter") ok(); }; $("#nc-no").onclick = cerrarHoja;
      });
      const verCol = (id) => {
        const c = datos.cols.find((x) => x.id === id); if (!c) return;
        abrirHoja(`<h2>${esc(c.nombre)}</h2>${c.items.length ? `<ul class="lista">${c.items.map((x) => filaFuente(x, I.coleccion)).join("")}</ul>` : `<p>${esc(t("nadaColSub"))}</p>`}
          <button class="btn pri col-agregar" id="col-agregar">${I.mas}${esc({ es: "Agregar un libro o capítulo", en: "Add a book or chapter", he: "הוספת ספר או פרק" }[prefs.idiomaApp])}</button>
          <div class="hoja-botones"><button class="btn" id="col-borrar">${I.basura}${esc(t("eliminar"))}</button><button class="btn" id="col-cerrar">${esc(t("cerrar"))}</button></div>`, () => {
          $("#col-agregar").onclick = () => agregarAColeccion(c, () => { verCol(id); pintarPestana(); });
          $hoja.querySelectorAll("a.fila").forEach((a) => a.addEventListener("click", cerrarHoja));
          $("#col-cerrar").onclick = cerrarHoja;
          $("#col-borrar").onclick = () => { datos.cols = datos.cols.filter((x) => x !== c); persistir("cols"); cerrarHoja(); pantallaMiEstudio(); };
        });
      };
      $c.querySelectorAll("[data-vercol]").forEach((b) => b.onclick = () => verCol(b.dataset.vercol));
    } else {
      $c.innerHTML = datos.hist.length ? `<ul class="lista">${datos.hist.map((h) => filaFuente(h, I.historial, `${cuando(h.at)} · ${Math.round(h.pct || 0)}% ${t("leido")}`)).join("")}</ul>` : vacio(I.historial, t("nadaHist"), t("nadaHistSub"));
    }
  }

  /* ---------- Premium ---------- */
  /* =========================================================
     Router
     ========================================================= */
  let rutaAnterior = "", primera = true;
  // Rellena los contadores de donaciones que haya en pantalla (sin frenar el pintado)
  function contadores() {
    const els = document.querySelectorAll("[data-contador]:empty"); if (!els.length) return;
    (window.Donar ? Promise.resolve() : cargarScript("js/donar.js")).then(() => els.forEach((el) => window.Donar.pintarContador(el, true)));
  }
  addEventListener("hashchange", () => setTimeout(contadores, 400));
  // Animación al abrir un libro: la tapa (con su lomo a la derecha, como los sefarim) se abre, pasan dos hojas,
  // las páginas se iluminan y la cámara entra en el libro. Se saltea tocando; no se muestra con «reducir movimiento».
  function abrirLibroAnim(obraId, secId) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.querySelector(".abre-libro")) return;
    const o = obraPorId(obraId);
    if (o && o.comenta) return;
    const JT = { jumash: "jumash", tehilim: "tehilim", tania: "tania", r3: "rambam", r1: "rambam", sm: "rambam" };
    const tapa = obraId === "jitas" ? JT[String(secId).split("_")[0]] || "jumash" : o ? tapaDe(o) : "guemara";
    const el = document.createElement("div");
    el.className = "abre-libro"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<div class="al-escena"><div class="al-libro">
      <div class="al-paginas"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <div class="al-hoja h2"></div><div class="al-hoja h1"></div>
      <div class="al-tapa"><div class="al-cara"><img src="assets/tapas/${tapa}.webp" alt=""></div><div class="al-cara al-dorso"></div></div>
      <div class="al-brillo"></div></div></div>`;
    document.body.appendChild(el);
    const fin = () => { if (!el.isConnected) return; el.classList.add("sale"); setTimeout(() => el.remove(), 380); };
    el.addEventListener("pointerdown", fin);
    setTimeout(() => { if (window.UI && window.UI.sonido) try { window.UI.sonido("hoja"); } catch (e) { /* sin sonido */ } }, 120);
    // Termina cuando el libro terminó de abrirse de verdad (un reloj fijo la cortaba si la pantalla tardaba en dibujarse)
    el.querySelector(".al-escena").addEventListener("animationend", (e) => { if (e.animationName === "al-zoom") fin(); });
    setTimeout(fin, 3500);
  }
  // Las tapas se tienen bajadas y listas desde el arranque, para que no aparezcan de golpe al abrir una pantalla
  const tapasListas = [];
  setTimeout(() => ["sidur", "jumash", "tehilim", "tania", "rambam", "halaja", "guemara", "mishna", "maamarim"].map((x) => "tapas/" + x).concat("libro-abierto", "estante", "cielo-manana", "cielo-tarde", "cielo-noche").forEach((x) => { const im = new Image(); im.src = `assets/${x}.webp`; im.decode().catch(() => {}); tapasListas.push(im); }), 1200);
  // Espera (muy poquito) a que estén listas las imágenes que se van a ver primero
  function imagenesListas(ms) {
    const alto = innerHeight, ims = [...$app.querySelectorAll("img")].filter((im) => { const q = im.getBoundingClientRect(); return q.width && q.top < alto && q.bottom > 0 && q.left < innerWidth && q.right > 0; });
    ims.forEach((im) => { im.loading = "eager"; im.decoding = "sync"; });
    return Promise.race([Promise.all(ims.map((im) => im.decode().catch(() => {}))), new Promise((ok) => setTimeout(ok, ms))]);
  }
  // Las animaciones de entrada esperan, quietas en el primer cuadro, a que la pantalla esté lista, y arrancan todas juntas.
  // Lo que queda fuera de la vista (cientos de libros en la biblioteca) no se anima: eso era lo que las trababa.
  function prepararEntradas() {
    if (!$app.getAnimations) return [];
    const alto = innerHeight, ancho = innerWidth, van = [], cajas = new Map();
    const lista = $app.getAnimations({ subtree: true }).filter((a) => a.effect && a.effect.target && !a.effect.pseudoElement && a.effect.getTiming().iterations === 1);
    lista.forEach((a) => { const e = a.effect.target; if (!cajas.has(e)) cajas.set(e, e.getBoundingClientRect()); });
    lista.forEach((a) => {
      const q = cajas.get(a.effect.target);
      if (q.top > alto + 40 || q.bottom < -40 || q.left > ancho + 40 || q.right < -40) a.cancel();
      else { a.pause(); a.currentTime = 0; van.push(a); }
    });
    return van;
  }
  // Cambio de pantalla. (El efecto propio del navegador, startViewTransition, en iPhone congela las animaciones de adentro.)
  let hashVisto = null, turnoPant = 0;
  const pantallaLisa = (h) => !/^#\/(leer|tefila|obra|panel)/.test(h || "");
  function rutear() {
    const antes = hashVisto, turno = ++turnoPant; hashVisto = location.hash;
    document.querySelectorAll(".sale-vista").forEach((x) => x.remove());
    if (primera || matchMedia("(prefers-reduced-motion: reduce)").matches) rutearAhora();
    else {
      const vieja = pantallaLisa(antes) && pantallaLisa(location.hash) ? $app.querySelector(":scope > .vista") : null; let sale = null;
      if (vieja) {
        const q = $app.getBoundingClientRect(), dentro = document.createElement("div"); sale = document.createElement("div");
        sale.className = "sale-vista"; sale.setAttribute("aria-hidden", "true"); sale.inert = true;
        dentro.className = $app.className; dentro.style.cssText = `top:${q.top}px;left:${q.left}px;width:${q.width}px;max-width:none`;
        dentro.append(vieja); sale.append(dentro); document.body.append(sale);
      }
      rutearAhora();
      const entradas = prepararEntradas();
      // Dos cuadros de margen: lo nuevo se dibuja tapado por lo viejo, y recién ahí arranca el movimiento
      const cuadro = () => new Promise((ok) => { requestAnimationFrame(ok); setTimeout(ok, 120); });
      imagenesListas(160).then(cuadro).then(cuadro).then(() => {
        if (turno === turnoPant && sale) { sale.classList.add("ya"); setTimeout(() => sale.remove(), 200); }
        entradas.forEach((a) => { try { a.play(); } catch (e) { /* ya no está */ } });
      });
    }
    primera = false;
    setTimeout(contadores, 500);
    if (/^#\/(obra|biblioteca)/.test(location.hash)) bannerDonar();
  }
  const scripts = {};
  const cargarScript = (src) => scripts[src] || (scripts[src] = new Promise((ok, mal) => {
    const el = document.createElement("script"); el.src = src; el.onload = ok; el.onerror = () => { delete scripts[src]; mal(); }; document.head.appendChild(el);
  }));
  /* ---------- Estadísticas propias (sin cookies ni terceros) ----------
     Un número al azar identifica al navegador, no a la persona. Se guarda qué pantalla se abrió, de qué país
     (según Cloudflare), el tipo de dispositivo y de dónde llegó. El administrador no se cuenta. */
  let medidaPrev = "", paisMed = null;
  function idMedida(clave, almacen, vida) {
    try {
      const ahora = Date.now(), g = JSON.parse(almacen.getItem(clave) || "null");
      if (g && g.id && (!vida || ahora - g.t < vida)) { g.t = ahora; almacen.setItem(clave, JSON.stringify(g)); return g.id; }
      const id = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + ahora).slice(0, 36);
      almacen.setItem(clave, JSON.stringify({ id, t: ahora })); return id;
    } catch (e) { return "sin-almacen-" + Math.random().toString(36).slice(2, 10); }
  }
  async function paisMedida() {
    if (paisMed !== null) return paisMed;
    try { const c = sessionStorage.getItem("jabruta.pais"); if (c !== null) return (paisMed = c); } catch (e) { /* nada */ }
    let cod = "";
    try { const r = await fetch("/cdn-cgi/trace", { cache: "no-store" }); const m = /loc=([A-Z]{2})/.exec(await r.text()); if (m) cod = m[1]; } catch (e) { /* sin Cloudflare */ }
    let nom = cod;
    try { if (cod) nom = new Intl.DisplayNames(["es"], { type: "region" }).of(cod) || cod; } catch (e) { /* nombre en código */ }
    paisMed = nom || "";
    try { sessionStorage.setItem("jabruta.pais", paisMed); } catch (e) { /* nada */ }
    return paisMed;
  }
  function medir(p) {
    try {
      if (!/^(www\.)?jabruta\.com$/.test(location.hostname) || navigator.webdriver) return; // solo la página de verdad: las pruebas no cuentan
      if (sesionCta.rol === "admin" || p[0] === "panel" || localStorage.getItem("jabruta.noMedir") === "1" || /bot|crawl|spider|headless/i.test(navigator.userAgent)) return;
      const ruta = "/" + (p[0] || ""), obra = p[0] === "leer" ? p[1] || "" : p[0] === "tefila" ? "tefila" : "";
      const clave = ruta + "|" + obra + "|" + (p[2] || "");
      if (clave === medidaPrev) return; medidaPrev = clave;
      const nueva = !sessionStorage.getItem("jabruta.med.ses");
      const sesion = idMedida("jabruta.med.ses", sessionStorage, 30 * 60000), visitante = idMedida("jabruta.med.id", localStorage, 0);
      const ua = navigator.userAgent, ancho = Math.min(screen.width, screen.height);
      const dispositivo = /iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) ? "Tablet" : /Mobi|iPhone|Android/i.test(ua) ? "Celular" : "Computadora";
      const so = /iPhone|iPad|iPod/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "Otro";
      const navegador = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung" : /CriOS|Chrome\//.test(ua) ? "Chrome" : /FxiOS|Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Otro";
      let referente = "";
      if (nueva && document.referrer) { try { const h = new URL(document.referrer).hostname.replace(/^www\./, ""); if (!/jabruta\.(com|pages\.dev)$/.test(h)) referente = h; } catch (e) { /* sin referente */ } }
      const zona = (Intl.DateTimeFormat().resolvedOptions().timeZone || "").split("/").pop().replace(/_/g, " ");
      paisMedida().then((pais) => sb.rpc("registrar_visita", { v: {
        visitante, sesion, ruta, obra, referente, pais, zona, dispositivo, so, navegador,
        idioma: prefs.idiomaApp || (navigator.language || "").slice(0, 2), pantalla: `${ancho < 400 ? "Chica" : ancho < 800 ? "Mediana" : "Grande"} (${screen.width}×${screen.height})`,
        instalada: matchMedia("(display-mode: standalone)").matches || navigator.standalone === true
      } })).catch(() => {});
    } catch (e) { /* medir nunca rompe la app */ }
  }

  // Aviso al entrar a un libro de halajá (Shulján Aruj, Kitzur, Rambam…): la traducción es automática.
  // Sale una vez por cada vez que se abre la app; con «No volver a mostrar» no sale nunca más en ese dispositivo.
  let avisoTrVisto = false, avisoTrT = null;
  function avisoTraduccion(obraId) {
    clearTimeout(avisoTrT);
    if (avisoTrVisto || alm.get("avisoTrNo", false)) return;
    let n = 0;
    const enLibro = () => { const p = location.hash.split("?")[0].split("/"); return (p[1] === "obra" || p[1] === "leer") && decodeURIComponent(p[2] || "") === obraId; };
    const probar = () => {
      if (avisoTrVisto || !enLibro() || ++n > 150) return;
      const o = obraPorId(obraId);
      if (o && o.categoria !== "halaja") return;
      // Nunca encima del tutorial ni de otra ventana: espera a que se cierren
      const tutPend = location.hash.startsWith("#/leer/") && n < 10 && !alm.get("tutApagado", false) && !(alm.get("tutVistos", {}) || {}).lector;
      if (!o || tutPend || document.querySelector(".tut-capa, .intro, #tef-modal") || (!$hoja.hidden && !$hoja.classList.contains("fuera"))) { avisoTrT = setTimeout(probar, 800); return; }
      avisoTrVisto = true;
      const T = {
        es: ["Antes de empezar", "La traducción y las explicaciones de este libro son <b>automáticas</b>, y las vamos mejorando de a poco. Si algo no te cierra, fijate en el hebreo.", "Para llevarlo a la práctica, consultá con tu rav.", "No volver a mostrar"],
        en: ["Before you start", "The translation and explanations in this book are <b>automatic</b>, and we keep improving them. If something seems off, check the Hebrew.", "For practical halacha, ask your rav.", "Don't show again"],
        he: ["לפני שמתחילים", "התרגום והביאורים בספר זה הם <b>אוטומטיים</b>, ואנחנו משפרים אותם בהדרגה. אם משהו לא מסתדר, עיינו במקור בעברית.", "להלכה למעשה, התייעצו עם הרב שלכם.", "לא להציג שוב"],
      };
      const x = T[prefs.idiomaApp] || T.es, ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="${d}"/></svg>`;
      abrirHoja(`<div class="aviso-tr"><span class="aviso-tr-ic">${ic("M12 6.5C10 5 7 4.5 3.5 4.8v13.4c3.5-.3 6.500.2 8.500 1.800 2-1.600 5-2.100 8.500-1.800V4.800C17 4.500 14 5 12 6.500z M12 6.500V20")}</span><h2>${x[0]}</h2><p>${x[1]}</p>
        <ul><li>${ic("M4 5.500h16v11h-9l-4.500 3.500v-3.500H4z")}<span>${x[2]}</span></li></ul>
        <button class="btn aviso-tr-no" type="button">${x[3]}</button></div>`,
        () => { $hoja.querySelector(".aviso-tr-no").onclick = () => { alm.set("avisoTrNo", true); cerrarHoja(); }; });
    };
    avisoTrT = setTimeout(probar, 1500);
  }

  function rutearAhora() {
    // Si la app repinta sola la misma pantalla (al cargar o al iniciar sesión), no cierra lo de la cuenta
    if (!($hoja.dataset.en === location.hash && $hoja.querySelector(".form-login, .mira-mail"))) cerrarHoja();
    if (window.Libro) window.Libro.alRutear();
    if (voz.activa && !repintadoSilencioso && !location.hash.startsWith("#/leer/" + (lec.obra ? lec.obra.id : "") + "/" + (lec.seccion ? lec.seccion.id : ""))) detenerVoz();
    document.body.classList.toggle("inmersivo", location.hash.startsWith("#/leer/"));
    document.body.classList.remove("en-tefila", "en-jitas", "tef-solo"); lec.tefila = null;
    document.body.classList.remove("ocultar");
    if (lec.obs) { lec.obs.disconnect(); lec.obs = null; }
    const [ruta, qs] = (location.hash.slice(1) || "/").split("?");
    anotarCamino(ruta);
    revisarVuelta(ruta);
    cerrarFilaSeif();
    const p = ruta.split("/").filter(Boolean).map(decodeURIComponent);
    const params = new URLSearchParams(qs || "");
    medir(p);
    if (ruta !== rutaAnterior) window.scrollTo(0, 0);
    if (p[0] === "leer" && rutaAnterior && !rutaAnterior.startsWith("/leer/") && !primera) abrirLibroAnim(p[1], p[2]);
    rutaAnterior = ruta;
    if ((p[0] === "obra" || p[0] === "leer") && p[1]) avisoTraduccion(p[1]);
    switch (p[0]) {
      case "biblioteca": return pantallaBiblioteca(p[1]);
      case "obra": return pantallaObra(p[1]);
      case "leer": return pantallaLector(p[1], p[2], params);
      case "buscar": return pantallaBuscar(params.get("q") || "", params.get("cat") || "");
      case "diarias": case "ensenanzas": case "maasiot": case "brajot": case "tzadikim": case "hebreo": case "fiestas": case "trivia": case "fechas": case "tiempo": case "smija": case "daf": case "explorar": pintarNav("explora"); return window.Extras.pantalla(p[0], p[1] && decodeURIComponent(p[1]));
      case "mi-estudio": if (params.get("tab")) pestana = params.get("tab"); return pantallaMiEstudio();
      case "premium": reenviar("#/"); return;
      case "estadisticas": case "planes": {
        const P = window.Premium, T = P ? P.T() : {};
        const r = p[0];
        barra({ titulo: r === "planes" ? T.planes : T.estad, atras: "#/mi-estudio" });
        pintarNav("mi-estudio");
        pintar(`<div id="pr-raiz" class="pr-pag"></div>`);
        const el = document.getElementById("pr-raiz");
        if (P) r === "planes" ? P.pantallaPlanes(el) : P.pantallaEstadisticas(el);
        return;
      }
      case "creditos": return pantallaCreditos();
      case "privacidad": return pantallaPrivacidad();
      case "dedicaciones": return pantallaDedicaciones(new URLSearchParams(location.hash.split("?")[1] || "").get("t"));
      case "dedicar":
      case "recibo": {
        const T = { dedicar: { es: "Dedicar", en: "Dedicate", he: "הקדשה" }, recibo: { es: "Comprobante", en: "Receipt", he: "אישור" } }[p[0]];
        barra({ titulo: T[prefs.idiomaApp] || T.es, atras: p[0] === "recibo" ? "#/dedicaciones" : "#/dedicaciones" });
        pintarNav("inicio");
        pintar(`<div id="donar-raiz" class="donar-pag"><div class="dn-cargando"></div></div>`);
        const ir = () => { const el = document.getElementById("donar-raiz"); if (el && window.Donar) p[0] === "recibo" ? window.Donar.renderRecibo(el, p[1]) : window.Donar.renderDedicar(el); };
        return window.Donar ? ir() : cargarScript("js/donar.js").then(ir);
      }
      case "donar": {
        barra({ titulo: { es: "Donar", en: "Donate", he: "תרומה" }[prefs.idiomaApp], atras: "#/" });
        pintarNav("inicio");
        pintar(`<div id="donar-raiz" class="donar-pag"><div class="dn-cargando"></div></div>`);
        const ir = () => { const el = document.getElementById("donar-raiz"); if (el && window.Donar) window.Donar.render(el); };
        return window.Donar ? ir() : cargarScript("js/donar.js").then(ir);
      }
      case "tefila": {
        pintarNav("inicio");
        const nomT = { shajarit: "שחרית", minja: "מנחה", maariv: "ערבית" }[p[1]] || "תפילה";
        const sid = obraPorId(nusajActual().obra) || obraPorId("sidur-jabad");
        if (sid && nomT !== "תפילה") return pantallaTefila(sid, p[1], nomT);
        barra({ titulo: nomT, atras: "#/" });
        return pintar(vacio(I.estudio, { es: "El sidur está en preparación", en: "The siddur is being prepared", he: "הסידור בהכנה" }[prefs.idiomaApp], { es: "Muy pronto vas a poder rezar desde acá, en todos los nusajim.", en: "Soon you'll be able to pray from here, in every nusach.", he: "בקרוב תוכלו להתפלל מכאן, בכל הנוסחים." }[prefs.idiomaApp]));
      }
      case "januca": pintarNav("inicio"); return pantallaJanuca();
      case "diario": pintarNav("inicio"); return window.Diario ? window.Diario.render(p.slice(1), params) : null;
      case "panel": pintarNav("panel"); return window.Panel ? window.Panel.render(p.slice(1)) : cargarScript("js/panel.js").then(() => { if (window.Panel && location.hash.startsWith("#/panel")) window.Panel.render(p.slice(1)); });
      default: return pantallaInicio();
    }
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { cerrarHoja(); return; }
    const escribiendo = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "");
    if (e.key === "/" && !escribiendo && $hoja.hidden && !e.metaKey && !e.ctrlKey) { e.preventDefault(); location.hash = "#/buscar"; }
  });

  aplicarPrefs();
  // Versiones anteriores guardaban el catálogo en localStorage (lento y casi lleno): pasa a IndexedDB una sola vez
  const catViejo = alm.get("catalogo", null);
  if (catViejo) { aplicarCatalogo(catViejo); catCargado = true; idb.set(CAT_IDB, catViejo).then(() => { try { localStorage.removeItem("jabruta.catalogo"); } catch (e) { /* nada */ } }); }
  const catListo = catViejo ? Promise.resolve() : idb.get(CAT_IDB).then((c) => { if (c && c.obras) { aplicarCatalogo(c); catCargado = true; } });

  const titulosListos = fetch("data/titulos_es.json").then((r) => (r.ok ? r.json() : null)).then((j) => { titulosEs = j; aplicarTitulosEs(); }).catch(() => {});

  fetch("data/subcategorias.json").then((r) => (r.ok ? r.json() : null)).then((j) => { if (!j) return; subcats = j; if (location.hash.startsWith("#/biblioteca/")) rutear(); }).catch(() => {});

  // Lo que el panel de administración necesita de la app
  window.Jabruta = { reenviar, sb, sesion: sesionCta, esc, nom, t, gem, I, barra, pintar, aviso, abrirHoja, cerrarHoja, vacio, flechaAdelante, recargarCatalogo: () => recargarCatalogo(true), rutear, $ };
  // Lee en voz alta textos sueltos (Enseñanzas, Maasiot, Brajot) con la voz del dispositivo
  let oirBtn = null;
  // Lee en voz alta (voz del dispositivo) los textos de Enseñanzas, Maasiot y Brajot.
  // En iPhone, hablar justo después de cancel() o poner muchas frases en fila hace que no suene nada:
  // por eso se cancela solo si algo está sonando y se va encadenando frase por frase.
  let oirTurno = 0, oirPropia = false;
  function callarSuelto() {
    if (hayVoz && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
    if (oirPropia) { oirPropia = false; oirTurno++; if (audioEl) { audioEl.onended = audioEl.onerror = null; audioEl.pause(); } destrabarAudio(false); }
  }
  // En iPhone la voz del dispositivo no suena con el botón de silencio puesto. Si al mismo tiempo suena
  // un <audio> (acá, silencio en bucle), el teléfono pasa a modo "reproducción" y la voz se escucha.
  const SILENCIO = "data:audio/wav;base64,UklGRoQJAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YWAJAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIA=";
  let audioMudo = null;
  function destrabarAudio(on) {
    try {
      if (!audioMudo) { audioMudo = new Audio(SILENCIO); audioMudo.loop = true; audioMudo.setAttribute("playsinline", ""); audioMudo.volume = 0.01; }
      if (on) { const p = audioMudo.play(); if (p && p.catch) p.catch(() => {}); } else audioMudo.pause();
    } catch (e) { /* sin audio, sigue igual */ }
  }
  function empezarExtra(partes, btn, extra, motor) {
    if (oirBtn) { callarSuelto(); oirTurno++; oirBtn.classList.remove("sonando"); oirBtn = null; }
    if (voz.activa) detenerVoz();
    pararAudio();
    if (motor === "ia" || VP()) desbloquearAudio();
    if (motor !== "ia") destrabarAudio(true);
    const items = [];
    partes.forEach((x, i) => {
      const lang = x.lang || extra.lang || "es", ref = `x:${extra.tipo}:${extra.id}:${i}`;
      if (motor === "ia") items.push({ ref, extra: { tipo: extra.tipo, id: extra.id, parte: i }, lang, txt: x.txt, el: null, base: 0 });
      else { const v = vozPara(lang); if (!v) return; trozos(x.txt, v).forEach((tz) => items.push({ ref, lang, v, txt: tz.txt, base: 0, el: null })); }
    });
    unaSola(items);
    if (!items.length) { destrabarAudio(false); faltaVoz(partes.every((x) => (x.lang || extra.lang) === "he") ? "he" : "es"); return false; }
    Object.assign(voz, { activa: true, pausado: false, todo: true, items, i: 0, pos: 0, tiempo: 0, ref: items[0].ref, motor, extra: { btn, n: items.length, partes, def: extra } });
    if (btn) btn.classList.add("sonando");
    pintarReproductor(); hablarActual();
    return true;
  }
  function leerEnVoz(partes, btn, extra) {
    const velo = prefs.velocidad || 1;
    // Mismo reproductor que el lector: con ElevenLabs si está disponible, si no con la voz del teléfono
    // El servidor sólo tiene audio de estos; lo demás va directo con la voz propia
    const ia = usarIA() && extra && ["maasiot", "brajot", "ensenanzas"].includes(extra.tipo);
    if (extra && (ia || puedeLeer())) {
      if (voz.activa && voz.extra && voz.extra.btn === btn) { detenerVoz(); return true; }
      return empezarExtra(partes, btn, extra, ia ? "ia" : "dispositivo");
    }
    if (!puedeLeer()) return false;
    const yaEste = oirBtn === btn && (oirPropia || (hayVoz && (speechSynthesis.speaking || speechSynthesis.pending)));
    callarSuelto();
    const turno = ++oirTurno;
    if (voz.activa) detenerVoz();
    document.querySelectorAll(".sx-oir.sonando").forEach((b) => b.classList.remove("sonando"));
    oirBtn = null;
    if (yaEste) { destrabarAudio(false); return true; }
    const trozos = [];
    partes.filter((x) => x && x.txt).forEach((x) => String(x.txt).split(/(?<=[.!?:;׃])\s+/).forEach((f) => { if (f.trim() && vozPara(x.lang)) trozos.push({ txt: f.trim(), lang: x.lang }); }));
    if (!trozos.length) { faltaVoz(partes.every((x) => x.lang === "he") ? "he" : "es"); return false; }
    oirBtn = btn; if (btn) btn.classList.add("sonando");
    destrabarAudio(true); if (trozos.some((x) => vozPara(x.lang).propia)) { desbloquearAudio(); oirPropia = true; }
    const fin = () => { if (turno !== oirTurno) return; oirPropia = false; destrabarAudio(false); if (btn) btn.classList.remove("sonando"); if (oirBtn === btn) oirBtn = null; };
    const decir = (i) => {
      if (turno !== oirTurno) return;
      if (i >= trozos.length) return fin();
      const x = trozos[i], v = vozPara(x.lang);
      if (!v) return decir(i + 1);
      if (v.propia) {
        if (trozos[i + 1]) setTimeout(() => { const y = trozos[i + 1], w = vozPara(y.lang); if (w && w.propia) sonidoDe({ txt: y.txt, lang: y.lang, v: w }).catch(() => {}); }, 0);
        sonidoDe({ txt: x.txt, lang: x.lang, v }).then((d) => {
          if (turno !== oirTurno) return; if (!d.url) return decir(i + 1);
          audioEl.onended = audioEl.onerror = () => { if (turno === oirTurno) decir(i + 1); };
          audioEl.src = d.url; audioEl.playbackRate = velo; audioEl.preservesPitch = true;
          return audioEl.play();
        }).catch(() => { if (turno !== oirTurno) return; fin(); if (window.Red.sin()) window.Red.cartel("voz"); else aviso(tv("falla")); });
        return;
      }
      const u = new SpeechSynthesisUtterance(x.txt);
      u.voice = v; u.lang = v.lang;
      u.rate = prefs.velocidad || 1; u.pitch = Math.min(1, prefs.tono || 1);
      u.onend = () => decir(i + 1);
      u.onerror = (e) => { if (e && (e.error === "interrupted" || e.error === "canceled")) return; decir(i + 1); };
      speechSynthesis.speak(u);
      if (speechSynthesis.paused) speechSynthesis.resume();
    };
    decir(0);
    return true;
  }
  addEventListener("hashchange", () => { if (oirBtn) { callarSuelto(); oirTurno++; oirBtn.classList.remove("sonando"); oirBtn = null; } });
  function partesTefila() {
    const T = lec.tefila; if (!T) return null;
    let k = -1; (T.secs || []).forEach((x, i) => { const e = document.getElementById("tc-" + x.id); if (e && e.getBoundingClientRect().top < 140) k = i; });
    return { hitos: (T.hitos || []).map((h) => h.et), secs: (T.secs || []).map((x, i) => ({ he: x.he, act: i === k })) };
  }
  function irParteTefila(tipo, i) {
    const T = lec.tefila; if (!T) return;
    if (tipo === "hito") { const h = (T.hitos || [])[i]; if (h) irAElemento(h.el); }
    else { const x = (T.secs || [])[i]; if (x) irAElemento(document.getElementById("tc-" + x.id)); }
  }
  function partesJitas() {
    const D = window.Diario, m = /^#\/leer\/jitas\/([a-z0-9]+)_(\d{4}-\d{2}-\d{2})/.exec(location.hash); if (!m) return null;
    const TD = D ? D.L() : null, claves = ["jumash", "tehilim", "tania"].concat(D ? D.prefs().rambam : []), hechos = D ? D.hechos(m[2]) : [];
    return { titulo: TD ? TD.titulo : "Jitas", items: claves.map((k) => ({ k, nombre: (TD && TD[k]) || k, href: `#/leer/jitas/${k}_${m[2]}`, act: k === m[1], hecho: hechos.includes(k) })) };
  }
  window.Jabruta.x = { programarSubida, leerEnVoz, hayVozDisp: puedeLeer, callarSuelto, abrirAjustesVoz, sonidoDe, vozPara, nombresHombre, partesTefila, irParteTefila, partesJitas, hojaJitas, hojaIdiomas, capasArriba, idiomaArriba, ponerIdiomaArriba, conFonetica, idiomasLec, ponerIdiomas, nomIdioma: (k) => IDI1[k][prefs.idiomaApp], ponerIdiomaApp: (l) => { prefs.idiomaApp = l; guardarPrefs(); rutear(); }, pasoTam, fijarScroll, menuTefila: () => { if (lec.tefila) menuPartes(lec.tefila); }, lec, prefs, datos, alm, $app, guardarPrefs, persistir, obraPorId, catPorId, comentariosDe, etiquetaDe, sinNikud, iso, cuando, cuenta,
    cargarSeccion: (a, b) => window.cargarSeccion(a, b), registrarLectura, progresoDe, repintar: repintarConservandoScroll, txDerechos, pintarLector, abrirAcciones, abrirAjustes, abrirAjustesVoz,
    idb, descargarSecciones, borrarDescarga, descargarTodo, descargas: () => descargas, tOff,
    voz, hayVoz, empezarVoz, pausarVoz, reanudarVoz, cambiarVelocidad, reconstruirVoz, buscarReferencia, tapaDe, partesTitulo, tamTitulo, fechaHebrea, segPorRef, extracto, copiarTexto, rutearAhora, TAPAS_CLARAS, tarjetaDonar, obras: () => OBRAS };
  if (window.LibroInit) window.LibroInit(window.Jabruta);
  Promise.all([catListo.catch(() => {}), titulosListos]).then(() => {
    window.addEventListener("hashchange", rutear);
    avisoDonar();
    rutear();
    // Sin catálogo guardado (primera vez) se espera la descarga; con catálogo, se revisa por detrás
    recargarCatalogo().then((cambio) => {
      // Leyendo no se repinta, salvo que se haya entrado por un link directo sin catálogo (faltaban el título y los botones)
      const sinLibro = location.hash.startsWith("#/leer/") && !lec.obra;
      if ((cambio || sinLibro) && !location.hash.startsWith("#/panel") && (sinLibro || !location.hash.startsWith("#/leer/"))) {
        const y = scrollY; repintadoSilencioso = true; rutearAhora(); repintadoSilencioso = false; scrollTo(0, y);
      }
    });
  });

  if (sb) {
    sb.auth.onAuthStateChange((evento, sesion) => {
      const u = sesion ? sesion.user : null;
      if (evento === "PASSWORD_RECOVERY") { setTimeout(() => hojaLogin("nueva"), 300); }
      if (u && (!sesionCta.usuario || sesionCta.usuario.id !== u.id)) {
        // Fuera del callback para no bloquear a Supabase
        setTimeout(() => alEntrar(u).then(() => { if (!location.hash.startsWith("#/leer/")) rutear(); }), 0);
      } else if (!u && evento === "SIGNED_OUT") { sesionCta.usuario = null; sesionCta.bajado = false; }
    });
    linkDeMail();
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").then((r) => r.update()).catch(() => {}));
    // Cuando llega una versión nueva, se recarga sola en el próximo cambio de pantalla (nunca en medio de la lectura)
    const habiaSW = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!habiaSW) return;
      addEventListener("hashchange", () => location.reload(), { once: true });
    });
  }
})();
