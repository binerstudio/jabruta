// Jabruta · PDF de cualquier libro, como un librito impreso.
// La persona elige qué parte, qué textos, qué comentarios, blanco y negro o color, y el tamaño.
// Se arma con el texto que ya tiene la app (sin IA) y se guarda con «Imprimir → Guardar como PDF».
(function () {
  const J = () => window.Jabruta, X = () => window.Jabruta.x;
  const TX = {
    es: { pdf: "Descargar PDF", titulo: "Crear PDF", que: "Qué parte", este: "Este capítulo", rango: "Desde – hasta", todo: "Libro entero", desde: "Desde", hasta: "Hasta",
      textos: "Textos", heEs: "Hebreo y español", soloEs: "Solo español", soloHe: "Solo hebreo", coment: "Comentarios", estilo: "Estilo", byn: "Blanco y negro", color: "Color",
      tam: "Tamaño", a4: "A4 · para imprimir", a5: "A5 · librito", crear: "Crear PDF", armando: "Armando el libro…", guardar: "Guardar PDF", cerrar: "Cerrar",
      ayuda: "Tocá «Guardar PDF» y en la ventana que se abre elegí «Guardar como PDF» (en iPhone: Compartir → Guardar en Archivos).",
      aviso: "Traducción en revisión: puede contener errores. Verificá siempre con el texto original y, en cuestiones prácticas de halajá, consultá a tu rav.",
      contiene: (n) => `${n} ${n === 1 ? "seif" : "seifim"}`, mucho: (n) => `Son ${n} capítulos: puede tardar un rato. Si es muy grande, lo voy a dividir en varias partes (un PDF por parte) para que el celu lo pueda guardar.`,
      partesTit: (n) => `El libro es muy grande: lo dividí en ${n} PDFs`, partesNota: "Así el celu puede guardarlo sin colgarse. Creá cada parte por separado: tocá una, guardala y después seguí con la siguiente.", parte: (k, n) => `Parte ${k} de ${n}`, hecha: "Guardada", error: "No se pudo cargar una parte. Revisá la conexión y probá de nuevo." },
    en: { pdf: "Download PDF", titulo: "Create PDF", que: "Which part", este: "This chapter", rango: "From – to", todo: "Whole book", desde: "From", hasta: "To",
      textos: "Texts", heEs: "Hebrew and translation", soloEs: "Translation only", soloHe: "Hebrew only", coment: "Commentaries", estilo: "Style", byn: "Black and white", color: "Color",
      tam: "Size", a4: "A4 · to print", a5: "A5 · booklet", crear: "Create PDF", armando: "Building the book…", guardar: "Save PDF", cerrar: "Close",
      ayuda: "Tap «Save PDF» and choose «Save as PDF» in the window that opens (on iPhone: Share → Save to Files).",
      aviso: "Translation under review: it may contain errors. Always check the original text and ask your rabbi on practical halakhic questions.",
      contiene: (n) => `${n} ${n === 1 ? "paragraph" : "paragraphs"}`, mucho: (n) => `${n} chapters: this may take a while. If it is very large, I'll split it into several parts (one PDF each) so your phone can save it.`,
      partesTit: (n) => `The book is very large: I split it into ${n} PDFs`, partesNota: "That way your phone can save it without freezing. Create each part separately: tap one, save it, then continue with the next.", parte: (k, n) => `Part ${k} of ${n}`, hecha: "Saved", error: "Part of the book could not be loaded. Check your connection and try again." },
  };
  TX.he = Object.assign({}, TX.es, { partesTit: (n) => `הספר גדול מאוד: חולק ל־${n} קובצי PDF`, partesNota: "כך המכשיר יוכל לשמור אותו בלי להיתקע. צרו כל חלק בנפרד.", parte: (k, n) => `חלק ${k} מתוך ${n}`, hecha: "נשמר", pdf: "הורדת PDF", titulo: "יצירת PDF", crear: "יצירת PDF", guardar: "שמירת PDF", cerrar: "סגירה", todo: "כל הספר", este: "פרק זה",
    que: "איזה חלק", rango: "מפרק עד פרק", desde: "מ־", hasta: "עד", textos: "טקסטים", heEs: "עברית ותרגום", soloEs: "תרגום בלבד", soloHe: "עברית בלבד", coment: "מפרשים", estilo: "סגנון", byn: "שחור־לבן", color: "צבע",
    tam: "גודל", a4: "A4 · להדפסה", a5: "A5 · חוברת", armando: "מכינים את הספר…", error: "חלק מן הספר לא נטען. בדקו את החיבור ונסו שוב.",
    ayuda: "לחצו על ״שמירת PDF״ ובחלון שנפתח בחרו ״שמירה כ־PDF״ (באייפון: שיתוף ← שמירה בקבצים).",
    aviso: "התרגום בבדיקה וייתכנו בו טעויות. בדקו תמיד במקור, ובשאלות הלכה למעשה שאלו רב.",
    contiene: (n) => (n === 1 ? "סעיף אחד" : `${n} סעיפים`), mucho: (n) => `${n} פרקים: זה עלול לקחת זמן. אם הספר גדול מאוד הוא יחולק לכמה קבצים, כדי שהטלפון יוכל לשמור אותו.` });
  // Tipos de lectura para imprimir (los mismos gustos que en la pantalla, pensados para el papel)
  const TIPOS = [
    ["clasico", "libro", { es: "Clásico", en: "Classic", he: "קלאסי" }, { es: "El texto y abajo la traducción", en: "Text, translation below", he: "המקור ומתחתיו התרגום" }],
    ["columnas", "columnas", { es: "Lado a lado", en: "Side by side", he: "זה לצד זה" }, { es: "En dos columnas", en: "Two columns", he: "בשני טורים" }],
    ["corrido", "corrido", { es: "De corrido", en: "Continuous", he: "ברצף" }, { es: "Todo seguido, ocupa menos hojas", en: "No breaks, fewer pages", he: "ברצף, פחות דפים" }],
    ["repaso", "repaso", { es: "Para repasar", en: "Review", he: "לחזרה" }, { es: "La traducción, al final del capítulo", en: "Translation at the end", he: "התרגום בסוף הפרק" }],
    ["notas", "notas", { es: "Para anotar", en: "For notes", he: "לכתיבת הערות" }, { es: "Con renglones para escribir", en: "Lines to write on", he: "עם שורות לכתיבה" }],
    ["grande", "grande", { es: "Letra grande", en: "Large print", he: "אותיות גדולות" }, { es: "Para leer de lejos", en: "Easy to read", he: "נוח לעיניים" }]
  ];
  const TL = { tit: { es: "Tipo de lectura", en: "Reading style", he: "סגנון קריאה" }, exp: { es: "Con explicaciones", en: "With explanations", he: "עם הסברים" }, expl: { es: "Explicación", en: "Explanation", he: "הסבר" }, trad: { es: "Traducción", en: "Translation", he: "תרגום" } };
  const l3 = (o) => o[X().prefs.idiomaApp] || o.es;
  const LARGO = { grande: 1.9, notas: 1.6, columnas: 1.15 }; // cuánto más papel ocupa cada tipo (para partir los libros grandes)
  // Si todavía no eligió ninguno para imprimir, arranca con el que usa en la pantalla
  const tipoIni = () => { const a = window.Lectura ? window.Lectura.actual() : ""; return TIPOS.some((x) => x[0] === a) ? a : "clasico"; };
  const tipo = () => (TIPOS.some((x) => x[0] === op.lec) ? op.lec : tipoIni());
  // Lado a lado y Para repasar necesitan el hebreo y la traducción
  const tipoReal = () => (op.textos !== "ambos" && (tipo() === "columnas" || tipo() === "repaso") ? "clasico" : tipo());
  const L = () => TX[X().prefs.idiomaApp] || TX.es;
  const lenguaTr = () => (X().prefs.idiomaApp === "en" ? "en" : "es");
  const op = Object.assign({ textos: "ambos", estilo: "byn", tam: "a4", coment: {} }, (() => { try { return JSON.parse(localStorage.getItem("jabruta.pdf") || "{}"); } catch (e) { return {}; } })());
  const guardarOp = () => { try { localStorage.setItem("jabruta.pdf", JSON.stringify({ textos: op.textos, estilo: op.estilo, tam: op.tam, coment: op.coment, lec: op.lec, exp: op.exp })); } catch (e) {} };

  const sinTags = (s) => String(s || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  // Glosas entre paréntesis (el Rema, las fuentes) van en letra más chica, como en los libros impresos
  const conGlosas = (html) => html.replace(/\(([^()]{2,})\)/g, '<span class="g">($1)</span>');
  const tr = (seg) => { const t = seg.traduccion; return sinTags(t && (t[lenguaTr()] || (typeof t === "string" ? t : ""))); };
  const exp = (seg) => { const t = op.exp && op.textos !== "he" && seg.explicacion; return sinTags(t && (t[lenguaTr()] || "")); };
  const heb = (seg) => sinTags(seg.nikud || seg.original);

  /* ---------- Hoja de opciones ---------- */
  // «directo»: lo que está abierto en el lector (Jitas, sidur), que no es un libro del catálogo con capítulos
  function abrir(obraId, secId, directo) {
    try { Object.assign(op, { textos: "ambos", estilo: "byn", tam: "a4", exp: false, lec: null }, JSON.parse(localStorage.getItem("jabruta.pdf") || "{}")); } catch (e) { /* quedan las de antes */ }
    const { esc, nom, abrirHoja } = J(); let o = X().obraPorId(obraId), dir = null;
    if (directo && directo.d && !(o && (o.secciones || []).some((x) => x.id === secId))) {
      const sec = Object.assign({ id: "actual", titulo: {} }, directo.seccion);
      dir = { s: sec, base: directo.d.segmentos || [], cs: [] };
      o = Object.assign({ titulo: {} }, directo.obra || o, { secciones: [sec] }); secId = sec.id;
    }
    if (!o || !(o.secciones || []).length) return;
    const T = L(), secs = o.secciones, coms = dir ? [] : X().comentariosDe(o.id);
    const seg = (k, ops) => `<div class="seg" role="group">${ops.map(([v, txt]) => `<button data-${k}="${v}" aria-pressed="${op[k] === v}">${esc(txt)}</button>`).join("")}</div>`;
    const opcion = (i, s) => `<option value="${i}">${esc(nom(s.titulo) || s.id)}</option>`;
    const iSec = Math.max(0, secs.findIndex((s) => s.id === secId));
    abrirHoja(`<div class="pdf-hoja">
      <div class="aj-cab"><span class="aj-cab-ic">${ICONO}</span><h2>${esc(T.titulo)}</h2></div>
      <p class="pdf-libro"><b>${esc(nom(o.titulo))}</b></p>
      <div ${dir ? "hidden" : ""}><h3 class="aj-grupo">${esc(T.que)}</h3>
      <div class="seg" role="group" id="pdf-alc">
        ${secId ? `<button data-alc="este" aria-pressed="true">${esc(T.este)}</button>` : ""}
        <button data-alc="rango" aria-pressed="${!secId}">${esc(T.rango)}</button>
        <button data-alc="todo" aria-pressed="false">${esc(T.todo)}</button>
      </div>
      <div class="pdf-rango" id="pdf-rango" ${secId ? "hidden" : ""}>
        <label>${esc(T.desde)}<input type="hidden" id="pdf-desde"><button type="button" class="pdf-sel" data-para="pdf-desde"><span></span><i aria-hidden="true">▾</i></button></label>
        <label>${esc(T.hasta)}<input type="hidden" id="pdf-hasta"><button type="button" class="pdf-sel" data-para="pdf-hasta"><span></span><i aria-hidden="true">▾</i></button></label>
        <div class="pdf-lista" id="pdf-lista" hidden><input type="search" id="pdf-lq" placeholder="${esc({ es: "Buscar…", en: "Search…", he: "חיפוש…" }[(X().prefs && X().prefs.idiomaApp) || "es"] || "Buscar…")}"><div class="pdf-ops" id="pdf-ops"></div></div>
      </div>
      <p class="pdf-mucho" id="pdf-mucho" hidden></p></div>
      <h3 class="aj-grupo">${esc(T.textos)}</h3>${seg("textos", [["ambos", T.heEs], ["tr", T.soloEs], ["he", T.soloHe]])}
      <label class="pdf-chk pdf-exp" ${op.textos === "he" ? "hidden" : ""}><input type="checkbox" id="pdf-exp" ${op.exp ? "checked" : ""}><span>${esc(l3(TL.exp))}</span></label>
      <h3 class="aj-grupo">${esc(l3(TL.tit))}</h3><div class="tl-grilla tl-pdf" role="group">${TIPOS.map(([id, dib, n, dd]) => `<button type="button" class="tl" data-plec="${id}" aria-pressed="${id === tipoReal()}" ${op.textos !== "ambos" && (id === "columnas" || id === "repaso") ? "disabled" : ""}><span class="tl-dib">${window.Lectura.dibujo(dib)}</span><b>${esc(l3(n))}</b><small>${esc(l3(dd))}</small></button>`).join("")}</div>
      ${coms.length ? `<h3 class="aj-grupo">${esc(T.coment)}</h3><div class="pdf-coms">${coms.map((c) => `<label class="pdf-chk"><input type="checkbox" data-com="${esc(c.id)}" ${op.coment[c.id] ? "checked" : ""}><span>${esc(nom(c.titulo))}</span></label>`).join("")}</div>` : ""}
      <h3 class="aj-grupo">${esc(T.estilo)}</h3>${seg("estilo", [["byn", T.byn], ["color", T.color]])}
      <h3 class="aj-grupo">${esc(T.tam)}</h3>${seg("tam", [["a4", T.a4], ["a5", T.a5]])}
      <button class="btn pri pdf-crear" id="pdf-crear">${ICONO} ${esc(T.crear)}</button>
      <p class="pdf-estado" id="pdf-estado" role="status" aria-live="polite"></p>
    </div>`, () => {
      const $ = (s) => document.querySelector(s), d = $("#pdf-desde"), h = $("#pdf-hasta");
      d.value = iSec; h.value = Math.min(secs.length - 1, iSec + (secId ? 0 : 0));
      // Selector propio (el <select> nativo del iPhone se veía en blanco con listas largas)
      const nomSec = (i) => nom(secs[i].titulo) || secs[i].id;
      const pintarSel = () => document.querySelectorAll(".pdf-sel").forEach((b) => (b.firstElementChild.textContent = nomSec(+$("#" + b.dataset.para).value)));
      let para = null;
      const pintarOps = () => {
        const q = ($("#pdf-lq").value || "").trim().toLowerCase(), act = para ? +$("#" + para).value : -1;
        $("#pdf-ops").innerHTML = secs.map((x, i) => [i, nomSec(i)]).filter(([, t]) => !q || String(t).toLowerCase().includes(q))
          .map(([i, t]) => `<button type="button" data-op="${i}" aria-pressed="${i === act}">${esc(t)}</button>`).join("");
        const sel = $("#pdf-ops [aria-pressed=true]"); if (sel) sel.scrollIntoView({ block: "center" });
      };
      document.querySelectorAll(".pdf-sel").forEach((b) => (b.onclick = () => {
        const l = $("#pdf-lista"), abrir = l.hidden || para !== b.dataset.para;
        para = abrir ? b.dataset.para : null; l.hidden = !abrir;
        document.querySelectorAll(".pdf-sel").forEach((x) => x.classList.toggle("abierto", abrir && x === b));
        if (abrir) { $("#pdf-lq").value = ""; pintarOps(); }
      }));
      $("#pdf-lq").oninput = pintarOps;
      $("#pdf-ops").onclick = (e) => {
        const o = e.target.closest("[data-op]"); if (!o || !para) return;
        $("#" + para).value = o.dataset.op; para = null; $("#pdf-lista").hidden = true;
        document.querySelectorAll(".pdf-sel").forEach((x) => x.classList.remove("abierto"));
        pintarSel(); avisoTam();
      };
      pintarSel();
      let alc = secId ? "este" : "rango";
      const lista = () => alc === "este" ? [secs[iSec]] : alc === "todo" ? secs : secs.slice(Math.min(+d.value, +h.value), Math.max(+d.value, +h.value) + 1);
      const avisoTam = () => { const n = lista().length, m = $("#pdf-mucho"); m.hidden = n < 60; m.textContent = T.mucho(n); };
      document.querySelectorAll("#pdf-alc button").forEach((b) => (b.onclick = () => {
        alc = b.dataset.alc; document.querySelectorAll("#pdf-alc button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        $("#pdf-rango").hidden = alc !== "rango"; avisoTam();
      }));
      document.querySelectorAll(".pdf-hoja [data-textos], .pdf-hoja [data-estilo], .pdf-hoja [data-tam]").forEach((b) => (b.onclick = () => {
        const k = b.dataset.textos ? "textos" : b.dataset.estilo ? "estilo" : "tam";
        op[k] = b.dataset[k]; b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); guardarOp(); pintarTipos();
      }));
      const pintarTipos = () => {
        document.querySelectorAll(".pdf-hoja [data-plec]").forEach((b) => { b.disabled = op.textos !== "ambos" && /columnas|repaso/.test(b.dataset.plec); b.setAttribute("aria-pressed", b.dataset.plec === tipoReal()); });
        $(".pdf-exp").hidden = op.textos === "he";
      };
      document.querySelectorAll(".pdf-hoja [data-plec]").forEach((b) => (b.onclick = () => { op.lec = b.dataset.plec; guardarOp(); pintarTipos(); }));
      $("#pdf-exp").onchange = (e) => { op.exp = e.target.checked; guardarOp(); };
      document.querySelectorAll(".pdf-hoja [data-com]").forEach((c) => (c.onchange = () => { op.coment[c.dataset.com] = c.checked; guardarOp(); }));
      $("#pdf-crear").onclick = async () => {
        const b = $("#pdf-crear"), est = $("#pdf-estado"), elegidos = coms.filter((c) => op.coment[c.id]);
        // Sin internet sólo se puede si todo lo elegido ya está guardado en el teléfono
        if (!dir && window.Red.sin() && !(await todoGuardado(o, lista(), elegidos))) { window.Red.cartel("pdf"); return; }
        b.disabled = true;
        try {
          const secsSel = lista();
          const datos = dir ? [dir] : await cargarTodo(o, secsSel, coms.filter((c) => op.coment[c.id]), (n, tot) => (est.textContent = `${T.armando} ${n}/${tot}`));
          const partes = partir(datos);
          if (partes.length === 1) { J().cerrarHoja(); mostrar(o, htmlDe(o, datos, secsSel), secsSel); return; }
          hojaPartes(o, partes, secsSel, new Set());
        } catch (e) { est.textContent = T.error; b.disabled = false; window.Red.fallo("pdf"); }
      };
      avisoTam();
    });
  }

  /* ---------- Armado del libro ---------- */
  async function todoGuardado(o, secs, coms) {
    for (const s of secs) for (const x of [o].concat(coms.filter((c) => (c.secciones || []).some((y) => y.id === s.id)))) {
      const d = await X().idb.get("sec:" + x.id + "/" + s.id).catch(() => null);
      if (!d || !d.segmentos || !d.segmentos.length) return false;
    }
    return true;
  }
  async function cargar(obraId, secId) {
    try { const d = await X().cargarSeccion(obraId, secId); return (d && d.segmentos) || []; } catch (e) { return null; }
  }
  // Tope por PDF: más o menos 250 páginas A4. Más que eso, Safari en el iPhone se cuelga al imprimir.
  const TOPE_LETRAS = +(localStorage.getItem("jabruta.pdfTope") || 650000);
  const letrasDe = (d) => [d.base].concat(d.cs.map((x) => x[1])).reduce((n, segs) => n + segs.reduce((m, g) => m + heb(g).length + tr(g).length + exp(g).length + (g.exP ? g.exP.join("").length : 0), 0), 0) * (LARGO[tipoReal()] || 1);
  function partir(datos, tope = TOPE_LETRAS) {
    const partes = []; let act = [], n = 0;
    datos.forEach((d) => { const l = letrasDe(d); if (act.length && n + l > tope) { partes.push(act); act = []; n = 0; } act.push(d); n += l; });
    if (act.length) partes.push(act);
    return partes;
  }
  async function armar(o, secs, coms, progreso) {
    const datos = await cargarTodo(o, secs, coms, progreso);
    return htmlDe(o, datos, secs);
  }
  async function cargarTodo(o, secs, coms, progreso) {
    let hechas = 0; const datos = new Array(secs.length);
    // de a 4 por vez: rápido sin saturar la conexión
    let i = 0;
    await Promise.all(Array.from({ length: Math.min(4, secs.length) }, async () => {
      while (i < secs.length) {
        const k = i++, s = secs[k];
        const base = await cargar(o.id, s.id);
        if (base === null) throw new Error("carga");
        const cs = [];
        for (const c of coms) { if ((c.secciones || []).some((x) => x.id === s.id)) { const sc = await cargar(c.id, s.id); if (sc && sc.length) cs.push([c, sc]); } }
        datos[k] = { s, base, cs }; progreso(++hechas, secs.length);
      }
    }));
    return datos;
  }
  function htmlDe(o, datos, secsTodas, etiquetaParte) {
    const { esc, nom } = J(), T = L(), lado = op.textos;
    const secs = datos.map((d) => d.s);
    const hoy = new Date().toLocaleDateString(X().prefs.idiomaApp === "en" ? "en-GB" : "es-AR", { day: "numeric", month: "long", year: "numeric" });
    const p = X().partesTitulo(o), autor = o.autor && nom(o.autor);
    const rango = secs.length === (o.secciones || []).length ? "" : secs.length === 1 ? nom(secs[0].titulo) : `${nom(secs[0].titulo)} – ${nom(secs[secs.length - 1].titulo)}`;
    const tapa = `<section class="pp-tapa">
      <img class="pp-logo" src="assets/logo.png" alt="Jabruta">
      <div class="pp-tapa-orn"></div>
      <h1 class="pp-tapa-he" lang="he" dir="rtl">${esc(p.a)}${p.b ? `<small>${esc(p.b)}</small>` : ""}</h1>
      <h2 class="pp-tapa-es">${esc(nom(o.titulo))}</h2>
      ${autor ? `<p class="pp-tapa-autor">${esc(autor)}</p>` : ""}
      ${etiquetaParte ? `<p class="pp-tapa-rango"><b>${esc(etiquetaParte)}</b></p>` : ""}
      ${rango ? `<p class="pp-tapa-rango">${esc(rango)}</p>` : ""}
      <div class="pp-tapa-orn"></div>
      <p class="pp-tapa-pie">jabruta.com · ${esc(hoy)}</p>
      ${lado !== "he" ? `<p class="pp-tapa-aviso">${esc(T.aviso)}</p>` : ""}
      <p class="pp-tapa-aviso pp-tapa-der">© ${new Date().getFullYear()} Jabruta. ${esc(X().txDerechos())}</p>
    </section>`;
    const tituloSec = (s) => { const tt = s.titulo || {}; return { he: tt.he || "", es: tt[lenguaTr()] || tt.es || tt.en || "" }; };
    const cuerpo = datos.map(({ s, base, cs }, n) => {
      const tt = tituloSec(s), segs = base.filter((g) => heb(g) || tr(g));
      return `<section class="pp-sec">
        <header class="pp-run"><span>${esc(nom(o.titulo))}</span><img src="assets/logo-h.png" alt=""><span lang="he" dir="rtl">${esc(p.a)}</span></header>
        <div class="pp-cab">
          ${tt.he ? `<h2 class="pp-cab-he" lang="he" dir="rtl">${esc(tt.he)}</h2>` : ""}
          ${tt.es && tt.es !== tt.he ? `<p class="pp-cab-es">${esc(tt.es)}</p>` : ""}
          <p class="pp-cab-n">${esc(T.contiene(segs.length))}</p>
          <div class="pp-orn"><i></i></div>
        </div>
        ${textoSec(segs, lado)}
        ${cs.length ? `<div class="pp-coms pp-coms-${Math.min(cs.length, 2)}">${cs.map(([c, sc]) => `<div class="pp-com">
          <h3 lang="he" dir="rtl"><span>${esc((c.titulo && c.titulo.he) || nom(c.titulo))}</span></h3>
          ${sc.map((g) => { const h = heb(g), e = tr(g); return `<div class="pp-com-it">
            ${lado !== "tr" && h ? `<p class="pp-com-he" lang="he" dir="rtl">${g.num ? `<b>${esc(g.num)}</b> ` : ""}${esc(h)}</p>` : ""}
            ${lado !== "he" && e ? `<p class="pp-com-es">${g.num && lado === "tr" ? `<b>${esc(g.num)}</b> ` : ""}${esc(e)}</p>` : ""}</div>`; }).join("")}
        </div>`).join("")}</div>` : ""}
      </section>`;
    }).join("");
    return tapa + cuerpo;
  }

  // El texto de un capítulo, según el tipo de lectura elegido
  function textoSec(segs, lado) {
    const { esc } = J(), tp = tipoReal(), SEP = '<div class="pp-sep"></div>';
    const num = (g) => (g.num ? `<span class="pp-num" lang="he">${esc(g.num)}</span>` : "");
    const he = (h) => `<p class="pp-he" lang="he" dir="rtl">${conGlosas(esc(h))}</p>`, es = (e) => `<p class="pp-es">${conGlosas(esc(e))}</p>`;
    const ex = (g) => { if (g.exP) return g.exP.map((x, k) => `<p class="pp-ex" ${g.exL === "he" ? 'lang="he" dir="rtl"' : 'dir="ltr"'}>${k ? "" : `<b>${esc(g.exL === "he" ? "ביאור" : "Explicación")}.</b> `}${esc(x)}</p>`).join(""); const x = exp(g); return x ? `<p class="pp-ex"><b>${esc(l3(TL.expl))}.</b> ${esc(x)}</p>` : ""; };
    if (tp === "corrido") {
      const junto = (f, cls, at) => { const t = segs.filter(f).map((g) => `${g.num && cls === "pp-he" ? `<b class="pp-n2">${esc(g.num)}</b> ` : ""}${conGlosas(esc(f(g)))}`).join(" "); return t ? `<p class="${cls} pp-seguido" ${at}>${t}</p>` : ""; };
      const H = lado !== "tr" ? junto(heb, "pp-he", 'lang="he" dir="rtl"') : "", E = lado !== "he" ? junto(tr, "pp-es", "") : "";
      const X2 = segs.map((g) => { const x = exp(g); return x ? `<p class="pp-ex">${g.num ? `<b>${esc(g.num)}</b> ` : ""}${esc(x)}</p>` : ""; }).join("");
      return H + (H && E ? SEP : "") + E + (X2 ? `<h3 class="pp-tit">${esc(l3(TL.expl))}</h3>${X2}` : "");
    }
    if (tp === "repaso") return segs.map((g) => (heb(g) ? `<article class="pp-seif">${num(g)}${he(heb(g))}</article>` : "")).join(SEP)
      + `<h3 class="pp-tit pp-tit-hoja">${esc(l3(TL.trad))}</h3>` + segs.map((g) => (tr(g) || exp(g) ? `<article class="pp-seif pp-resp">${tr(g) ? `<p class="pp-es">${g.num ? `<b class="pp-n2">${esc(g.num)}</b> ` : ""}${conGlosas(esc(tr(g)))}</p>` : ""}${ex(g)}</article>` : "")).join("");
    const ren = tp === "notas" ? `<div class="pp-ren">${"<i></i>".repeat(4)}</div>` : "";
    return segs.map((g, k) => {
      const h = lado !== "tr" ? heb(g) : "", e = lado !== "he" ? tr(g) : "";
      return `<article class="pp-seif">${tp === "columnas" && h && e ? "" : num(g)}${tp === "columnas" && h && e ? `<div class="pp-dos">${es(e)}${he(h).replace(">", `>${g.num ? `<b class="pp-n2">${esc(g.num)}</b> ` : ""}`)}</div>` : (h ? he(h) : "") + (e ? es(e) : "")}${ex(g)}${ren}</article>${k < segs.length - 1 ? SEP : ""}`;
    }).join("");
  }

  // Libro dividido en partes: un botón por PDF, con el rango de cada uno
  function hojaPartes(o, partes, secsTodas, hechas) {
    const { esc, nom, abrirHoja } = J(), T = L(), N = partes.length;
    const rangoDe = (p) => { const a = nom(p[0].s.titulo), b = nom(p[p.length - 1].s.titulo); return a === b ? a : `${a} – ${b}`; };
    abrirHoja(`<div class="pdf-hoja"><div class="aj-cab"><span class="aj-cab-ic">${ICONO}</span><h2>${esc(T.partesTit(N))}</h2></div>
      <p class="pdf-libro"><b>${esc(nom(o.titulo))}</b></p><p class="pdf-mucho">${esc(T.partesNota)}</p>
      <div class="pdf-partes">${partes.map((p, i) => `<button class="pdf-parte ${hechas.has(i) ? "hecha" : ""}" data-parte="${i}"><b>${esc(T.parte(i + 1, N))}</b><small>${esc(rangoDe(p))}</small>${hechas.has(i) ? `<em>✓ ${esc(T.hecha)}</em>` : ""}</button>`).join("")}</div></div>`, () => {
      document.querySelectorAll("[data-parte]").forEach((b) => (b.onclick = () => {
        const i = +b.dataset.parte, p = partes[i];
        J().cerrarHoja();
        mostrar(o, htmlDe(o, p, secsTodas, T.parte(i + 1, N)), p.map((d) => d.s), { sufijo: ` - ${T.parte(i + 1, N)}`, alCerrar: () => { hechas.add(i); hojaPartes(o, partes, secsTodas, hechas); } });
      }));
    });
  }

  /* ---------- Vista previa y guardado ---------- */
  function mostrar(o, html, secs, extra) {
    extra = extra || {};
    const { esc, nom } = J(), T = L();
    cerrarVista();
    const v = document.createElement("div");
    v.id = "pdf-vista"; v.className = `pp pp-${op.estilo} pp-${op.tam} pp-l-${tipoReal()}`;
    v.innerHTML = `<div class="pdf-barra"><button class="btn" id="pdf-x">${esc(T.cerrar)}</button><span>${esc(T.ayuda)}</span><button class="btn pri" id="pdf-ok">${ICONO} ${esc(T.guardar)}</button></div>
      <div class="pp-papel">${html}</div>`;
    document.body.appendChild(v);
    document.body.classList.add("pdf-on");
    // Tamaño de hoja para la impresión
    const st = document.createElement("style"); st.id = "pdf-page";
    st.textContent = `@page { size: ${op.tam === "a5" ? "A5" : "A4"}; margin: ${op.tam === "a5" ? "13mm 12mm 15mm" : "17mm 16mm 19mm"}; @bottom-center { content: counter(page); font: 10pt "Frank Ruhl Libre", serif; color: #555; } @bottom-left { content: "jabruta.com"; font: 8pt sans-serif; color: #888; } }`;
    document.head.appendChild(st);
    const tituloAntes = document.title;
    const nombre = `Jabruta - ${nom(o.titulo)}${extra.sufijo != null ? extra.sufijo : (secs.length === 1 ? " - " + nom(secs[0].titulo) : "")}`.replace(/[\\/:*?"<>|]/g, "");
    document.getElementById("pdf-x").onclick = () => { cerrarVista(); document.title = tituloAntes; if (extra.alCerrar) extra.alCerrar(); };
    // En iPhone (sobre todo con la app instalada) window.print() no hace nada: ahí se arma el PDF de verdad
    // con jsPDF, hoja por hoja, y después se comparte o se guarda en Archivos.
    document.getElementById("pdf-ok").onclick = () => {
      if (esIOS()) return armarPDF(v, nombre);
      document.title = nombre; // el nombre del archivo al guardar
      window.print();
      setTimeout(() => (document.title = tituloAntes), 1500);
    };
    window.scrollTo(0, 0);
    if (esIOS()) armarPDF(v, nombre); // se arma solo: queda un único botón, «Compartir / guardar»
  }

  /* ---------- PDF armado en el teléfono (iPhone / iPad) ---------- */
  const esIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const cargarJs = (src) => new Promise((ok, mal) => { if (document.querySelector(`script[src="${src}"]`)) return ok(); const sc = document.createElement("script"); sc.src = src; sc.onload = ok; sc.onerror = mal; document.head.appendChild(sc); });
  const TXA = { es: { arma: "Armando PDF…", hojas: (a, b) => `Armando PDF… hoja ${a} de ${b}`, listo: "Compartir / guardar PDF", error: "No se pudo armar el PDF. Probá con menos secciones." },
    en: { arma: "Building PDF…", hojas: (a, b) => `Building PDF… page ${a} of ${b}`, listo: "Share / save PDF", error: "Couldn't build the PDF. Try fewer sections." },
    he: { arma: "מכין PDF…", hojas: (a, b) => `מכין PDF… עמוד ${a} מתוך ${b}`, listo: "שיתוף / שמירת PDF", error: "לא ניתן ליצור את ה-PDF. נסו פחות פרקים." } };
  // El iPhone dibuja en el canvas las palabras con ךְ o ךָ (דרך, צריך) corridas para arriba. Se mide cuánto las corre
  // (en los demás navegadores da 0) y se las baja esa misma medida.
  function arreglarJafFinal() {
    const P = CanvasRenderingContext2D.prototype; if (P.__jaf) return; P.__jaf = 1;
    const pie = (w) => {
      const c = document.createElement("canvas"); c.width = 160; c.height = 200; const x = c.getContext("2d", { willReadFrequently: true });
      x.font = '400 80px "Frank Ruhl Libre", serif'; x.direction = "rtl"; x.textAlign = "left"; x.fillText(w, 30, 110);
      const d = x.getImageData(0, 0, 160, 200).data; for (let i = d.length - 1; i > 0; i -= 4) if (d[i] > 90) return Math.floor(i / 640); return 0;
    };
    const corre = (pie("ך") - pie("ך\u05B0")) / 80; if (!(corre > 0.03 && corre < 0.5)) return;
    const orig = P.fillText;
    P.fillText = function (t, x, y, m) {
      if (/ך[\u05B0\u05B8]/.test(t)) y += corre * (parseFloat((/([\d.]+)px/.exec(this.font) || [])[1]) || 0);
      return m === undefined ? orig.call(this, t, x, y) : orig.call(this, t, x, y, m);
    };
  }
  async function armarPDF(v, nombre) {
    const T = TXA[(X().prefs && X().prefs.idiomaApp) || "es"] || TXA.es, b = v.querySelector("#pdf-ok");
    if (b.dataset.listo) return;
    b.disabled = true; b.textContent = T.arma;
    try {
      await Promise.all([cargarJs("js/vendor/jspdf.umd.min.js"), cargarJs("js/vendor/html2canvas.min.js")]);
      if (document.fonts && document.fonts.ready) {
        // Que las letras estén cargadas antes de dibujar (si no, la primera tanda sale con otra letra y corrida)
        try { await Promise.all(['700 19px "Frank Ruhl Libre"', '400 21px "Frank Ruhl Libre"', '400 15px "Newsreader"', 'italic 400 15px "Newsreader"', '600 10px "Instrument Sans"'].map((f) => document.fonts.load(f, "אבג abc"))); } catch (e) { /* sigue */ }
        await document.fonts.ready;
      }
      // html2canvas falla con degradés de elementos de tamaño 0 (los adornos): se ignoran esos cortes
      if (!CanvasGradient.prototype.__jbr) { const o = CanvasGradient.prototype.addColorStop; CanvasGradient.prototype.addColorStop = function (p, c) { if (isFinite(p)) o.call(this, Math.min(1, Math.max(0, p)), c); }; CanvasGradient.prototype.__jbr = 1; }
      arreglarJafFinal();
      const a5 = op.tam === "a5", W = a5 ? 559 : 794, H = a5 ? 794 : 1123;
      const M = a5 ? { t: 49, s: 45, b: 57 } : { t: 64, s: 60, b: 72 }, CH = H - M.t - M.b;
      const papel = v.querySelector(".pp-papel");
      const arma = document.createElement("div");
      arma.className = v.className; arma.removeAttribute("id");
      arma.style.cssText = "position:absolute;left:0;top:0;z-index:-5;pointer-events:none;width:" + W + "px;";
      v.appendChild(arma);
      const paginas = [];
      let cur = null;
      const nueva = () => {
        const pg = document.createElement("div"); pg.className = "pp-papel pp-pag";
        pg.style.cssText = `width:${W}px;height:${H}px;padding:${M.t}px ${M.s}px ${M.b}px;margin:0;box-shadow:none;overflow:hidden;box-sizing:border-box;`;
        const c = document.createElement("div"); c.style.cssText = "height:" + CH + "px;padding-top:6px;box-sizing:border-box"; pg.appendChild(c);
        arma.appendChild(pg); paginas.push({ pg, c, largo: false }); cur = paginas[paginas.length - 1];
      };
      const entra = () => cur.c.scrollHeight <= CH + 1;
      // Parte un párrafo por palabras: deja en esta hoja lo que entra y devuelve el resto
      const partirP = (p) => {
        const pal = p.textContent.split(/\s+/).filter(Boolean), hueco = p.cloneNode(false);
        p.replaceWith(hueco);
        let lo = 0, hi = pal.length;
        while (lo < hi) { const m = Math.ceil((lo + hi) / 2); hueco.textContent = pal.slice(0, m).join(" "); if (entra()) lo = m; else hi = m - 1; }
        if (!lo) { hueco.remove(); return pal.join(" "); }
        hueco.textContent = pal.slice(0, lo).join(" ");
        return pal.slice(lo).join(" ");
      };
      const PARTIBLE = /\b(pp-seif|pp-coms|pp-com|pp-com-it)\b/;
      // Pone un bloque en la hoja actual; si no entra, lo reparte entre hojas sin dejar huecos grandes
      const poner = (bloque, padre) => {
        if (!cur) nueva();
        const dest = () => padre ? padre() : cur.c;
        const n = bloque.cloneNode(true); dest().appendChild(n);
        if (entra()) return;
        n.remove();
        if (/\bpp-sep\b/.test(bloque.className || "")) return; // un adorno no abre hoja nueva
        // Dos columnas: si entra en una hoja nueva, pasa entero; si es más largo que una hoja, va uno abajo del otro
        if (/\bpp-seif\b/.test(bloque.className || "") && bloque.querySelector(".pp-dos")) {
          nueva(); const m2 = bloque.cloneNode(true); dest().appendChild(m2);
          if (entra()) return;
          m2.remove(); const plano = bloque.cloneNode(true), dos = plano.querySelector(".pp-dos"); dos.replaceWith(...[...dos.children].reverse());
          bloque = plano;
        }
        const libre = CH - cur.c.scrollHeight;
        // Si es chico, mejor pasarlo entero a la hoja siguiente
        if (!PARTIBLE.test(bloque.className || "") && bloque.tagName !== "P") {
          if (cur.c.childElementCount) nueva();
          (padre ? padre() : cur.c).appendChild(bloque.cloneNode(true));
          if (!entra()) { cur.largo = true; cur.pg.style.height = "auto"; cur.c.style.height = "auto"; nueva(); }
          return;
        }
        if (bloque.tagName === "P") {
          let p = bloque.cloneNode(true); dest().appendChild(p);
          if (libre < 60 && cur.c.childElementCount > 1) { p.remove(); nueva(); dest().appendChild(p); if (entra()) return; }
          let resto = partirP(p);
          while (resto) {
            nueva(); const q = bloque.cloneNode(false); q.textContent = resto; dest().appendChild(q);
            if (entra()) return;
            resto = partirP(q);
            if (resto && !cur.c.textContent.trim()) { q.textContent = resto; resto = ""; }
          }
          return;
        }
        // Bloque con partes (un seif, los comentarios): caparazón vacío y las partes una por una
        let caja = null;
        const nuevaCaja = (cont) => { caja = bloque.cloneNode(false); if (cont) caja.classList.add("pp-sigue"); (padre ? padre() : cur.c).appendChild(caja); return caja; };
        if (libre < 70 && cur.c.childElementCount) nueva();
        nuevaCaja(false);
        let hoja = cur;
        [...bloque.children].forEach((h) => {
          if (cur !== hoja) { nuevaCaja(true); hoja = cur; }
          if (h.classList.contains("pp-num")) { caja.appendChild(h.cloneNode(true)); return; }
          poner(h, () => { if (cur !== hoja) { nuevaCaja(true); hoja = cur; } return caja; });
        });
        if (caja && !caja.childElementCount) caja.remove();
      };
      [...papel.children].forEach((el) => {
        if (el.classList.contains("pp-tapa")) { nueva(); const t = el.cloneNode(true); t.style.minHeight = CH + "px"; cur.c.appendChild(t); cur = null; return; }
        if (el.classList.contains("pp-sec")) {
          // Cada siman empieza en hoja nueva sólo si en la actual queda poco lugar
          if (!cur || CH - cur.c.scrollHeight < CH * 0.35) nueva();
          else { const sep = document.createElement("div"); sep.style.height = "26px"; cur.c.appendChild(sep); }
          [...el.children].forEach((h) => { if (h.classList.contains("pp-tit-hoja") && cur.c.childElementCount) nueva(); if (!h.classList.contains("pp-run")) poner(h); });
          return;
        }
        poner(el);
      });
      // Saca hojas vacías que pudieron quedar al final de una sección
      for (let i = paginas.length - 1; i >= 0; i--) if (!paginas[i].c.childElementCount) { paginas[i].pg.remove(); paginas.splice(i, 1); }
      const { jsPDF } = window.jspdf, mmW = a5 ? 148 : 210, mmH = a5 ? 210 : 297, k = mmW / W;
      const pdf = new jsPDF({ unit: "mm", format: a5 ? "a5" : "a4", compress: true });
      let hoja = 0;
      // Más rápido: se dibujan varias hojas juntas en una sola pasada (y sin copiar el resto de la app)
      const fondo = getComputedStyle(paginas[0] ? paginas[0].pg : arma).backgroundColor || "#fff", ESC = 1.4;
      const ignorar = (el) => el === papel || (el.parentElement === document.body && !el.contains(arma)) || (el.parentElement === v && el !== arma && !el.classList.contains("pdf-barra"));
      const agregar = (img) => {
        if (hoja++) pdf.addPage();
        pdf.addImage(img.toDataURL("image/jpeg", 0.8), "JPEG", 0, 0, mmW, mmH, undefined, "FAST");
        if (hoja > 1) { pdf.setFontSize(7.5); pdf.setTextColor(140); pdf.text("jabruta.com", M.s * k, mmH - (M.b * k) / 2, { align: "left" }); pdf.setFontSize(9); pdf.setTextColor(110); pdf.text(String(hoja), mmW / 2, mmH - (M.b * k) / 2, { align: "center" }); }
      };
      const LOTE = 5;
      for (let i = 0; i < paginas.length; i += LOTE) {
        const grupo = paginas.slice(i, i + LOTE);
        b.textContent = T.hojas(Math.min(i + LOTE, paginas.length), paginas.length);
        await new Promise((r) => setTimeout(r, 0));
        const lote = document.createElement("div"); lote.style.cssText = "width:" + W + "px";
        arma.appendChild(lote); grupo.forEach((x) => lote.appendChild(x.pg));
        let posNum = [];
        const cv = await window.html2canvas(lote, { scale: ESC, backgroundColor: fondo, useCORS: true, logging: false, ignoreElements: ignorar,
          // Dónde quedó cada número en la copia que se dibuja (puede correrse unos píxeles respecto de la original)
          onclone: (doc, el) => { posNum = [...el.querySelectorAll(".pp-pag")].map((q) => { const o = q.getBoundingClientRect(); return [...q.querySelectorAll(".pp-num")].map((e) => { const r = e.getBoundingClientRect(); return { left: r.left - o.left, top: r.top - o.top, width: r.width, height: r.height }; }); }); } });
        const esc = cv.width / lote.offsetWidth;
        for (const { pg, largo } of grupo) {
          const y0 = pg.offsetTop - lote.offsetTop;
          const trozos = largo ? Math.ceil((pg.offsetHeight - M.t - M.b) / CH) : 1;
          for (let t = 0; t < trozos; t++) {
            const c2 = document.createElement("canvas"); c2.width = Math.round(W * esc); c2.height = Math.round(H * esc);
            const x = c2.getContext("2d"); x.fillStyle = fondo; x.fillRect(0, 0, c2.width, c2.height);
            if (largo) x.drawImage(cv, 0, Math.round((y0 + M.t + t * CH) * esc), c2.width, Math.round(CH * esc), 0, Math.round(M.t * esc), c2.width, Math.round(CH * esc));
            else x.drawImage(cv, 0, Math.round(y0 * esc), c2.width, c2.height, 0, 0, c2.width, c2.height);
            // Los números de los seifim se dibujan aparte, bien centrados en su círculo (html2canvas los corría para arriba)
            const pos = posNum[[...lote.querySelectorAll(".pp-pag")].indexOf(pg)] || [], corr = largo ? M.t + t * CH - M.t : 0;
            pg.querySelectorAll(".pp-num").forEach((nn, iN) => {
              const r = pos[iN], cs = getComputedStyle(nn), tx = nn.textContent.trim(); if (!tx || !r || !r.width) return;
              const cx = (r.left + r.width / 2) * esc, cy = (r.top + r.height / 2 - corr) * esc;
              if (cy < 0 || cy > c2.height) return;
              const bc = cs.borderTopColor || "";
              x.save(); x.font = `700 ${parseFloat(cs.fontSize) * esc}px "Frank Ruhl Libre", serif`;
              x.fillStyle = bc && !/rgba\(\s*0,\s*0,\s*0,\s*0\s*\)|transparent/.test(bc) ? bc : "#222";
              x.textAlign = "center"; x.textBaseline = "alphabetic";
              const m = x.measureText(tx);
              x.fillText(tx, cx, cy + ((m.actualBoundingBoxAscent || 0) - (m.actualBoundingBoxDescent || 0)) / 2);
              x.restore();
            });
            agregar(c2); c2.width = 0;
          }
        }
        cv.width = 0; lote.remove();
      }
      arma.remove();
      const blob = pdf.output("blob"), archivo = new File([blob], nombre + ".pdf", { type: "application/pdf" });
      b.disabled = false; b.dataset.listo = "1"; b.textContent = T.listo;
      b.onclick = async () => {
        try { if (navigator.canShare && navigator.canShare({ files: [archivo] })) { await navigator.share({ files: [archivo], title: nombre }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
        const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = nombre + ".pdf"; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(u), 60000);
      };
    } catch (e) {
      console.warn("armarPDF", e);
      const arma = v.querySelector(".pp:not(#pdf-vista)"); if (arma) arma.remove();
      b.disabled = false; b.textContent = T.error;
    }
  }
  function cerrarVista() {
    const v = document.getElementById("pdf-vista"); if (v) v.remove();
    const st = document.getElementById("pdf-page"); if (st) st.remove();
    document.body.classList.remove("pdf-on");
  }
  addEventListener("hashchange", cerrarVista);

  const ICONO = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 11v6m-3-3 3 3 3-3"/></svg>`;
  const boton = (obraId, secId, clase) => `<button type="button" class="btn ${clase || ""} pdf-btn" data-pdf="${obraId}" ${secId ? `data-pdf-sec="${secId}"` : ""}>${ICONO} ${J().esc(L().pdf)}</button>`;
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pdf]"); if (!b) return;
    e.preventDefault(); abrir(b.dataset.pdf, b.dataset.pdfSec || null);
  });
  // Un PDF con los textos ya elegidos (Smijá): datos = [{ s: {titulo}, base: [párrafos], cs: [] }]
  function directo(o, datos, ops) {
    Object.assign(op, { estilo: "color", tam: "a4", lec: "clasico", exp: false }, ops);
    const secs = datos.map((d) => d.s), partes = partir(datos, 200000);
    if (partes.length > 1) return hojaPartes(o, partes, secs, new Set());
    J().cerrarHoja(); mostrar(o, htmlDe(o, datos, secs), secs, { sufijo: "" });
  }
  window.PDF = { abrir, boton, directo };
})();
