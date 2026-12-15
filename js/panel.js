// Jabruta · Panel de administración (solo rol "admin"; la base de datos lo verifica con RLS)
(function () {
  "use strict";
  const J = () => window.Jabruta;
  const ESTADOS = { borrador: "Borrador", revision: "En revisión", publicado: "Publicado" };
  const IDIOMAS = [["es", "ES"], ["en", "EN"], ["he", "עב"]];
  let pestana = "contenido";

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
  function inicio() {
    const j = J();
    j.barra({ titulo: "Panel", sub: j.sesion.usuario.email });
    const tabs = [["contenido", "Contenido"], ["categorias", "Categorías"], ["reportes", "Reportes"], ["nikud", "Nekudot"], ["traducir", "Traducir"]];
    j.pintar(`<div class="pestanas" role="tablist" style="margin-block-start:6px">${tabs.map(([id, txt]) => `<button role="tab" data-ptab="${id}" aria-selected="${pestana === id}">${txt}</button>`).join("")}</div><div id="pn"></div>`);
    document.querySelectorAll("[data-ptab]").forEach((b) => b.onclick = () => { pestana = b.dataset.ptab; inicio(); });
    ({ contenido: tabContenido, categorias: tabCategorias, reportes: tabReportes, nikud: tabNikud, traducir: tabTraducir })[pestana]();
  }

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

  async function tabContenido() {
    const j = J(), $pn = j.$("#pn");
    $pn.innerHTML = `<p class="contador">Cargando…</p>`;
    const { data, error: e } = await j.sb.from("obras").select("id, titulo, estado, categoria, orden, secciones(id)").order("orden");
    if (e) { $pn.innerHTML = j.vacio(j.I.info, "No se pudo cargar", e.message); return; }
    $pn.innerHTML = `<a class="btn pri" href="#/panel/obra/nueva" style="margin-block-end:14px">${j.I.mas}Nueva obra</a>
      ${data.length ? `<ul class="lista">${data.map((o) => `<li><a class="fila" href="#/panel/obra/${j.esc(o.id)}">
        <span class="fila-ic heb" lang="he">${j.esc((o.titulo.he || "?").charAt(0))}</span>
        <span class="fila-txt"><b>${j.esc(o.titulo.es || o.titulo.he || o.id)}</b><small>${o.secciones.length} secciones · ${j.esc(o.categoria)}</small></span>
        ${sello(o.estado)}</a></li>`).join("")}</ul>` : j.vacio(j.I.biblioteca, "Todavía no hay obras", "Creá la primera con el botón de arriba.")}`;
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

  async function tabReportes() {
    const j = J(), $pn = j.$("#pn");
    const { data, error: e } = await j.sb.from("reportes").select("*").order("creado", { ascending: false }).limit(200);
    if (e) { $pn.innerHTML = j.vacio(j.I.info, "No se pudo cargar", e.message); return; }
    if (!data.length) { $pn.innerHTML = j.vacio(j.I.reportar, "Sin reportes", "Cuando un usuario reporte un error en un texto, aparece acá."); return; }
    $pn.innerHTML = `<div style="display:grid;gap:10px">${data.map((r) => `<div class="tile">
      <div class="resultado-ref"><a href="#/leer/${j.esc(r.obra)}/${j.esc(r.seccion)}?s=${encodeURIComponent(r.ref)}"><b>${j.esc(r.ref)}</b></a><span>${new Date(r.creado).toLocaleString("es")}</span></div>
      <p style="margin:6px 0 12px;white-space:pre-wrap">${j.esc(r.texto)}</p>
      <select class="entrada" data-rep="${r.id}" style="max-width:220px">${["nuevo", "aceptado", "rechazado", "corregido"].map((s) => `<option ${s === r.estado ? "selected" : ""} value="${s}">${s[0].toUpperCase() + s.slice(1)}</option>`).join("")}</select>
    </div>`).join("")}</div>`;
    $pn.querySelectorAll("[data-rep]").forEach((s) => s.onchange = async () => {
      const r = await j.sb.from("reportes").update({ estado: s.value }).eq("id", +s.dataset.rep);
      r.error ? error(r.error) : j.aviso("Actualizado");
    });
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
        ${secs.length ? `<ul class="lista">${secs.map((s) => `<li><a class="fila" href="#/panel/seccion/${j.esc(o.id)}/${j.esc(s.id)}">
          <span class="fila-ic heb" lang="he">${j.esc(s.id)}</span><span class="fila-txt"><b>${j.esc(s.titulo.es || s.titulo.he || s.id)}</b><small lang="he">${j.esc(s.titulo.he || "")}</small></span>${sello(s.estado)}</a></li>`).join("")}</ul>` : ""}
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
  let segs = [], borrados = [], ctx = null;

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
    borrados = [];
    pintarSeccion();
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
      <div class="sec-cab" style="margin-top:26px"><h2>Textos (${segs.length})</h2><button class="btn" id="b-importar" style="height:40px">Importar JSON</button></div>
      <div id="segs" style="display:grid;gap:10px">${segs.map(tarjetaSeg).join("")}</div>
      <button class="btn" id="b-agregar" style="width:100%;margin-top:12px">${j.I.mas}Agregar seif</button>
      <div class="guardar-fijo"><button class="btn pri" id="b-guardar">Guardar todo</button></div>`);
    j.$("#b-agregar").onclick = () => { leerSegs(); segs.push({ num: "", nikud: "", original: "", traduccion: {}, explicacion: {} }); pintarSeccion(); abrirUltimo(); };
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
      [segs[i], segs[k]] = [segs[k], segs[i]]; pintarSeccion();
      const det = document.querySelectorAll("#segs details")[k]; if (det) { det.open = true; det.scrollIntoView({ block: "center" }); }
    });
    document.querySelectorAll("[data-quitar]").forEach((b) => b.onclick = (e) => {
      e.preventDefault(); leerSegs();
      const g = segs.splice(+b.dataset.quitar, 1)[0];
      if (g && g.id) borrados.push(g.id);
      pintarSeccion();
    });
  }
  function abrirUltimo() { const d = document.querySelectorAll("#segs details"); const u = d[d.length - 1]; if (u) { u.open = true; u.scrollIntoView({ block: "center" }); } }

  function tarjetaSeg(g, i) {
    const j = J(), e = j.esc;
    const resumen = (g.nikud || g.original || "").replace(/[֑-ׇ]/g, "").slice(0, 60);
    const area = (k, etq, v, rtl, filas = 3) => `<label class="campo"><span>${etq}</span><textarea class="entrada" data-k="${k}" rows="${filas}" ${rtl ? 'dir="rtl" lang="he"' : ""}>${e(v || "")}</textarea></label>`;
    return `<details class="tile seg-ed" data-i="${i}">
      <summary><span class="seif-num" lang="he">${e(g.num || "·")}</span><span class="seg-resumen" lang="he">${e(resumen) || "<i>(vacío)</i>"}</span></summary>
      <div class="panel-form" style="margin-top:12px">
        <div class="fila-form">
          ${campo("Número (ej: א)", `<input class="entrada" data-k="num" value="${e(g.num || "")}" dir="rtl" style="width:100px">`)}
          <div class="mover"><button class="btn-ic" data-mover="-1" data-i="${i}" aria-label="Subir">↑</button><button class="btn-ic" data-mover="1" data-i="${i}" aria-label="Bajar">↓</button><button class="btn-ic" data-quitar="${i}" aria-label="Quitar" style="color:var(--rojo)">${j.I.basura}</button></div>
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
      j.aviso("Guardado"); j.recargarCatalogo();
    } catch (e) { error(e); }
    $b.disabled = false; $b.textContent = "Guardar todo";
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
        j.cerrarHoja(); pintarSeccion();
        j.aviso(`${conv.length} textos listos · tocá «Guardar todo»`);
      };
      j.$("#imp-agregar").onclick = () => hacer(false);
      j.$("#imp-reemplazar").onclick = () => hacer(true);
    });
  }

  window.Panel = { render };
})();
