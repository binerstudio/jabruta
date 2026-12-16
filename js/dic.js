// Jabruta · Diccionario sin internet (BETA): tocás una palabra en hebreo o arameo y aparece qué puede significar.
// Fuentes: Klein (hebreo, CC BY-NC, vía Sefaria) y Jastrow (arameo y hebreo rabínico, dominio público).
// Los significados en español se generaron una sola vez; el archivo se descarga y queda en el teléfono.
(function () {
  const J = window.Jabruta, X = J.x, esc = J.esc;
  const ARCHIVO = "data/dic-es.json", CLAVE_IDB = "dic:es", ARCH_NIK = "data/nikud.txt", CLAVE_NIK = "dic:nik";
  const L = () => X.prefs.idiomaApp;
  const VERSION_DIC = 6;
  const TX = {
    beta: { es: "Diccionario · beta", en: "Dictionary · beta", he: "מילון · בטא" },
    bajar: { es: "Descargar el diccionario", en: "Download the dictionary", he: "להוריד את המילון" },
    bajarSub: { es: "Se guarda en el teléfono y funciona sin internet (unos 2 MB).", en: "It's saved on your phone and works offline (about 2 MB).", he: "נשמר בטלפון ועובד בלי אינטרנט (כ־2 MB)." },
    bajando: { es: "Descargando…", en: "Downloading…", he: "מוריד…" },
    error: { es: "No se pudo descargar. Probá de nuevo con internet.", en: "Couldn't download. Try again online.", he: "ההורדה נכשלה. נסה שוב עם אינטרנט." },
    nada: { es: "No encontré esta palabra en el diccionario.", en: "This word isn't in the dictionary.", he: "המילה לא נמצאה במילון." },
    ver: { es: "ver", en: "see", he: "ראה" },
    nota: { es: "Significados posibles: el sentido exacto depende del contexto.", en: "Possible meanings: the exact sense depends on context.", he: "פירושים אפשריים: המשמעות המדויקת תלויה בהקשר." }
  };
  const tx = (k) => TX[k][L()] || TX[k].es;
  const FUENTE = { K: "Klein", J: "Jastrow", G: { es: "Guemará", en: "Gemara", he: "גמרא" } };
  const fuente = (f) => typeof FUENTE[f] === "object" ? FUENTE[f][L()] || FUENTE[f].es : FUENTE[f] || "";
  Object.assign(TX, {
    oir: { es: "Escuchar", en: "Listen", he: "להשמיע" },
    gen: { es: "Generar nekudot", en: "Add vowels", he: "הוסף ניקוד" },
    aprox: { es: "nekudot aproximadas", en: "approximate vowels", he: "ניקוד משוער" },
    sinNik: { es: "No encontré cómo vocalizar esta palabra.", en: "Couldn't find the vowels for this word.", he: "לא נמצא ניקוד למילה." },
    sinVoz: { es: "Tu teléfono no tiene una voz en hebreo instalada.", en: "Your phone has no Hebrew voice installed.", he: "אין בטלפון קול בעברית." },
    expr: { es: "Expresión", en: "Expression", he: "ביטוי" },
    abrev: { es: "Abreviatura", en: "Abbreviation", he: "ראשי תיבות" },
    lit: { es: "Traducción literal", en: "Literal translation", he: "תרגום מילולי" },
    aprox: { es: "Significado aproximado", en: "Approximate meaning", he: "משמעות משוערת" },
    mas: { es: "Más significados", en: "More meanings", he: "עוד פירושים" }
  });

  // ---------- Normalización y búsqueda ----------
  const FINALES = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
  const norm = (s) => X.sinNikud(String(s || "")).replace(/[־]/g, " ").replace(/[^א-ת ]/g, "").replace(/[ךםןףץ]/g, (c) => FINALES[c]).trim();
  const defectiva = (s) => s.length > 2 ? s[0] + s.slice(1).replace(/[וי]/g, "") : s;
  let dic = null, idx = null, idxDef = null, cargando = null, nikTexto = null, nikMapa = null;
  // Nekudot: la forma vocalizada más común de cada palabra en los textos con nikud de la biblioteca
  async function mapaNik() {
    if (nikMapa) return nikMapa;
    if (!nikTexto) nikTexto = await X.idb.get(CLAVE_NIK);
    if (!nikTexto) { try { const r = await fetch(ARCH_NIK); if (r.ok) { nikTexto = await r.text(); X.idb.set(CLAVE_NIK, nikTexto); } } catch (e) { /* sin internet */ } }
    if (!nikTexto) return null;
    nikMapa = new Map();
    for (const f of nikTexto.split(" ")) { const k = f.replace(/[^א-ת]/g, ""); if (k && !nikMapa.has(k)) nikMapa.set(k, f); }
    return nikMapa;
  }
  const VOC_PREF = { "ו": "וְ", "ה": "הַ", "ב": "בְּ", "כ": "כְּ", "ל": "לְ", "מ": "מִ", "ש": "שֶׁ", "ד": "דְּ" };
  async function generarNik(w) {
    const m = await mapaNik(); if (!m) return null;
    const k = X.sinNikud(w).replace(/[^א-ת]/g, "");
    if (m.has(k)) return { f: m.get(k), aprox: false };
    // con prefijos (ו, ה, ב, כ, ל, מ, ש, ד): se vocaliza el resto y se agregan los prefijos
    for (let n = 1; n <= 3 && n < k.length - 1; n++) {
      const pre = k.slice(0, n), resto = k.slice(n);
      if (![...pre].every((c) => VOC_PREF[c])) break;
      if (m.has(resto)) return { f: [...pre].map((c) => VOC_PREF[c]).join("") + m.get(resto), aprox: true };
    }
    return null;
  }
  // Pronunciación con la voz en hebreo del teléfono (funciona sin internet si el teléfono la tiene)
  function pronunciar(txt) {
    if (!("speechSynthesis" in window)) { J.aviso(tx("sinVoz")); return; }
    const voces = speechSynthesis.getVoices(), v = voces.find((x) => /^he/i.test(x.lang)) || voces.find((x) => /^iw/i.test(x.lang));
    if (!v && voces.length) { J.aviso(tx("sinVoz")); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(txt); u.lang = v ? v.lang : "he-IL"; if (v) u.voice = v; u.rate = 0.8;
    speechSynthesis.speak(u);
  }
  function indexar(d) {
    idx = new Map(); idxDef = new Map();
    const poner = (m, k, i) => { if (!k) return; const l = m.get(k); if (l) { if (!l.includes(i)) l.push(i); } else m.set(k, [i]); };
    d.e.forEach((e, i) => String(e[1]).split("|").forEach((k) => { const n = norm(k).replace(/ /g, ""); poner(idx, n, i); poner(idxDef, defectiva(n), i); }));
  }
  async function cargar() {
    if (dic) return dic;
    if (cargando) return cargando;
    cargando = (async () => {
      let d = await X.idb.get(CLAVE_IDB);
      if (!d) return null;
      // versión vieja del diccionario: se actualiza sola si hay internet
      if ((d.v || 1) < VERSION_DIC && navigator.onLine) { try { d = await descargar(); } catch (e) { /* se usa la que hay */ } }
      dic = d; indexar(d); return d;
    })();
    const r = await cargando; cargando = null; return r;
  }
  async function descargar() {
    const r = await fetch(ARCHIVO, { cache: "no-cache" });
    if (!r.ok) throw new Error("http " + r.status);
    const d = await r.json();
    const rn = await fetch(ARCH_NIK, { cache: "no-cache" });
    if (rn.ok) { const tn = await rn.text(); await X.idb.set(CLAVE_NIK, tn); nikTexto = tn; nikMapa = null; }
    await X.idb.set(CLAVE_IDB, d);
    dic = d; indexar(d); return d;
  }
  const PREF = ["וכש", "ושה", "וה", "וב", "ול", "ומ", "וש", "וכ", "וד", "שה", "שב", "של", "שמ", "כש", "מה", "לה", "בה", "דב", "דל", "ו", "ה", "ב", "כ", "ל", "מ", "ש", "ד"];
  const SUF = ["יהם", "יהן", "יכם", "יות", "הם", "הן", "נו", "כם", "כן", "תי", "תם", "יו", "יה", "יך", "ני", "ית", "ים", "ות", "ין", "יא", "תא", "הו", "יי", "א", "ה", "ת", "ו", "י", "כ", "מ", "נ"];
  const fin = (x) => x.replace(/[ךםןףץ]/g, (c) => FINALES[c]);
  const SUFN = SUF.map(fin);
  const COSTO_SUF = { "ימ": 1, "ות": 1, "ינ": 1.1, "תא": 1.2, "יא": 1.2, "א": 1.4, "ה": 1.5, "ת": 1.7, "ו": 1.8, "י": 1.8, "כ": 2.2, "מ": 2.2, "נ": 2.2 };
  // vocales (sin teamim ni dagesh) para preferir la entrada que coincide exactamente con lo que está escrito
  const vocales = (s) => String(s || "").replace(/[\u0591-\u05AF\u05BC\u05BD\u05BF\u05C0\u05C3-\u05C7]/g, "").replace(/[^\u05B0-\u05BB\u05C1\u05C2א-ת]/g, "");
  function candidatos(w) {
    const base = norm(w).replace(/ /g, ""); if (!base) return [];
    const out = new Map(), add = (k, costo) => { if (k.length >= 2 && (!out.has(k) || out.get(k) > costo)) out.set(k, costo); };
    add(base, 0);
    const sinPref = [[base, 0]];
    PREF.forEach((p) => { if (base.startsWith(p) && base.length - p.length >= 2) sinPref.push([base.slice(p.length), p.length]); });
    sinPref.forEach(([b, c]) => {
      add(b, c);
      // estado constructo y plural femenino: קריאת → קריאה, ברכות → ברכה
      if (b.length > 3 && b.endsWith("ת")) add(b.slice(0, -1) + "ה", c + 0.6);
      if (b.length > 4 && b.endsWith("ות")) add(b.slice(0, -2) + "ה", c + 0.9);
      SUFN.forEach((s) => { if (b.endsWith(s) && b.length - s.length >= 2) add(b.slice(0, -s.length), c + (COSTO_SUF[s] || s.length + 0.5)); });
    });
    return [...out.entries()].sort((a, b) => a[1] - b[1]);
  }
  function buscar(w) {
    const vistos = new Set(), res = [];
    for (const [k, costo] of candidatos(w)) {
      for (const [m, extra, kk] of [[idx, 0, k], [idxDef, 0.7, defectiva(k)]]) {
        (m.get(kk) || []).forEach((i) => { if (!vistos.has(i)) { vistos.add(i); res.push({ i, costo: costo + extra }); } });
      }
      if (res.length >= 8) break;
    }
    // En Guemará, Zohar y Midrash conviene Jastrow primero; en lo demás, Klein
    const o = X.lec.obra, aram = o && /guemara|zohar|midrash|ein-iaakov/.test((o.categoria || "") + " " + o.id + " " + (o.comenta || ""));
    const bib = biblico();
    res.forEach((r) => { if (dic.e[r.i][3] === "G") r.costo += bib ? 1.5 : -0.8; else if (bib && dic.e[r.i][3] === "J") r.costo += 0.3; });
    const vq = /[\u05B0-\u05BB]/.test(w) ? vocales(w) : "";
    if (vq) res.forEach((r) => { const ve = vocales(dic.e[r.i][0]); if (ve === vq) r.costo -= 0.6; else if (ve.length > 2 && vq.endsWith(ve)) r.costo -= 0.4; });
    res.sort((a, b) => a.costo - b.costo || ((dic.e[a.i][3] === "J") !== (dic.e[b.i][3] === "J") ? ((dic.e[a.i][3] === "J") === aram ? -1 : 1) : 0));
    return res.slice(0, 4).map((r) => dic.e[r.i]);
  }
  // Traducción literal de la palabra tal como aparece: primero la lista de formas de la Guemará,
  // después separando prefijos (ו, ד, ה, ב, ל, מ, כ, ש) y tomando el primer significado del diccionario
  // Tanaj, sidur y Jitas (Jumash, Tehilim) están en lashon hakodesh: ahí no se usan las formas de la Guemará ni el glosario arameo
  const biblico = () => { const o = X.lec.obra, s = X.lec.seccion; return !!o && (/^(tanaj-|sidur-|tefila)/.test(o.id) || (o.id === "jitas" && /^(jumash|tehilim)_/.test((s && s.id) || ""))); };
  const PRE_ES = { "ו": "y", "ד": "que", "ה": "el", "ב": "en", "ל": "a", "מ": "de", "כ": "como", "ש": "que" };
  const primerSentido = (e) => /^\s*(→|ver\s)/i.test(String(e[2] || "")) ? "" : String(e[2] || "").replace(/^\s*((n|adj|adv|v|vb|m|f|pl|pr|part|prep|conj|interj|Pa|Af|Itpa|Itpe|Pe|Hif|Nif|Piel|Pual|Hitp|Pi|Pu|Hof|Hit|Ithpa|Ithpe|Nithpa|Kal|Qal)\.?\s*)+:\s*/i, "").replace(/^\s*n\.\s*pr\.?\s*/i, "").split(/[;:,]/)[0].replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").trim().replace(/\.$/, "");
  // Participios (אוכל, כותבין, הולכת…): raíz del verbo + conjugación en presente ("come", "comen")
  const IRREG = { ser: ["es", "son"], ir: ["va", "van"], estar: ["está", "están"], tener: ["tiene", "tienen"], poder: ["puede", "pueden"], decir: ["dice", "dicen"],
    venir: ["viene", "vienen"], querer: ["quiere", "quieren"], saber: ["sabe", "saben"], dar: ["da", "dan"], ver: ["ve", "ven"], oír: ["oye", "oyen"],
    dormir: ["duerme", "duermen"], pensar: ["piensa", "piensan"], volver: ["vuelve", "vuelven"], pedir: ["pide", "piden"], encontrar: ["encuentra", "encuentran"],
    contar: ["cuenta", "cuentan"], servir: ["sirve", "sirven"], seguir: ["sigue", "siguen"], salir: ["sale", "salen"], poner: ["pone", "ponen"], traer: ["trae", "traen"],
    caer: ["cae", "caen"], morir: ["muere", "mueren"], perder: ["pierde", "pierden"], cerrar: ["cierra", "cierran"], sentir: ["siente", "sienten"], elegir: ["elige", "eligen"],
    vestir: ["viste", "visten"], sentarse: ["se sienta", "se sientan"], acostarse: ["se acuesta", "se acuestan"], recordar: ["recuerda", "recuerdan"], mostrar: ["muestra", "muestran"],
    entender: ["entiende", "entienden"], empezar: ["empieza", "empiezan"], comenzar: ["comienza", "comienzan"], probar: ["prueba", "prueban"], soltar: ["suelta", "sueltan"],
    medir: ["mide", "miden"], repetir: ["repite", "repiten"], despertar: ["despierta", "despiertan"], mover: ["mueve", "mueven"], llover: ["llueve", "llueven"], oler: ["huele", "huelen"],
    hacer: ["hace", "hacen"], cocer: ["cuece", "cuecen"], torcer: ["tuerce", "tuercen"], colgar: ["cuelga", "cuelgan"], rogar: ["ruega", "ruegan"], volar: ["vuela", "vuelan"] };
  function conjugar(inf, pl) {
    let r = String(inf).trim().toLowerCase(), se = false;
    if (/se$/.test(r) && /(ar|er|ir|ír)se$/.test(r) && !IRREG[r]) { se = true; r = r.slice(0, -2); }
    if (IRREG[r]) return (se ? "se " : "") + IRREG[r][pl ? 1 : 0];
    const m = /^(.+?)(ar|er|ir|ír)$/.exec(r); if (!m) return "";
    const f = m[2] === "ar" ? (pl ? "an" : "a") : (pl ? "en" : "e");
    return (se ? "se " : "") + m[1] + f;
  }
  function participio(k) {
    for (let n = 0; n <= 2; n++) {
      const pre = k.slice(0, n), resto = k.slice(n);
      if (n && ![...pre].every((c) => PRE_ES[c])) break;
      for (const [suf, pl] of [["ין", 1], ["ים", 1], ["ות", 1], ["ת", 0], ["ה", 0], ["", 0]]) {
        if (!resto.endsWith(suf)) continue;
        const st = suf ? resto.slice(0, -suf.length) : resto;
        if (st.length !== 4 || st[1] !== "ו") continue;
        const raiz = st[0] + st[2] + st[3];
        const ents = (idx.get(norm(raiz).replace(/ /g, "")) || []).map((i) => dic.e[i]);
        let inf = "";
        for (const e of ents) { const p = primerSentido(e).split(" ")[0]; if (/^[a-záéíóúñ]+(ar|er|ir|ír)(se)?$/i.test(p)) { inf = p; break; } }
        if (!inf) continue;
        const v = conjugar(inf, pl); if (!v) continue;
        const pr = [...pre].map((c) => (c === "ש" || c === "ד" ? "que" : c === "ה" ? (pl ? "los que" : "el que") : PRE_ES[c])).join(" ");
        return (pr ? pr + " " : "") + v;
      }
    }
    return "";
  }
  // Letras con sus signos: [[letra, signos], …]
  const letrasDe = (w) => { const out = []; for (const ch of String(w)) { if (/[א-ת]/.test(ch)) out.push([ch, ""]); else if (out.length) out[out.length - 1][1] += ch; } return out; };
  // Vocales simplificadas para comparar (formas en pausa y con dagesh cuentan como iguales)
  const vocS = (w) => letrasDe(w).map(([l, m]) => /[\u05B7\u05B8\u05B6\u05B5\u05B2\u05B3\u05B1]/.test(m) ? "a" : /\u05B4/.test(m) ? "i" : /[\u05B9\u05BA\u05BB]/.test(m) || (l === "ו" && m.replace(/[\u0591-\u05AF\u05BD]/g, "") === "\u05BC") ? "o" : "").join("");
  // ¿Puede ser prefijo esta letra con esta vocal? (שׂ con punto a la izquierda nunca es «que»)
  const VOC_PRE = { "ו": /[\u05B0\u05BC\u05B7\u05B8\u05B4]|^$/, "ש": /^(?!.*\u05C2).*[\u05B6\u05B7\u05B8]/, "ד": /[\u05B0\u05B4\u05B7]/, "ב": /[\u05B0\u05B7\u05B8\u05B4\u05B5\u05B6]/, "ל": /[\u05B0\u05B7\u05B8\u05B4\u05B5\u05B6]/, "כ": /[\u05B0\u05B7\u05B8\u05B4\u05B5\u05B6]/, "מ": /[\u05B4\u05B5]/, "ה": /[\u05B7\u05B8\u05B6]/ };
  const prefijoValido = (pre, w) => { if (!/[\u05B0-\u05BB]/.test(w)) return true; const ls = letrasDe(w); return [...pre].every((c, i) => ls[i] && ls[i][0] === c && VOC_PRE[c].test(ls[i][1])); };
  const FEM = /^(luz|paz|voz|nariz|raíz|cruz|sangre|tarde|noche|carne|nube|miel|piel|ley|mujer|madre|mano|fuente|leche|sal|imagen|orden|mies|hambre|sed|tierra|vid|red|pared|cárcel|señal|serpiente)$/i;
  function articulo(gl) {
    const w = String(gl).trim().split(/[\s(]/)[0].toLowerCase();
    if (!w || /^(el|la|los|las|un|una|mi|tu|su|sus|mis|tus|nuestro|nuestra|este|esta|estos|estas|aquel|todo|toda|a|de|en|y|que|como|sobre|hasta|entre)$/.test(w) || /^[A-ZÁÉÍÓÚ]/.test(String(gl).trim())) return "";
    const pl = /[^aeiouáéíóú]s$|[aeo]s$/.test(w) && !/^(dios|mes|tres|seis|diez|lunes|análisis|país)$/.test(w);
    const base = pl ? w.replace(/(es|s)$/, "") : w;
    const fem = (FEM.test(w) || FEM.test(base) || /(a|ión|dad|tad|tud|umbre)$/.test(base)) && !/^(día|mapa|agua|alma|hacha)$/.test(base);
    if (/^(agua|alma|hacha|águila)$/.test(w)) return "el";
    return pl ? (fem ? "las" : "los") : fem ? "la" : "el";
  }
  // Une los prefijos (ו, ש/ד, ב/ל/כ/מ, ה) con la palabra en castellano, con artículo cuando corresponde
  const PRE_OK = /^ו?[שד]?[בלכמ]?ה?$/;
  function componer(pre, gl, w) {
    const ls = letrasDe(w), partes = [];
    let art = false;
    [...pre].forEach((c, i) => {
      if (c === "ה") { art = true; return; }
      if ("בלכ".includes(c) && i === pre.length - 1 && ls[i] && /[\u05B7\u05B8]/.test(ls[i][1])) art = true; // בַּ / לַ / כַּ = con artículo
      partes.push(PRE_ES[c]);
    });
    let g = gl;
    if (art) { const a = articulo(gl); if (a) g = a + " " + gl; }
    let out = (partes.join(" ") + " " + g).trim();
    return out.replace(/\ba el\b/g, "al").replace(/\bde el\b/g, "del");
  }
  let aprox = false; // true cuando la traducción sale del diccionario general y no de la lista revisada
  function literal(w) {
    aprox = false;
    // Palabras unidas con makaf (אֶל־כָּל־יִשְׂרָאֵל): cada parte por separado; la marca del objeto directo no se traduce
    if (/[־-]/.test(w)) { const ps = w.split(/[־-]/).filter((x) => /[א-ת]/.test(x)); if (ps.length > 1) { let ap = false; const r = ps.map((x) => { const t = literal(x); ap = ap || aprox; return t || X.sinNikud(x); }).map((x) => x.replace(/^(y )?\(?(marca del )?objeto directo\)?$|\(marca del objeto directo\)\s*/g, "$1").trim()).filter(Boolean).join(" "); aprox = ap; return r; } }
    const k = X.sinNikud(w).replace(/[^א-ת]/g, ""); if (!k) return "";
    const bib = biblico(), lit = bib ? dic.bib || {} : dic.lit || {}, conNik = /[\u05B0-\u05BB]/.test(w);
    // En el Tanaj se controla que las vocales coincidan (בֹּקֶר «mañana» no es בָּקָר «ganado»)
    const coincide = (clave, palabra) => !bib || !conNik || !dic.bibv || !dic.bibv[clave] || vocS(dic.bibv[clave]) === vocS(palabra);
    if (lit[k] && coincide(k, w)) return lit[k].split(";")[0].trim();
    const pt0 = participio(k); if (pt0) return pt0;
    for (let n = 1; n <= 3 && n < k.length - 1; n++) {
      const pre = k.slice(0, n), resto = k.slice(n);
      if (!PRE_OK.test(pre) || !prefijoValido(pre, w)) break;
      if (lit[resto] && coincide(resto, letrasDe(w).slice(n).map(([l, m]) => l + m).join(""))) return componer(pre, lit[resto].split(";")[0].trim(), w);
    }
    const r = buscar(w), vq = conNik ? vocales(w) : "";
    aprox = true;
    const e = (vq && r.find((x) => primerSentido(x) && vq.endsWith(vocales(x[0])) && vocales(x[0]).length > 2)) || r.find((x) => primerSentido(x));
    if (!e) return "";
    // si el diccionario encontró la palabra sacando prefijos, se agregan sus traducciones
    const kk = norm(e[1].split("|")[0]).replace(/ /g, ""), kn = norm(k).replace(/ /g, "");
    let i = kn.indexOf(kk); if (i < 0 && kk.length > 2) i = kn.indexOf(kk.slice(0, -1));
    const pre = i > 0 && i <= 3 ? kn.slice(0, i) : "";
    return pre && PRE_OK.test(pre) && prefijoValido(pre, w) ? componer(pre, primerSentido(e), w) : primerSentido(e);
  }

  // Abreviaturas (ראשי תיבות): ז״ל, רמב״ם, וכו׳… también con prefijos (והרמב״ם, דרש״י)
  function abreviatura(w) {
    const ab = dic.ab || {};
    const k = X.sinNikud(w).replace(/[״“”]/g, '"').replace(/[׳‘’`]/g, "'").replace(/[.,:;!?()[\]]+$/g, "").replace(/^[("[]+/, "").replace(/[^א-ת"']/g, "");
    if (!/["']/.test(k)) return null;
    for (let n = 0; n <= 2; n++) {
      const pre = k.slice(0, n), resto = k.slice(n);
      if (n && ![...pre].every((c) => "והדבלכשמ".includes(c))) break;
      if (ab[resto]) return { k: resto, he: ab[resto][0], es: ab[resto][1], pre: n ? [...pre].map((c) => ({ "ו": "y", "ה": "", "ד": "de", "ב": "en", "ל": "a", "כ": "como", "ש": "que", "מ": "de" })[c]).filter(Boolean).join(" ") : "" };
    }
    return null;
  }
  function buscarFrase(ws) {
    const out = [];
    for (const n of [3, 2]) {
      if (ws.length < n) continue;
      const k = ws.slice(0, n).map((x) => norm(x).replace(/ /g, "")).join("");
      (idx.get(k) || []).forEach((i) => { if (!out.some((e) => e === dic.e[i])) out.push(dic.e[i]); });
      if (out.length) return { frase: ws.slice(0, n).join(" "), e: out.slice(0, 2) };
    }
    return null;
  }
  // "ver X": muestra también el significado de la palabra a la que remite
  function significado(e, prof) {
    let s = e[2] || "";
    const m = /^→\s*(.+)$/.exec(s);
    if (m && (prof || 0) < 2) {
      const dest = (idx.get(norm(m[1]).replace(/ /g, "")) || []).map((i) => dic.e[i]).find((x) => x[3] === e[3] && x[2] && !/^→/.test(x[2]));
      return { ver: m[1], s: dest ? dest[2] : "" };
    }
    return { s };
  }

  const OIR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>`;
  const NIK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 8h14M7 8v8M17 8v8"/><circle cx="9" cy="19.5" r="1" fill="currentColor"/><circle cx="15" cy="19.5" r="1" fill="currentColor"/><path d="M11 19.5h2"/></svg>`;
  // ---------- Ventanita ----------
  let $pop = null;
  function cerrar() { if ($pop) { if (window.UI && window.UI.sonido) try { window.UI.sonido("cerrar"); } catch (e) { /* sin sonido */ } const p = $pop; $pop = null; p.classList.add("sale"); setTimeout(() => p.remove(), 160); } document.querySelectorAll(".w.dic-sel").forEach((x) => x.classList.remove("dic-sel")); }
  function ubicar(w) {
    const r = w.getBoundingClientRect(), alto = $pop.offsetHeight, ancho = $pop.offsetWidth;
    const abajo = r.bottom + alto + 16 < innerHeight - 80;
    $pop.style.top = (abajo ? r.bottom + 8 : Math.max(10, r.top - alto - 8)) + "px";
    $pop.style.left = Math.max(10, Math.min(innerWidth - ancho - 10, r.left + r.width / 2 - ancho / 2)) + "px";
  }
  async function abrir(w) {
    cerrar();
    const palabra = w.textContent.trim(); if (!/[א-ת]/.test(palabra)) return;
    w.classList.add("dic-sel");
    if (window.UI && window.UI.sonido) try { window.UI.sonido("toque"); } catch (e) { /* sin sonido */ }
    $pop = document.createElement("div"); $pop.className = "dic-pop"; $pop.setAttribute("role", "dialog");
    const limpia = palabra.replace(/[.,:;!?״"׳'()[\]]+$/g, "").replace(/^[("'[״׳“”]+/, "");
    const conNik = /[\u05B0-\u05BB]/.test(limpia);
    const cab = `<div class="dic-cab"><b lang="he" dir="rtl" class="dic-pal">${esc(limpia)}</b><span class="dic-beta">${esc(tx("beta"))}</span></div>
      <div class="dic-herr"><button class="dic-oir" type="button">${OIR}<span>${esc(tx("oir"))}</span></button>${conNik ? "" : `<button class="dic-gen" type="button">${NIK}<span>${esc(tx("gen"))}</span></button>`}<small class="dic-aprox" hidden>${esc(tx("aprox"))}</small></div>`;
    document.body.appendChild($pop);
    const d = await cargar();
    if (!$pop) return;
    if (!d) {
      $pop.innerHTML = cab + `<p class="dic-sub">${esc(tx("bajarSub"))}</p><button class="btn pri dic-bajar">${esc(tx("bajar"))}</button>`;
      ubicar(w);
      $pop.querySelector(".dic-bajar").onclick = async (e) => {
        const b = e.currentTarget; b.disabled = true; b.textContent = tx("bajando");
        try { await descargar(); if ($pop) abrir(w); }
        catch (er) { b.disabled = false; b.textContent = tx("bajar"); J.aviso(tx("error")); }
      };
      return;
    }
    const res = buscar(palabra);
    // expresiones: la palabra tocada con las que siguen (o con la anterior)
    const her = [...w.parentNode.querySelectorAll(":scope > .w")], pos = her.indexOf(w);
    const textos = her.map((x) => x.textContent);
    const fr = buscarFrase(textos.slice(pos, pos + 3)) || (pos > 0 ? buscarFrase(textos.slice(pos - 1, pos + 2)) : null);
    const htmlFrase = fr ? `<div class="dic-frase"><div class="dic-h"><b lang="he" dir="rtl">${esc(fr.frase.replace(/[.,:;!?״"׳'()[\]]+$/g, ""))}</b><small>${esc(tx("expr"))}</small></div>${fr.e.map((e) => `<p>${esc(e[2])}</p>`).join("")}</div>` : "";
    const ab = abreviatura(palabra);
    const htmlAb = ab ? `<div class="dic-ab"><small>${esc(tx("abrev"))}</small><b lang="he" dir="rtl">${esc(ab.he)}</b><span>${esc((ab.pre ? ab.pre + " " : "") + ab.es)}</span></div>` : "";
    const lt = ab ? "" : literal(limpia);
    const htmlLit = lt ? `<div class="dic-lit${aprox ? " aprox" : ""}"><small>${esc(tx(aprox ? "aprox" : "lit"))}</small><b>${esc(lt)}</b></div>` : "";
    $pop.innerHTML = cab + htmlAb + htmlLit + htmlFrase + (res.length ? `<details class="dic-mas"${lt ? "" : " open"}><summary>${esc(tx("mas"))}</summary><ol class="dic-lista">${res.map((e) => {
      const s = significado(e);
      return `<li><div class="dic-h"><b lang="he" dir="rtl">${esc(e[0])}</b><small>${esc(fuente(e[3]))}</small></div>
        <p>${s.ver ? `<span class="dic-ver">${esc(tx("ver"))} <b lang="he">${esc(s.ver)}</b></span>${s.s ? " · " : ""}` : ""}${esc(s.s)}</p></li>`;
    }).join("")}</ol><p class="dic-nota">${esc(tx("nota"))}</p></details>` : fr || lt ? "" : `<p class="dic-sub">${esc(tx("nada"))}</p>`);
    ubicar(w);
    let paraOir = limpia;
    $pop.querySelector(".dic-oir").onclick = () => pronunciar(paraOir);
    const bg = $pop.querySelector(".dic-gen");
    if (bg) bg.onclick = async () => {
      bg.disabled = true;
      const g = await generarNik(limpia);
      if (!$pop) return;
      if (!g) { bg.disabled = false; J.aviso(tx("sinNik")); return; }
      paraOir = g.f;
      const b = $pop.querySelector(".dic-pal"); b.textContent = g.f; b.classList.add("vocalizada");
      bg.remove(); if (g.aprox) $pop.querySelector(".dic-aprox").hidden = false;
    };
  }
  // Activo sólo para la cuenta del dueño mientras está en prueba
  const habilitado = () => !!(window.Premium && window.Premium.puedeIA());
  let lp = null, recien = 0;
  document.addEventListener("pointerdown", (e) => {
    if (e.button || !habilitado() || !location.hash.startsWith("#/leer/")) return;
    const w = e.target.closest && e.target.closest(".original .w");
    if (!w || e.target.closest("a, button")) return;
    lp = { x: e.clientX, y: e.clientY, w };
    lp.t = setTimeout(() => {
      if (!lp) return;
      lp.hecho = true; recien = Date.now();
      document.body.classList.add("sin-sel");
      try { getSelection().removeAllRanges(); } catch (er) { /* nada */ }
      if (navigator.vibrate) try { navigator.vibrate(8); } catch (er) { /* nada */ }
      abrir(w);
    }, 420);
  }, { passive: true });
  document.addEventListener("pointermove", (e) => { if (lp && !lp.hecho && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > 9) { clearTimeout(lp.t); lp = null; } }, { passive: true });
  const finApretar = () => { if (!lp) return; clearTimeout(lp.t); if (lp.hecho) { recien = Date.now(); setTimeout(() => document.body.classList.remove("sin-sel"), 400); } lp = null; };
  document.addEventListener("pointerup", finApretar, { passive: true });
  document.addEventListener("pointercancel", finApretar, { passive: true });
  document.addEventListener("contextmenu", (e) => { if (Date.now() - recien < 1500 && e.target.closest && e.target.closest(".original")) e.preventDefault(); });
  document.addEventListener("click", (e) => {
    if (!$pop || e.target.closest(".dic-pop")) return;
    if (Date.now() - recien < 450) { e.preventDefault(); e.stopPropagation(); return; } // el clic de soltar el dedo
    cerrar();
  }, true);
  addEventListener("scroll", () => { if ($pop) cerrar(); }, { passive: true, capture: true });
  addEventListener("hashchange", cerrar);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });
  window.Dic = { abrir, cargar, descargar, buscar: (w) => (dic ? buscar(w) : []), literal: (w) => (dic ? literal(w) : ""), habilitado };
})();
