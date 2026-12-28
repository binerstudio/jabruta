// Jabruta · Estudio diario: Jitas (Jumash con Rashi, Tehilim, Tania) y Rambam.
// Los textos y el calendario salen de Sefaria (API pública) y se guardan en el teléfono.
(function () {
  const J = () => window.Jabruta;
  const SEF = "https://www.sefaria.org/api/";

  const TXT = {
    es: { titulo: "Jitas y Rambam", sub: "Estudio diario", hoy: "Hoy", jumash: "Jumash con Rashi", tehilim: "Tehilim", tania: "Tania", r3: "Rambam · 3 perakim", r1: "Rambam · 1 perek", sm: "Sefer HaMitzvot", pronto: "Próximamente", elegir: "Qué estudio cada día", fuera: "Fuera de Israel", traduccion: "Traducción", hecho: "Estudiado", marcar: "Marcar como estudiado", cargando: "Cargando…", error: "No se pudo cargar el texto. Revisá la conexión.", fuente: "", enIngles: "Traducción al inglés (el español llega pronto)", aliya: (n) => `Aliá ${n}`, rashi: "Rashi", perek: "Perek", de: (a, b) => `${a} de ${b}` },
    en: { titulo: "Chitas & Rambam", sub: "Daily study", hoy: "Today", jumash: "Chumash with Rashi", tehilim: "Tehillim", tania: "Tanya", r3: "Rambam · 3 chapters", r1: "Rambam · 1 chapter", sm: "Sefer HaMitzvot", pronto: "Coming soon", elegir: "What I study each day", fuera: "Outside Israel", traduccion: "Translation", hecho: "Done", marcar: "Mark as studied", cargando: "Loading…", error: "Couldn't load the text. Check your connection.", fuente: "", enIngles: "English translation", aliya: (n) => `Aliyah ${n}`, rashi: "Rashi", perek: "Chapter", de: (a, b) => `${a} of ${b}` },
    he: { titulo: "חת״ת ורמב״ם", sub: "לימוד יומי", hoy: "היום", jumash: "חומש עם רש״י", tehilim: "תהלים", tania: "תניא", r3: "רמב״ם · ג׳ פרקים", r1: "רמב״ם · פרק אחד", sm: "ספר המצוות", pronto: "בקרוב", elegir: "מה אני לומד כל יום", fuera: "חוץ לארץ", traduccion: "תרגום", hecho: "נלמד", marcar: "סימון כנלמד", cargando: "טוען…", error: "לא ניתן לטעון את הטקסט.", fuente: "", enIngles: "תרגום לאנגלית", aliya: (n) => `עלייה ${n}`, rashi: "רש״י", perek: "פרק", de: (a, b) => `${a} מתוך ${b}` }
  };
  const L = () => TXT[document.documentElement.lang] || TXT.es;
  const HEB = { jumash: "חומש", tehilim: "תהלים", tania: "תניא", r3: "רמב״ם", r1: "רמב״ם", sm: "ספר המצוות" };

  // Tehilim por día del mes hebreo (división clásica en 30 días)
  const TEHILIM = [null, "1-9", "10-17", "18-22", "23-28", "29-34", "35-38", "39-43", "44-48", "49-54", "55-59", "60-65", "66-68", "69-71", "72-76", "77-78", "79-82", "83-87", "88-89", "90-96", "97-103", "104-105", "106-107", "108-112", "113-118", "119:1-96", "119:97-176", "120-134", "135-139", "140-144", "145-150"];

  /* ---------- Preferencias y progreso (en el teléfono) ---------- */
  const leer = (k, d) => { try { const v = localStorage.getItem("jabruta.diario." + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const guardar = (k, v) => { try { localStorage.setItem("jabruta.diario." + k, JSON.stringify(v)); } catch (e) {} };
  const prefs = () => {
    const p = Object.assign({ rambam: ["r3", "sm"], fuera: false, tr: true }, leer("prefs", {}));
    if (!p.smIni) { if (!p.rambam.includes("sm")) p.rambam.push("sm"); p.smIni = true; guardar("prefs", p); } // Sefer HaMitzvot activado una vez
    return p;
  };
  const hechos = (d) => (leer("hecho", {})[d] || []);
  function marcar(d, clave, si) {
    const h = leer("hecho", {}); const l = new Set(h[d] || []);
    si ? l.add(clave) : l.delete(clave); h[d] = [...l];
    // Solo los últimos 60 días
    Object.keys(h).sort().slice(0, -60).forEach((k) => delete h[k]);
    guardar("hecho", h);
    // Sonido: campanita al completar el Jitas del día, toque suave al marcar una parte
    if (window.UI && window.UI.sonido) try { window.UI.sonido(!si ? "clic" : ["jumash", "tehilim", "tania"].every((k) => l.has(k)) ? "logro" : "toque"); } catch (e) { /* sin sonido */ }
  }

  /* ---------- Fechas ---------- */
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const desdeIso = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], m[2] - 1, +m[3], 12) : null; };
  const masDias = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  function diaHebreo(d) {
    try { return +new Intl.DateTimeFormat("en-u-ca-hebrew", { day: "numeric" }).formatToParts(d).find((p) => p.type === "day").value; } catch (e) { return null; }
  }
  function refTehilim(d) {
    const dia = diaHebreo(d); if (!dia) return null;
    const partes = [TEHILIM[dia]];
    if (dia === 29 && diaHebreo(masDias(d, 1)) === 1) partes.push(TEHILIM[30]); // mes de 29 días
    return partes;
  }

  /* ---------- Sefaria (con caché local) ---------- */
  async function pedir(url) {
    const k = "jabruta.sef." + url;
    try { const c = localStorage.getItem(k); if (c) return JSON.parse(c); } catch (e) {}
    const r = await fetch(url);
    if (!r.ok) throw new Error("HTTP " + r.status);
    const j = await r.json();
    try {
      localStorage.setItem(k, JSON.stringify(j));
      const idx = JSON.parse(localStorage.getItem("jabruta.sef.idx") || "[]").filter((x) => x !== k);
      idx.push(k);
      while (idx.length > 60) localStorage.removeItem(idx.shift());
      localStorage.setItem("jabruta.sef.idx", JSON.stringify(idx));
    } catch (e) {}
    return j;
  }
  const calendario = (d, fuera) => pedir(`${SEF}calendars?diaspora=${fuera ? 1 : 0}&year=${d.getFullYear()}&month=${d.getMonth() + 1}&day=${d.getDate()}&timezone=Asia/Jerusalem`);
  const texto = (ref) => pedir(`${SEF}texts/${encodeURIComponent(ref.replace(/ /g, "_"))}?context=0&commentary=0&pad=0`);

  // Qué toca estudiar ese día
  const gemS = (n) => J().gem(+n).replace(/[׳״]/g, (m) => m);
  function tehilimHe(r) {
    const m = /^(\d+)(?::(\d+)-(\d+)|-(\d+))?$/.exec(r);
    if (!m) return r;
    if (m[2]) return `${gemS(m[1])} ${gemS(m[2])}–${gemS(m[3])}`;
    return m[4] ? `${gemS(m[1])}–${gemS(m[4])}` : gemS(m[1]);
  }
  // Aliot de una parashá según Sefaria (índice del libro)
  const LIBRO = { "V'Zot HaBerachah": "Deuteronomy", "Bereshit": "Genesis" };
  async function aliotDe(nombre, libro) {
    const ix = await pedir(`${SEF}v2/raw/index/${libro}`);
    const nodos = (((ix.alt_structs || {}).Parasha || {}).nodes) || [];
    const norm = (x) => String(x || "").toLowerCase().replace(/[^a-z]/g, "");
    const n = nodos.find((x) => norm(x.sharedTitle) === norm(nombre) || (x.titles || []).some((t) => norm(t.text) === norm(nombre)));
    return n ? { refs: n.refs.map((r) => r.replace(/[–—]/g, "-")), he: ((n.titles || []).find((t) => t.lang === "he" && t.primary) || {}).text || "" } : null;
  }
  // Las tres parashiot donde Jabad divide las aliot distinto que Sefaria (minhag Jabad, como en Chabad.org)
  const ALIOT_JABAD = {
    Vayigash: ["Genesis 44:18-44:30", "Genesis 44:31-45:7", "Genesis 45:8-45:27", "Genesis 45:28-46:7", "Genesis 46:8-46:27", "Genesis 46:28-47:10", "Genesis 47:11-47:27"],
    Nasso: ["Numbers 4:21-4:37", "Numbers 4:38-4:49", "Numbers 5:1-5:10", "Numbers 5:11-6:27", "Numbers 7:1-7:41", "Numbers 7:42-7:83", "Numbers 7:84-7:89"],
    Devarim: ["Deuteronomy 1:1-1:11", "Deuteronomy 1:12-1:21", "Deuteronomy 1:22-1:38", "Deuteronomy 1:39-2:1", "Deuteronomy 2:2-2:30", "Deuteronomy 2:31-3:14", "Deuteronomy 3:15-3:22"]
  };
  // Tania del día según el calendario de Jabad (data/tania.json: dónde empieza y termina cada día, año común "p" o embolismal "m")
  const MES_N = { Nisan: 1, Iyar: 2, Sivan: 3, Tamuz: 4, Av: 5, Elul: 6, Tishri: 7, Heshvan: 8, Kislev: 9, Tevet: 10, Shevat: 11, Adar: 12, "Adar I": 12, "Adar II": 13 };
  const SECC_HE = [[/Likkutei Amarim, Title Page/, "שער הספר"], [/Approbation/, "הסכמות"], [/Compiler's Foreword/, "הקדמת המלקט"], [/Chinukh Katan/, "חינוך קטן"], [/Likkutei Amarim/, "לקוטי אמרים"], [/Shaar HaYichud/, "שער היחוד והאמונה"], [/Iggeret HaTeshuvah/, "אגרת התשובה"], [/Iggeret HaKodesh/, "אגרת הקודש"], [/Kuntres Acharon/, "קונטרס אחרון"]];
  let tablaTania = null;
  async function taniaDe(d) {
    if (!window.Luach) return null;
    const h = window.Luach.heb(d), m = MES_N[h.m]; if (!m) return null;
    const ciclo = m === 7 || m === 8 || (m === 9 && h.d < 19) ? h.y - 1 : h.y; // el ciclo empieza el 19 de Kislev
    const pre = (7 * ciclo + 1) % 19 < 7 ? "m" : "p";
    if (!tablaTania) tablaTania = await fetch("data/tania.json").then((r) => r.json());
    const dias = [h.d];
    if ((m === 8 || m === 9) && h.d === 29 && window.Luach.heb(masDias(d, 1)).d === 1) dias.push(30); // Jeshván/Kislev de 29 días: se suma el 30
    const ls = dias.map((n) => tablaTania[`${pre}${m}-${n}`]).filter(Boolean);
    if (!ls.length) return null;
    const corto = (r) => r.replace(/^Tanya, /, "").replace(/^Part [IV]+; /, "").replace(/^Likkutei Amarim, /, "").replace(/Likkutei Amarim/, "Likutei Amarim").replace(/\s[\d-]+$/, "").replace(/\s(\d+):[\d-]+$/, ", cap. $1");
    const heDe = (r) => { const x = SECC_HE.find(([re]) => re.test(r)); const c = /\s(\d+):/.exec(r); return (x ? x[1] : "") + (c ? ` ${x && /אגרת הקודש|קונטרס/.test(x[1]) ? "" : "פרק "}${J().gem(+c[1])}` : ""); };
    return { clave: "tania", refs: ls.map((x) => x[0]), cortes: ls.map((x) => [x[1], x[2]]), muestra: ls.map((x) => corto(x[0])).join(" · "), he: ls.map((x) => heDe(x[0])).join(" · ") };
  }
  // Recorta el comienzo y el final de la lección dentro de los párrafos de Sefaria (comparando sin nikud ni signos)
  const sinMarcas = (w) => String(w).normalize("NFKC").replace(/[\u0591-\u05C7]/g, "").replace(/[^א-ת]/g, "");
  function frase(txt, f) {
    const toks = txt.split(" "), ini = []; let cat = "";
    toks.forEach((t) => { ini.push(cat.length); cat += sinMarcas(t); });
    const q = sinMarcas(f); if (!q) return null;
    const k = cat.indexOf(q); if (k < 0) return null;
    const tok = (pos) => { let i = 0; while (i + 1 < ini.length && ini[i + 1] <= pos) i++; return i; };
    return { toks, a: tok(k), b: tok(k + q.length - 1) };
  }
  function unid(r, ip, it) {
    const us = unidades(r), c = it && it.cortes && it.cortes[ip];
    if (!c || !us.length) return us;
    const plano = (u) => u.he.map((x) => limpio(x, true)).filter(Boolean).join(" ");
    const pri = us[0], x = c[0] && frase(plano(pri), c[0]);
    if (x && x.a > 0) pri.he = [x.toks.slice(x.a).join(" ")];
    const ult = us[us.length - 1], y = c[1] && frase(plano(ult), c[1]);
    if (y && y.b < y.toks.length - 1) ult.he = [y.toks.slice(0, y.b + 1).join(" ")];
    return us;
  }
  // Nombres de las parashiot en castellano (el calendario los da en inglés)
  const PARASHA_ES = { Bereshit: "Bereshit", Noach: "Noaj", "Lech-Lecha": "Lej Lejá", "Lech Lecha": "Lej Lejá", Vayera: "Vaierá", "Chayei Sara": "Jaiei Sará", "Chayei Sarah": "Jaiei Sará", Toldot: "Toldot", Vayetzei: "Vaietzé", Vayishlach: "Vaishlaj", Vayeshev: "Vaiéshev", Miketz: "Mikétz", Vayigash: "Vaigash", Vayechi: "Vaiejí", Shemot: "Shemot", Vaera: "Vaerá", Bo: "Bo", Beshalach: "Beshalaj", Yitro: "Itró", Mishpatim: "Mishpatim", Terumah: "Terumá", Tetzaveh: "Tetzavé", "Ki Tisa": "Ki Tisá", Vayakhel: "Vaiakhel", Pekudei: "Pekudei", Vayikra: "Vaikrá", Tzav: "Tzav", Shmini: "Sheminí", Shemini: "Sheminí", Tazria: "Tazría", Metzora: "Metzorá", "Achrei Mot": "Ajarei Mot", Kedoshim: "Kedoshim", Emor: "Emor", Behar: "Behar", Bechukotai: "Bejukotai", Bamidbar: "Bamidbar", Nasso: "Nasó", "Beha'alotcha": "Behaalotjá", "Sh'lach": "Shlaj", Shelach: "Shlaj", Korach: "Kóraj", Chukat: "Jukat", Balak: "Balak", Pinchas: "Pinjás", Matot: "Matot", Masei: "Masei", Devarim: "Devarim", Vaetchanan: "Vaetjanán", Eikev: "Ékev", "Re'eh": "Reé", Shoftim: "Shoftim", "Ki Teitzei": "Ki Tetzé", "Ki Tavo": "Ki Tavó", Nitzavim: "Nitzavim", Vayeilech: "Vaiélej", "Ha'Azinu": "Haazinu", "Ha'azinu": "Haazinu", "V'Zot HaBerachah": "Vezot HaBrajá" };
  const parashaEs = (n) => (document.documentElement.lang !== "es" ? n : PARASHA_ES[n] || String(n || "").split("-").map((x) => PARASHA_ES[x] || x).join("-"));
  const ORD_HE = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שביעי"];
  // Jumash del Jitas: la aliá del día de la parashá de la semana; en parashiot dobles, la aliá de las dos;
  // de Iom Kipur a Simjat Torá, Vezot HaBrajá (en Simjat Torá se termina), y al día siguiente se completa Bereshit hasta ese día
  async function jumashDe(d, par, p) {
    if (!par) return null;
    const dow = d.getDay(), h = window.Luach ? window.Luach.heb(d) : null, st = p.fuera ? 23 : 22;
    let nombre = par.displayValue.en, nombreHe = par.displayValue.he || "", desde = dow, hasta = dow, partes;
    if (h && h.m === "Tishri" && nombre === "Bereshit" && h.d <= st) {
      nombre = "V'Zot HaBerachah"; nombreHe = "וזאת הברכה";
      if (h.d === st) hasta = 6; else desde = hasta = Math.min(dow, 6);
    } else if (h && h.m === "Tishri" && nombre === "Bereshit" && h.d === st + 1) {
      desde = 0;
    }
    const nombres = nombre.split("-");
    if (nombres.length === 1 && ALIOT_JABAD[nombre] && desde === hasta) {
      partes = [ALIOT_JABAD[nombre].slice(desde, hasta + 1)];
    } else if (nombres.length === 1 && nombre === par.displayValue.en && par.extraDetails && par.extraDetails.aliyot && desde === hasta) {
      partes = [par.extraDetails.aliyot.slice(desde, hasta + 1)];
    } else {
      const libro = LIBRO[nombre] || String((par.extraDetails && par.extraDetails.aliyot && par.extraDetails.aliyot[0]) || par.ref || "").replace(/\s\d.*$/, "");
      const al = await Promise.all(nombres.map((n) => aliotDe(n, libro)));
      if (al.some((x) => !x)) throw new Error("sin aliot");
      partes = al.map((x) => x.refs.slice(desde, hasta + 1));
    }
    const refs = [].concat(...partes);
    const rango = desde === hasta ? (desde === 6 ? "שביעי" : ORD_HE[desde]) : `${ORD_HE[desde]}–${ORD_HE[hasta]}`;
    const rangoEs = desde === hasta ? L().aliya(desde + 1) : `${L().aliya(desde + 1)}–${hasta + 1}`;
    return { clave: "jumash", refs, muestra: `${parashaEs(nombre)} · ${rangoEs}`, he: `פרשת ${nombreHe} · ${rango}`, parasha: nombreHe };
  }

  // Sefer HaMitzvot del día (calendario de Hebcal, CC BY 4.0) con el texto de Sefaria
  async function seferHamitzvot(d) {
    const f = iso(d), j = await pedir(`https://www.hebcal.com/hebcal?v=1&cfg=json&dsm=on&start=${f}&end=${f}`);
    const it = (j.items || []).find((x) => x.category === "seferHaMitzvot"); if (!it) return null;
    const desc = String(it.title || "").replace(/^Day \d+:\s*/, ""), refs = [], he = [];
    const SM = "Sefer HaMitzvot, ";
    if (/Introduction/i.test(desc)) { refs.push(SM + "Introductions, The Rambam's Introduction"); he.push("הקדמת הרמב״ם"); }
    const pr = /Principle\s+(\d+)(?:\s*-\s*(\d+))?/i.exec(desc);
    if (pr) { refs.push(SM + "Shorashim " + pr[1] + (pr[2] ? "-" + pr[2] : "")); he.push("שרשים " + gemS(pr[1]) + (pr[2] ? "–" + gemS(pr[2]) : "")); }
    for (const m of desc.matchAll(/([PN])(\d+)(?:\s*-\s*[PN]?(\d+))?/g)) {
      const pos = m[1] === "P", n = m[2] + (m[3] ? "-" + m[3] : "");
      refs.push(SM + (pos ? "Positive Commandments " : "Negative Commandments ") + n);
      he.push((pos ? "מ״ע " : "ל״ת ") + gemS(m[2]) + (m[3] ? "–" + gemS(m[3]) : ""));
    }
    if (!refs.length) return null;
    return { clave: "sm", refs, muestra: desc, he: he.join(" · ") };
  }

  // Rambam del día según Hebcal (ciclo de Jabad). Sefaria, cuando los 3 perakim cruzan de una hiljá a otra,
  // solo da la segunda parte; Hebcal da las dos ("Forbidden Intercourse 21-22, Forbidden Foods 1").
  const SIN_PEREK = /^(Positive Mitzvot|Negative Mitzvot|Transmission of the Oral Law)$/i;
  const numHe = (t) => t.replace(/(\d+):\d+-(\d+):\d+/, (m, a, b) => `${gemS(a)}–${gemS(b)}`).replace(/(\d+)-(\d+)/, (m, a, b) => `${gemS(a)}–${gemS(b)}`).replace(/\d+/, (m) => gemS(m));
  async function rambamDe(d) {
    const f = iso(d), j = await pedir(`https://www.hebcal.com/hebcal?v=1&cfg=json&dr1=on&dr3=on&start=${f}&end=${f}`), out = {};
    for (const [cat, clave] of [["dailyRambam3", "r3"], ["dailyRambam1", "r1"]]) {
      const it = (j.items || []).find((x) => x.category === cat && String(x.date).slice(0, 10) === f); if (!it) continue;
      const partes = [...String(it.title).matchAll(/(.+?) (\d[\d:\-]*)(?:, |$)/g)].map((m) => ({ nombre: m[1].trim(), nums: m[2] }));
      if (!partes.length) continue;
      let heP = String(it.hebrew || "").split(/,\s*/);
      if (heP.length !== partes.length) heP = partes.map((x) => x.nombre);
      out[clave] = {
        clave, refs: partes.map((x) => `Mishneh Torah, ${x.nombre} ${x.nums}`),
        muestra: partes.map((x) => rambamEs(`${x.nombre} ${SIN_PEREK.test(x.nombre) ? "" : x.nums.replace(/(\d+):\d+-(\d+):\d+/, "$1-$2")}`.trim())).join(" · "),
        he: heP.map((h, i) => SIN_PEREK.test(partes[i].nombre) ? h.replace(/\s*פרק\s+[\d:\-]+$/, "") : numHe(h.replace(/פרק\s+(\d+):\d+-(\d+):\d+/, "פרקים $1-$2").replace(/פרק\s+(\d+)-/, "פרקים $1-"))).join(" · ")
      };
    }
    return out;
  }

  async function plan(d) {
    const p = prefs();
    let cal = {}; try { cal = await calendario(d, p.fuera); } catch (e) {} // si Sefaria no responde, igual se arma lo que no depende de su calendario
    const item = (en) => (cal.calendar_items || []).find((x) => x.title && x.title.en === en);
    let par = item("Parashat Hashavua");
    const dow = d.getDay();
    // Si el Shabat es una fiesta (Sucot, Pésaj…), el Jitas sigue con la próxima parashá
    const esFiesta = (x) => x && /Sukkot|Pesach|Shavuot|Rosh Hashana|Yom Kippur|Shmini|Shemini|Simchat|Atzeret|Chanukah|Rosh Chodesh|Chol haMoed/i.test(x.displayValue.en || "");
    for (let k = 1; esFiesta(par) && k <= 3; k++) {
      const c2 = await calendario(masDias(d, 7 * k), p.fuera);
      par = (c2.calendar_items || []).find((x) => x.title && x.title.en === "Parashat Hashavua");
    }
    const lista = [];
    try { const j = await jumashDe(d, par, p); if (j) lista.push(j); } catch (e) {
      if (par && par.extraDetails && par.extraDetails.aliyot) lista.push({ clave: "jumash", refs: [par.extraDetails.aliyot[dow]], muestra: `${parashaEs(par.displayValue.en)} · ${L().aliya(dow + 1)}`, he: `פרשת ${par.displayValue.he || ""}`, parasha: par.displayValue.he });
    }
    const th = refTehilim(d);
    if (th) lista.push({ clave: "tehilim", refs: th.map((r) => "Psalms " + r), muestra: th.join(", "), he: th.map(tehilimHe).join(" · ") });
    const ta = item("Tanya Yomi");
    let tj = null; try { tj = await taniaDe(d); } catch (e) {}
    if (tj) lista.push(tj);
    else if (ta) lista.push({ clave: "tania", refs: [ta.ref], muestra: ta.ref.replace(/^Tanya, /, "").replace(/^Part I; /, ""), he: (ta.heRef || "").replace(/^ספר התניא,?\s*|^תניא,?\s*/, "") });
    const r3 = item("Daily Rambam (3 Chapters)"), r1 = item("Daily Rambam");
    let rh = {}; if (p.rambam.includes("r3") || p.rambam.includes("r1")) { try { rh = await rambamDe(d); } catch (e) {} }
    if (p.rambam.includes("r3")) { if (rh.r3) lista.push(rh.r3); else if (r3) lista.push({ clave: "r3", refs: [r3.ref], muestra: rambamEs(r3.displayValue.en), he: r3.displayValue.he }); }
    if (p.rambam.includes("r1")) { if (rh.r1) lista.push(rh.r1); else if (r1) lista.push({ clave: "r1", refs: [r1.ref], muestra: rambamEs(r1.displayValue.en), he: r1.displayValue.he }); }
    if (p.rambam.includes("sm")) { try { const sm = await seferHamitzvot(d); if (sm) lista.push(sm); } catch (e) {} }
    return lista;
  }

  /* ---------- Limpieza del texto ---------- */
  const tpl = document.createElement("template");
  function limpio(html, he) {
    tpl.innerHTML = String(html || "");
    tpl.content.querySelectorAll("sup, .footnote, .footnote-marker").forEach((n) => n.remove());
    let s = tpl.content.textContent.replace(/\s+/g, " ").trim();
    if (he) s = s.replace(/[֑-ֽ֯]/g, "").replace(/\{[פס]\}/g, "").replace(/\s+/g, " ").trim();
    return s;
  }
  // Convierte la respuesta de Sefaria en unidades {cap, num, he:[...], en:[...]}
  function unidades(r) {
    const out = [], sec = r.sections || [];
    let he = r.he, en = r.text;
    if (typeof he === "string") return [{ cap: sec[0], num: sec[1], he: [he], en: [typeof en === "string" ? en : ""] }];
    if (!r.isSpanning) { he = [he]; en = [en]; }
    const plano = (x) => (Array.isArray(x) ? x.flat(Infinity) : x ? [x] : []);
    he.forEach((capHe, i) => {
      const capEn = (en || [])[i] || [];
      const cap = (sec[0] || 1) + i, desde = i === 0 && sec.length > 1 ? sec[1] : 1;
      (capHe || []).forEach((v, j) => out.push({ cap, num: desde + j, he: plano(v), en: plano(capEn[j]) }));
    });
    return out;
  }

  // Rashi tiene un nivel más (capítulo > versículo > comentarios) y viene «isSpanning» aunque sea un solo capítulo:
  // si se lo lee como al texto, los comentarios quedan corridos a otros versículos
  function unidadesRashi(r) {
    const sec = r.sections || [], fin = r.toSections || sec, out = [];
    const lista = (x) => (Array.isArray(x) ? x : x ? [x] : []);
    let he = lista(r.he), en = lista(r.text);
    if (sec.length > 2 || (sec[0] === fin[0] && sec[1] === fin[1] && !he.some(Array.isArray))) { he = [[he]]; en = [[en]]; } // un solo versículo
    else if (sec[0] === fin[0]) { he = [he]; en = [en]; } // un solo capítulo
    he.forEach((capHe, i) => lista(capHe).forEach((v, j) => {
      const h = lista(v).flat(Infinity); if (!h.some(Boolean)) return;
      out.push({ cap: (sec[0] || 1) + i, num: (i === 0 && sec.length > 1 ? sec[1] : 1) + j, he: h, en: lista(lista(en[i])[j]).flat(Infinity) });
    }));
    return out;
  }

  /* ---------- Traducción al español desde la biblioteca de Jabruta ----------
     Los textos del Jitas vienen de Sefaria; si esa misma porción ya está traducida en la biblioteca,
     se toma el español de ahí (se busca por el texto hebreo). Lo que todavía no está, sigue en inglés. */
  const OBRAS_ES = {
    jumash: ["tanaj-01", "tanaj-02", "tanaj-03", "tanaj-04", "tanaj-05"], rashi: ["rashi-t-01", "rashi-t-02", "rashi-t-03", "rashi-t-04", "rashi-t-05"],
    tehilim: ["tanaj-27"], tania: ["jasidut-tania"], sm: ["halaja-sefer-hamitzvot"],
    r3: Array.from({ length: 14 }, (_, i) => "rambam-" + String(i + 1).padStart(2, "0"))
  };
  OBRAS_ES.r1 = OBRAS_ES.r3;
  const letras = (t) => String(t || "").replace(/[^א-ת]|[וי]/g, "");
  const cacheEs = new Map();
  async function espanol(clave, textos) {
    const obras = OBRAS_ES[clave], out = textos.map(() => "");
    if (!obras || !textos.length || !J().sb) return out;
    const ks = textos.map(letras), faltan = [];
    ks.forEach((k, i) => { const c = cacheEs.get(clave + ":" + k); if (c !== undefined) out[i] = c; else if (k.length >= 6) faltan.push(i); });
    for (let a = 0; a < faltan.length; a += 150) {
      const lote = faltan.slice(a, a + 150);
      try {
        const { data, error } = await J().sb.rpc("trad_por_texto", { p_obras: obras, p_textos: lote.map((i) => ks[i]) });
        if (error) throw error;
        const r = new Map((data || []).map((x) => [x.i, x.es || ""]));
        lote.forEach((i, n) => { out[i] = r.get(n) || ""; cacheEs.set(clave + ":" + ks[i], out[i]); });
      } catch (e) { /* sin conexión: queda el inglés */ }
    }
    return out;
  }
  // Jumash y Tehilim: por libro, capítulo y versículo (las ediciones a veces difieren en una letra)
  const LIBRO_TANAJ = { Genesis: "01", Exodus: "02", Leviticus: "03", Numbers: "04", Deuteronomy: "05", Psalms: "27" };
  async function espanolPorRef(refs) {
    const out = refs.map(() => ""), validas = [...new Set(refs.filter(Boolean))];
    if (!validas.length || !J().sb) return out;
    const m = new Map();
    try {
      for (let a = 0; a < validas.length; a += 120) {
        const { data, error } = await J().sb.from("segmentos").select("ref, traduccion").in("ref", validas.slice(a, a + 120));
        if (error) throw error;
        (data || []).forEach((x) => m.set(x.ref, (x.traduccion || {}).es || ""));
      }
    } catch (e) { /* sin conexión: queda el inglés */ }
    return refs.map((r) => (r && m.get(r)) || "");
  }
  // Rambam: si el texto hebreo no coincide letra por letra (otra edición: «אלא אם כן» / «אא״כ»), se busca
  // la misma halajá por nombre de las hiljot, perek y número, y se controla que se parezca
  const palabrasDe = (t) => new Set(String(t || "").replace(/[\u0591-\u05C7]/g, "").split(/[^א-ת]+/).map((w) => w.replace(/[וי]/g, "")).filter((w) => w.length > 1));
  function parecido(a, b) {
    const A = palabrasDe(a), B = palabrasDe(b); if (!A.size || !B.size) return 0;
    let n = 0; A.forEach((w) => { if (B.has(w)) n++; });
    return n / Math.min(A.size, B.size);
  }
  const cachePerek = new Map();
  async function perekRambam(nombre, cap) {
    const k = nombre.toLowerCase() + " " + cap; if (cachePerek.has(k)) return cachePerek.get(k);
    const sb = J().sb;
    const { data: ss, error } = await sb.from("secciones").select("obra_id, id").like("obra_id", "rambam-%").ilike("titulo->>en", k.replace(/[%_\\]/g, ""));
    if (error) throw error;
    let gs = [];
    if (ss && ss[0]) {
      const { data, error: e2 } = await sb.from("segmentos").select("original, orden, traduccion").eq("obra_id", ss[0].obra_id).eq("seccion_id", ss[0].id).order("orden");
      if (e2) throw e2;
      gs = data || [];
    }
    cachePerek.set(k, gs); return gs;
  }
  async function completarRambam(it, grupos) {
    if (!J().sb) return;
    const heDe = (u) => u.he.map((x) => limpio(x, true)).filter(Boolean).join(" ");
    await Promise.all(grupos.map(async (g, ip) => {
      const m = /^Mishneh Torah, (.+?) [\d:\-]+$/.exec(it.refs[ip] || ""); if (!m || SIN_PEREK.test(m[1])) return;
      const caps = [...new Set(g.filter((u) => !u.es && u.cap).map((u) => u.cap))];
      await Promise.all(caps.map(async (cap) => {
        let gs; try { gs = await perekRambam(m[1], cap); } catch (e) { return; }
        g.filter((u) => u.cap === cap && !u.es).forEach((u) => {
          const h = heDe(u), mismo = gs[u.num - 1];
          let mejor = mismo, p = mismo ? parecido(h, mismo.original) : 0;
          if (p < 0.5) gs.forEach((x) => { const q = parecido(h, x.original); if (q > p) { p = q; mejor = x; } });
          if (mejor && p >= 0.4) u.es = (mejor.traduccion || {}).es || "";
        });
      }));
    }));
  }
  // Une las unidades de todas las partes con su español (y el de Rashi en el Jumash)
  async function conEspanol(clave, it, partes, rashiR) {
    const grupos = partes.map((r, ip) => unid(r, ip, it));
    const todas = [].concat(...grupos), heDe = (u) => u.he.map((x) => limpio(x, true)).filter(Boolean).join(" ");
    const rashi = {};
    (rashiR || []).forEach((rr) => { if (rr) unidadesRashi(rr).forEach((u) => (rashi[u.cap + ":" + u.num] = u)); });
    const rashiLista = [];
    todas.forEach((u) => { const ra = rashi[u.cap + ":" + u.num]; if (ra) ra.he.forEach((x) => rashiLista.push(limpio(x, true))); });
    const libroDe = (r) => LIBRO_TANAJ[String((r && (r.book || r.indexTitle || r.ref)) || "").replace(/\s.*$/, "")];
    const refsT = [].concat(...grupos.map((g, ip) => { const lb = libroDe(partes[ip]); return g.map((u) => (lb && u.cap && u.num ? `tanaj-${lb}.${u.cap}.${u.num}` : "")); }));
    const porRef = clave === "jumash" || clave === "tehilim";
    const [es, esR] = await Promise.all([porRef ? espanolPorRef(refsT) : espanol(clave, todas.map(heDe)), clave === "jumash" ? espanol("rashi", rashiLista) : Promise.resolve([])]);
    todas.forEach((u, k) => (u.es = es[k]));
    if (clave === "r3" || clave === "r1") await completarRambam(it, grupos);
    let n = 0;
    todas.forEach((u) => { const ra = rashi[u.cap + ":" + u.num]; if (ra) { u.rashi = ra; u.rashiEs = ra.he.map(() => esR[n++] || ""); } });
    return grupos;
  }

  /* ---------- Pantallas ---------- */
  async function render(p, params) {
    const d = desdeIso(params.get("d")) || new Date();
    if (p[0]) { window.Jabruta.reenviar(`#/leer/jitas/${p[0]}_${iso(d)}`); return; }
    return lista(d);
  }

  const TXT2 = {
    es: { faltan: (n) => n === 1 ? "Te falta 1" : `Te faltan ${n}`, listo: "¡Jitas completo!", racha: (n) => `${n} días seguidos`, personalizar: "Personalizar", rambamTit: "Rambam", lugar: "Calendario", israel: "Israel", abrir: "Abrir" },
    en: { faltan: (n) => `${n} left`, listo: "Chitas complete!", racha: (n) => `${n} days in a row`, personalizar: "Customize", rambamTit: "Rambam", lugar: "Calendar", israel: "Israel", abrir: "Open" },
    he: { faltan: (n) => `נשארו ${n}`, listo: "החת״ת הושלם!", racha: (n) => `${n} ימים ברצף`, personalizar: "התאמה אישית", rambamTit: "רמב״ם", lugar: "לוח", israel: "ארץ ישראל", abrir: "פתיחה" }
  };
  const L2 = () => TXT2[document.documentElement.lang] || TXT2.es;
  // Nombres de las hiljot del Rambam en castellano (Sefaria los da en inglés)
  const HILJOT_ES = [["foundations of the torah","Fundamentos de la Torá"],["human dispositions","Conducta (Deot)"],["torah study","Estudio de la Torá"],["foreign worship","Idolatría y costumbres de las naciones"],["repentance","Teshuvá"],["reading the shema","Lectura del Shemá"],["prayer and the priestly blessing","Plegaria y bendición sacerdotal"],["tefillin","Tefilín, mezuzá y Séfer Torá"],["fringes","Tzitzit"],["blessings","Bendiciones"],["circumcision","Circuncisión"],["the order of prayer","El orden de las plegarias"],["order of prayer","El orden de las plegarias"],["sabbath","Shabat"],["eruvin","Eruvín"],["rest on the tenth of tishrei","El descanso de Iom Kipur"],["rest on a holiday","El descanso en las festividades"],["leavened and unleavened bread","Jametz y matzá"],["shofar","Shofar, sucá y lulav"],["sheqel","El medio shekel"],["shekel","El medio shekel"],["sanctification of the new month","Santificación del mes nuevo"],["fasts","Ayunos"],["scroll of esther","Meguilá y Janucá"],["marriage","Matrimonio"],["divorce","Divorcio"],["levirate","Ibum y jalitzá"],["virgin maiden","La doncella"],["woman suspected","La sotá"],["forbidden intercourse","Relaciones prohibidas"],["forbidden foods","Alimentos prohibidos"],["ritual slaughter","Shejitá"],["oaths","Juramentos"],["vows","Promesas"],["nazarite","Nazareato"],["appraisals","Valuaciones y consagraciones"],["diverse species","Mezclas prohibidas (Kilaim)"],["gifts to the poor","Dádivas a los pobres"],["heave offerings","Terumot"],["tithes","Diezmos"],["second tithes","Segundo diezmo y fruto del cuarto año"],["first fruits","Primicias y regalos a los cohanim"],["sabbatical year","Año sabático y jubileo"],["the chosen temple","El Templo elegido"],["chosen temple","El Templo elegido"],["vessels of the sanctuary","Utensilios del Templo y sus servidores"],["admission into the sanctuary","Ingreso al Templo"],["things forbidden on the altar","Lo prohibido en el altar"],["sacrificial procedure","Procedimiento de las ofrendas"],["daily offerings","Ofrendas diarias y adicionales"],["sacrifices rendered unfit","Ofrendas invalidadas"],["service on the day of atonement","El servicio de Iom Kipur"],["trespass","Meilá"],["paschal offering","La ofrenda de Pésaj"],["festival offering","La ofrenda festiva (Jaguigá)"],["firstlings","Primogénitos"],["offerings for unintentional","Ofrendas por pecados involuntarios"],["offerings for those with incomplete","Ofrendas de expiación incompleta"],["substitution","Temurá (sustitución)"],["defilement by a corpse","Impureza por un muerto"],["red heifer","La vaca roja"],["defilement by leprosy","Impureza de tzaraat"],["those who defile","Quienes impurifican cama y asiento"],["other sources of defilement","Otras fuentes de impureza"],["defilement of foods","Impureza de los alimentos"],["vessels","Utensilios"],["immersion pools","Mikvaot"],["damages to property","Daños a la propiedad"],["theft","Robo (Gueneivá)"],["robbery and lost property","Robo y objetos perdidos"],["one who injures","Quien lastima a una persona o daña bienes"],["murderer","El asesino y la protección de la vida"],["sales","Compraventa"],["ownerless property","Bienes sin dueño y regalos"],["neighbors","Vecinos"],["agents and partners","Agentes y socios"],["slaves","Esclavos"],["hiring","Contratación"],["borrowing and deposit","Préstamo y depósito"],["creditor and debtor","Acreedor y deudor"],["plaintiff and defendant","Demandante y demandado"],["inheritances","Herencias"],["the sanhedrin","El Sanedrín y las penas bajo su jurisdicción"],["sanhedrin","El Sanedrín y las penas bajo su jurisdicción"],["testimony","Testimonio"],["rebels","Los rebeldes"],["mourning","Duelo"],["kings and wars","Reyes y guerras"],["transmission of the oral law","Transmisión de la Torá oral"],["positive mitzvot","Preceptos positivos"],["overview of mishneh torah contents","Índice del Mishné Torá"],["rest on the tenth of tishrei","El descanso de Iom Kipur"],["negative mitzvot","Preceptos negativos"]];
  function rambamEs(en) {
    if (document.documentElement.lang !== "es" || !en) return en;
    const m = String(en).match(/^(.*?)[\s,]*([\d][\d\s\-–.:,]*)?$/), base = (m ? m[1] : en).toLowerCase().replace(/^(laws|hilchot|hilkhot) (of )?/, "").replace(/^the /, "").trim();
    const par = HILJOT_ES.slice().sort((a, b) => b[0].length - a[0].length).find(([k]) => base === k.replace(/^the /, "") || base.startsWith(k.replace(/^the /, "")));
    return par ? par[1] + (m && m[2] ? " " + m[2].trim() : "") : en;
  }
  const EMBLEMA = { jumash: "jumash", tehilim: "tehilim", tania: "tania", r3: "rambam", r1: "rambam", sm: "smitzvot" };
  let anilloAntes = null, celebrar = false;
  const NOMBRE_HE = { jumash: "חומש", tehilim: "תהלים", tania: "תניא", r3: "רמב״ם", r1: "רמב״ם", sm: "ספר המצוות" };

  function fechaHe(d) {
    try { const f = new Intl.DateTimeFormat("en-u-ca-hebrew", { day: "numeric" }).formatToParts(d); const mes = new Intl.DateTimeFormat("he-u-ca-hebrew", { month: "long" }).format(d); return `${J().gem(+f.find((x) => x.type === "day").value)} ${mes}`; } catch (e) { return ""; }
  }
  function anillo(n, total) {
    const C = 2 * Math.PI * 30, f = total ? n / total : 0;
    return `<div class="d-anillo ${n === total && total ? "lleno" : ""}"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="30" fill="none" stroke="currentColor" stroke-opacity=".16" stroke-width="7"/><circle cx="36" cy="36" r="30" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - f)}" transform="rotate(-90 36 36)"/></svg><span><b>${n}</b><small>/${total}</small></span></div>`;
  }

  async function lista(d) {
    const { barra, pintar, esc, vacio, I } = J(), T = L(), T2 = L2();
    barra({ titulo: T.titulo, sub: T.sub, atras: "#/" });
    const esHoy = iso(d) === iso(new Date());
    const civil = d.toLocaleDateString(document.documentElement.lang, { weekday: "long", day: "numeric", month: "long" });
    const hero = (main) => `<section class="d-hero d-hero2">
      <div class="d-hero-daf" aria-hidden="true"></div>
      <div class="d-hero-top">
        <a class="d-nav" href="#/diario?d=${iso(masDias(d, -1))}" aria-label="−1"><span class="espejo">${I.atras}</span></a>
        <div class="d-hero-fecha"><b lang="he">${esc(fechaHe(d))}</b><small>${esc(esHoy ? T.hoy + " · " + civil : civil)}</small></div>
        <a class="d-nav" href="#/diario?d=${iso(masDias(d, 1))}" aria-label="+1"><span class="espejo">${I.flecha}</span></a>
      </div>${main}</section><div id="d-ded" class="d-ded" hidden></div>`;
    pintar(hero(`<div class="d-hero-main"><p class="diario-cargando">${esc(T.cargando)}</p></div>`));
    const hashAhora = location.hash;
    let items;
    try { items = await plan(d); } catch (e) { pintar(hero("") + vacio(I.info, T.error)); window.Red.fallo("leer"); return; }
    if (location.hash !== hashAhora) return;
    const h = hechos(iso(d)), hechas = items.filter((x) => h.includes(x.clave)).length, rach = racha();
    const par = (items.find((x) => x.parasha) || {}).parasha;
    const main = `<div class="d-hero-main">
        ${anillo(hechas, items.length)}
        <div>
          ${par ? `<b class="d-parasha" lang="he">פרשת ${esc(par)}</b>` : ""}
          <span class="d-estado">${esc(hechas === items.length ? T2.listo : T2.faltan(items.length - hechas))}</span>
          ${rach > 1 && esHoy ? `<span class="d-racha">${esc(T2.racha(rach))}</span>` : ""}
        </div></div>`;
    const tarjetas = items.map((it, i) => {
      const ok = h.includes(it.clave);
      return `<article class="d-card ${ok ? "hecho" : ""}" style="--i:${i}">
        <a class="d-card-link" href="#/leer/jitas/${it.clave}_${iso(d)}">
          <span class="d-card-em"><img src="assets/ui/em-${EMBLEMA[it.clave]}.webp" alt="" width="200" height="200"><small lang="he">${esc(NOMBRE_HE[it.clave])}</small></span>
          <span class="d-card-txt">
            <b>${esc(T[it.clave])}</b>
            ${it.he ? `<span class="d-card-ref" lang="he" dir="rtl">${esc(it.he)}</span>` : ""}
            ${it.he && document.documentElement.lang === "he" ? "" : `<small>${esc(it.muestra || "")}</small>`}
          </span>
        </a>
        <button class="d-check" data-k="${it.clave}" aria-pressed="${ok}" aria-label="${esc(ok ? T.hecho : T.marcar)}">${I.check}</button>
      </article>`;
    }).join("");
    pintar(hero(main) + `
      <div class="d-cards">${tarjetas}</div>
      <button class="d-personalizar" id="d-pers">${I.ajustes}<span>${esc(T2.personalizar)}</span>${J().flechaAdelante()}</button>
      ${window.Jabruta && window.Jabruta.tarjetaDonar ? `<div style="margin-block:18px 0">${window.Jabruta.tarjetaDonar()}</div>` : ""}
      ${T.fuente ? `<p class="pie d-pie">${esc(T.fuente)}</p>` : ""}`, false);
    // Dedicación del estudio de hoy (si alguien dedicó una donación)
    const $ded = document.getElementById("d-ded");
    if ($ded) {
      const llenar = () => window.Donar.dedicacionHoy().then((d) => {
        if (!d || !document.body.contains($ded)) return;
        $ded.innerHTML = `<img src="assets/ui/dd-${esc(d.tipo)}.webp" alt="" width="300" height="300"><span><small>${esc({ es: "El estudio de hoy está dedicado", en: "Today's learning is dedicated", he: "הלימוד היום מוקדש" }[document.documentElement.lang] || "")}</small><b>${esc(window.Donar.textoDedicacion(d))}</b></span>`;
        $ded.hidden = false;
      });
      if (window.Donar) llenar(); else { const sc = document.createElement("script"); sc.src = "js/donar.js"; sc.onload = llenar; document.head.appendChild(sc); }
    }
    // El anillo avanza desde donde estaba
    const circ = document.querySelector(".d-anillo circle:last-child");
    if (circ && anilloAntes && anilloAntes.d === iso(d) && anilloAntes.n !== hechas) {
      const C = 2 * Math.PI * 30, fin = circ.getAttribute("stroke-dashoffset");
      circ.style.transition = "none"; circ.setAttribute("stroke-dashoffset", C * (1 - anilloAntes.n / items.length));
      circ.getBoundingClientRect(); circ.style.transition = "";
      requestAnimationFrame(() => circ.setAttribute("stroke-dashoffset", fin));
    }
    anilloAntes = { d: iso(d), n: hechas };
    if (celebrar) { celebrar = false; fiesta(); }
    document.querySelectorAll(".d-check").forEach((b) => (b.onclick = () => {
      const k = b.dataset.k, ya = hechos(iso(d)).includes(k);
      marcar(iso(d), k, !ya);
      if (navigator.vibrate && !ya) navigator.vibrate(12);
      if (!ya && items.every((x) => x.clave === k || hechos(iso(d)).includes(x.clave))) celebrar = true;
      lista(d);
    }));
    document.getElementById("d-pers").onclick = () => hojaAjustes(d);
  }

  // Festejo al completar el día: destellos dorados que salen del anillo
  function fiesta() {
    const an = document.querySelector(".d-anillo"); if (!an) return;
    an.classList.add("festeja");
    const T2 = L2(), msg = { es: "¡Completaste el día! ", en: "Day complete! ", he: "השלמתם את היום! " }[document.documentElement.lang] || "";
    const cartel = document.createElement("div"); cartel.className = "d-festejo"; cartel.innerHTML = `<b>${msg}</b><span>${"✦"}</span>`;
    document.body.appendChild(cartel); setTimeout(() => cartel.remove(), 2600);
    if (navigator.vibrate) navigator.vibrate([18, 60, 28]);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = an.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const colores = ["#E9C46A", "#C9A24F", "#F6E7B8", "#8FC2A3", "#FFFFFF"];
    for (let i = 0; i < 42; i++) {
      const p = document.createElement("i"); p.className = "d-chispa";
      const ang = Math.random() * Math.PI * 2, dist = 70 + Math.random() * 150, tam = 4 + Math.random() * 6;
      p.style.cssText = `left:${cx}px;top:${cy}px;width:${tam}px;height:${tam * (Math.random() < .5 ? 1 : 2.2)}px;background:${colores[i % colores.length]}`;
      document.body.appendChild(p);
      p.animate([{ transform: "translate(-50%,-50%) scale(.4) rotate(0)", opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist + 60}px)) scale(1) rotate(${Math.random() * 540}deg)`, opacity: 0 }],
        { duration: 900 + Math.random() * 700, easing: "cubic-bezier(.15,.7,.3,1)" }).onfinish = () => p.remove();
    }
    setTimeout(() => an.classList.remove("festeja"), 1400);
  }

  function hojaAjustes(d) {
    const { esc } = J(), T = L(), T2 = L2(), p = prefs();
    const fila = (k, txt, on, dis, sub) => `<label class="d-fila ${dis ? "dis" : ""}"><span><b>${esc(txt)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span>
      <input type="checkbox" class="d-switch" data-k="${k}" ${on ? "checked" : ""} ${dis ? "disabled" : ""}></label>`;
    J().abrirHoja(`<h2>${esc(T2.personalizar)}</h2>
      <h3 class="d-hoja-sub">${esc(T2.rambamTit)}</h3>
      ${fila("r3", T.r3, p.rambam.includes("r3"))}${fila("r1", T.r1, p.rambam.includes("r1"))}${fila("sm", T.sm, p.rambam.includes("sm"))}
      <h3 class="d-hoja-sub">${esc(T2.lugar)}</h3>
      ${fila("fuera", T.fuera, p.fuera)}`);
    document.querySelectorAll(".d-switch").forEach((c) => (c.onchange = () => {
      const q = prefs(), k = c.dataset.k;
      if (k === "fuera") q.fuera = c.checked;
      else q.rambam = c.checked ? [...new Set([...q.rambam, k])] : q.rambam.filter((x) => x !== k);
      guardar("prefs", q); lista(d);
    }));
  }

  async function lector(clave, d) {
    const { barra, pintar, esc, vacio, I } = J(), T = L();
    const atras = `#/diario?d=${iso(d)}`;
    barra({ titulo: T[clave] || T.titulo, atras });
    pintar(`<p class="diario-cargando">${esc(T.cargando)}</p>`);
    const hashAhora = location.hash;
    let it, partes;
    try {
      it = (await plan(d)).find((x) => x.clave === clave);
      if (!it) throw new Error("sin item");
      partes = await Promise.all(it.refs.map((r) => texto(r)));
      if (clave === "jumash") partes.rashi = await Promise.all(it.refs.map((r) => texto("Rashi on " + r).catch(() => null)));
    } catch (e) { pintar(vacio(I.info, T.error)); window.Red.fallo("leer"); return; }
    if (location.hash !== hashAhora) return;
    barra({ titulo: T[clave], sub: it.muestra, atras });
    const pr = prefs(), conTr = pr.tr && document.documentElement.lang !== "he", esES = document.documentElement.lang === "es";
    const grupos = await conEspanol(clave, it, partes, partes.rashi);
    if (location.hash !== hashAhora) return;
    let faltaEs = false;

    let html = "", capPrev = null;
    partes.forEach((r, ip) => {
      const varias = (clave === "r3" || clave === "r1") && it.refs.length > 1;
      if (clave === "sm" || varias) html += `<h3 class="diario-cap diario-hilja" lang="he">${esc((it.he || "").split(" · ")[ip] || r.heRef || r.ref || "")}</h3>`;
      if (varias) capPrev = null;
      const multiCap = clave !== "sm" && (r.isSpanning || clave === "tehilim" || (/Mishneh Torah/.test(r.ref || "") && !/Positive Mitzvot|Negative Mitzvot|Transmission of the Oral Law/.test(r.ref || "")));
      grupos[ip].forEach((u) => {
        if (multiCap && u.cap !== capPrev) {
          const nombreCap = clave === "tehilim" ? `${T.tehilim} ${J().gem(u.cap)}` : `${T.perek} ${J().gem(u.cap)}`;
          html += `<h3 class="diario-cap" lang="he">${esc(nombreCap)}</h3>`;
        }
        capPrev = u.cap;
        const he = u.he.map((x) => limpio(x, true)).filter(Boolean).join(" ");
        const en = u.en.map((x) => limpio(x)).filter(Boolean).join(" ");
        if (!he) return;
        html += `<div class="seif diario-u"><div class="original-caja"><p class="original" lang="he" dir="rtl"><span class="diario-num">${esc(J().gem(u.num || 1).replace(/[׳״]/g, ""))}</span> ${esc(he)}</p></div>`;
        if (conTr && esES && u.es) html += `<div class="capa traduccion" lang="es" dir="ltr"><span class="capa-etq">${esc(T.traduccion)} · ES</span><span>${esc(u.es)}</span></div>`;
        else if (conTr && en) { if (esES) faltaEs = true; html += `<div class="capa traduccion" lang="en" dir="ltr"><span class="capa-etq">${esc(T.traduccion)} · EN</span><span>${esc(en)}</span></div>`; }
        const ra = u.rashi;
        if (ra) {
          const rhe = ra.he.map((x) => limpio(x, true)), res = u.rashiEs || [];
          if (rhe.some(Boolean)) html += `<div class="rashi" lang="he" dir="rtl"><span class="capa-etq">${esc(T.rashi)}</span>${rhe.map((x, k) => x ? `<p>${esc(x)}</p>${conTr && esES && res[k] ? `<p class="rashi-es" lang="es" dir="ltr">${esc(res[k])}</p>` : ""}` : "").join("")}</div>`;
        }
        html += `</div>`;
      });
    });
    const hecho = hechos(iso(d)).includes(clave);
    pintar(`
      ${document.documentElement.lang !== "he" ? `<div class="chips"><button class="chip" id="d-tr" aria-pressed="${pr.tr}">${esc(T.traduccion)}</button></div>${conTr && faltaEs ? `<p class="diario-nota">${esc(T.enIngles)}</p>` : ""}` : ""}
      <div class="diario-texto">${html}</div>
      <div style="margin-block:24px"><button class="btn pri" id="d-hecho" aria-pressed="${hecho}">${hecho ? I.check + " " + esc(T.hecho) : esc(T.marcar)}</button></div>
      ${T.fuente ? `<p class="pie">${esc(T.fuente)}</p>` : ""}`);
    const btr = document.getElementById("d-tr");
    if (btr) btr.onclick = () => { const q = prefs(); q.tr = !q.tr; guardar("prefs", q); lector(clave, d); };
    document.getElementById("d-hecho").onclick = () => {
      const ya = hechos(iso(d)).includes(clave);
      marcar(iso(d), clave, !ya);
      if (!ya) location.hash = atras; else lector(clave, d);
    };
  }

  // Días seguidos con el Jitas completo (Jumash, Tehilim y Tania)
  function racha() {
    const JITAS = ["jumash", "tehilim", "tania"], completo = (d) => JITAS.every((k) => hechos(iso(d)).includes(k));
    let d = new Date(), n = 0;
    if (!completo(d)) d = masDias(d, -1);
    while (completo(d) && n < 400) { n++; d = masDias(d, -1); }
    return n;
  }


  /* ---------- Sección para el lector de estudio (audio, capas, tamaño, etc.) ---------- */
  const OBRA_T = { es: "Jitas y Rambam", en: "Chitas & Rambam", he: "חת״ת ורמב״ם" };
  async function cargar(secId) {
    const [clave, isoD] = String(secId).split("_"), d = desdeIso(isoD) || new Date(), T = { es: TXT.es, en: TXT.en, he: TXT.he };
    const items = await plan(d), it = items.find((x) => x.clave === clave);
    if (!it) throw new Error("sin item");
    const partes = await Promise.all(it.refs.map((r) => texto(r)));
    const rashiR = clave === "jumash" ? await Promise.all(it.refs.map((r) => texto("Rashi on " + r).catch(() => null))) : [];
    const grupos = await conEspanol(clave, it, partes, rashiR);
    const g = (n) => J().gem(+n || 1).replace(/[׳״]/g, "");
    const segmentos = [];
    partes.forEach((r, ip) => {
      const multi = clave !== "sm" && (r.isSpanning || clave === "tehilim" || (/Mishneh Torah/.test(r.ref || "") && !/Positive Mitzvot|Negative Mitzvot|Transmission of the Oral Law/.test(r.ref || "")));
      const pre = clave === "sm" || it.refs.length > 1 ? ip + "-" : "";
      let primero = (clave === "sm" || it.refs.length > 1) && ((it.he || "").split(" · ")[ip] || "");
      grupos[ip].forEach((u) => {
        const nikud = u.he.map((x) => limpio(x, true)).filter(Boolean).join(" ");
        if (!nikud) return;
        const en = u.en.map((x) => limpio(x)).filter(Boolean).join(" ");
        const ra = u.rashi;
        const rhe = ra ? ra.he.map((x) => limpio(x, true)).filter(Boolean).join(" ◆ ") : "";
        const res = ra && (u.rashiEs || []).some(Boolean) ? ra.he.map((x, k) => (limpio(x, true) ? (u.rashiEs[k] || "…") : "")).filter(Boolean).join(" ◆ ") : "";
        segmentos.push({
          ref: `jitas-${clave}-${isoD}-${pre}${u.cap || 0}-${u.num || 0}`,
          num: multi ? `${g(u.cap)}:${g(u.num)}` : g(u.num),
          nikud, original: nikud.replace(/[\u05B0-\u05C7]/g, ""),
          traduccion: Object.assign({}, en ? { en } : {}, u.es ? { es: u.es } : {}),
          explicacion: Object.assign({}, rhe ? { he: rhe } : {}, res ? { es: res } : {}),
          ...(ra ? { rashi: ra.he.map((x, k) => ({ he: limpio(x, true), es: (u.rashiEs || [])[k] || "", en: limpio((ra.en || [])[k] || "") })).filter((x) => x.he) } : {}),
          ...(primero ? { encabezado: primero } : {})
        });
        primero = "";
      });
    });
    const tit = (x) => ({ es: T.es[x.clave] + " · " + (x.muestra || ""), en: T.en[x.clave] + " · " + (x.muestra || ""), he: x.he || NOMBRE_HE[x.clave] });
    const obra = { id: "jitas", categoria: "", titulo: { es: T.es[clave], en: T.en[clave], he: NOMBRE_HE[clave] }, secciones: items.map((x) => ({ id: x.clave + "_" + isoD, titulo: tit(x) })) };
    return { obra, d: { titulo: tit(it), segmentos }, clave, iso: isoD };
  }
  const obraBase = () => ({ id: "jitas", categoria: "", titulo: OBRA_T, secciones: [] });

  window.Diario = { render, plan, hechos, iso, racha, L, HEB, prefs, cargar, obraBase, marcar };
})();
