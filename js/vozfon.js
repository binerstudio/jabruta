// Jabruta · cómo suena cada palabra (español y hebreo) para la voz propia. Sin internet y sin librerías de otros.
// es(texto) y he(texto, ayuda) devuelven [{ o: letra donde empieza la palabra, f: [sonidos] }]
(function (raiz) {
  const limpio = (o) => Object.assign(Object.create(null), o);
  const VOC = "aeiouáéíóúü", FUERTE = "aeoáéíóú", SIN_T = { á: "a", é: "e", í: "i", ó: "o", ú: "u" };
  /* ---------- Español ---------- */
  // Palabras que se escriben de una forma y se dicen de otra (sobre todo hebreo escrito en español)
  const DECIR = limpio({
    hashem: "jashém", hakadosh: "jakadósh", halajá: "jalajá", halajot: "jalajót", hará: "jará", hatov: "jatóv", haguedola: "jaguedolá", hanasí: "janasí", hazman: "jazmán", tehilim: "tejilím",
    berajot: "berajót", mishnaiot: "mishnaiót", jatzot: "jatzót", maamadot: "maamadót", iehoshúa: "iejoshúa", yehoshúa: "iejoshúa", iehudá: "iejudá", yehudá: "iejudá", jabruta: "jabrúta",
    alef: "álef", rashi: "ráshi", poskim: "poskím", rambam: "rambám", ramban: "rambán", olam: "olám", abraham: "abrahám", kasher: "kashér", torat: "torát", rosh: "rosh", ietzer: "iétzer", ietzir: "ietzír", jasid: "jasíd", jasidim: "jasidím", jasidut: "jasidút", jabad: "jabád", mitzvot: "mitzvót", tzadik: "tzadík", tzadikim: "tzadikím",
    tefilin: "tefilín", shabat: "shabát", gan: "gan", tzitzit: "tzitzít", etc: "etcétera", rebe: "rebe", "ohr": "or", hillel: "jilél", hilel: "jilél", ahava: "ajavá", ahavat: "ajavát", moshe: "moshé", mashiaj: "mashíaj", maharal: "majarál", maharshal: "majarshál",
    dr: "doctor", sr: "señor", sra: "señora", pág: "página", págs: "páginas", cap: "capítulo", caps: "capítulos", vs: "versus", núm: "número", nro: "número", aprox: "aproximadamente", ej: "ejemplo", adar: "adár", nisán: "nisán", elul: "elúl", shevat: "shvat",
  });
  const ATONAS = new Set("a al ante bajo con de del desde e el en entre hacia hasta la las le les lo los me mi mis nos o para pero por porque que se si sin sobre su sus te tu tus u y como cuando donde aunque mientras quien quienes".split(" "));
  const U = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"];
  const D = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"], C = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];
  function numero(n) {
    if (n < 30) return U[n];
    if (n < 100) return D[Math.floor(n / 10)] + (n % 10 ? " y " + U[n % 10] : "");
    if (n === 100) return "cien";
    if (n < 1000) return C[Math.floor(n / 100)] + (n % 100 ? " " + numero(n % 100) : "");
    const corto = (x) => numero(x).replace(/uno$/, "ún").replace(/^ún$/, "un");
    if (n < 1e6) return (n < 2000 ? "mil" : corto(Math.floor(n / 1000)) + " mil") + (n % 1000 ? " " + numero(n % 1000) : "");
    if (n < 1e9) return (n < 2e6 ? "un millón" : corto(Math.floor(n / 1e6)) + " millones") + (n % 1e6 ? " " + numero(n % 1e6) : "");
    return String(n).split("").map((d) => U[+d]).join(" ");
  }
  const ROM = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  function romano(w) { if (!/^(?=[IVXLC]{2,})(C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(w)) return 0; let t = 0; for (let i = 0; i < w.length; i++) t += ROM[w[i]] < (ROM[w[i + 1]] || 0) ? -ROM[w[i]] : ROM[w[i]]; return t; }
  const LETRA = limpio({ b: "be", c: "ce", d: "de", f: "efe", g: "gue", h: "hache", j: "jota", k: "ka", l: "ele", m: "eme", n: "ene", p: "pe", q: "cu", r: "erre", s: "ese", t: "te", v: "ve", w: "doble ve", x: "equis", z: "zeta" });

  // Una palabra en minúscula → sonidos (con marca de acento)
  function palabraEs(w, atona) {
    const s = [], L = w.length, voc = (c) => c && VOC.includes(c);
    let i = 0; const pon = (f, v) => s.push({ f, v: v || 0 });
    while (i < L) {
      const c = w[i], n = w[i + 1] || "", nn = w[i + 2] || "", p = w[i - 1] || "";
      if (c === "c") {
        if (n === "h") { pon("tʃ"); i += 2; continue; }
        if (/[eiéí]/.test(n)) { pon("s"); i++; continue; }
        pon("k"); i++; continue;
      }
      if (c === "s" && n === "h") { pon("ʃ"); i += 2; continue; }
      if (c === "t" && (n === "z" || (n === "s" && i + 2 >= L))) { pon("ts"); i += 2; continue; }
      if (c === "l" && n === "l") { pon("ʝ"); i += 2; continue; }
      if (c === "r") { if (n === "r") { pon("r"); i += 2; } else { pon(!i || /[nls]/.test(p) ? "r" : "ɾ"); i++; } continue; }
      if (c === "q") { pon("k"); i += n === "u" && /[eiéí]/.test(nn) ? 2 : 1; continue; }
      if (c === "g") {
        if (n === "u" && /[eiéí]/.test(nn)) { pon("g"); i += 2; continue; }
        if (/[eiéí]/.test(n)) { pon("x"); i++; continue; }
        pon("g"); i++; continue;
      }
      if (c === "h") { i++; continue; }
      if (c === "k" && n === "h") { pon("x"); i += 2; continue; }
      if (c === "x") { if (!i) pon("s"); else { pon("k"); pon("s"); } i++; continue; }
      if (c === "y") { if (L === 1) pon("i", 1); else if (voc(n)) pon("ʝ"); else pon(voc(p) ? "ɪ" : "i", voc(p) ? 0 : 1); i++; continue; }
      if (voc(c)) {
        const debil = /[iuü]/.test(c), sigV = voc(n), antV = voc(p) && !(p === "u" && /[qg]/.test(w[i - 2] || "") && c !== "ü");
        if (debil && sigV && !(n === "i" && c === "i") && !(c === "i" && n === "í")) { pon(c === "i" ? "j" : "w"); i++; continue; }
        if (debil && antV && /[aeoáéó]/.test(p)) { pon(c === "i" ? "ɪ" : "ʊ"); i++; continue; }
        if (debil && antV && s.length && !/^[jw]$/.test(s[s.length - 1].f) && s[s.length - 1].v && s[s.length - 1].f === (c === "i" ? "i" : "u")) { i++; continue; }
        pon(SIN_T[c] || (c === "ü" ? "u" : c), SIN_T[c] ? 2 : 1); i++; continue;
      }
      const M = { b: "b", v: "b", d: "d", f: "f", j: "x", k: "k", l: "l", m: "m", n: "n", ñ: "ɲ", p: "p", s: "s", t: "t", w: "w", z: "s" };
      if (M[c]) { if (!(c === n && !voc(c) && c !== "n")) pon(M[c]); }
      i++;
    }
    // Acento
    const vs = s.map((x, k) => (x.v ? k : -1)).filter((k) => k >= 0);
    if (vs.length) {
      let a = vs.findIndex((k) => s[k].v === 2);
      if (a < 0) a = vs.length === 1 ? 0 : /[aeiouns]$/.test(w) ? vs.length - 2 : vs.length - 1;
      if (!atona) s[vs[a]].a = "ˈ"; else if (vs.length > 1) s[vs[0]].a = "ˌ";
      if (!atona && a >= 2) s[vs[0]].a = "ˌ";
      if (!atona && /mente$/.test(w) && vs.length > 3) { s[vs[0]].a = ""; const r = vs.findIndex((k) => s[k].v === 2); s[vs[r >= 0 && r < vs.length - 2 ? r : vs.length - 4]].a = "ˈ"; s[vs[vs.length - 2]].a = "ˈ"; }
    }
    // «e» abierta delante de n + consonante
    s.forEach((x, k) => { if (x.f === "e" && x.a === "ˈ" && s[k + 1] && s[k + 1].f === "n" && s[k + 2] && !s[k + 2].v) x.f = "ɛ"; });
    return s;
  }
  const DIPT = { "aɪ": 1, "aʊ": 1, "ɔɪ": 1, "eɪ": 1, "oʊ": 1 };
  function lista(s) { // junta los sonidos con acentos y diptongos como los espera la voz
    const r = [];
    s.forEach((x) => { if (x.a) r.push(x.a); if (x.f === "tʃ") r.push("t", "ʃ"); else if (x.f === "ts") r.push("t", "s"); else if (DIPT[r[r.length - 1] + x.f] && /[ɪʊ]/.test(x.f)) r[r.length - 1] += x.f; else r.push(x.f); });
    return r;
  }
  // b, d y g suaves entre vocales, y n que se acomoda a la letra que sigue (también de una palabra a la otra)
  function enlazar(pals) {
    let ant = null;
    pals.forEach((p) => {
      p.s.forEach((x) => {
        const libre = !ant || ant.pausa;
        if (/^[bdg]$/.test(x.f)) {
          const era = x.f, duro = libre || /^[mnŋ]$/.test(ant.f);
          x.f = duro ? (era === "g" ? "ɡ" : era) : { b: "β", d: "ð", g: "ɣ" }[era];
          if (!libre && ant.f === "n") ant.f = era === "b" ? "m" : era === "g" ? "ŋ" : "n";
        } else if (/^[mp]$/.test(x.f) && !libre && ant.f === "n") ant.f = "m";
        ant = x;
      });
      const u = p.s[p.s.length - 1]; if (u && p.s.length > 1 && (u.f === "ð" || u.f === "β")) u.f = u.f === "ð" ? "d" : "b";
      if (p.fin) ant = { f: "", pausa: 1 };
    });
  }
  function es(txt) {
    const pals = [];
    for (const m of String(txt || "").matchAll(/\S+/g)) {
      const cruda = m[0], o = m.index;
      let w = cruda.replace(/['’`´]/g, "");
      const fin = (/[.!?;:,…]["'»”)\]]*$/.exec(w) || [""])[0].replace(/["'»”)\]]/g, "") || (/[)\]—–]$/.test(w) ? "," : ""), ini = /^[(—–\[]/.test(w);
      if (ini && pals.length && !pals[pals.length - 1].fin) pals[pals.length - 1].fin = ",";
      const partes = w.split(/[\s\-–—\/()\[\]"«»“”¿¡]+|(?<=\d)[:.,](?=\d)|[.…:;,!?]+/).filter(Boolean);
      // 1.500 es mil quinientos; 22:1 son dos números
      const juntos = /^\D*\d{1,3}(\.\d{3})+\D*$/.test(w) ? [w.replace(/\D/g, "")] : partes;
      const dichas = [];
      juntos.forEach((q, k) => {
        if (/^\d+$/.test(q)) dichas.push(...numero(+q).split(" "));
        else if (romano(q)) dichas.push(...numero(romano(q)).split(" "));
        else if (/^R$/.test(q) && /R\./.test(w)) dichas.push("rabí");
        else {
          const l = q.toLowerCase().normalize("NFC").replace(/[àâ]/g, "a").replace(/[èê]/g, "e").replace(/[^a-záéíóúüñ\d]/g, ""), t = l.match(/\d+|[^\d]+/g) || [];
          t.forEach((z) => { if (/^\d/.test(z)) dichas.push(...numero(+z).split(" ")); else if (DECIR[z]) dichas.push(DECIR[z]); else if (LETRA[z]) dichas.push(...LETRA[z].split(" ")); else dichas.push(z); });
        }
        if (juntos.length > 1 && /^\d+$/.test(q) && /^\d+$/.test(juntos[k + 1] || "") && dichas.length) dichas[dichas.length - 1] += ",";
      });
      dichas.forEach((d, k) => {
        const coma = d.endsWith(","); if (coma) d = d.slice(0, -1);
        const ult = k === dichas.length - 1, s = palabraEs(d, ATONAS.has(d));
        if (s.length) pals.push({ o, s, fin: ult ? fin[0] === "…" ? "." : fin.slice(-1) : coma ? "," : "" });
        else if (ult && fin && pals.length) pals[pals.length - 1].fin = fin.slice(-1);
      });
      if (!dichas.length && fin && pals.length) pals[pals.length - 1].fin = fin.slice(-1);
    }
    enlazar(pals);
    return pals.map((p) => ({ o: p.o, f: lista(p.s), fin: p.fin }));
  }

  /* ---------- Hebreo ---------- */
  const CONS = { א: "", ב: "b", ג: "ɡ", ד: "d", ה: "h", ו: "b", ז: "s", ח: "x", ט: "t", י: "ʝ", כ: "k", ך: "x", ל: "l", מ: "m", ם: "m", נ: "n", ן: "n", ס: "s", ע: "", פ: "p", ף: "f", צ: "ts", ץ: "ts", ק: "k", ר: "ɾ", ש: "ʃ", ת: "t" };
  const VOCH = { "\u05B1": "e", "\u05B2": "a", "\u05B3": "o", "\u05B4": "i", "\u05B5": "e", "\u05B6": "e", "\u05B7": "a", "\u05B8": "a", "\u05B9": "o", "\u05BA": "o", "\u05BB": "u", "\u05C7": "o" };
  const pelar = (w) => w.replace(/[^א-ת]/g, "");
  // Siglas de siempre: así se dicen
  const SIGLAS = { רמבם: "ramˈbam", רשי: "ˈraʃi", רמבן: "ramˈban", רשבא: "raʃˈba", ריף: "ˈrif", ראש: "ˈroʃ", רמא: "ramˈa", שך: "ˈʃax", טז: "ˈtas", תנך: "taˈnax", חזל: "xaˈsal", חבד: "xaˈbad", אריזל: "aɾiˈsal", אדהז: "admoɾ hasaˈken", מהרל: "mahaˈral", שס: "ˈʃas", תוס: "tosaˈfot",
    שוע: "ʃulˈxan aˈɾux", בהמק: "bet hamikˈdaʃ", ביהמק: "bet hamikˈdaʃ", בהכנ: "bet haˈkneset", ביהכנ: "bet haˈkneset", הקבה: "hakaˈdoʃ baˈrux ˈhu", קבה: "kudˈʃa ˈbrix ˈhu", עה: "aˈlab haʃaˈlom", זל: "sixroˈno libraˈxa", עפ: "al ˈpi", אעפ: "af al ˈpi", אעפכ: "af al ˈpi ˈxen", עכ: "al ˈken", כמש: "kemo ʃekaˈtub", וכו: "bexuˈle", וגו: "beɡoˈmer", כו: "xuˈle", ר: "ˈrabi", סי: "siˈman", ס: "seˈif", סק: "seˈif kaˈtan", עא: "aˈmud ˈalef", עב: "aˈmud ˈbet", ד: "ˈdalet", ה: "haˈʃem", פי: "peˈruʃ", אעג: "af al ˈɡab", חו: "xas beʃaˈlom", אכ: "im ˈken", אא: "i efˈʃar", מ: "ˈmem", עד: "al ˈdeɾex", צל: "tsaˈrix loˈmar", כל: "ˈklomar", נל: "niɾˈe ˈli", כנל: "kaniˈskaɾ leˈel", וכנל: "bekaniˈskaɾ leˈel", בש: "bet ʃamˈaɪ", בה: "bet hiˈlel", שליטא: "ʃliˈta", יוט: "ˈʝom ˈtob", עז: "abodˈa saˈra", מצ: "matsˈot" };
  const NOMBRES = { יהוה: "haˈʃem", יקוק: "haˈʃem", יי: "haˈʃem", ה: "haˈʃem", אלהים: "eloˈkim", אלקים: "eloˈkim", אלהי: "eloˈke", אלקי: "eloˈke", אלהינו: "eloˈkenu", אלקינו: "eloˈkenu", אלהיכם: "elokeˈxem", אלהיך: "eloˈkexa", אלהיו: "eloˈkab", כל: "ˈkol", ככל: "keˈkol", בכל: "beˈxol", לכל: "leˈxol", וכל: "beˈxol", מכל: "miˈkol", שכל: null, ירושלם: "ʝeɾuʃaˈlaɪm", הוא: "ˈhu", היא: "ˈhi", אדני: "haˈʃem", שדי: "ʃaˈkaɪ" };
  const NUM_LETRA = { א: "ˈalef", ב: "ˈbet", ג: "ˈɡimel", ד: "ˈdalet", ה: "ˈhe", ו: "ˈbab", ז: "ˈsaɪn", ח: "ˈxet", ט: "ˈtet", י: "ˈʝud", כ: "ˈkaf", ל: "ˈlamed", מ: "ˈmem", נ: "ˈnun", ס: "ˈsamex", ע: "ˈaɪn", פ: "ˈpe", צ: "ˈtsadik", ק: "ˈkuf", ר: "ˈreʃ", ש: "ˈʃin", ת: "ˈtaf" };
  const partir = (t) => { const r = []; for (let i = 0; i < t.length; i++) { const d = t.slice(i, i + 2); if (d === "aɪ" || d === "eɪ" || d === "aʊ") { r.push(d); i++; } else r.push(t[i]); } return r; };
  // La marca de acento va pegada a la vocal
  const acomodar = (r) => { const s = []; let a = ""; r.forEach((c) => { if (c === "ˈ") { a = c; return; } if (a && /^[aeiouɛ]/.test(c)) { s.push(a); a = ""; } s.push(c); }); return s; };

  const KATAN = /^[ובכלמשהד]?(חכמ|קדש|אמנ|ערל|קרב|צהר|גדל|תכנ|אכל|אהל|כתל|קדק|חפנ|עמק|אזנ|רחב|ארכ)/;
  function palabraHe(w) {
    w = w.replace(/[^א-ת\u05B0-\u05C7]/g, "");
    // letras con sus marcas
    const L = []; for (const m of w.matchAll(/([א-ת])([\u05B0-\u05C7]*)/g)) L.push({ c: m[1], m: m[2] });
    const n = L.length; if (!n) return [];
    const s = []; let shvaAntes = false;
    const katan = KATAN.test(pelar(w)) || /^[\u05D0-\u05EA\u05B0-\u05BC\u05C1\u05C2]*כ\u05BC?\u05B8ל/.test(w) && pelar(w).length <= 3;
    let usoKatan = false;
    for (let i = 0; i < n; i++) {
      const { c, m } = L[i], ult = i === n - 1, dag = m.includes("\u05BC"), shva = m.includes("\u05B0");
      let v = ""; for (const ch of m) if (VOCH[ch]) { v = VOCH[ch]; break; }
      if (v === "a" && m.includes("\u05B8") && katan && !usoKatan && L[i + 1] && L[i + 1].m.includes("\u05B0")) { v = "o"; usoKatan = true; }
      if (v === "a" && m.includes("\u05B8") && L[i + 1] && L[i + 1].m.includes("\u05B3")) v = "o";
      const ant = s[s.length - 1];
      // ¿La letra de antes ya tiene su vocal (o shvá)? Entonces esta vav suena «v»; si no, la vav es la vocal
      const llena = i > 0 && (/[\u05B0-\u05BB\u05C7]/.test(L[i - 1].m) || (L[i - 1].c === "ו" && ant && ant.v));
      // Vav y iud que son vocal
      if (c === "ו") {
        if (dag && !v && !shva && !llena) { s.push({ f: "u", v: 1 }); shvaAntes = false; continue; }
        if (v === "o" && !llena && i) { s.push({ f: "o", v: 1 }); shvaAntes = false; continue; }
        if (!m && ant && ant.v && !ult && ant.f === "o") continue;
        if (!m && !v && ult && ant && ant.f === "i" && !ant.v) { continue; }
      }
      if (c === "י" && !v && !shva && !dag) {
        if (ant && ant.v && (ant.f === "a" || ant.f === "o" || ant.f === "u")) { if (L[i + 1] && L[i + 1].c === "ו" && i + 2 === n) continue; s.push({ f: "ɪ" }); continue; }
        if (ant && ant.v) continue; // hirik o tzere + iud
      }
      if ((c === "א" || c === "ה") && !v && !shva && !dag) { if (c === "ה" && !ult && (!(ant && ant.v) || (L[i + 1].c === "ו" && /[\u05BC\u05B9]/.test(L[i + 1].m)))) s.push({ f: "x" }); continue; }
      let f = CONS[c];
      if (c === "ב") f = dag ? "b" : "β"; else if (c === "ו") f = "β"; else if (c === "כ") f = dag ? "k" : "x"; else if (c === "ך") f = dag ? "k" : "x"; else if (c === "פ") f = dag ? "p" : "f"; else if (c === "ש" && m.includes("\u05C2")) f = "s";
      if (c === "ר") f = !s.length || dag ? "r" : "ɾ";
      if (f === "h") f = "x";
      // Pataj robado: rúaj, shomea
      if (ult && n > 1 && m.includes("\u05B7") && (c === "ח" || c === "ע" || (c === "ה" && dag)) && ant) { s.push({ f: "a", v: 1, robado: 1 }); if (f && c !== "ה") s.push({ f }); continue; }
      if (f) s.push({ f });
      if (v) { s.push({ f: v, v: 1, seg: m.includes("\u05B6") || m.includes("\u05B1"), hat: /[\u05B1-\u05B3]/.test(m) }); shvaAntes = false; continue; }
      if (shva && !ult) {
        const suena = !i || shvaAntes || (dag && i && ant && ant.v) || (L[i + 1] && L[i + 1].c === c);
        if (suena && !(i && shvaAntes === "suena")) { s.push({ f: "e", v: 1, sh: 1 }); shvaAntes = "suena"; } else shvaAntes = "muda";
      } else shvaAntes = false;
    }
    // Acento: última, salvo segoladas (mélej), pataj robado, -áim, -ti, -nu, -éja
    const vs = s.map((x, k) => (x.v ? k : -1)).filter((k) => k >= 0);
    if (vs.length) {
      let a = vs.length - 1; const lim = pelar(w), uv = s[vs[a]], pv = vs.length > 1 ? s[vs[a - 1]] : null;
      const cerrada = s[s.length - 1] !== uv;
      if (pv && !pv.sh && !pv.hat) {
        if (uv.robado) a--;
        else if (uv.seg && cerrada && (pv.seg || /[oe]/.test(pv.f) || (pv.f === "a" && (n === 3 || /ארץ$/.test(lim)))) && vs[a] - vs[a - 1] <= 2) a--;
        else if (/[\u05B7\u05B8]י\u05B4[םתן]$/.test(w.replace(/\u05BC/g, ""))) a--;
        else if (/(תי|נו)$/.test(lim) && lim.length > 3 && /[aeio]/.test(pv.f)) a--;
        else if (/(\u05B6י?|ו\u05B9|\u05B5י?)(ך\u05B8|ה\u05B8)$/.test(w)) a--;
        else if (/^(אלה|אלו|למה|לילה|הנה|אנחנו)$/.test(lim)) a--;
      }
      s[vs[a]].a = "ˈ";
    }
    return s;
  }
  // Sin nekudot y sin ayuda: lo más parecido posible
  function adivinar(k) {
    let r = ""; const n = k.length;
    for (let i = 0; i < n; i++) {
      const c = k[i], q = r.slice(-1), vocal = /[aeiou]/.test(q);
      if (c === "ו") { r += i && !vocal && i < n - 1 ? "o" : i ? (vocal ? "β" : "u") : "βe"; continue; }
      if (c === "י") { r += !i ? "ʝ" : vocal ? "ʝ" : "i"; continue; }
      if (c === "א" || c === "ע" || (c === "ה" && i === n - 1)) { if (!vocal) r += "a"; continue; }
      const f = c === "ה" ? "x" : c === "ב" && i ? "β" : c === "כ" && i ? "x" : c === "פ" && i === n - 1 ? "f" : CONS[c];
      if (r && !vocal) r += i === 1 ? "e" : "a";
      r += f;
    }
    let v = -1; for (let i = 0; i < r.length; i++) if (/[aeiou]/.test(r[i])) v = i;
    return v < 0 ? r + "ˈa" : r.slice(0, v) + "ˈ" + r.slice(v);
  }
  const PREF = { "ו": "βe", "ה": "xa", "ב": "be", "כ": "ke", "ל": "le", "מ": "mi", "ש": "ʃe", "ד": "de" };
  // ayuda: Map «palabra sin nekudot» → «con nekudot»
  function he(txt, ayuda) {
    const pals = [];
    for (const m of String(txt || "").matchAll(/\S+/g)) {
      const o = m.index, cruda = m[0].normalize("NFD").replace(/[\u0591-\u05AF\u05BD\u05BF\u05C0\u05C3\u05C4\u05C5]/g, (c) => (c === "\u05C3" ? "." : ""));
      const fin = (/[.!?;:,]["'»”)\]]*$/.exec(cruda) || [""])[0].slice(0, 1);
      cruda.split(/[־\-–—\/()\[\]{}]+/).filter((x) => /[א-ת\d]/.test(x) || /[a-záéíóú]/i.test(x)).forEach((q) => {
        if (!/[א-ת]/.test(q)) { es(q).forEach((x) => pals.push({ o, f: x.f, fin: "" })); return; }
        const k = pelar(q), sigla = /[א-ת][\u05B0-\u05C7]*["״”][א-ת]/.test(q) || /[א-ת][\u05B0-\u05C7]*['׳’]$/.test(q.replace(/[.,:;]+$/, ""));
        const di = (t) => t.split(" ").forEach((z) => pals.push({ o, f: acomodar(partir(z.replace(/h/g, "x").replace(/z/g, "s").replace(/^(ˈ?)ɾ/, "$1r"))), fin: "" }));
        if (sigla) {
          let b = k, pre = ""; if (!SIGLAS[b] && b.length > 2 && PREF[b[0]] && SIGLAS[b.slice(1)]) { pre = PREF[b[0]]; b = b.slice(1); }
          if (SIGLAS[b]) return di(pre + SIGLAS[b]);
          if (k.length <= 3 || /^[תשרק]*[א-צ]{1,2}$/.test(k)) return di([...k].map((c) => NUM_LETRA[CONS[c] !== undefined && { ך: "כ", ם: "מ", ן: "נ", ף: "פ", ץ: "צ" }[c] || c]).join(" "));
          return di(adivinar(k));
        }
        if (NOMBRES[k]) return di(NOMBRES[k]);
        if (k.length > 3 && PREF[k[0]] && /^(יהוה|יקוק|אלהים|אלקים|אלהינו|אלקינו)$/.test(k.slice(1))) return di(PREF[k[0]].replace("βe", "βa").replace("be", "ba").replace("le", "la") + NOMBRES[k.slice(1)]);
        let w = q, pre = "";
        if (!/[\u05B0-\u05BB\u05C7]/.test(q)) {
          if (k.length === 1) return di(NUM_LETRA[k] || "");
          w = ayuda && ayuda.get(k) || "";
          for (let n = 1; !w && ayuda && n <= 3 && n < k.length - 1; n++) { if (![...k.slice(0, n)].every((c) => PREF[c])) break; const r = ayuda.get(k.slice(n)); if (r) { w = r; pre = [...k.slice(0, n)].map((c) => PREF[c]).join(""); } }
          if (!w) return di(adivinar(k));
          w = w.normalize("NFD");
        }
        const s = lista(palabraHe(w)); if (s.length) pals.push({ o, f: partir(pre).concat(s), fin: "" });
      });
      if (fin && pals.length && pals[pals.length - 1].o === o) pals[pals.length - 1].fin = fin;
    }
    return pals.map((p) => ({ o: p.o, f: p.f, fin: p.fin || "" }));
  }

  const FON = { es, he, numero };
  if (typeof module !== "undefined" && module.exports) module.exports = FON; else raiz.VozFon = FON;
})(typeof self !== "undefined" ? self : this);
