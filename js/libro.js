// Jabruta · lector tipo libro: dos páginas, índice, herramientas, comentaristas, diccionario y apertura.
// Se apoya en el lector de app.js (mismos textos, capas, voz, notas y favoritos): acá sólo cambia cómo se presenta.
window.LibroInit = function (J) {
  "use strict";
  const X = J.x, { esc, nom, t, gem, I, aviso, abrirHoja, cerrarHoja } = J;
  const { lec, prefs, datos, alm } = X;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const sv = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    libro: sv('<path d="M12 6.5C10 5 7.5 4.5 4.5 4.5v13c3 0 5.5.5 7.5 2 2-1.5 4.5-2 7.5-2v-13c-3 0-5.5.5-7.5 2zM12 6.5v13"/>'),
    rollo: sv('<path d="M6.5 4h11v16h-11zM9.5 8h5M9.5 12h5M9.5 16h3"/>'),
    indice: sv('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'),
    foco: sv('<path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4"/>'),
    dic: sv('<path d="M5 5.5A1.5 1.5 0 0 1 6.5 4H19v13H6.5A1.5 1.5 0 0 0 5 18.5zM5 18.5A1.5 1.5 0 0 0 6.5 20H19M9 8h6M9 11.5h4"/>'),
    enlace: sv('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    cinta: sv('<path d="M7 3.5h10v17l-5-4-5 4z"/>'),
    lapiz: sv('<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>'),
    cal: sv('<path d="M5 6h14v14H5zM5 10h14M9 3.5v4M15 3.5v4"/>'),
    ir: sv('<path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/>')
  };

  /* ---------- Textos de esta parte ---------- */
  const TX = {
    es: {
      comoda: "Lectura cómoda", modoLibro: "Modo libro", indice: "Índice", herr: "Herramientas", indiceHerr: "Índice y herramientas",
      irA: "Ir a… (45b, 3:12, 87)", ir: "Ir", perek: "Perek", vista: "Vista", fondo: "Fondo", letra: "Letra",
      papeles: { crema: "Crema", blanco: "Blanco", sepia: "Sepia", piedra: "Gris", noche: "Oscuro" },
      edicion: "Edición", textoHeb: "Texto hebreo", conNikud: "Con nikud", sinNikud: "Sin nikud", tradEn: "Traducción en", mostrar: "Mostrar", lecturaPor: "Lectura",
      unaFuente: "Hay una edición del texto por libro. Acá elegís cómo verla.",
      coment: "Comentaristas", ninguno: "Ninguno", sinComent: "Esta sección no tiene comentaristas cargados.", comentAyuda: "Uno a la vez. Tocá la letra dorada junto al texto para leerlo.",
      audio: "Audio", oirPag: "Escuchar desde acá", estudio: "Tu estudio", progreso: (a, b) => `${a} de ${b} secciones estudiadas`,
      ponerMarc: "Poner marcador acá", quitarMarc: "Quitar el marcador", marcadores: "Marcadores", resaltados: "Resaltados", resaltar: "Resaltar", quitarRes: "Quitar resaltado",
      calendario: "Calendario", estudioDiario: "Estudio diario: Jitas y Rambam", foco: "Modo concentración", salirFoco: "Salir de concentración",
      dic: "Diccionario", dicAyuda: "Seleccioná una palabra hebrea del texto para ver su significado.", dicFuente: "", dicNada: "No encontré esta palabra en el diccionario.",
      dicOffline: "No pude consultar el diccionario. Revisá la conexión.", dicIngles: "Las definiciones del diccionario están en inglés.", enPasaje: "En este pasaje", buscando: "Buscando…",
      refs: "Referencias cruzadas", refsAcc: "Referencias", buscandoRefs: "Buscando referencias…", sinRefs: "No hay referencias para este pasaje.", refsOffline: "No pude cargar las referencias. Revisá la conexión.",
      masRefs: "y {n} fuentes más que todavía no están en Jabruta", comentSobre: "Comentaristas sobre este pasaje", textoBase: "Ir al texto que comenta",
      volver: "Volver al texto", sobre: "sobre", abrirCompleto: "Abrir {n} completo", cargando: "Cargando…", sinComentSeg: "No pude cargar este comentario.",
      generar: "Generar traducción automática", generando: "Generando…", auto: "Traducción automática · sin revisar", descartar: "Descartar", faltaClave: "Falta configurar la clave de traducción (Panel → Traducir).",
      sinPermiso: "Sólo un administrador puede generar traducciones.", errGen: "No pude generar la traducción.", guardada: "Traducción guardada",
      pagAnt: "Página anterior", pagSig: "Página siguiente", empezar: "Empezar a estudiar", toc: "Contenido", estados: ["Estudiado", "Donde quedaste", "Pendiente"],
      masAjustes: "Más ajustes", buscarTodo: "Buscar en toda la biblioteca", lectura: "Lectura", libroOp: "Libro", comodaOp: "Cómoda", marcPuesto: "Marcador puesto", marcQuitado: "Marcador quitado",
      nada: "Todavía no hay nada acá.", misFav: "Guardados", sinSel: "Seleccioná texto para resaltarlo."
    },
    en: {
      comoda: "Comfortable reading", modoLibro: "Book mode", indice: "Contents", herr: "Tools", indiceHerr: "Contents and tools",
      irA: "Go to… (45b, 3:12, 87)", ir: "Go", perek: "Chapter", vista: "View", fondo: "Background", letra: "Text size",
      papeles: { crema: "Cream", blanco: "White", sepia: "Sepia", piedra: "Gray", noche: "Dark" },
      edicion: "Edition", textoHeb: "Hebrew text", conNikud: "With nikud", sinNikud: "Without nikud", tradEn: "Translation in", mostrar: "Show", lecturaPor: "Reading",
      unaFuente: "There is one edition of the text per book. Choose here how to view it.",
      coment: "Commentators", ninguno: "None", sinComent: "No commentators are loaded for this section.", comentAyuda: "One at a time. Tap the gold letter next to the text to read it.",
      audio: "Audio", oirPag: "Listen from here", estudio: "Your study", progreso: (a, b) => `${a} of ${b} sections studied`,
      ponerMarc: "Place a bookmark here", quitarMarc: "Remove the bookmark", marcadores: "Bookmarks", resaltados: "Highlights", resaltar: "Highlight", quitarRes: "Remove highlight",
      calendario: "Calendar", estudioDiario: "Daily study: Chitas and Rambam", foco: "Focus mode", salirFoco: "Exit focus mode",
      dic: "Dictionary", dicAyuda: "Select a Hebrew word in the text to see its meaning.", dicFuente: "", dicNada: "This word was not found in the dictionary.",
      dicOffline: "The dictionary could not be reached. Check your connection.", dicIngles: "", enPasaje: "In this passage", buscando: "Searching…",
      refs: "Cross-references", refsAcc: "References", buscandoRefs: "Looking for references…", sinRefs: "No references for this passage.", refsOffline: "References could not be loaded. Check your connection.",
      masRefs: "and {n} more sources not yet in Jabruta", comentSobre: "Commentators on this passage", textoBase: "Go to the text it comments on",
      volver: "Back to the text", sobre: "on", abrirCompleto: "Open all of {n}", cargando: "Loading…", sinComentSeg: "This commentary could not be loaded.",
      generar: "Generate automatic translation", generando: "Generating…", auto: "Automatic translation · not reviewed", descartar: "Discard", faltaClave: "The translation key is not set up (Panel → Translate).",
      sinPermiso: "Only an administrator can generate translations.", errGen: "The translation could not be generated.", guardada: "Translation saved",
      pagAnt: "Previous page", pagSig: "Next page", empezar: "Start studying", toc: "Contents", estados: ["Studied", "Where you left off", "To do"],
      masAjustes: "More settings", buscarTodo: "Search the whole library", lectura: "Reading", libroOp: "Book", comodaOp: "Comfortable", marcPuesto: "Bookmark placed", marcQuitado: "Bookmark removed",
      nada: "Nothing here yet.", misFav: "Saved", sinSel: "Select text to highlight it."
    },
    he: {
      comoda: "קריאה נוחה", modoLibro: "מצב ספר", indice: "תוכן", herr: "כלים", indiceHerr: "תוכן וכלים",
      irA: "מעבר לדף, לפרק או לסימן…", ir: "עבור", perek: "פרק", vista: "תצוגה", fondo: "רקע", letra: "גודל אות",
      papeles: { crema: "שמנת", blanco: "לבן", sepia: "ספיה", piedra: "אפור", noche: "כהה" },
      edicion: "מהדורה", textoHeb: "הטקסט", conNikud: "מנוקד", sinNikud: "בלי ניקוד", tradEn: "תרגום ב־", mostrar: "הצגה", lecturaPor: "קריאה",
      unaFuente: "לכל ספר מהדורה אחת. כאן בוחרים איך להציג אותה.",
      coment: "מפרשים", ninguno: "ללא", sinComent: "אין מפרשים לקטע זה.", comentAyuda: "אחד בכל פעם. לחצו על האות הזהובה שליד הטקסט כדי לקרוא.",
      audio: "שמע", oirPag: "האזנה מכאן", estudio: "הלימוד שלי", progreso: (a, b) => `${a} מתוך ${b} נלמדו`,
      ponerMarc: "הוספת סימניה כאן", quitarMarc: "הסרת סימניה", marcadores: "סימניות", resaltados: "הדגשות", resaltar: "הדגשה", quitarRes: "הסרת הדגשה",
      calendario: "לוח", estudioDiario: "לימוד יומי: חת״ת ורמב״ם", foco: "מצב ריכוז", salirFoco: "יציאה ממצב ריכוז",
      dic: "מילון", dicAyuda: "סמנו מילה בטקסט כדי לראות את פירושה.", dicFuente: "", dicNada: "המילה לא נמצאה במילון.",
      dicOffline: "לא ניתן לפנות למילון. בדקו את החיבור.", dicIngles: "הגדרות המילון באנגלית.", enPasaje: "בקטע זה", buscando: "מחפש…",
      refs: "מראי מקומות", refsAcc: "מראי מקומות", buscandoRefs: "מחפש מראי מקומות…", sinRefs: "אין מראי מקומות לקטע זה.", refsOffline: "לא ניתן לטעון. בדקו את החיבור.",
      masRefs: "ועוד {n} מקורות שעדיין אינם בחברותא", comentSobre: "מפרשים על קטע זה", textoBase: "אל הטקסט המפורש",
      volver: "חזרה לטקסט", sobre: "על", abrirCompleto: "{n} – לפתיחה מלאה", cargando: "טוען…", sinComentSeg: "לא ניתן לטעון את הפירוש.",
      generar: "יצירת תרגום אוטומטי", generando: "יוצר…", auto: "תרגום אוטומטי · לא נבדק", descartar: "ביטול", faltaClave: "מפתח התרגום לא הוגדר (לוח ← תרגום).",
      sinPermiso: "רק מנהל יכול ליצור תרגומים.", errGen: "לא ניתן ליצור תרגום.", guardada: "התרגום נשמר",
      pagAnt: "העמוד הקודם", pagSig: "העמוד הבא", empezar: "להתחיל ללמוד", toc: "תוכן הענינים", estados: ["נלמד", "כאן עצרתם", "נותר"],
      masAjustes: "הגדרות נוספות", buscarTodo: "חיפוש בכל הספרייה", lectura: "קריאה", libroOp: "ספר", comodaOp: "נוחה", marcPuesto: "הסימניה הונחה", marcQuitado: "הסימניה הוסרה",
      nada: "עדיין אין כאן דבר.", misFav: "שמורים", sinSel: "סמנו טקסט כדי להדגיש."
    }
  };
  const tx = (k, n) => { const v = (TX[prefs.idiomaApp] || TX.es)[k]; const s = v == null ? TX.es[k] : v; return typeof s === "string" && n != null ? s.replace("{n}", n) : s; };

  /* ---------- Estado ---------- */
  const L = { pag: 0, total: 1, paso: 0, cols: 2, ml: null, hojas: null, flujo: null, disp: [], mapa: {}, sinClick: 0, obs: null };
  const PAPELES = { crema: "claro", blanco: "claro", sepia: "pergamino", piedra: "claro", noche: "oscuro" };
  const COLORES = ["oro", "verde", "rosa", "azul"];
  const enLector = () => location.hash.startsWith("#/leer/");
  const enObra = () => location.hash.startsWith("#/obra/");
  // En el celular se lee siempre desplazando hacia abajo; el libro con hojas es sólo para pantallas grandes
  const pantallaGrande = () => innerWidth >= 900;
  const activo = () => pantallaGrande() && prefs.lectura !== "comodo" && enLector() && !lec.tefila;
  const librito = () => !pantallaGrande() && prefs.lectura !== "comodo" && (enLector() || location.hash.startsWith("#/tefila/"));
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cuerpo = document.body;
  const sinPuntos = (n) => gem(n).replace(/[׳״]/g, "");
  const oActual = () => (enObra() ? X.obraPorId(decodeURIComponent((location.hash.split("?")[0].split("/")[2]) || "")) : enLector() ? lec.obra : null);

  // Organización real de los libros: perakim, parashiot, hiljot (data/estructura.json, tomada de Sefaria)
  // Presentación corta de cada libro, para la portada (data/intros.json)
  let INTROS = null;
  fetch("data/intros.json").then((r) => (r.ok ? r.json() : null)).then((j) => { INTROS = j; if (j && enObra() && !$(".portada-intro")) X.rutearAhora(); }).catch(() => {});
  let EST = alm.get("estructura", null), mapaSef = null;
  fetch("data/estructura.json").then((r) => (r.ok ? r.json() : null)).then((j) => {
    if (!j) return;
    const cambio = JSON.stringify(j) !== JSON.stringify(EST);
    EST = j; mapaSef = null; alm.set("estructura", j);
    if (cambio) { if (enObra()) X.rutearAhora(); else pintarPanel(); }
  }).catch(() => {});

  /* =========================================================
     Índice: capítulos y subcapítulos según la organización de cada libro
     ========================================================= */
  const tituloPlano = (s) => s.titulo.es || s.titulo.en || "";
  const esCorto = (s) => /^\S+ \d+[ab]?$/.test(tituloPlano(s));
  const ultimaPalabra = (s) => (nom(s.titulo).match(/\S+$/) || [""])[0];
  function prefijo(s) {
    const a = tituloPlano(s), he = s.titulo.he || "";
    let m = a.match(/^(.+?)\s*[·,]\s+(.+)$/);
    if (m) return [m[1], (he.match(/^(.+?)\s*[·,]\s+/) || [])[1] || ""];
    m = a.match(/^(.*\S)\s+\d+[ab]?(?:[–-]\d+)?$/);
    if (m) return [m[1], he.replace(/\s+\S+$/, "").replace(/\s+פרק$/, "")];
    return [a, he];
  }
  // La organización del libro; un comentario (Rashi, Tosafot, Taz, Bartenura…) usa la del libro que comenta
  function estDe(o, vuelta) {
    if (!EST || !o) return null;
    const E = EST[o.id] || EST[(EST["="] || {})[o.id]];
    if (E) return E;
    return o.comenta && (vuelta || 0) < 3 ? estDe(X.obraPorId(o.comenta) || { id: o.comenta }, (vuelta || 0) + 1) : null;
  }
  // Shulján Aruj HaRav: el número de siman está en el título, no en el id
  function gruposHarav(secs) {
    const E = EST && EST["shulchan-aruj-oraj-jaim"], G = []; if (!E) return null;
    const n = (s) => { const m = /^Oraj Jaim (\d+)$/.exec(tituloPlano(s)); return m ? +m[1] : 0; };
    let otro = null;
    secs.forEach((s) => {
      const k = n(s), g = k && E.g.find((x) => k >= +x[2] && k <= +x[4]);
      if (g) { let u = G.find((x) => x.k === g); if (!u) G.push(u = { k: g, he: g[0], alt: g[1], es: g[6], tipo: "hiljot", items: [] }); u.items.push(s); otro = null; return; }
      const [p, he] = prefijo(s); if (!otro || otro.alt !== p) G.push(otro = { alt: p, he, tipo: "titulo", items: [] }); otro.items.push(s);
    });
    return G.map((g, i) => Object.assign(g, { n: i + 1 }));
  }
  function grupos(o) {
    if (o.id === "shulchan-aruj-harav") { const H = gruposHarav(o.secciones || []); if (H && H.length > 1) return H; }
    const secs = o.secciones || [], E = estDe(o);
    const pos = {}; secs.forEach((s, i) => { pos[s.id] = i; });
    // Si falta justo esa sección, la más cercana que exista
    const cerca = (id, paso) => { if (pos[id] != null) return pos[id]; if (!/^\d+$/.test(id)) return null; for (let n = +id, k = 0; k < 40; k++, n += paso) if (pos[n] != null) return pos[n]; return null; };
    if (E && E.g) {
      const G = [];
      E.g.forEach((g, i) => {
        const a = cerca(g[2], 1), z = cerca(g[4], -1);
        if (a == null || z == null || z < a) return;
        G.push({ n: i + 1, he: g[0], alt: g[1], es: g[6], tipo: g[5] || E.t, items: secs.slice(a, z + 1), ini: g[3] > 1 ? `${o.id}.${g[2]}.${g[3]}` : null });
      });
      if (G.length > 1) return G;
    }
    if (E && (E.r || (E.rs && prefs.idiomaApp === "es")) && secs.length <= 70) return [{ n: 1, tipo: "todo", items: secs }]; // capítulos con nombre propio: lista directa
    const G = []; let ult = null;
    secs.forEach((s) => { const [p, he] = prefijo(s); if (!ult || ult.alt !== p) G.push(ult = { alt: p, he, items: [], tipo: "titulo" }); ult.items.push(s); });
    if (G.length > 1 && G.length <= secs.length * 0.7) return G.map((g, i) => Object.assign(g, { n: i + 1 }));
    if (secs.length > 60) { const R = []; for (let i = 0; i < secs.length; i += 50) R.push({ n: R.length + 1, tipo: "rango", items: secs.slice(i, i + 50) }); return R; }
    return [{ n: 1, tipo: "todo", items: secs }];
  }
  function tituloGrupo(g) {
    const a = g.items[0], z = g.items[g.items.length - 1], alt = (prefs.idiomaApp === "es" && g.es) || g.alt;
    const rango = a === z ? nom(a.titulo) : `${nom(a.titulo)} – ${ultimaPalabra(z)}`;
    if (g.tipo === "perek") return { he: `פרק ${gem(g.n)} · ${g.he}`, sub: prefs.idiomaApp === "he" ? rango : `${tx("perek")} ${g.n} · ${g.alt} · ${rango}` };
    if (g.tipo === "parasha") return { he: `פרשת ${g.he}`, sub: prefs.idiomaApp === "he" ? rango : `${alt} · ${rango}` };
    if (g.tipo === "dia" || g.tipo === "tomo") return { he: g.he, sub: prefs.idiomaApp === "he" ? rango : `${alt} · ${rango}` };
    if (g.tipo === "hiljot") return { he: g.he, sub: (prefs.idiomaApp === "he" || (prefs.idiomaApp !== "en" && !g.es) ? "" : alt + " · ") + rango };
    if (g.tipo === "titulo") return { he: g.he, sub: prefs.idiomaApp === "he" && g.he ? "" : alt };
    return { he: "", sub: rango };
  }
  function htmlItems(o, g, sAct) {
    const P = {}; let ult = null;
    datos.hist.forEach((h) => { if (h.obra === o.id) { if (!ult) ult = h.seccion; P[h.seccion] = h.pct || 0; } });
    const marca = sAct ? sAct.id : ult;
    const est = (s) => (s.id === marca ? "act" : (P[s.id] || 0) >= 85 ? "ok" : (P[s.id] || 0) > 0 ? "medio" : "");
    const href = (s, i) => `#/leer/${esc(o.id)}/${esc(encodeURIComponent(s.id))}${i === 0 && g.ini ? "?s=" + encodeURIComponent(g.ini) : ""}`;
    const E0 = estDe(o), rot = E0 && E0.r, rs = E0 && prefs.idiomaApp === "es" && E0.rs;
    const numerico = !rot && !rs && g.items.filter(esCorto).length >= g.items.length * 0.8;
    if (numerico) return `<div class="dafim">${g.items.map((s, i) => {
      const m = /(\d+)([ab]?)$/.exec(tituloPlano(s));
      if (!m || !esCorto(s)) return `<a class="daf largo ${est(s)}" href="${href(s, i)}">${esc(nom(s.titulo))}</a>`;
      return `<a class="daf ${est(s)}" href="${href(s, i)}" aria-label="${esc(nom(s.titulo))}"><b lang="he">${sinPuntos(+m[1])}${m[2] === "a" ? "." : m[2] === "b" ? ":" : ""}</b>${document.documentElement.lang === "he" ? "" : `<small>${m[1]}${m[2]}</small>`}</a>`;
    }).join("")}</div>`;
    return `<ul class="ind-lista">${g.items.map((s, i) => {
      let nombre = nom(s.titulo), he = s.titulo.he || "";
      if (g.tipo === "titulo" && g.items.length > 1) {
        if (nombre.startsWith(g.alt)) nombre = nombre.slice(g.alt.length).replace(/^\s*[·,]?\s*/, "") || nombre;
        if (g.he && he.startsWith(g.he)) he = he.slice(g.he.length).replace(/^\s*[·,]?\s*/, "") || he;
      }
      if (rot && rot[s.id]) he = rot[s.id];
      if (rs && rs[s.id]) return `<li><a class="ind-it ind-tema ${est(s)}" href="${href(s, i)}"><i lang="he">${esc(sinPuntos(+s.id || i + 1))}</i><span>${esc(rs[s.id])}</span></a></li>`;
      return `<li><a class="ind-it ${est(s)}" href="${href(s, i)}"><span>${esc(nombre)}</span>${he && prefs.idiomaApp !== "he" ? `<b lang="he">${esc(he)}</b>` : ""}</a></li>`;
    }).join("")}</ul>`;
  }
  function htmlIndice(o, sAct) {
    const G = grupos(o);
    if (G.length === 1) return `<div class="ind">${htmlItems(o, G[0], sAct)}</div>`;
    const cual = sAct ? sAct.id : (datos.hist.find((h) => h.obra === o.id) || {}).seccion;
    const abierto = Math.max(0, G.findIndex((g) => g.items.some((s) => s.id === cual)));
    return `<div class="ind">${G.map((g, i) => {
      const T = tituloGrupo(g);
      return `<details class="ind-g" ${i === abierto ? "open" : ""}><summary>${T.he ? `<b lang="he">${esc(T.he)}</b>` : ""}${T.sub ? `<span>${esc(T.sub)}</span>` : ""}${botonDesc(o, g.items.map((x) => x.id), i)}<i class="ind-fl">${I.flecha}</i></summary>${htmlItems(o, g, sAct)}</details>`;
    }).join("")}</div>`;
  }
  const htmlLeyenda = () => `<p class="dafim-ley"><span><i class="ok"></i>${esc(tx("estados")[0])}</span><span><i class="act"></i>${esc(tx("estados")[1])}</span><span><i></i>${esc(tx("estados")[2])}</span></p>`;

  /* =========================================================
     Pantalla del libro: portada a la derecha, contenido a la izquierda
     ========================================================= */
  let escribirAlAbrir = false;
  function pantallaObra(o) {
    const cat = X.catPorId(o.categoria), secs = o.secciones || [], p = X.partesTitulo(o), tapa = X.tapaDe(o), dos = innerWidth >= 900;
    const ult = datos.hist.find((h) => h.obra === o.id), sUlt = ult && secs.find((x) => x.id === ult.seccion), iUlt = sUlt ? secs.indexOf(sUlt) : -1;
    const destino = sUlt ? `#/leer/${esc(o.id)}/${esc(encodeURIComponent(ult.seccion))}${ult.ref ? "?s=" + encodeURIComponent(ult.ref) : ""}` : secs.length ? `#/leer/${esc(o.id)}/${esc(encodeURIComponent(secs[0].id))}` : "";
    const meta = [o.autor && nom(o.autor), X.cuenta(secs.length, "seccion1", "secciones"), o.idiomaOriginal && t("idiomas." + o.idiomaOriginal)].filter(Boolean).join(" · ");
    const G = grupos(o);
    let i = 0; const tinta = () => `class="tinta" style="--i:${i++}"`;
    const portada = `
      ${cat ? `<span class="portada-cat tinta" style="--i:${i++}">${esc(nom(cat.nombre))}</span>` : ""}
      ${o.ejemplo ? `<span class="sello">${esc(t("ejemplo"))}</span>` : ""}
      <${p.sub ? "b" : "h1"} class="portada-he ${X.tamTitulo(p.a)} tinta" style="--i:${i++}" lang="he">${esc(p.a)}</${p.sub ? "b" : "h1"}>
      ${p.b ? `<span class="portada-sub heb tinta" style="--i:${i++}" lang="he">${esc(p.b)}</span>` : ""}
      <i class="portada-orn"></i>
      ${p.sub ? `<h1 class="portada-es tinta" style="--i:${i++}">${esc(p.sub)}</h1>` : ""}
      <p class="portada-meta tinta" style="--i:${i++}">${esc(meta)}</p>
      ${prefs.idiomaApp === "es" && INTROS && INTROS[o.id] ? `<p class="portada-intro tinta" style="--i:${i++}">${esc(INTROS[o.id])}</p>` : ""}
      ${iUlt >= 0 ? `<span class="mesa-barra"><i style="width:${Math.max(2, Math.round(((iUlt + 1) / secs.length) * 100))}%"></i></span>` : ""}
      ${destino ? `<a class="btn pri portada-btn" href="${destino}">${esc(sUlt ? t("seguirLeyendo") + " · " + nom(sUlt.titulo) : tx("empezar"))} ${J.flechaAdelante()}</a>` : ""}
      <div class="portada-iconos tinta" style="--i:${i++}">
        ${J.sb && secs.length ? botonDesc(o, null, "libro") : ""}
        ${secs.length && window.PDF ? window.PDF.boton(o.id, null, "portada-pdf") : ""}
        ${o.id && !o.ejemplo && window.Extras && window.Extras.btnCompartir ? window.Extras.btnCompartir(nom(o.titulo), (o.autor && nom(o.autor)) || "", "#/obra/" + encodeURIComponent(o.id), { clase: "btn pdf-btn portada-comp", pie: { es: "Leelo gratis en Jabruta", en: "Read it free on Jabruta", he: "לקריאה חינם בחברותא" }[prefs.idiomaApp] }) : ""}
        ${o.id && !o.ejemplo ? `<a class="portada-ded" href="#/dedicar?t=nishmat&lugar=${encodeURIComponent(o.id)}" aria-label="${esc({ es: "Dedicá este libro en memoria de un ser querido", en: "Dedicate this book in memory of a loved one", he: "הקדישו ספר זה לעילוי נשמת יקיריכם" }[prefs.idiomaApp] || "")}">${I.corazon || "♥"}<span>${esc({ es: "Dedicar", en: "Dedicate", he: "הקדשה" }[prefs.idiomaApp] || "")}</span></a>` : ""}
      </div>`;
    // En dos páginas, la izquierda lleva el contenido como en un libro impreso; el detalle está en el panel
    const toc = dos && G.length > 1
      ? `<ol class="toc">${G.map((g) => {
          const T = tituloGrupo(g), s0 = g.items[0];
          return `<li ${tinta()}><a href="#/leer/${esc(o.id)}/${esc(encodeURIComponent(s0.id))}${g.ini ? "?s=" + encodeURIComponent(g.ini) : ""}"><b lang="he">${esc(T.he || T.sub)}</b><i></i><span>${esc(ultimaPalabra(s0))}</span></a></li>`;
        }).join("")}</ol>`
      : htmlIndice(o, null) + htmlLeyenda();
    cuerpo.classList.toggle("modo-libro", dos);
    J.pintar(`<div class="ml ml-portada" data-tapa="${tapa}" data-cols="${dos ? 2 : 1}">
      <div class="ml-escena"><div class="ml-libro">
        <div class="ml-hojas"><div class="ml-fijo ${escribirAlAbrir ? "escribe" : ""}">
          <section class="ml-pag pag-titulo">${portada}</section>
          <section class="ml-pag pag-toc"><h2 ${tinta()}>${prefs.idiomaApp === "he" ? "" : esc(tx("toc")) + " · "}<span lang="he">תוכן</span></h2>${toc}</section>
        </div></div>
        <div class="ml-lomo"></div>
      </div></div></div>`, true);
    escribirAlAbrir = false;
    L.ml = $(".ml"); L.flujo = null; L.hojas = $(".ml-hojas");
    pintarPanel();
  }

  /* =========================================================
     Lector: el texto en hojas que se pasan
     ========================================================= */
  function montar() {
    const v = X.$app.firstElementChild;
    cuerpo.classList.toggle("modo-libro", activo());
    if (L.obs) { L.obs.disconnect(); L.obs = null; }
    L.flujo = L.hojas = L.ml = null;
    if (v && librito()) envolverDesplazable(v);
    window.Lectura.montar();
    if (!v || !activo()) { pintarPanel(); return; }
    if (lec.obs) { lec.obs.disconnect(); lec.obs = null; } // acá el avance se anota al pasar de página
    const o = lec.obra, s = lec.seccion, capas = $(".capas-flotante", v);
    const ml = document.createElement("div");
    ml.className = "ml"; ml.dataset.tapa = o ? X.tapaDe(o) : "guemara"; ml.dataset.cols = "2";
    ml.innerHTML = `<div class="ml-escena"><div class="ml-libro">
        <div class="ml-hojas">
          <div class="ml-cab" aria-hidden="true"><span lang="he">${esc((o && o.titulo.he) || "")}</span><span lang="he">${esc((s.titulo && s.titulo.he) || nom(s.titulo))}</span></div>
          <div class="ml-flujo tipo-${o ? esc(o.categoria || "x") : "x"}"></div>
          <div class="ml-fol" aria-hidden="true"><span></span><span></span></div>
          <div class="ml-pest der" role="group" aria-label="${esc(tx("coment"))}"></div><div class="ml-pest izq" role="group" aria-label="${esc(tx("coment"))}"></div>
          <i class="ml-cinta" hidden></i>
        </div>
        <div class="ml-lomo"></div><div class="ml-aire"></div>
        <button class="ml-pas ant" aria-label="${esc(tx("pagAnt"))}">${I.flecha}</button>
        <button class="ml-pas sig" aria-label="${esc(tx("pagSig"))}">${I.atras}</button>
        <button class="ml-comoda" data-lect="comodo">${IC.rollo}<span>${esc(tx("comoda"))}</span></button>
        <button class="ml-foco-x" data-foco-x>${I.cerrar}<span>${esc(tx("salirFoco"))}</span></button>
      </div></div>`;
    const flujo = $(".ml-flujo", ml);
    [...v.children].forEach((c) => { if (c !== capas) flujo.appendChild(c); });
    v.appendChild(ml);
    Object.assign(L, { ml, flujo, hojas: $(".ml-hojas", ml), pag: 0, total: 1 });
    $(".ml-pas.ant", ml).onclick = () => pasar(-1);
    $(".ml-pas.sig", ml).onclick = () => pasar(1);
    // Gestos: deslizar pasa la hoja; en celular, tocar los bordes también
    // Con el dedo se usan eventos táctiles: el navegador cancela los de puntero en cuanto el gesto se mueve
    let toque = null;
    const empieza = (x, y) => { toque = { x, y, t: Date.now() }; };
    const termina = (x, y) => {
      if (!toque) return;
      const dx = x - toque.x, dy = y - toque.y, dt = Date.now() - toque.t; toque = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4 && dt < 900 && !String(getSelection()).trim()) { L.sinClick = Date.now(); pasar(dx > 0 ? 1 : -1); }
    };
    L.hojas.addEventListener("touchstart", (e) => { if (e.touches.length === 1 && !e.target.closest(".ml-coment")) empieza(e.touches[0].clientX, e.touches[0].clientY); else toque = null; }, { passive: true });
    L.hojas.addEventListener("touchend", (e) => { const c = e.changedTouches[0]; if (c) termina(c.clientX, c.clientY); }, { passive: true });
    L.hojas.addEventListener("touchcancel", () => { toque = null; }, { passive: true });
    L.hojas.addEventListener("pointerdown", (e) => { if (e.pointerType === "pen") empieza(e.clientX, e.clientY); });
    L.hojas.addEventListener("pointerup", (e) => { if (e.pointerType === "pen") termina(e.clientX, e.clientY); });
    L.hojas.addEventListener("click", (e) => {
      if (Date.now() - L.sinClick < 450) { e.stopPropagation(); e.preventDefault(); return; }
      if (L.cols !== 1 || !matchMedia("(pointer: coarse)").matches || e.target.closest("button, a, .ml-coment")) return;
      const r = L.hojas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      if (x < 0.16) { e.stopPropagation(); pasar(1); } else if (x > 0.84) { e.stopPropagation(); pasar(-1); }
    }, true);
    let rueda = 0;
    L.hojas.addEventListener("wheel", (e) => {
      if (e.target.closest(".ml-coment") || Math.abs(e.deltaY) < 24 || Date.now() - rueda < 520) return;
      rueda = Date.now(); pasar(e.deltaY > 0 ? 1 : -1);
    }, { passive: true });
    if ("ResizeObserver" in window) {
      let tm = 0, w = L.hojas.clientWidth, h = L.hojas.clientHeight;
      L.obs = new ResizeObserver(() => {
        if (!L.hojas || (L.hojas.clientWidth === w && L.hojas.clientHeight === h)) return;
        w = L.hojas.clientWidth; h = L.hojas.clientHeight; clearTimeout(tm); tm = setTimeout(reacomodar, 120);
      });
      L.obs.observe(L.hojas);
    }
    pintarPanel();
    // Primera ubicación sin anotar avance: todavía no se sabe a qué página hay que ir (alAbrir o el repintado lo deciden)
    L.quieto = true; medir(); irA(0, false); L.quieto = false;
    mostrarControles();
  }
  function envolverDesplazable(v) {
    const o = lec.obra, capas = $(".capas-flotante", v);
    const ml = document.createElement("div");
    ml.className = "ml ml-desliza"; ml.dataset.tapa = o ? X.tapaDe(o) : "guemara"; ml.dataset.cols = "1";
    ml.innerHTML = `<div class="ml-escena"><div class="ml-libro"><div class="ml-hojas"><div class="ml-flujo tipo-${o ? esc(o.categoria || "x") : "x"}"></div></div></div></div>`;
    const flujo = $(".ml-flujo", ml);
    [...v.children].forEach((c) => { if (c !== capas) flujo.appendChild(c); });
    v.appendChild(ml);
  }
  function medir() {
    const f = L.flujo; if (!f) return;
    L.cols = L.hojas.clientWidth >= 860 ? 2 : 1; L.ml.dataset.cols = L.cols;
    const gap = parseFloat(getComputedStyle(f).columnGap) || 0;
    L.paso = f.clientWidth + gap;
    const fr = f.getBoundingClientRect(); let izq = fr.left;
    for (const c of f.children) { const r = c.getBoundingClientRect(); if (r.width || r.height) izq = Math.min(izq, r.left); }
    L.total = Math.max(1, Math.ceil((fr.right - izq - 2) / L.paso));
  }
  // Las columnas corren de derecha a izquierda: cuánto se aleja del borde derecho dice en qué hoja está
  function paginaDe(el) {
    if (!L.flujo || !L.paso) return 0;
    const d = L.flujo.getBoundingClientRect().right - el.getBoundingClientRect().right;
    return Math.max(0, Math.min(L.total - 1, Math.floor((d + 3) / L.paso)));
  }
  function refVisible() {
    if (!L.flujo) { const el = $$(".seif", X.$app).find((x) => x.getBoundingClientRect().bottom > 140); return el ? el.dataset.ref : null; }
    let ant = null;
    for (const el of $$(".seif", L.flujo)) { const p = paginaDe(el); if (p >= L.pag) return p === L.pag || !ant ? el.dataset.ref : ant; ant = el.dataset.ref; }
    return ant;
  }
  const pos = (p) => `translateX(${Math.round(p * L.paso)}px)`;
  function irA(n, animar) {
    if (!L.flujo) return;
    n = Math.max(0, Math.min(L.total - 1, n));
    const antes = L.pag; L.pag = n;
    const aire = $(".ml-aire", L.ml); if (aire) aire.innerHTML = "";
    if (animar && n !== antes && !reduce()) {
      if (L.cols === 2 && Math.abs(n - antes) === 1) voltear(antes, n);
      else L.flujo.animate([{ transform: pos(antes) }, { transform: pos(n) }], { duration: 340, easing: "cubic-bezier(.23,1,.32,1)" });
    }
    L.flujo.style.transform = pos(n);
    alCambiarPagina();
  }
  function irARef(ref, animar) {
    const el = ref && document.getElementById("s-" + ref);
    if (el && L.flujo && L.flujo.contains(el)) irA(paginaDe(el), animar); else irA(Math.min(L.pag, L.total - 1), false);
  }
  function mostrar(el) { if (!L.flujo || !L.flujo.contains(el)) return; const p = paginaDe(el); if (p !== L.pag) irA(p, true); }
  function reacomodar() {
    if (!L.flujo || !L.flujo.isConnected) return;
    const ref = refVisible(), fin = L.pag > 0 && L.pag === L.total - 1 && !ref;
    medir(); if (fin) irA(L.total - 1, false); else irARef(ref, false);
  }
  function alCambiarPagina() {
    const f = $$(".ml-fol span", L.ml), n = L.pag * L.cols;
    if (f[0]) f[0].textContent = n + 1; if (f[1]) f[1].textContent = L.cols === 2 ? n + 2 : "";
    const pg = $("#prog"); if (pg) pg.style.transform = `scaleX(${(L.pag + 1) / L.total})`;
    const ref = refVisible();
    if (lec.obra && ref && !L.quieto) X.registrarLectura(lec.obra.id, lec.seccion.id, ((L.pag + 1) / L.total) * 100, ref);
    const cinta = $(".ml-cinta", L.ml);
    if (cinta) cinta.hidden = !marcadores().some((m) => { const el = document.getElementById("s-" + m.ref); return el && L.flujo.contains(el) && paginaDe(el) === L.pag; });
    ocultarSel();
  }
  function pasar(d) {
    if (!L.flujo || $(".ml-coment", L.ml)) return;
    const n = L.pag + d;
    if (n >= 0 && n < L.total) { irA(n, true); mostrarControles(); return; }
    const pie = $$(".lector-pie a", L.flujo), a = d < 0 ? pie[0] : pie[1];
    if (a && a.getAttribute("href")) location.hash = a.getAttribute("href") + (d < 0 ? "?p=fin" : "");
  }
  // Vuelta de hoja: la hoja lleva de un lado lo que se estaba leyendo y del otro lo que viene
  function voltear(antes, n) {
    const aire = $(".ml-aire", L.ml); if (!aire) return;
    if (window.UI) window.UI.sonar("hoja", 150);
    const adel = n > antes, lado = adel ? "izq" : "der", otro = adel ? "der" : "izq";
    // Las copias sólo llevan el texto hasta la página que muestran: lo que sigue no cambia cómo se ve y acomodarlo es lo que cuesta
    const reales = $$(".seif", L.flujo), paginas = reales.map(paginaDe);
    const copia = (pag, mitad) => {
      const c = L.flujo.cloneNode(true); c.style.transform = pos(pag);
      const cs = $$(".seif", c); let corte = -1;
      for (let i = 0; i < cs.length; i++) if (paginas[i] > pag) { if (corte < 0) corte = i; cs[i].remove(); }
      if (corte >= 0) $$(".lector-pie, .fin, .jitas-fin, .ded-lec", c).forEach((x) => x.remove());
      const d = document.createElement("div"); d.className = "ml-dentro " + mitad; d.appendChild(c); return d;
    };
    const quieta = document.createElement("div"); quieta.className = "ml-mitad " + otro; quieta.appendChild(copia(antes, otro));
    const hoja = document.createElement("div"); hoja.className = "ml-vuela " + lado;
    const frente = document.createElement("div"); frente.className = "ml-cara"; frente.appendChild(copia(antes, lado));
    const dorso = document.createElement("div"); dorso.className = "ml-cara dorso"; dorso.appendChild(copia(n, otro));
    hoja.append(frente, dorso); aire.append(quieta, hoja);
    const an = hoja.animate([{ transform: "rotateY(0deg)" }, { transform: `rotateY(${adel ? 180 : -180}deg)` }], { duration: 760, easing: "cubic-bezier(.45,.05,.25,1)", fill: "forwards" });
    an.onfinish = an.oncancel = () => { if (hoja.isConnected) aire.innerHTML = ""; };
  }
  function alAbrir(params) {
    if (!L.flujo) return;
    const s = params.get("s"), fin = params.get("p") === "fin";
    const h = !s && !fin && lec.obra ? datos.hist.find((x) => x.obra === lec.obra.id && x.seccion === lec.seccion.id) : null;
    const seguir = h && h.ref && (h.pct || 0) > 5 && (h.pct || 0) < 97 ? h.ref : null;
    const ubicar = () => {
      if (!L.flujo || !L.flujo.isConnected) return;
      medir();
      if (s) { irARef(s, false); const el = document.getElementById("s-" + s); if (el) el.classList.add("destello"); }
      else if (fin) irA(L.total - 1, false);
      else if (seguir) irARef(seguir, false);
      else irA(0, false);
    };
    ubicar();
    if (!s && !fin && !seguir && !reduce()) { L.flujo.classList.add("escribe"); setTimeout(() => { if (L.flujo) L.flujo.classList.remove("escribe"); }, 1900); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(ubicar, 30));
  }

  /* ---------- Controles que se esconden y vuelven al tocar ---------- */
  let tOcultar = 0, ultMov = 0;
  function mostrarControles() {
    if (!enLector() || !(activo() || prefs.concentracion)) return;
    cuerpo.classList.remove("ocultar");
    clearTimeout(tOcultar);
    tOcultar = setTimeout(() => {
      const hoja = $("#hoja");
      if ((hoja && !hoja.hidden) || $(".lado.abierto") || $(".barra:hover, .capas-flotante:hover, .reproductor:hover") || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) return mostrarControles();
      if (enLector() && (activo() || prefs.concentracion)) cuerpo.classList.add("ocultar");
    }, prefs.concentracion ? 2200 : 4500);
  }
  document.addEventListener("pointermove", () => { if (Date.now() - ultMov > 400) { ultMov = Date.now(); if (enLector()) mostrarControles(); } }, { passive: true });
  document.addEventListener("pointerdown", () => { if (enLector()) mostrarControles(); }, { passive: true });
  document.addEventListener("keydown", (e) => {
    if (!enLector()) return;
    mostrarControles();
    const hoja = $("#hoja"), escribiendo = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "");
    if (e.key === "Escape") { if ($(".ml-coment")) cerrarComentario(); else if ($(".lado.abierto")) abrirPanel(false); else if (prefs.concentracion) concentrar(false); return; }
    if (!activo() || escribiendo || (hoja && !hoja.hidden) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === " " && /BUTTON|A|SUMMARY/.test((document.activeElement || {}).tagName || "")) return;
    if (e.key === "ArrowLeft" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); pasar(1); }
    else if (e.key === "ArrowRight" || e.key === "PageUp") { e.preventDefault(); pasar(-1); }
    else if (e.key === "Home") irA(0, true); else if (e.key === "End") irA(L.total - 1, true);
  });
  function concentrar(si) {
    prefs.concentracion = !!si; X.guardarPrefs();
    cuerpo.classList.toggle("ml-foco", !!si && enLector());
    pintarPanel(); reacomodar(); mostrarControles();
    if (si) aviso(tx("foco"));
  }

  /* ---------- Barra: lectura cómoda / libro, índice y herramientas ---------- */
  function htmlBarra(op) {
    return (op.lector ? `<button class="btn-modo" id="b-lect" aria-haspopup="dialog">${htmlTipo()}</button>` : "")
      + `<button class="btn-ic" id="b-lado" aria-label="${esc(tx("indiceHerr"))}">${IC.indice}</button>`;
  }
  const htmlTipo = () => `${prefs.lectura === "comodo" ? IC.rollo : IC.libro}<span>${esc(window.Lectura.nombre(window.Lectura.actual()))}</span><i class="flechita" aria-hidden="true"></i>`;
  function atarBarra() {
    const a = $("#b-lect"); if (a) a.onclick = () => window.Lectura.hoja();
    const b = $("#b-lado"); if (b) b.onclick = () => abrirPanel();
  }
  function cambiarLectura(m, nombre) {
    if (!nombre) prefs.tipoLec = m;
    const ref = enLector() ? refVisible() : null;
    prefs.lectura = m; X.guardarPrefs();
    const b = $("#b-lect"), dice = nombre || tx(m === "comodo" ? "comoda" : "modoLibro"); if (b) b.innerHTML = htmlTipo();
    if (enTefila()) {
      // Se queda en el mismo párrafo, a la misma altura de la pantalla
      const v0 = [...document.querySelectorAll("#app article.seif")].find((el) => el.getBoundingClientRect().bottom > 140);
      const ref0 = v0 && v0.dataset.ref, off = v0 ? v0.getBoundingClientRect().top : 0;
      X.pintarLector(); X.$app.firstElementChild.classList.add("sin-anim");
      if (ref0) X.fijarScroll(() => document.getElementById("s-" + ref0), off); else scrollTo(0, 0);
      aviso(dice); return;
    }
    if (!enLector() || lec.tefila) { window.Lectura.marcar(); pintarPanel(); return; }
    X.pintarLector(); X.$app.firstElementChild.classList.add("sin-anim");
    if (activo()) irARef(ref, false);
    else { scrollTo(0, 0); const el = ref && document.getElementById("s-" + ref); if (el && el !== $(".seif", X.$app)) el.scrollIntoView({ block: "start" }); }
    aviso(dice);
  }
  function htmlAjustes(ic, que) {
    const P = tx("papeles");
    return `<div class="ajuste aj-fila ancha">${ic}<span class="aj-tx"><b>${esc(tx("fondo"))}</b><small>${que}</small></span><div class="papeles">${Object.keys(PAPELES).map((k) => `<button class="papel p-${k}" data-papel="${k}" aria-pressed="${(prefs.papel || "crema") === k}" aria-label="${esc(P[k])}" title="${esc(P[k])}"></button>`).join("")}</div></div>`;
  }
  function atarAjustes(re) {
    $$("#hoja [data-lect]").forEach((b) => b.onclick = () => { cambiarLectura(b.dataset.lect); re(); });
    $$("#hoja [data-papel]").forEach((b) => b.onclick = () => { ponerPapel(b.dataset.papel); re(); });
  }
  function ponerPapel(k) { prefs.papel = k; prefs.tema = PAPELES[k] || "claro"; X.guardarPrefs(); pintarPanel(); }

  /* =========================================================
     Panel de la derecha: índice y herramientas
     ========================================================= */
  let $lado = null, $velo = null, pest = prefs.panel === "herr" ? "herr" : "indice", obraPanel = null;
  const puedeFijo = () => innerWidth >= 1100 && cuerpo.classList.contains("modo-libro");
  const fijo = () => puedeFijo() && prefs.panelAbierto !== false && !prefs.concentracion;
  const enTefila = () => !!lec.tefila && location.hash.startsWith("#/tefila/");
  function abrirPanel(si) {
    // En el sidur el índice es el menú de partes de la tefilá (el panel lateral es de los libros)
    if (!(enTefila() ? lec.obra : (enLector() && !lec.tefila) || enObra() ? oActual() : null)) return;
    if (!$lado) pintarPanel();
    if (puedeFijo()) {
      if (prefs.concentracion) { concentrar(false); return; }
      prefs.panelAbierto = si == null ? prefs.panelAbierto === false : !!si; X.guardarPrefs();
      pintarPanel(); setTimeout(reacomodar, 380); return;
    }
    const abrir = si == null ? !$lado.classList.contains("abierto") : !!si;
    // En el celu el modo concentración escondía el panel: al abrirlo se sale de ese modo
    if (abrir && prefs.concentracion) { prefs.concentracion = false; X.guardarPrefs(); cuerpo.classList.remove("ml-foco"); }
    if (abrir && !$lado.classList.contains("abierto")) { $lado.classList.add("abierto"); pintarPanel(); $lado.classList.remove("abierto"); }
    $lado.hidden = false; void $lado.offsetWidth;
    $lado.classList.toggle("abierto", abrir); $velo.hidden = !abrir;
    if (!abrir) setTimeout(() => { if (!$lado.classList.contains("abierto") && !fijo()) pintarPanel(); }, 420);
  }
  function pintarPanel() {
    if (!$lado) {
      $lado = document.createElement("aside"); $lado.className = "lado"; $lado.id = "lado"; $lado.hidden = true;
      $velo = document.createElement("div"); $velo.className = "lado-velo"; $velo.hidden = true; $velo.onclick = () => abrirPanel(false);
      cuerpo.append($velo, $lado);
      $lado.addEventListener("click", clicPanel);
      $lado.addEventListener("submit", (e) => { e.preventDefault(); const i = $("#h-ir-q", $lado); if (i) irAReferencia(i.value); });
    }
    const o = enTefila() ? lec.obra : (enLector() && !lec.tefila) || enObra() ? oActual() : null;
    cuerpo.classList.toggle("ml-foco", !!prefs.concentracion && enLector());
    if (!o) { cuerpo.classList.remove("lado-fijo"); $lado.classList.remove("abierto"); $lado.hidden = true; $velo.hidden = true; obraPanel = null; return; }
    const esFijo = fijo();
    cuerpo.classList.toggle("lado-fijo", esFijo);
    if (esFijo) { $lado.classList.remove("abierto"); $velo.hidden = true; }
    $lado.hidden = !esFijo && !$lado.classList.contains("abierto");
    if ($lado.hidden) { obraPanel = null; $lado.innerHTML = ""; return; }
    const clave = o.id + "|" + pest + "|" + (enLector() && lec.seccion ? lec.seccion.id : "") + "|" + (EST ? 1 : 0);
    const caja = $(".lado-cuerpo", $lado), igual = caja && obraPanel === clave, y = igual ? caja.scrollTop : 0;
    const abiertos = igual ? $$("details.ind-g", caja).map((d) => d.open) : null;
    obraPanel = clave;
    $lado.innerHTML = `<div class="lado-tabs" role="tablist">
        <button role="tab" data-pest="indice" aria-selected="${pest === "indice"}">${esc(tx("indice"))}</button>
        <button role="tab" data-pest="herr" aria-selected="${pest === "herr"}">${esc(tx("herr"))}</button>
        <button class="btn-ic lado-x" data-cerrar aria-label="${esc(t("cerrar"))}">${I.cerrar}</button>
      </div>
      <div class="lado-cuerpo" role="tabpanel">${pest === "indice" ? cuerpoIndice(o) : cuerpoHerr(o)}</div>`;
    const c2 = $(".lado-cuerpo", $lado);
    if (abiertos) $$("details.ind-g", c2).forEach((d, i) => { if (abiertos[i] != null) d.open = abiertos[i]; });
    c2.scrollTop = y;
    if (pest === "indice" && enLector() && !igual) { const a = $(".act", c2); if (a) { const r = a.getBoundingClientRect(), rc = c2.getBoundingClientRect(); if (r.top < rc.top || r.bottom > rc.bottom) a.scrollIntoView({ block: "center" }); } }
  }
  const htmlIr = () => `<form class="h-ir" id="h-ir"><label class="oculto" for="h-ir-q">${esc(tx("irA"))}</label><input class="entrada" id="h-ir-q" placeholder="${esc(tx("irA"))}" autocomplete="off" enterkeyhint="go"><button class="btn pri" type="submit" aria-label="${esc(tx("ir"))}">${IC.ir}</button></form>`;
  function cuerpoIndice(o) {
    if (enTefila() && X.partesTefila) {
      const P = X.partesTefila() || { hitos: [], secs: [] };
      return `<p class="lado-obra" lang="he">${esc(o.titulo.he || nom(o.titulo))}</p>
        ${P.hitos.length ? `<div class="ind-hitos">${P.hitos.map((h, i) => `<button class="chip" data-tefir="hito" data-i="${i}" lang="he" dir="rtl">${esc(h)}</button>`).join("")}</div>` : ""}
        <ol class="ind-tef">${P.secs.map((x, i) => `<li><button data-tefir="sec" data-i="${i}" lang="he" dir="rtl" class="${x.act ? "act" : ""}">${esc(x.he)}</button></li>`).join("")}</ol>`;
    }
    if (lec.obra && lec.obra.id === "jitas" && enLector() && X.partesJitas) {
      const J = X.partesJitas() || { titulo: "Jitas", items: [] };
      return `<p class="lado-obra">${esc(J.titulo)}</p>
        <ul class="ind-jit">${J.items.map((x) => `<li><a href="${esc(x.href)}" class="${x.act ? "act" : ""}"><span class="ind-jit-ic">${x.hecho ? I.check : I.biblioteca}</span><b>${esc(x.nombre)}</b></a></li>`).join("")}</ul>
        <button class="btn h-ancho" data-jitas>${I.mundo}${esc({ es: "Idiomas y estudios del Jitas", en: "Languages and Chitas studies", he: "שפות ולימודי חת״ת" }[prefs.idiomaApp])}</button>`;
    }
    return `${htmlIr()}<p class="lado-obra" lang="he">${esc(o.titulo.he || nom(o.titulo))}</p>${htmlIndice(o, enLector() ? lec.seccion : null)}${htmlLeyenda()}`;
  }
  const marcadores = () => (datos.cols.find((x) => x.id === "marcadores") || { items: [] }).items;
  const resaltados = () => (datos.cols.find((x) => x.id === "resaltados") || { items: [] }).items;
  const col = (id, nombre) => { let c = datos.cols.find((x) => x.id === id); if (!c) { c = { id, nombre, items: [] }; datos.cols.push(c); } return c; };
  function cuerpoHerr(o) {
    const leyendo = enLector(), c = prefs.capas, LC = prefs.idiomaCapas, P = tx("papeles");
    const seg = (attr, ops, actual) => `<div class="seg" role="group">${ops.map(([v, txt, extra]) => `<button data-${attr}="${v}" aria-pressed="${String(actual) === String(v)}" ${extra || ""}>${txt}</button>`).join("")}</div>`;
    const sec = (tit, html, ic) => `<section class="h-sec"><h3>${ic || ""}${esc(tit)}</h3>${html}</section>`;
    const fila = (x, quita) => {
      const s = (o.secciones || []).find((y) => y.id === x.seccion);
      return `<li><a class="h-it" href="#/leer/${esc(o.id)}/${esc(encodeURIComponent(x.seccion))}?s=${encodeURIComponent(x.ref)}">${x.color ? `<i class="punto-res res-${esc(x.color)}"></i>` : ""}<span><b>${esc(s ? nom(s.titulo) : x.seccion)}</b><em lang="he">${esc(x.extracto || "")}</em>${x.texto ? `<small>${esc(x.texto)}</small>` : ""}</span></a>${quita ? `<button class="btn-ic h-x" data-quita="${quita}" data-ref="${esc(x.ref)}" data-at="${x.at || 0}" aria-label="${esc(t("eliminar"))}">${I.cerrar}</button>` : ""}</li>`;
    };
    const lista = (items, quita) => (items.length ? `<ul class="h-lista">${items.slice(0, 30).map((x) => fila(x, quita)).join("")}</ul>` : "");
    const secs = o.secciones || [], hechas = new Set(datos.hist.filter((h) => h.obra === o.id && (h.pct || 0) >= 85).map((h) => h.seccion)).size;
    const marcs = marcadores().filter((x) => x.obra === o.id), res = resaltados().filter((x) => x.obra === o.id);
    const favs = datos.fav.filter((x) => x.obra === o.id), notas = Object.entries(datos.notas).filter(([, n]) => n.obra === o.id).map(([ref, n]) => Object.assign({ ref }, n));
    const refAct = leyendo ? refVisible() : null, hayMarc = refAct && marcs.some((m) => m.ref === refAct);
    const disp = leyendo ? L.disp || [] : [], cmAct = comActivo();
    const hayFrases = leyendo && lec.d && (lec.d.segmentos || []).some((g) => Array.isArray(g.frases) && g.frases.length);
    let h = sec(t("buscar"), `${htmlIr()}<a class="h-enlace" data-volver href="#/buscar">${I.buscar}<span>${esc(tx("buscarTodo"))}</span></a>`);
    // Idioma: en qué se lee (sidur y Jitas: uno; en los libros se pueden sumar) y el de la app
    const enTexto = leyendo || enTefila(), uno = enTexto && X.capasArriba(), IL = enTexto && !uno ? X.idiomasLec() : null;
    const ops = ["he", "es", "en"].concat(enTexto && X.conFonetica() ? ["fon"] : []), TI = { es: ["Idioma", "Leer en", "La app en"], en: ["Language", "Read in", "App in"], he: ["שפה", "קריאה ב", "האפליקציה ב"] }[prefs.idiomaApp];
    h += sec(TI[0], `${enTexto ? `<div class="h-fila h-col"><span>${TI[1]}</span><div class="seg" role="group">${ops.map((k) => `<button data-idl="${k}" aria-pressed="${uno ? X.idiomaArriba() === k : !!IL[k]}">${esc(X.nomIdioma(k))}</button>`).join("")}</div></div>` : ""}
      <div class="h-fila"><span>${TI[2]}</span>${seg("idapp", [["es", "ES"], ["en", "EN"], ["he", "עב", 'lang="he"']], prefs.idiomaApp)}</div>`);
    h += sec(tx("vista"), `
      ${leyendo ? window.Lectura.htmlFila() : ""}
      <div class="h-fila"><span>${esc(tx("fondo"))}</span><div class="papeles">${Object.keys(PAPELES).map((k) => `<button class="papel p-${k}" data-papel="${k}" aria-pressed="${(prefs.papel || "crema") === k}" aria-label="${esc(P[k])}" title="${esc(P[k])}"></button>`).join("")}</div></div>
      <div class="h-fila"><span>${esc(tx("letra"))}</span><div class="seg" role="group"><button data-tam="-1" aria-label="−">א−</button><button data-tam="1" aria-label="+">א+</button></div></div>
      ${leyendo ? `<button class="btn h-ancho" data-foco>${IC.foco}${esc(tx(prefs.concentracion ? "salirFoco" : "foco"))}</button>` : ""}
      <button class="h-enlace" data-mas>${I.ajustes}<span>${esc(tx("masAjustes"))}</span></button>`);
    if (leyendo) {
      h += sec(tx("edicion"), `
        <div class="h-fila"><span>${esc(tx("textoHeb"))}</span>${seg("nikud", [[1, esc(tx("conNikud"))], [0, esc(tx("sinNikud"))]], c.nikud ? 1 : 0)}</div>
        <div class="h-fila"><span>${esc(tx("tradEn"))}</span>${seg("lc", [["es", "ES"], ["en", "EN"], ["he", "עב", 'lang="he"']], LC)}</div>
        <div class="h-fila"><span>${esc(tx("mostrar"))}</span><div class="seg" role="group"><button data-capa2="traduccion" aria-pressed="${!!c.traduccion}">${esc(t("traduccion"))}</button><button data-capa2="explicacion" aria-pressed="${!!c.explicacion}">${esc(t("explicacion"))}</button></div></div>
        ${hayFrases ? `<div class="h-fila"><span>${esc(tx("lecturaPor"))}</span>${seg("modo2", [["frases", esc(t("fraseAFrase"))], ["bloques", esc(t("porBloques"))]], prefs.modoLectura === "bloques" ? "bloques" : "frases")}</div>` : ""}
        <p class="h-nota">${esc(tx("unaFuente"))}</p>`);
      if (!(lec.obra && lec.obra.comenta)) h += sec(tx("coment"), disp.length
        ? `<div class="chips h-chips"><button class="chip" data-com="" aria-pressed="${!cmAct}">${esc(tx("ninguno"))}</button>${disp.map((cm) => `<button class="chip" data-com="${esc(cm.id)}" aria-pressed="${cmAct === cm}">${esc(nom(X.etiquetaDe(cm)))}</button>`).join("")}</div>${activo() ? `<p class="h-nota">${esc(tx("comentAyuda"))}</p>` : ""}`
        : `<p class="h-nota">${esc(tx("sinComent"))}</p>`);
      h += sec(tx("audio"), `<button class="btn pri h-ancho" data-oir>${X.voz.activa && !X.voz.pausado ? I.pausa + esc(t("pausar")) : I.play + esc(X.voz.activa ? t("reanudar") : tx("oirPag"))}</button>
        <div class="h-fila h-col"><span>${esc(t("velocidad"))}</span><div class="seg" role="group">${[0.75, 1, 1.25, 1.5, 2].map((v) => `<button data-vel="${v}" aria-pressed="${(prefs.velocidad || 1) === v}">${String(v).replace(".", ",")}×</button>`).join("")}</div></div>
        <button class="h-enlace" data-voz>${I.parlante}<span>${esc(t("elegirVoz"))}</span></button>`);
    }
    if (leyendo && window.Premium) h += window.Premium.seccionHerramientas();
    h += sec(tx("estudio"), `<div class="mesa-barra h-barra"><i style="width:${secs.length ? Math.round((hechas / secs.length) * 100) : 0}%"></i></div><p class="h-nota">${esc(tx("progreso")(hechas, secs.length))}</p>
      ${leyendo ? `<button class="btn h-ancho" data-marc>${IC.cinta}${esc(tx(hayMarc ? "quitarMarc" : "ponerMarc"))}</button>` : ""}
      ${marcs.length ? `<h4>${esc(tx("marcadores"))} · ${marcs.length}</h4>${lista(marcs, "marcadores")}` : ""}
      ${res.length ? `<h4>${esc(tx("resaltados"))} · ${res.length}</h4>${lista(res, "resaltados")}` : ""}
      ${notas.length ? `<h4>${esc(t("notas"))} · ${notas.length}</h4>${lista(notas)}` : ""}
      ${favs.length ? `<h4>${esc(tx("misFav"))} · ${favs.length}</h4>${lista(favs)}` : ""}
      <a class="h-enlace" data-volver href="#/mi-estudio">${I.estudio}<span>${esc(t("misCosas"))}</span></a>`);
    h += sec(tx("dic"), `<p class="h-nota">${esc(tx("dicAyuda"))}</p>`, "");
    h += sec(tx("calendario"), `<a class="h-enlace" data-volver href="#/diario">${IC.cal}<span><b lang="he">${esc(X.fechaHebrea(new Date()))}</b> · ${esc(tx("estudioDiario"))}</span></a>`);
    return h;
  }
  function clicPanel(e) {
    const b = e.target.closest("button, a"); if (!b) return;
    const d = b.dataset, repintar = () => { X.repintar(); X.reconstruirVoz(); };
    if (b.tagName === "A") { if (!fijo()) abrirPanel(false); return; }
    if (d.pest) { pest = d.pest; prefs.panel = pest; X.guardarPrefs(); pintarPanel(); }
    else if ("cerrar" in d) abrirPanel(false);
    else if (d.tefir) { if (!fijo()) abrirPanel(false); X.irParteTefila(d.tefir, +d.i); }
    else if ("jitas" in d) { if (!fijo()) abrirPanel(false); X.hojaJitas(); }
    else if (d.lect) cambiarLectura(d.lect);
    else if (d.papel) ponerPapel(d.papel);
    else if (d.idl) { if (X.capasArriba()) X.ponerIdiomaArriba(d.idl); else X.ponerIdiomas({ [d.idl]: !X.idiomasLec()[d.idl] }); pintarPanel(); }
    else if (d.idapp) X.ponerIdiomaApp(d.idapp);
    else if (d.tam && enTefila()) X.pasoTam(+d.tam * 2);
    else if (d.tam) { prefs.tam = Math.max(18, Math.min(34, (prefs.tam || 23) + +d.tam)); X.guardarPrefs(); reacomodar(); }
    else if ("foco" in d) concentrar(!prefs.concentracion);
    else if ("mas" in d) { if (!fijo()) abrirPanel(false); X.abrirAjustes(); }
    else if (d.nikud != null) { prefs.capas = Object.assign({}, prefs.capas, { nikud: d.nikud === "1" }); X.guardarPrefs(); repintar(); }
    else if (d.lc) { prefs.idiomaCapas = d.lc; X.guardarPrefs(); repintar(); }
    else if (d.capa2) { prefs.capas = Object.assign({}, prefs.capas, { [d.capa2]: !prefs.capas[d.capa2] }); X.guardarPrefs(); repintar(); }
    else if (d.modo2) { prefs.modoLectura = d.modo2; X.guardarPrefs(); repintar(); }
    else if (d.com != null) elegirComentarista(d.com);
    else if ("oir" in d) { if (X.voz.activa) (X.voz.pausado ? X.reanudarVoz() : X.pausarVoz()); else { const ref = refVisible() || (lec.d.segmentos[0] || {}).ref; X.empezarVoz(ref, true); } setTimeout(pintarPanel, 60); }
    else if (d.vel) { X.cambiarVelocidad(+d.vel); pintarPanel(); }
    else if ("voz" in d) { if (!fijo()) abrirPanel(false); X.abrirAjustesVoz(); }
    else if ("marc" in d) alternarMarcador();
    else if (d.quita) { const c = datos.cols.find((x) => x.id === d.quita); if (c) { c.items = c.items.filter((x) => !(x.ref === d.ref && String(x.at || 0) === d.at)); X.persistir("cols"); if (enLector()) X.repintar(); else pintarPanel(); } }
  }
  function alternarMarcador() {
    const ref = refVisible(), g = ref && X.segPorRef(ref); if (!g) return;
    const c = col("marcadores", tx("marcadores")), i = c.items.findIndex((x) => x.ref === ref);
    if (i >= 0) c.items.splice(i, 1); else c.items.unshift({ ref, obra: lec.obra.id, seccion: lec.seccion.id, extracto: X.extracto(g), at: Date.now() });
    X.persistir("cols"); aviso(tx(i >= 0 ? "marcQuitado" : "marcPuesto")); pintarPanel(); if (L.flujo) alCambiarPagina();
  }
  function irAReferencia(q) {
    q = String(q || "").trim(); const o = oActual(); if (!q || !o) return;
    const secs = o.secciones || [], ir = (h) => { if (!fijo()) abrirPanel(false); location.hash = h; };
    const lado = (x) => (x ? (/[aא]/i.test(x) ? "a" : "b") : "");
    const seccion = (n, l) => secs.find((x) => x.id === n + l) || (!l && (secs.find((x) => x.id === n + "a") || secs.find((x) => new RegExp("(^|\\s)" + n + "$").test(tituloPlano(x)))));
    let m = q.match(/^(\d+)\s*([abאב])?$/i);
    if (m) { const s = seccion(m[1], lado(m[2])); if (s) return ir(`#/leer/${o.id}/${encodeURIComponent(s.id)}`); }
    m = q.match(/^(\d+)\s*([abאב])?\s*[:.,\s]\s*(\d+)$/i);
    if (m) { const s = seccion(m[1], lado(m[2])); if (s) return ir(`#/leer/${o.id}/${encodeURIComponent(s.id)}?s=${encodeURIComponent(`${o.id}.${s.id}.${m[3]}`)}`); }
    const r = X.buscarReferencia(q);
    if (r) return ir(`#/leer/${r.o.id}/${encodeURIComponent(r.s.id)}${r.ref ? "?s=" + encodeURIComponent(r.ref) : ""}`);
    ir("#/buscar?q=" + encodeURIComponent(q));
  }

  /* =========================================================
     Comentaristas: uno activo; su explicación se abre en una vista propia
     ========================================================= */
  async function cargarVinculos(o, s) {
    const clave = "vinc3:" + o.id + "/" + s.id;
    let v = alm.get(clave, null) || (o.id === "shulchan-aruj-yore-dea" ? alm.get("vinc2:" + s.id, null) : null) || (await X.idb.get(clave));
    if (!v && J.sb) { try { const r = await J.sb.from("vinculos").select("base, coment").like("base", `${o.id}.${s.id}.%`); if (!r.error) { v = r.data; alm.set(clave, v); } } catch (e) { /* sin conexión */ } }
    return v || [];
  }
  async function prepararComentarios() {
    const o = lec.obra, s = lec.seccion;
    L.disp = []; L.mapa = {};
    if (!o || !s || o.comenta) return false;
    L.disp = X.comentariosDe(o.id).filter((c) => (c.secciones || []).some((x) => x.id === s.id));
    if (!L.disp.length) return false;
    const v = await cargarVinculos(o, s);
    if (lec.seccion !== s) return false;
    const mapa = {};
    v.forEach(({ base, coment }) => { const id = coment.split(".")[0]; ((mapa[base] = mapa[base] || {})[id] = mapa[base][id] || []).push(coment); });
    Object.values(mapa).forEach((m) => Object.values(m).forEach((l) => l.sort((a, b) => +a.split(".")[2] - +b.split(".")[2])));
    L.mapa = mapa;
    return true;
  }
  function comActivo() {
    const d = L.disp || [];
    if (!d.length || prefs.comentAct === "") return null;
    return d.find((c) => (X.etiquetaDe(c).es || c.id) === prefs.comentAct) || d[0];
  }
  async function comentarios() {
    L.disp = []; L.mapa = {}; pintarPestanas();
    const hay = await prepararComentarios();
    pintarPestanas(); if (pest === "herr") pintarPanel();
    if (hay) marcarComentarios();
  }
  function pintarPestanas() {
    if (!L.ml) return;
    const cm = comActivo();
    const h = (L.disp || []).map((c) => `<button class="ml-pes" data-com="${esc(c.id)}" aria-pressed="${cm === c}" title="${esc(nom(X.etiquetaDe(c)))}"><span lang="he">${esc(X.etiquetaDe(c).he || nom(X.etiquetaDe(c)))}</span></button>`).join("");
    $$(".ml-pest", L.ml).forEach((el) => { el.innerHTML = h; });
  }
  function marcarComentarios() {
    if (!L.flujo) return;
    $$(".cm-fila", L.flujo).forEach((x) => x.remove());
    const cm = comActivo();
    if (cm) {
      const he = X.etiquetaDe(cm).he || nom(X.etiquetaDe(cm));
      $$("article.seif", L.flujo).forEach((art) => {
        const l = (L.mapa[art.dataset.ref] || {})[cm.id]; if (!l) return;
        art.insertAdjacentHTML("beforeend", `<div class="cm-fila" dir="rtl"><span class="cm-nom" lang="he">${esc(he)}</span>${l.map((c) => `<button class="cm-m" data-cm="${esc(c)}" data-base="${esc(art.dataset.ref)}" aria-label="${esc(nom(X.etiquetaDe(cm)))} ${sinPuntos(+c.split(".")[2])}" lang="he">${sinPuntos(+c.split(".")[2])}</button>`).join("")}</div>`);
      });
    }
    reacomodar();
  }
  function elegirComentarista(id) {
    const cm = (L.disp || []).find((c) => c.id === id);
    // "Ninguno", o volver a tocar el que ya está: queda sin comentarista
    prefs.comentAct = !cm || comActivo() === cm ? "" : X.etiquetaDe(cm).es || cm.id;
    X.guardarPrefs(); pintarPestanas(); marcarComentarios(); pintarPanel();
  }
  const dirDe = (s) => (/[א-ת]/.test(String(s).slice(0, 40)) ? "rtl" : "ltr");
  function htmlComentario(x, marcado) {
    const c = prefs.capas, LC = prefs.idiomaCapas;
    const he = c.nikud && x.nikud ? x.nikud : (x.original || X.sinNikud(x.nikud || ""));
    const corte = he.search(/\s[–-]\s|[.:](\s|$)/), hayDh = corte > 0 && corte < 90;
    const pick = (obj) => (!obj ? null : obj[LC] || (LC === "he" ? obj.es || obj.en || null : null));
    const tr = pick(x.traduccion), ex = pick(x.explicacion);
    return `<article class="cm-seg ${marcado ? "elegido" : ""}" id="cm-${esc(x.ref)}">
      <span class="cm-n" lang="he">${esc(x.num || "")}</span>
      <p class="original" lang="he" dir="rtl">${hayDh ? `<b>${esc(he.slice(0, corte))}</b>${esc(he.slice(corte))}` : esc(he)}</p>
      ${c.traduccion && tr && dirDe(tr) === "ltr" ? `<p class="cm-tr" dir="ltr">${esc(tr)}</p>` : ""}
      ${c.explicacion && ex ? `<div class="capa explicacion" dir="${dirDe(ex)}"><span class="capa-etq">${esc(t("explicacion"))}</span>${esc(ex)}</div>` : ""}
      ${c.traduccion && !tr ? `<p class="cm-falta">${esc(t("capaNoDisp"))}</p>` : ""}
    </article>`;
  }
  function cerrarComentario() { const c = $(".ml-coment"); if (c) c.remove(); mostrarControles(); }
  async function verComentario(cmId, baseRef, cRef) {
    const cm = (window.COMENTARIOS || []).find((c) => c.id === cmId), s = lec.seccion, o = lec.obra; if (!cm || !s) return;
    const ruta = `#/leer/${cm.id}/${encodeURIComponent(s.id)}?s=${encodeURIComponent(cRef)}&v=${encodeURIComponent(baseRef)}`;
    if (!activo() || !L.ml) { cerrarHoja(); location.hash = ruta; return; }
    cerrarHoja(); cerrarComentario();
    const g = X.segPorRef(baseRef), et = X.etiquetaDe(cm), lista = ((L.mapa[baseRef] || {})[cm.id]) || [cRef];
    const caja = document.createElement("div"); caja.className = "ml-coment"; caja.setAttribute("role", "dialog"); caja.setAttribute("aria-label", nom(et));
    const cab = `<div class="cm-cab"><button class="btn cm-volver" data-volver><span class="espejo">${I.atras}</span>${esc(tx("volver"))}</button></div>
      <header class="cm-tit"><b lang="he">${esc(et.he || nom(et))}</b><span>${esc(nom(et))} ${esc(tx("sobre"))} ${esc(o ? nom(o.titulo) : "")} · ${esc(nom(s.titulo))}${g && g.num ? " · " + esc(g.num) : ""}</span></header>
      ${g ? `<blockquote class="cm-base" lang="he" dir="rtl">${esc(prefs.capas.nikud && g.nikud ? g.nikud : (g.original || ""))}</blockquote>` : ""}`;
    caja.innerHTML = cab + `<p class="h-nota">${esc(tx("cargando"))}</p>`;
    $(".ml-libro", L.ml).appendChild(caja);
    caja.addEventListener("click", (e) => { if (e.target.closest("[data-volver]")) cerrarComentario(); });
    const b = $("[data-volver]", caja); if (b) b.focus({ preventScroll: true });
    let d = null; try { d = await X.cargarSeccion(cm.id, s.id); } catch (e) { d = null; }
    if (!caja.isConnected) return;
    const segs = d ? (d.segmentos || []).filter((x) => lista.includes(x.ref)) : [];
    caja.innerHTML = cab + (segs.length ? segs.map((x) => htmlComentario(x, x.ref === cRef && segs.length > 1)).join("") : `<p class="h-nota">${esc(tx("sinComentSeg"))}</p>`)
      + `<div class="cm-pie"><button class="btn" data-volver>${esc(tx("volver"))}</button><a class="btn" href="${esc(ruta)}">${esc(tx("abrirCompleto", nom(et)))}</a></div>`;
    const el = document.getElementById("cm-" + cRef); if (el && segs.length > 1) el.scrollIntoView({ block: "center" });
  }

  /* =========================================================
     Resaltado, diccionario y referencias cruzadas
     ========================================================= */
  let resNuevo = null, tRes = 0; // el recién pintado se anima una sola vez
  function marcasDe(ref, clave) { const r = resaltados().filter((x) => x.ref === ref && x.b === clave); return r.length ? r : null; }
  function claseSeif(ref) { const r = resaltados().find((x) => x.ref === ref && !x.b); return r ? `res-seg res-${r.color}${ref === resNuevo ? " res-nuevo" : ""}` : ""; }
  function resaltar(ref, color, rango) {
    const g = X.segPorRef(ref); if (!g || !lec.obra) return;
    const c = col("resaltados", tx("resaltados"));
    if (rango) c.items = c.items.filter((x) => !(x.ref === ref && x.b === rango.b && x.a < rango.z && x.z > rango.a));
    else c.items = c.items.filter((x) => !(x.ref === ref && !x.b));
    if (color) c.items.unshift(Object.assign({ ref, obra: lec.obra.id, seccion: lec.seccion.id, extracto: rango ? X.sinNikud(rango.txt).slice(0, 90) : X.extracto(g), color, at: Date.now() }, rango ? { b: rango.b, a: rango.a, z: rango.z } : {}));
    X.persistir("cols"); getSelection().removeAllRanges(); ocultarSel(); X.repintar();
  }
  let $sel = null, sel = null, tSel = 0;
  function ocultarSel() { if ($sel) $sel.hidden = true; sel = null; }
  function alSeleccionar() {
    const s = getSelection();
    if (!enLector() || !s || s.isCollapsed || !s.rangeCount) return ocultarSel();
    const txt = String(s).trim(), r = s.getRangeAt(0);
    const nodo = (n) => (n.nodeType === 1 ? n : n.parentElement);
    const ini = nodo(r.startContainer), fin = nodo(r.endContainer), art = ini && ini.closest("article.seif");
    if (!txt || !art || !fin || fin.closest("article.seif") !== art) return ocultarSel();
    const wDe = (n, adelante) => { const el = nodo(n); if (el.closest(".w")) return el.closest(".w"); const v = n.nodeType === 3 ? (adelante ? n.nextElementSibling : n.previousElementSibling) : null; return v && v.classList && v.classList.contains("w") ? v : null; };
    const w1 = wDe(r.startContainer, true), w2 = wDe(r.endContainer, false);
    const bloque = w1 && w1.parentElement.closest("[id]");
    sel = { ref: art.dataset.ref, txt, he: /[א-ת]/.test(txt), rango: null };
    if (w1 && w2 && bloque && /^b\d+-/.test(bloque.id) && bloque.contains(w2) && +w2.dataset.o >= +w1.dataset.o)
      sel.rango = { b: bloque.id.replace(/^b\d+-/, ""), a: +w1.dataset.o, z: +w2.dataset.o + w2.textContent.length, txt };
    if (!$sel) {
      $sel = document.createElement("div"); $sel.className = "sel-barra"; $sel.setAttribute("role", "toolbar"); cuerpo.appendChild($sel);
      $sel.addEventListener("pointerdown", (e) => e.preventDefault());
      $sel.addEventListener("click", (e) => {
        const b = e.target.closest("button"); if (!b || !sel) return;
        const a = b.dataset.sel, x = sel;
        if (a === "dic") { ocultarSel(); diccionario(x.txt, x.ref); }
        else if (a === "res") resaltar(x.ref, b.dataset.color, x.rango);
        else if (a === "quitar") resaltar(x.ref, "", x.rango);
        else if (a === "copiar") { X.copiarTexto(x.txt).then((ok) => { if (ok) aviso(t("copiado")); }); getSelection().removeAllRanges(); ocultarSel(); }
      });
    }
    const yaRes = sel.rango && resaltados().some((x) => x.ref === sel.ref && x.b === sel.rango.b && x.a < sel.rango.z && x.z > sel.rango.a);
    $sel.innerHTML = `${sel.he ? `<button data-sel="dic">${IC.dic}<span>${esc(tx("dic"))}</span></button>` : ""}
      ${sel.rango ? `<span class="sel-colores" aria-label="${esc(tx("resaltar"))}">${COLORES.map((c) => `<button data-sel="res" data-color="${c}" class="punto-res res-${c}" aria-label="${esc(tx("resaltar"))} ${c}"></button>`).join("")}${yaRes ? `<button data-sel="quitar" class="punto-res sin" aria-label="${esc(tx("quitarRes"))}">${I.cerrar}</button>` : ""}</span>` : ""}
      <button data-sel="copiar">${I.copiar}<span>${esc(t("copiar"))}</span></button>`;
    $sel.hidden = false;
    const rc = r.getBoundingClientRect(), w = $sel.offsetWidth, alto = $sel.offsetHeight;
    const abajo = rc.bottom + alto + 18 < innerHeight;
    $sel.style.left = Math.max(8, Math.min(innerWidth - w - 8, rc.left + rc.width / 2 - w / 2)) + "px";
    $sel.style.top = (abajo ? rc.bottom + 10 : Math.max(8, rc.top - alto - 10)) + "px";
  }
  document.addEventListener("selectionchange", () => { clearTimeout(tSel); tSel = setTimeout(alSeleccionar, 260); });

  // Acciones nuevas en la hoja de cada pasaje (resaltar y referencias)
  function htmlAcciones(g, acc) {
    const tiene = resaltados().some((x) => x.ref === g.ref);
    return `${window.Premium && window.Premium.puedeIA() ? acc("ia", window.Premium.IC.chispa, window.Premium.T().preguntar) : ""}${acc("refs", IC.enlace, tx("refsAcc"))}
      ${htmlEstuche(g)}`;
  }
  // Estuche de resaltadores: se toca uno, sube, y pinta el pasaje de muestra antes de pintarlo en el libro
  const colorDe = (ref) => (resaltados().find((x) => x.ref === ref && !x.b) || {}).color || "";
  function htmlMuestra(g) {
    const txt = String((prefs.capas.nikud && g.nikud) || g.original || g.nikud || "").replace(/<[^>]*>/g, ""), corto = txt.length > 150 ? txt.slice(0, 150).replace(/\s+\S*$/, "").replace(/[.,:;\s]+$/, "") + "…" : txt, c = colorDe(g.ref);
    return `<div class="res-muestra" lang="he" dir="rtl"><span class="trazo ${c ? "res-" + c : "sin-color"}">${esc(corto)}</span></div>`;
  }
  function htmlEstuche(g) {
    const c = colorDe(g.ref), hay = c || resaltados().some((x) => x.ref === g.ref);
    const N = { es: { oro: "Amarillo", verde: "Verde", rosa: "Rosa", azul: "Azul", sin: "Borrar" }, en: { oro: "Yellow", verde: "Green", rosa: "Pink", azul: "Blue", sin: "Erase" }, he: { oro: "צהוב", verde: "ירוק", rosa: "ורוד", azul: "כחול", sin: "מחיקה" } }[prefs.idiomaApp] || {};
    const lapiz = `<svg viewBox="0 0 48 132" aria-hidden="true"><path class="r-punta" d="M17 24V11.500L31 4v20z"/><path class="r-cuello" d="M13 40c0-9 3-16 4-17h14c1 1 4 8 4 17z"/><rect class="r-cuerpo" x="8" y="38" width="32" height="100" rx="6"/><rect class="r-luz" x="13" y="44" width="5" height="88" rx="2.500"/><rect class="r-faja" x="8" y="52" width="32" height="7"/></svg>`;
    const goma = `<svg viewBox="0 0 48 132" aria-hidden="true"><path class="g-goma" d="M9 40V24c0-7 5-11 15-11s15 4 15 11v16z"/><rect class="g-funda" x="8" y="38" width="32" height="100" rx="4"/><rect class="g-raya" x="8" y="50" width="32" height="6"/></svg>`;
    return `<div class="estuche" role="group" aria-label="${esc(tx("resaltar"))}" data-rref="${esc(g.ref)}">
      ${COLORES.map((k) => `<button type="button" data-res="${k}" class="res-lapiz res-${k}" aria-pressed="${k === c}" aria-label="${esc(tx("resaltar"))}: ${esc(N[k] || k)}">${lapiz}<span>${esc(N[k] || k)}</span></button>`).join("")}
      ${hay ? `<button type="button" data-res="" class="res-lapiz goma" aria-label="${esc(tx("quitarRes"))}">${goma}<span>${esc(N.sin)}</span></button>` : ""}<i class="estuche-frente" aria-hidden="true"></i></div>`;
  }
  function pintarCon(b) {
    const caja = b.closest(".estuche"), ref = caja.dataset.rref, color = b.dataset.res, m = $("#hoja .res-muestra .trazo");
    $$(".res-lapiz", caja).forEach((x) => x.setAttribute("aria-pressed", x === b));
    if (m) { m.className = "trazo sin-color"; void m.offsetWidth; if (color) m.className = `trazo res-${color} pintando`; }
    if (navigator.vibrate) navigator.vibrate(12);
    clearTimeout(tRes);
    // Se ve el trazo, y recién ahí se cierra y se pinta en el libro
    tRes = setTimeout(() => {
      if (!enLector()) return;
      cerrarHoja();
      if (color) { resNuevo = ref; resaltar(ref, color, null); setTimeout(() => { resNuevo = null; const a = $(".seif.res-nuevo"); if (a) a.classList.remove("res-nuevo"); }, 1300); }
      else { const c = col("resaltados", tx("resaltados")); c.items = c.items.filter((x) => x.ref !== ref); X.persistir("cols"); X.repintar(); }
    }, color ? 720 : 380);
  }
  function accion(a, g) {
    if (a === "refs") { hojaRefs(g); return true; }
    if (a === "ia" && window.Premium) { cerrarHoja(); setTimeout(() => window.Premium.chat({ ref: g.ref, titulo: nom(X.lec.obra.titulo) + " · " + g.ref.split(".").slice(1).join(" ") }), 60); return true; }
    return false;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("button"); if (!b) return;
    if (b.dataset.res != null && b.closest("#hoja")) {
      pintarCon(b);
    }
    else if ("focoX" in b.dataset) concentrar(false);
    else if (b.dataset.cm) { e.stopPropagation(); verComentario(b.dataset.cm.split(".")[0], b.dataset.base, b.dataset.cm); }
    else if (b.dataset.com != null && b.closest(".ml-pest")) elegirComentarista(b.dataset.com);
    else if (b.dataset.lect && b.closest(".ml-libro")) cambiarLectura(b.dataset.lect);
    else if (b.dataset.gen) generar(b);
    else if (b.dataset.auto) resolverAuto(b);
  });

  /* ---------- Títulos de Sefaria ↔ libros de Jabruta (para enlazar referencias) ---------- */
  const nz = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  function armarMapaSef() {
    mapaSef = { g: {}, m: {}, t: {}, x: {}, r: {} };
    (window.OBRAS || []).forEach((o) => {
      const en = nz(o.titulo.en); if (!en) return;
      if (/^bavli-/.test(o.id)) mapaSef.g[en] = o; else if (/^mishna-/.test(o.id)) mapaSef.m[en] = o; else if (/^tanaj-/.test(o.id)) mapaSef.t[en] = o;
      if (/^rambam-/.test(o.id)) (o.secciones || []).forEach((s) => { const m = (s.titulo.en || "").match(/^(.*\S)\s+(\d+)$/); if (m) (mapaSef.r[nz(m[1])] = mapaSef.r[nz(m[1])] || { o, caps: {} }).caps[m[2]] = s.id; });
    });
    const S = (EST && EST.sef) || {};
    Object.keys(S).forEach((id) => { const o = X.obraPorId(id); if (o && !o.comenta) mapaSef.x[nz(S[id])] = o; });
  }
  function rutaSefaria(ref) {
    if (!mapaSef) armarMapaSef();
    const m = String(ref || "").match(/^(.*?)\s+(\d+[ab]?)(?:[:.](\d+))?(?:[:.]\d+)*(?:\s*-.*)?$/); if (!m) return null;
    const tit = m[1], esDaf = /[ab]$/.test(m[2]); let o = null, sid = m[2];
    if (/^Mishnah /.test(tit)) o = mapaSef.m[nz(tit.slice(8))];
    else if (/^Mishneh Torah, /.test(tit)) { const R = mapaSef.r[nz(tit.slice(15))]; if (R && R.caps[m[2]]) { o = R.o; sid = R.caps[m[2]]; } }
    else o = mapaSef.x[nz(tit)] || (esDaf ? mapaSef.g[nz(tit)] : mapaSef.t[nz(tit)] || (/^Pirkei /.test(tit) ? mapaSef.m[nz(tit)] : null)) || null;
    const s = o && (o.secciones || []).find((x) => x.id === sid); if (!s) return null;
    return { o, s, ref: m[3] ? `${o.id}.${s.id}.${m[3]}` : null, href: `#/leer/${o.id}/${encodeURIComponent(s.id)}${m[3] ? "?s=" + encodeURIComponent(`${o.id}.${s.id}.${m[3]}`) : ""}` };
  }
  function tituloSefaria(o, s) {
    const en = o.titulo.en || "";
    if (/^bavli-/.test(o.id) && en) return [en, s.id];
    if (/^mishna-/.test(o.id) && en) return [/^Pirkei /.test(en) ? en : "Mishnah " + en, s.id];
    if (/^tanaj-/.test(o.id) && en) return [en, s.id];
    if (EST && EST.sef && EST.sef[o.id]) return [EST.sef[o.id], s.id];
    const m = /^rambam-/.test(o.id) && (s.titulo.en || "").match(/^(.*\S)\s+(\d+)$/);
    return m ? ["Mishneh Torah, " + m[1], m[2]] : null;
  }
  // HTML de Sefaria → sólo texto, cursivas y enlaces a lo que hay en Jabruta
  function limpiaHTML(html) {
    let out = "";
    const raiz = new DOMParser().parseFromString("<div>" + String(html || "") + "</div>", "text/html").body.firstChild;
    const anda = (n) => n.childNodes.forEach((c) => {
      if (c.nodeType === 3) out += esc(c.nodeValue);
      else if (c.nodeType === 1) {
        const tag = c.tagName;
        if (tag === "A" && c.getAttribute("data-ref")) { const r = rutaSefaria(c.getAttribute("data-ref")); out += r ? `<a class="ref-x" href="${esc(r.href)}">${esc(c.textContent)}</a>` : esc(c.textContent); }
        else if (tag === "I" || tag === "B" || tag === "EM" || tag === "STRONG") { out += `<${tag.toLowerCase()}>`; anda(c); out += `</${tag.toLowerCase()}>`; }
        else if (tag === "BR") out += " ";
        else anda(c);
      }
    });
    if (raiz) anda(raiz);
    return out;
  }
  const hojaAbierta = () => { const h = $("#hoja"); return !!h && !h.hidden && !h.classList.contains("fuera"); };
  let pedido = 0;
  const soloHebreo = (w) => X.sinNikud(w).replace(/[־]/g, " ").replace(/[^א-ת\s]/g, "").replace(/\s+/g, " ").trim();
  async function diccionario(txt, ref, elegida) {
    const palabras = soloHebreo(txt).split(" ").filter(Boolean).slice(0, 5); if (!palabras.length) return;
    const w = elegida && palabras.includes(elegida) ? elegida : palabras[0];
    const g = X.segPorRef(ref), LC = prefs.idiomaCapas;
    const fr = g && (g.frases || []).find((f) => soloHebreo(f.he || "").split(" ").includes(w) && f.tr && (f.tr[LC] || f.tr.es));
    const trSeg = g && g.traduccion && (g.traduccion[LC] || g.traduccion.es || g.traduccion.en);
    const contexto = fr ? `<div class="dic-ctx"><small>${esc(tx("enPasaje"))}</small><b lang="he" dir="rtl">${esc(fr.he)}</b><span>${esc(fr.tr[LC] || fr.tr.es)}</span></div>`
      : trSeg && dirDe(trSeg) === "ltr" ? `<div class="dic-ctx"><small>${esc(tx("enPasaje"))}</small><span>${esc(String(trSeg).slice(0, 260))}${String(trSeg).length > 260 ? "…" : ""}</span></div>` : "";
    const cab = `<h2 class="dic-tit" lang="he" dir="rtl">${esc(w)}</h2>
      ${palabras.length > 1 ? `<div class="chips dic-chips" dir="rtl">${palabras.map((p) => `<button class="chip" data-dic="${esc(p)}" aria-pressed="${p === w}" lang="he">${esc(p)}</button>`).join("")}</div>` : ""}${contexto}`;
    const atar = () => {
      $$("#hoja [data-dic]").forEach((b) => b.onclick = () => diccionario(txt, ref, b.dataset.dic));
      $$("#hoja a.ref-x").forEach((a) => a.addEventListener("click", cerrarHoja));
    };
    abrirHoja(cab + `<p class="nota-voz" id="dic-res">${esc(tx("buscando"))}</p>`, atar);
    const yo = ++pedido;
    let lista = null;
    try { const r = await fetch("https://www.sefaria.org/api/words/" + encodeURIComponent(w)); lista = r.ok ? await r.json() : null; } catch (e) { lista = null; }
    if (yo !== pedido || !hojaAbierta() || !$("#dic-res")) return; // la hoja ya se cerró o se pidió otra cosa
    if (!Array.isArray(lista)) { $("#dic-res").textContent = tx("dicOffline"); window.Red.fallo("refs"); return; }
    const sentidos = (c, out) => {
      if (!c || out.length >= 14) return out;
      if (c.definition) out.push(`${c.number ? `<b>${esc(c.number)}</b> ` : ""}${limpiaHTML(c.definition)}`);
      (c.senses || []).forEach((x) => sentidos(x, out));
      return out;
    };
    const entradas = lista.filter((e) => e && e.content).slice(0, 6).map((e) => {
      const S = sentidos(e.content, []).filter((x) => x.replace(/<[^>]+>/g, "").trim());
      return S.length ? `<article class="dic-ent"><header><b lang="he" dir="rtl">${esc(e.headword || w)}</b><small>${esc(e.parent_lexicon || "")}</small></header><ol dir="auto">${S.map((x) => `<li>${x}</li>`).join("")}</ol></article>` : "";
    }).join("");
    abrirHoja(cab + (entradas || `<p class="nota-voz" id="dic-res">${esc(tx("dicNada"))}</p>`)
      + (entradas ? `<p class="nota-voz" id="dic-res">${[tx("dicFuente"), tx("dicIngles")].filter(Boolean).map(esc).join(" · ")}</p>` : ""), atar);
  }
  async function hojaRefs(g) {
    const o = lec.obra, s = lec.seccion; if (!o || !s) return;
    if (!o.comenta && !Object.keys(L.mapa || {}).length) await prepararComentarios();
    const com = (L.mapa || {})[g.ref] || {};
    const internos = (L.disp || []).filter((cm) => com[cm.id]).map((cm) => `<li><button class="fila" data-vercom="${esc(com[cm.id][0])}"><span class="fila-ic heb" lang="he">${esc((X.etiquetaDe(cm).he || "").slice(0, 3))}</span><span class="fila-txt"><b>${esc(nom(X.etiquetaDe(cm)))}</b><small>${com[cm.id].length}</small></span>${J.flechaAdelante()}</button></li>`).join("");
    const cab = `<h2>${esc(tx("refs"))}</h2><div class="cita" lang="he">${esc(X.extracto(g))}…</div>
      ${internos ? `<h3 class="refs-h">${esc(tx("comentSobre"))}</h3><ul class="lista">${internos}</ul>` : ""}`;
    const atar = () => {
      $$("#hoja [data-vercom]").forEach((b) => b.onclick = () => verComentario(b.dataset.vercom.split(".")[0], g.ref, b.dataset.vercom));
      $$("#hoja a.fila").forEach((a) => a.addEventListener("click", cerrarHoja));
    };
    const T = tituloSefaria(o, s), seg = g.ref.split(".")[2];
    if (!T) { abrirHoja(cab + (internos ? "" : `<p class="nota-voz">${esc(tx("sinRefs"))}</p>`), atar); return; }
    abrirHoja(cab + `<p class="nota-voz" id="refs-ext">${esc(tx("buscandoRefs"))}</p>`, atar);
    const yo = ++pedido;
    let lista = null;
    try { const r = await fetch(`https://www.sefaria.org/api/links/${encodeURIComponent(T[0].replace(/ /g, "_"))}.${encodeURIComponent(T[1])}.${encodeURIComponent(seg)}?with_text=0`); lista = r.ok ? await r.json() : null; } catch (e) { lista = null; }
    if (yo !== pedido || !hojaAbierta() || !$("#refs-ext")) return;
    if (!Array.isArray(lista)) { $("#refs-ext").textContent = tx("refsOffline"); window.Red.fallo("refs"); return; }
    const vistos = new Set(), porCat = {}; let fuera = 0;
    lista.forEach((l) => {
      if (!l || !l.ref || l.category === "Commentary" || l.category === "Quoting Commentary") return;
      const r = rutaSefaria(l.ref);
      if (!r) { fuera++; return; }
      if (vistos.has(r.href)) return; vistos.add(r.href);
      (porCat[r.o.categoria] = porCat[r.o.categoria] || []).push(r);
    });
    const cats = Object.keys(porCat);
    const html = cats.map((c) => `<h3 class="refs-h">${esc(nom((X.catPorId(c) || {}).nombre) || c)}</h3><ul class="lista">${porCat[c].slice(0, 25).map((r) => `<li><a class="fila" href="${esc(r.href)}"><span class="fila-ic">${IC.enlace}</span><span class="fila-txt"><b>${esc(nom(r.o.titulo))} · ${esc(nom(r.s.titulo))}${r.ref ? ":" + esc(r.ref.split(".")[2]) : ""}</b><small lang="he">${esc(r.o.titulo.he || "")} ${esc(r.s.titulo.he || "")}</small></span>${J.flechaAdelante()}</a></li>`).join("")}</ul>`).join("");
    abrirHoja(cab + (html || (internos ? "" : `<p class="nota-voz">${esc(tx("sinRefs"))}</p>`))
      + `<p class="nota-voz" id="refs-ext">${fuera ? esc(tx("masRefs", fuera)) : ""}</p>`, atar);
  }

  /* ---------- Traducción automática (revisable) cuando falta ---------- */
  const esAdmin = () => J.sesion && J.sesion.rol === "admin";
  function htmlFalta(b) {
    if (!esAdmin() || !J.sb || (b.tipo !== "tr" && b.tipo !== "ex")) return "";
    return ` <button class="gen-btn" data-gen="${esc(b.ref)}" data-tipo="${b.tipo}">${esc(tx("generar"))}</button>`;
  }
  // En textos que ya tienen traducción o explicación: botón chico para rehacerla (sólo admin)
  function htmlRehacer(b) {
    if (!esAdmin() || !J.sb || (b.tipo !== "tr" && b.tipo !== "ex")) return "";
    return `<span class="auto-barra rehacer"><button class="gen-btn" data-gen="${esc(b.ref)}" data-tipo="${b.tipo}" data-rehacer="1">↻ ${b.tipo === "tr" ? "Rehacer traducción" : "Rehacer explicación"}</button></span>`;
  }
  function htmlAuto(b) {
    return `<span class="auto-barra"><em>${esc(tx("auto"))}</em><button class="gen-btn" data-auto="guardar" data-ref="${esc(b.ref)}" data-tipo="${b.tipo}">${esc(t("guardar"))}</button><button class="gen-btn" data-auto="descartar" data-ref="${esc(b.ref)}" data-tipo="${b.tipo}">${esc(tx("descartar"))}</button><button class="gen-btn" data-gen="${esc(b.ref)}" data-tipo="${b.tipo}" data-rehacer="1">↻ Otra vez</button></span>`;
  }
  // Opciones (las mismas que el Panel → Traducir, y se recuerdan)
  const OPC_TR = "jabruta-opc-traducir";
  const PRECIO = { "claude-sonnet-5-5": [3, 15], "claude-opus-5-5": [15, 75], "claude-haiku-5-5": [1, 5] };
  function opcGuardadas() {
    let o = {}; try { o = JSON.parse(localStorage.getItem(OPC_TR) || "{}"); } catch (e) {}
    return Object.assign({ estilo: "fiel", largo: "normal", nivel: "intermedio", translit: "sefaradi", abrev: true, extra: "", modelo: "claude-sonnet-5-5" }, o);
  }
  function generar(b) {
    const g = X.segPorRef(b.dataset.gen), tipo = b.dataset.tipo; if (!g || b.disabled) return;
    const o = opcGuardadas(), LC = prefs.idiomaCapas, nomL = { es: "español", en: "inglés", he: "hebreo" }[LC] || LC;
    const sel = (id, ops, v) => `<select class="entrada" id="${id}">${ops.map(([k, n]) => `<option value="${k}" ${k === v ? "selected" : ""}>${n}</option>`).join("")}</select>`;
    const campo = (n, h) => `<label class="campo"><span>${n}</span>${h}</label>`;
    abrirHoja(`<h2>${tipo === "tr" ? "Traducción" : "Explicación"} al ${esc(nomL)}</h2>
      <p class="nota-voz" style="margin-top:0">${esc(g.ref)} · ${b.dataset.rehacer ? "se genera una nueva y vos elegís si la guardás" : "todavía no tiene"}</p>
      <div class="gen-form">
      ${tipo === "tr"
        ? campo("Cómo traducir", sel("gn-estilo", [["literal", "Literal (palabra por palabra)"], ["fiel", "Fiel y clara"], ["libre", "Libre, fácil de leer"]], o.estilo))
        : campo("Largo", sel("gn-largo", [["corta", "Corta (1–2 oraciones)"], ["normal", "Normal (2–5 oraciones)"], ["larga", "Detallada (paso a paso)"]], o.largo))}
      ${campo("Para quién", sel("gn-nivel", [["principiante", "Principiante"], ["intermedio", "Intermedio"], ["avanzado", "Avanzado (estudiante de ieshivá)"]], o.nivel))}
      ${campo("Términos", sel("gn-translit", [["sefaradi", "Sefaradí-israelí (Shabat, Guemará)"], ["ashkenazi", "Ashkenazí (Shabbos, Gemore)"]], o.translit))}
      <label class="check"><input type="checkbox" id="gn-abrev" ${o.abrev ? "checked" : ""}> Abrir las abreviaturas (ע״ש, מ״מ…)</label>
      ${campo("Instrucciones extra (opcional)", `<textarea class="entrada" id="gn-extra" rows="2" placeholder="Ej.: más corto; explicá la pregunta del Taz…">${esc(o.extra)}</textarea>`)}
      ${campo("Modelo", sel("gn-modelo", [["claude-sonnet-5-5", "Sonnet (recomendado)"], ["claude-opus-5-5", "Opus (mejor, más caro)"], ["claude-haiku-5-5", "Haiku (barato, más flojo)"]], o.modelo))}
      </div>
      <p class="nota-voz" id="gn-costo"></p>
      <button class="btn pri" id="gn-ir" style="width:100%;justify-content:center">${b.dataset.rehacer ? "↻ Generar de nuevo" : "Generar"}</button>`, () => {
      const h = document.getElementById("hoja") || document;
      const v = (id) => { const e = h.querySelector("#" + id); return e ? (e.type === "checkbox" ? e.checked : e.value) : undefined; };
      const costo = () => {
        const [pi, po] = PRECIO[v("gn-modelo")] || PRECIO["claude-sonnet-5-5"], n = (g.original || "").length / 2;
        const sal = tipo === "tr" ? n * 1.6 : n * ({ corta: 0.4, normal: 0.9, larga: 1.8 })[v("gn-largo") || "normal"];
        h.querySelector("#gn-costo").textContent = `Costo aproximado: US$ ${(((700 + n) * pi + (sal + 60) * po) / 1e6).toFixed(3)}`;
      };
      h.querySelectorAll("select").forEach((x) => x.addEventListener("change", costo)); costo();
      h.querySelector("#gn-ir").onclick = async (e) => {
        const nuevo = Object.assign(opcGuardadas(), { estilo: v("gn-estilo") || o.estilo, largo: v("gn-largo") || o.largo, nivel: v("gn-nivel"), translit: v("gn-translit"), abrev: v("gn-abrev"), extra: (v("gn-extra") || "").trim().slice(0, 1000), modelo: v("gn-modelo") });
        try { localStorage.setItem(OPC_TR, JSON.stringify(nuevo)); } catch (er) {}
        const bt = e.currentTarget; bt.disabled = true; bt.textContent = tx("generando");
        let res = null, err = "";
        try {
          const r = await J.sb.functions.invoke("traducir", { body: { ref: g.ref, prueba: true, modelo: nuevo.modelo, opciones: { tr: tipo === "tr" ? [LC] : [], ex: tipo === "ex" ? [LC] : [], frases: false, estilo: nuevo.estilo, largo: nuevo.largo, nivel: nuevo.nivel, translit: nuevo.translit, abrev: nuevo.abrev, extra: nuevo.extra } } });
          if (r.error) { let d = null; try { d = await r.error.context.json(); } catch (er) { d = null; } err = (d && d.error) || "error"; }
          else res = r.data && r.data.resultado;
        } catch (er) { err = "error"; }
        const campoG = tipo === "tr" ? "traduccion" : "explicacion", texto = res && res[tipo] && res[tipo][LC];
        if (!texto) { aviso(tx(err === "falta_clave" ? "faltaClave" : err === "sin_permiso" ? "sinPermiso" : "errGen")); bt.disabled = false; bt.textContent = "Generar"; return; }
        g._prev = g._prev || {};
        if (!(tipo in g._prev)) g._prev[tipo] = (g[campoG] || {})[LC] || null;   // para poder volver a lo que había
        g[campoG] = Object.assign({}, g[campoG], { [LC]: texto });
        g._auto = Object.assign({}, g._auto, { [tipo]: LC });
        cerrarHoja(); X.repintar();
      };
    });
  }
  async function resolverAuto(b) {
    const g = X.segPorRef(b.dataset.ref), tipo = b.dataset.tipo; if (!g || !g._auto || !g._auto[tipo]) return;
    const campo = tipo === "tr" ? "traduccion" : "explicacion", lc = g._auto[tipo];
    if (b.dataset.auto === "guardar") {
      b.disabled = true;
      const r = await J.sb.from("segmentos").update({ [campo]: g[campo] }).eq("ref", g.ref);
      if (r.error) { aviso(tx("errGen")); b.disabled = false; return; }
      aviso(tx("guardada"));
    } else {
      const c = Object.assign({}, g[campo]), ant = g._prev && g._prev[tipo];
      if (ant) c[lc] = ant; else delete c[lc];
      g[campo] = Object.keys(c).length ? c : null;
    }
    delete g._auto[tipo]; if (g._prev) delete g._prev[tipo];
    X.repintar();
  }

  /* =========================================================
     Descargas: por libro, por perek y desde "Usar sin internet"
     ========================================================= */
  const DX = {
    es: { elegir: "Elegir qué descargar", nota: "Elegí qué libros y perakim guardar para leerlos sin conexión. También podés descargar desde cada libro y cada perek.",
      tit: "Descargas", libro: "Descargar libro", parte: "Descargar", listo: "Descargado", parcial: "{n} guardadas", bajando: "Descargando… {n}%", borrar: "Borrar", borrarTodo: "Borrar todas las descargas",
      todo: "Descargar todo (menos la Guemará)", espacio: "Espacio usado: {n}", error: "No se pudo descargar. Revisá la conexión.", hecho: "Descargado para leer sin internet", borrado: "Descarga borrada",
      secciones: "{n} secciones", confirmar: "¿Borrar todo lo descargado?", ver: "Ver perakim", pesado: "Este libro es grande: puede tardar unos minutos." },
    en: { elegir: "Choose what to download", nota: "Choose which books and chapters to save for offline reading. You can also download from each book and chapter.",
      tit: "Downloads", libro: "Download book", parte: "Download", listo: "Downloaded", parcial: "{n} saved", bajando: "Downloading… {n}%", borrar: "Delete", borrarTodo: "Delete all downloads",
      todo: "Download everything (except Talmud)", espacio: "Space used: {n}", error: "Could not download. Check your connection.", hecho: "Saved for offline reading", borrado: "Download deleted",
      secciones: "{n} sections", confirmar: "Delete everything downloaded?", ver: "See chapters", pesado: "This is a large book: it may take a few minutes." },
    he: { elegir: "מה להוריד?", nota: "בחרו אילו ספרים ופרקים לשמור לקריאה בלי חיבור. אפשר גם להוריד מכל ספר ומכל פרק.",
      tit: "הורדות", libro: "הורדת ספר", parte: "הורדה", listo: "הורד", parcial: "{n} נשמרו", bajando: "מוריד… {n}%", borrar: "מחיקה", borrarTodo: "מחיקת כל ההורדות",
      todo: "הורדת הכול (חוץ מגמרא)", espacio: "שטח בשימוש: {n}", error: "ההורדה נכשלה. בדקו את החיבור.", hecho: "נשמר לקריאה בלי אינטרנט", borrado: "ההורדה נמחקה",
      secciones: "{n} פרקים", confirmar: "למחוק את כל ההורדות?", ver: "פרקים", pesado: "ספר גדול: זה יכול לקחת כמה דקות." }
  };
  const txDesc = (k, n) => { const v = (DX[prefs.idiomaApp] || DX.es)[k] || DX.es[k]; return n != null ? v.replace("{n}", n) : v; };
  const IC_D = sv('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>'), IC_OK = sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>');
  const enCurso = {};
  function estadoDesc(o, ids) {
    const d = new Set(X.descargas()[o.id] || []), lista = ids || (o.secciones || []).map((x) => x.id);
    const n = lista.filter((id) => d.has(id)).length;
    return { n, total: lista.length, todo: lista.length > 0 && n === lista.length };
  }
  const claveDesc = (o, ids) => o.id + ":" + (ids ? ids[0] + "-" + ids[ids.length - 1] : "*");
  function botonDesc(o, ids, cual) {
    const e = estadoDesc(o, ids), k = claveDesc(o, ids), c = enCurso[k];
    const grande = cual === "libro" || cual === "lista";
    const txt = c ? txDesc("bajando", c) : e.todo ? txDesc("listo") : grande ? (cual === "lista" ? txDesc("parte") : txDesc("libro")) : "";
    return `<button class="desc-btn ${grande ? "grande" : ""} ${e.todo ? "ok" : ""} ${c != null ? "bajando" : ""}" data-desc="${esc(o.id)}" data-desc-k="${esc(k)}" ${ids ? `data-ids="${esc(ids.join(","))}"` : ""}
      aria-label="${esc((e.todo ? txDesc("listo") : txDesc(cual === "libro" ? "libro" : "parte")) + " · " + nom(o.titulo))}">${e.todo ? IC_OK : IC_D}${txt ? `<span>${esc(txt)}</span>` : ""}${!e.todo && e.n && grande && c == null ? `<small>${esc(txDesc("parcial", e.n))}</small>` : ""}</button>`;
  }
  function refrescarBotones(k) {
    $$(`[data-desc-k="${CSS.escape(k)}"]`).forEach((b) => {
      const o = X.obraPorId(b.dataset.desc); if (!o) return;
      const ids = b.dataset.ids ? b.dataset.ids.split(",") : null, cual = b.classList.contains("grande") ? (b.closest(".desc-hoja") ? "lista" : "libro") : "g";
      const tmp = document.createElement("div"); tmp.innerHTML = botonDesc(o, ids, cual); b.replaceWith(tmp.firstElementChild);
    });
  }
  async function descargar(o, ids) {
    const k = claveDesc(o, ids); if (enCurso[k] != null) return;
    if (!ids && (o.secciones || []).length > 150) aviso(txDesc("pesado"));
    enCurso[k] = 0; refrescarBotones(k);
    try {
      await X.descargarSecciones(o, ids, (h, tot) => { const p = Math.round((h / Math.max(1, tot)) * 100); if (p !== enCurso[k]) { enCurso[k] = p; refrescarBotones(k); } });
      delete enCurso[k]; refrescarBotones(k); aviso(txDesc("hecho"));
    } catch (e) { delete enCurso[k]; refrescarBotones(k); if (!(await window.Red.fallo("descargar"))) aviso(txDesc("error")); }
    $$(`[data-desc="${CSS.escape(o.id)}"]`).forEach((b) => { if (b.dataset.descK !== k) refrescarBotones(b.dataset.descK); });
    const est = $(".desc-espacio"); if (est) mostrarEspacio();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-desc]"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const o = X.obraPorId(b.dataset.desc); if (!o || b.classList.contains("ok") && !b.closest(".desc-hoja")) return;
    if (b.classList.contains("ok")) return;
    descargar(o, b.dataset.ids ? b.dataset.ids.split(",") : null);
  }, true);
  async function mostrarEspacio() {
    const el = $(".desc-espacio"); if (!el || !navigator.storage || !navigator.storage.estimate) return;
    try { const { usage } = await navigator.storage.estimate(); el.textContent = txDesc("espacio", usage > 1e9 ? (usage / 1e9).toFixed(1) + " GB" : Math.max(1, Math.round(usage / 1e6)) + " MB"); } catch (e) { /* nada */ }
  }
  function abrirDescargas() {
    const cats = (window.CATEGORIAS || []).map((c) => ({ c, obras: (window.OBRAS || []).filter((o) => o.categoria === c.id && (o.secciones || []).length) })).filter((x) => x.obras.length);
    const fila = (o) => {
      const e = estadoDesc(o, null);
      return `<details class="desc-libro" data-obra="${esc(o.id)}"><summary><span class="desc-nom"><b>${esc(nom(o.titulo))}</b><small><bdi lang="he">${esc(o.titulo.he || "")}</bdi> · <bdi>${esc(txDesc("secciones", (o.secciones || []).length))}</bdi></small></span>
        ${botonDesc(o, null, "lista")}${e.n ? `<button class="desc-x" data-borrar="${esc(o.id)}" aria-label="${esc(txDesc("borrar"))}">${I.basura}</button>` : ""}</summary><div class="desc-partes"></div></details>`;
    };
    const hayAlgo = Object.keys(X.descargas()).length > 0;
    abrirHoja(`<div class="desc-hoja"><h2>${esc(txDesc("tit"))}</h2><p>${esc(txDesc("nota"))}</p>
      <p class="nota-voz desc-espacio"></p>
      <div class="desc-acc"><button class="btn" id="desc-todo">${IC_D}${esc(txDesc("todo"))}</button>${hayAlgo ? `<button class="btn" id="desc-borrar-todo">${I.basura}${esc(txDesc("borrarTodo"))}</button>` : ""}</div>
      ${cats.map(({ c, obras }) => `<details class="desc-cat"><summary><b>${esc(nom(c.nombre))}</b><span>${obras.filter((o) => estadoDesc(o, null).todo).length}/${obras.length}</span></summary>${obras.map(fila).join("")}</details>`).join("")}
      <p class="nota-voz" id="desc-prog"></p></div>`, () => {
      mostrarEspacio();
      const h = $("#hoja");
      // Los perakim de cada libro se arman recién al abrirlo
      $$(".desc-libro", h).forEach((d) => d.addEventListener("toggle", () => {
        const caja = $(".desc-partes", d); if (!d.open || caja.childElementCount) return;
        const o = X.obraPorId(d.dataset.obra), G = grupos(o);
        caja.innerHTML = (G.length > 1 ? G : [{ items: o.secciones }]).map((g) => {
          const T = G.length > 1 ? tituloGrupo(g) : { he: "", sub: txDesc("secciones", g.items.length) };
          return `<div class="desc-parte"><span>${T.he ? `<b lang="he">${esc(T.he)}</b>` : ""}<small>${esc(T.sub)}</small></span>${botonDesc(o, g.items.map((x) => x.id), "lista")}</div>`;
        }).join("");
      }));
      h.addEventListener("click", async (e) => {
        const bx = e.target.closest("[data-borrar]"); if (!bx) return;
        e.preventDefault(); e.stopPropagation();
        const o = X.obraPorId(bx.dataset.borrar); if (!o) return;
        await X.borrarDescarga(o, null); aviso(txDesc("borrado")); abrirDescargas();
      });
      const bt = $("#desc-todo");
      bt.onclick = async () => {
        bt.disabled = true; const pr = $("#desc-prog");
        try {
          await X.descargarTodo((n, tot) => { if (pr) pr.textContent = txDesc("bajando", Math.round((n * 100) / tot)); });
          // Lo bajado así queda anotado por libro
          const ds = X.descargas();
          (window.OBRAS || []).filter((o) => o.categoria !== "guemara").forEach((o) => { ds[o.id] = (o.secciones || []).map((x) => x.id); });
          alm.set("descargas", ds); aviso(txDesc("hecho")); abrirDescargas();
        } catch (er) { if (pr) pr.textContent = txDesc("error"); bt.disabled = false; window.Red.fallo("descargar"); }
      };
      const bb = $("#desc-borrar-todo");
      if (bb) bb.onclick = async () => {
        if (!confirm(txDesc("confirmar"))) return;
        for (const id of Object.keys(X.descargas())) { const o = X.obraPorId(id); if (o) await X.borrarDescarga(o, null); }
        aviso(txDesc("borrado")); abrirDescargas();
      };
    });
  }

  /* =========================================================
     Apertura: el libro se acerca, la tapa se abre y quedan sus dos páginas
     ========================================================= */
  let abriendo = false;
  function abrir(a) {
    const href = a.getAttribute("href");
    if (abriendo || !a.animate || reduce()) return false;
    const o = X.obraPorId(decodeURIComponent(href.split("/").pop())); if (!o) return false;
    abriendo = true;
    if (window.UI) window.UI.sonar("hoja", 300);
    const r = a.getBoundingClientRect(), vw = innerWidth, vh = innerHeight, dos = vw >= 900;
    const H = Math.round(Math.min(vh * (dos ? 0.74 : 0.6), (dos ? vw * 0.34 : vw * 0.7) * 1.5)), W = Math.round(H / 1.5);
    const y = Math.round(Math.max(14, (vh - H) / 2 - 4)), x0 = Math.round(vw / 2 - W / 2), xF = dos ? Math.round(vw / 2 - W) : x0;
    const E = "cubic-bezier(.23,1,.32,1)", EIO = "cubic-bezier(.45,0,.25,1)", T = 1450;
    const capa = document.createElement("div"); capa.className = "abre"; capa.dataset.tapa = a.dataset.tapa || X.tapaDe(o); capa.setAttribute("aria-hidden", "true");
    capa.innerHTML = `<div class="abre-fondo"></div>
      <div class="ab-pos" style="width:${W}px;height:${H}px"><div class="ab-libro">
        <div class="ab-contra"></div><div class="ab-canto"></div><div class="ab-bloque"></div>
        ${dos ? '<div class="ab-vuela"><div class="ab-cara"></div><div class="ab-cara dorso"></div></div>' : ""}
        <div class="ab-tapa"><span class="${esc(a.className)} ab-frente">${a.innerHTML}</span><div class="ab-guarda"></div></div>
      </div></div>`;
    cuerpo.appendChild(capa);
    const posE = $(".ab-pos", capa), lib = $(".ab-libro", capa);
    let listo = false;
    const fin = () => {
      if (listo) return; listo = true;
      const f = capa.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease-out", fill: "forwards" });
      f.onfinish = f.oncancel = () => { capa.remove(); abriendo = false; };
    };
    a.style.visibility = "hidden";
    $(".abre-fondo", capa).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, fill: "forwards" });
    // La cámara se acerca: del estante al centro, con el libro apenas girado; al abrirse, el lomo queda al medio
    posE.animate([
      { transform: `translate(${r.left}px,${r.top}px) scale(${r.width / W})`, offset: 0, easing: E },
      { transform: `translate(${x0}px,${y}px) scale(1)`, offset: 0.3, easing: EIO },
      { transform: `translate(${xF}px,${y}px) scale(1)`, offset: 0.82 },
      { transform: `translate(${xF}px,${y}px) scale(1)`, offset: 1 }], { duration: T, fill: "forwards" });
    lib.animate([
      { transform: "rotateX(0deg) rotateY(0deg)", offset: 0 },
      { transform: "rotateX(8deg) rotateY(-22deg)", offset: 0.26 },
      { transform: "rotateX(4deg) rotateY(-9deg)", offset: 0.56 },
      { transform: "rotateX(0deg) rotateY(0deg)", offset: 0.9 },
      { transform: "rotateX(0deg) rotateY(0deg)", offset: 1 }], { duration: T, easing: "ease-in-out", fill: "forwards" });
    $(".ab-tapa", capa).animate([{ transform: "rotateY(0deg)" }, { transform: "rotateY(180deg)" }], { duration: 780, delay: 380, easing: EIO, fill: "forwards" });
    const vuela = $(".ab-vuela", capa);
    if (vuela) vuela.animate([{ transform: "rotateY(0deg)" }, { transform: "rotateY(178deg)" }], { duration: 600, delay: 760, easing: EIO, fill: "forwards" });
    setTimeout(() => {
      try {
        // Debajo se pinta la pantalla del libro; el libro abierto se acomoda sobre sus hojas y ahí el texto se va escribiendo
        escribirAlAbrir = true;
        history.pushState(null, "", href); X.rutearAhora();
        const dest = dos ? $(".ml-hojas") : $(".ml-pag");
        if (!dest) return fin();
        const d = dest.getBoundingClientRect();
        const m = posE.animate([{ transform: `translate(${xF}px,${y}px) scale(1)` }, { transform: `translate(${d.left}px,${d.top}px) scale(${d.width / (dos ? 2 * W : W)},${Math.min(d.height, vh) / H})` }], { duration: 320, easing: E, fill: "forwards" });
        m.onfinish = m.oncancel = fin;
      } catch (e) { fin(); if (location.hash !== href) location.hash = href; }
    }, T);
    setTimeout(fin, T + 1400); // pase lo que pase, la capa no queda puesta
    return true;
  }

  function alRutear() {
    ocultarSel(); clearTimeout(tOcultar);
    if ($lado && !fijo()) { $lado.classList.remove("abierto"); $velo.hidden = true; }
    const sigueLibro = (enLector() && prefs.lectura !== "comodo" && pantallaGrande()) || (enObra() && pantallaGrande());
    if (!sigueLibro) { cuerpo.classList.remove("modo-libro", "lado-fijo"); if (L.obs) { L.obs.disconnect(); L.obs = null; } L.flujo = L.hojas = L.ml = null; }
    if (!enLector()) cuerpo.classList.remove("ml-foco", "ocultar");
    setTimeout(() => { if (!enLector() && !enObra()) pintarPanel(); }, 0);
  }
  addEventListener("resize", () => {
    // Si la ventana cruza el tamaño de celular mientras se lee, se pasa de libro a desplazar (o al revés) sin perder el lugar
    if (enLector() && !lec.tefila && lec.d && !!L.flujo !== activo()) { const ref = refVisible(); X.pintarLector(); if (activo()) irARef(ref, false); else { const el = ref && document.getElementById("s-" + ref); if (el) el.scrollIntoView({ block: "start" }); } return; }
    if (enObra() && $(".ml-portada") && String(innerWidth >= 900 ? 2 : 1) !== $(".ml-portada").dataset.cols) X.rutearAhora(); else if ($lado && !$lado.hidden) pintarPanel(); });

  window.Libro = { activo, cambiarLectura, htmlBarra, atarBarra, htmlAjustes, atarAjustes, pantallaObra, montar, alAbrir, comentarios, refVisible, irARef, mostrar, reacomodar,
    marcasDe, claseSeif, htmlEstuche, htmlMuestra, htmlAcciones, accion, htmlFalta, htmlAuto, htmlRehacer, abrir, alRutear, rutaSefaria, abrirDescargas, txDesc };
};
