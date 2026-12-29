// Jabruta · Curso de idiomas: hebreo para el que usa la app en español o inglés, y español para el que la usa en hebreo.
// Niveles, camino de unidades, lecciones con ejercicios que se arman solos, repaso espaciado, racha y meta diaria.
(function () {
  const J = () => window.Jabruta, X = () => window.Jabruta.x, M = () => window.Mundo;
  const lg = () => (X() && X().prefs.idiomaApp) || "es";
  const L = (es, en, he) => ({ es, en, he })[lg()] || es;
  const esc = (s) => J().esc(s);
  const dir = () => (lg() === "he" ? "es" : "he"); // idioma que se aprende
  const azar = (n) => Math.floor(Math.random() * n), uno = (a) => a[azar(a.length)];
  const mezcla = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = azar(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sinN = (s) => String(s).replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, "");
  const dia = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const nDia = (k) => k.split("-").reduce((a, x) => a * 100 + +x, 0);
  const ayer = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dia(d); };
  const NLEC = 7, ALTO = 86400000;

  /* ---------- Contenido ---------- */
  // Unidades de letras (solo hebreo): letras, vocales y palabras que ya se pueden leer con lo aprendido
  const LET = [
    ["l1", "אבמל", ["Pataj", "Kamatz", "Jirik", "Tzeire"], [["אַבָּא", "papá", "dad"], ["אִמָּא", "mamá", "mom"], ["בָּא", "viene", "comes"], ["לֵב", "corazón", "heart"], ["אֵם", "madre", "mother"], ["אִם", "si", "if"]]],
    ["l2", "שתי", [], [["שַׁבָּת", "Shabat", "Shabbat"], ["בַּיִת", "casa", "house"], ["מַיִם", "agua", "water"], ["שָׁם", "allá", "there"], ["שֵׁם", "nombre", "name"], ["יָם", "mar", "sea"], ["אִישׁ", "hombre", "man"]]],
    ["l3", "ונר", ["Jolam", "Shuruk"], [["שָׁלוֹם", "hola, paz", "hello, peace"], ["נֵר", "vela", "candle"], ["אוֹר", "luz", "light"], ["בֵּן", "hijo", "son"], ["שִׁיר", "canción", "song"], ["יַיִן", "vino", "wine"], ["רַב", "rabino", "rabbi"], ["לֹא", "no", "no"]]],
    ["l4", "הדח", ["Segol"], [["תּוֹרָה", "Torá", "Torah"], ["תּוֹדָה", "gracias", "thank you"], ["חַלָּה", "jalá", "challah"], ["הַר", "montaña", "mountain"], ["חָבֵר", "amigo", "friend"], ["יָד", "mano", "hand"], ["אֶחָד", "uno", "one"], ["יֶלֶד", "nene", "boy"]]],
    ["l5", "כקט", ["Shva"], [["טוֹב", "bien", "good"], ["בְּרָכָה", "bendición", "blessing"], ["מֶלֶךְ", "rey", "king"], ["כֵּן", "sí", "yes"], ["קוֹל", "voz", "voice"], ["בֹּקֶר", "mañana (temprano)", "morning"], ["קָטָן", "chico", "small"], ["דֶּרֶךְ", "camino", "way"]]],
    ["l6", "ספע", ["Kubutz"], [["סֵפֶר", "libro", "book"], ["עַם", "pueblo", "people"], ["עִיר", "ciudad", "city"], ["פֶּה", "boca", "mouth"], ["כֶּסֶף", "plata", "money"], ["סֻכָּה", "sucá", "sukkah"], ["עוֹלָם", "mundo", "world"], ["סוּס", "caballo", "horse"]]],
    ["l7", "גזצ", [], [["גָּדוֹל", "grande", "big"], ["זְמַן", "tiempo", "time"], ["צַדִּיק", "tzadik", "tzaddik"], ["עֵץ", "árbol", "tree"], ["זָהָב", "oro", "gold"], ["אֶרֶץ", "tierra", "land"], ["חַג", "fiesta", "holiday"], ["מִצְוָה", "mitzvá", "mitzvah"]]],
    ["l8", "", [], [["שַׁבָּת שָׁלוֹם", "Shabat Shalom", "Shabbat Shalom"], ["בֹּקֶר טוֹב", "buen día", "good morning"], ["לַיְלָה טוֹב", "buenas noches", "good night"], ["תּוֹדָה רַבָּה", "muchas gracias", "thank you very much"], ["מַזָּל טוֹב", "felicitaciones", "congratulations"], ["חַג שָׂמֵחַ", "feliz fiesta", "happy holiday"], ["לְחַיִּים", "¡salud!", "cheers!"], ["שָׁנָה טוֹבָה", "buen año", "good year"]]],
  ];
  const TLET = [["Tus primeras letras", "Your first letters"], ["Ya leés Shabat", "Now you read Shabbat"], ["Shalom", "Shalom"], ["Torá", "Torah"], ["La letra que cambia de sonido", "The letter that changes sound"], ["Un libro entero", "A whole book"], ["Las últimas letras", "The last letters"], ["A leer de corrido", "Reading smoothly"]];
  const NIV = () => dir() === "he" ? [["A", L("Principiante", "Beginner"), L("Empiezo de cero o casi", "Starting from zero")], ["B", L("Normal", "Intermediate"), L("Leo y entiendo cosas simples", "I read and get simple things")], ["C", L("Avanzado", "Advanced"), L("Me manejo y quiero hablar mejor", "I get by and want to speak better")], ["T", L("Idioma de la Torá", "Torah language"), L("Jumash, sidur, Mishná y Guemará", "Chumash, siddur, Mishnah and Gemara")]]
    : [["A", "מתחילים", "מאפס, או כמעט מאפס"], ["B", "ממשיכים", "כבר מבינים משפטים פשוטים"], ["C", "מתקדמים", "מסתדרים, ורוצים לדבר טוב יותר"], ["G", "דקדוק וסלנג", "כללים חשובים וספרדית ארגנטינאית"]];
  // Español adentro de una frase en hebreo: se aísla, para que los signos ¿? ¡! no se den vuelta
  const aisla = (s) => s.replace(/«([^»]*)»/g, "״$1״").replace(/[¿¡]?[A-Za-zÀ-ÿ](?:[A-Za-zÀ-ÿ0-9 .,'…?!¿¡\/+=-]*[A-Za-zÀ-ÿ?!])?/g, (z) => "\u2066" + z + "\u2069");
  let RESP = {}; // otras respuestas que también valen (data/curso-resp.json)
  let banco = null, U = null, dirU = "", CHB = [], CH = [], VOZ = null; // CHB: charlas escritas; VOZ: números de cada frase para el oído
  const cargar = () => (banco ? Promise.resolve() : fetch("data/curso.json").then((r) => { if (!r.ok) throw 0; return r.json(); }).then((d) => { banco = d; fetch("data/curso-resp.json").then((z) => (z.ok ? z.json() : {})).then((z) => { RESP = z; }).catch(() => { /* sin lista de sinónimos igual se corrige */ }); return fetch("data/charlas.json").then((z) => (z.ok ? z.json() : [])).then((z) => { CHB = z; }).catch(() => { CHB = []; }); })).then(() => {
    const k = dir() + lg(); if (dirU === k) return; dirU = k; const he = dir() === "he", en = lg() === "en";
    const con = (x) => { const p = x[3] || sinN(x[0]); return he ? { t: x[0], p, n: en ? x[2] || x[1] : x[1] } : { t: x[1], p: x[1], n: p }; };
    const u = (o) => ({ id: o.id, n: o.n === "S" ? "A" : o.n, tit: he ? o.t[en ? 1 : 0] : o.t[2], sub: he ? sinN(o.t[2]) : o.t[0], w: o.w.map(con), s: o.s.map(con), g: he ? (en ? o.ge : o.g) : (o.gh || []).map(aisla),
      d: o.d && { t: he ? o.d.t[en ? 1 : 0] : o.d.t[2], l: o.d.l.map(con), q: o.d.q[en ? 1 : he ? 0 : 2] } });
    U = [];
    if (he) LET.forEach((l, i) => U.push({ id: l[0], n: "A", let: l[1], voc: l[2], tit: TLET[i][en ? 1 : 0], sub: l[1].split("").join(" "), w: l[3].map(con), s: [], g: [] }));
    banco.forEach((o) => { if (he ? "ABCT".includes(o.n) : "SABCG".includes(o.n)) U.push(u(o)); });
    if (!he) U.sort((a, b) => "ABCG".indexOf(a.n) - "ABCG".indexOf(b.n) || (/^sonidos/.test(b.id) ? 1 : 0) - (/^sonidos/.test(a.id) ? 1 : 0));
    U.forEach((x) => x.w.forEach((w) => { w.u = x.id; w.k = w.p + "|" + w.n; }));
    // Charlas: las escritas, y además el diálogo de cada unidad hecho entre la app y vos
    const ix = he ? 0 : 1, cons = (q) => q[en ? 1 : he ? 0 : 2];
    CH = CHB.filter((c) => porId(c.u)).map((c) => ({ id: "c" + c.id, u: c.u, n: porId(c.u).n, tit: c.t[en ? 1 : he ? 0 : 2], p: c.p.map((h) => ({ a: con(h.a), q: cons(h.q), r: h.r.map((x) => ({ s: con(x[0]), re: con(x[1]), fij: x[2] ? x[2][ix] : 0 })) })) }));
    U.forEach((x) => { if (!x.d) return; const p = []; for (let i = 0; i + 1 < x.d.l.length; i += 2) p.push({ a: x.d.l[i], q: L("Contestale:", "Answer:", "ענו:"), r: [{ s: x.d.l[i + 1], re: null, fij: 0 }] }); if (p.length) CH.push({ id: "d" + x.id, u: x.id, n: x.n, tit: x.d.t, p }); });
  });
  const deNivel = (n) => U.filter((u) => u.n === n), porId = (id) => U.find((u) => u.id === id);

  /* ---------- Progreso (en el teléfono y, si hay cuenta, también en la nube) ---------- */
  const VACIO = () => ({ niv: "", meta: 40, xp: 0, hoy: { d: "", xp: 0 }, racha: 0, rm: 0, ult: "", h: {}, ab: {}, p: {}, lec: 0, perf: 0, ch: {}, op: { mic: true, fon: true, nik: true, aud: true, son: true, esc: true } });
  const todo = () => X().alm.get("curso", {}) || {};
  const C = () => { const c = Object.assign(VACIO(), todo()[dir()] || {}); c.op = Object.assign(VACIO().op, c.op); return c; };
  const guardar = (c) => { const t = todo(); c.at = Date.now(); t[dir()] = c; X().alm.set("curso", t); if (X().programarSubida) X().programarSubida(); };
  const cambiar = (f) => { const c = C(); f(c); guardar(c); return c; };
  // Junta el progreso de dos dispositivos sin perder nada
  function unir(a, b) {
    a = a || {}; b = b || {}; const o = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (!a[k] || !b[k]) { o[k] = a[k] || b[k]; continue; }
      const nu = (a[k].at || 0) >= (b[k].at || 0) ? a[k] : b[k], r = Object.assign({}, nu, { h: {}, p: {}, dias: Object.assign({}, a[k].dias, b[k].dias, nu.dias), ab: Object.assign({}, a[k].ab, b[k].ab) });
      r.ch = Object.assign({}, a[k].ch); Object.entries(b[k].ch || {}).forEach(([z, v]) => { r.ch[z] = Math.max(v, r.ch[z] || 0); });
      ["xp", "rm", "lec", "perf"].forEach((z) => (r[z] = Math.max(a[k][z] || 0, b[k][z] || 0)));
      for (const u of new Set([...Object.keys(a[k].h || {}), ...Object.keys(b[k].h || {})])) { const p = (a[k].h || {})[u] || [], q = (b[k].h || {})[u] || []; r.h[u] = Array.from({ length: NLEC }, (_, i) => Math.max(p[i] || 0, q[i] || 0)); }
      for (const w of new Set([...Object.keys(a[k].p || {}), ...Object.keys(b[k].p || {})])) { const p = (a[k].p || {})[w], q = (b[k].p || {})[w]; r.p[w] = !p ? q : !q ? p : p[1] >= q[1] ? p : q; }
      o[k] = r;
    }
    return o;
  }
  const est = (c, u, i) => (c.h[u.id] || [])[i] || 0;
  const completa = (c, u) => est(c, u, NLEC - 1) > 0;
  const abierta = (c, u) => { const l = deNivel(u.n), i = l.indexOf(u); return i === 0 || !!c.ab[u.id] || completa(c, l[i - 1]) || !!(c.h[u.id] || []).some(Boolean); };
  const libre = (c, u, i) => abierta(c, u) && (i === 0 || est(c, u, i - 1) > 0 || est(c, u, i) > 0 || completa(c, u));
  const actual = (c, n) => { for (const u of deNivel(n)) { if (!abierta(c, u) || completa(c, u)) continue; for (let i = 0; i < NLEC; i++) if (!est(c, u, i)) return { u, i }; } return null; };
  const rachaViva = (c) => (c.ult === dia() || c.ult === ayer() ? c.racha : 0);
  const xpHoy = (c) => (c.hoy.d === dia() ? c.hoy.xp : 0);
  // Repaso espaciado: cada acierto aleja la próxima vez, cada error la trae de vuelta
  const PASOS = [0, .5, 1, 3, 7, 16, 35];
  const anotar = (c, w, ok) => { if (!w || !w.k) return; const z = c.p[w.k] || [0, 0], n = ok ? Math.min(6, z[0] + 1) : Math.max(1, z[0] - 2); c.p[w.k] = [n, Date.now() + PASOS[n] * ALTO]; };
  const todas = () => U.flatMap((u) => u.w);
  const sabidas = (c) => { const v = new Set(); return todas().filter((w) => c.p[w.k] && !v.has(w.k) && v.add(w.k)); };
  const vencidas = (c) => sabidas(c).filter((w) => c.p[w.k][1] <= Date.now());

  /* ---------- Texto, fonética y voz ---------- */
  const verT = (w) => (dir() === "he" && !C().op.nik ? w.p : w.t);
  const LAT = { a: "א", b: "ב", c: "ק", d: "ד", e: "ה", f: "פ", g: "ג", i: "י", k: "ק", l: "ל", m: "מ", n: "נ", o: "ו", p: "פ", r: "ר", s: "ס", t: "ט", u: "ו", v: "ב", w: "ו", x: "קס", y: "י", z: "ס", j: "ח" };
  // Español escrito con letras hebreas, para el que recién empieza (pronunciación rioplatense)
  function enHebreo(s) {
    return s.toLowerCase().split(/\s+/).map((p) => {
      p = p.normalize("NFC").replace(/[¿?¡!.,;:«»…"()]/g, ""); let r = "", i = 0; const q = p.replace(/ñ/g, "1").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const voc = (x) => !!x && "aeiou".includes(x);
      while (i < q.length) {
        const c = q[i], d = q.slice(i, i + 2), n = q[i + 1] || "";
        if (d === "ch") { r += "צ׳"; i += 2; continue; } if (d === "ll") { r += "ש"; i += 2; continue; } if (d === "rr") { r += "ר"; i += 2; continue; }
        if (d === "qu") { r += "ק"; i += 2; continue; } if (d === "gu" && /[ei]/.test(q[i + 2] || "")) { r += "ג"; i += 2; continue; }
        if (c === "h") { i++; continue; } if (c === "1") { r += "ני"; i++; continue; }
        if (c === "c" && /[ei]/.test(n)) { r += "ס"; i++; continue; } if (c === "g" && /[ei]/.test(n)) { r += "ח"; i++; continue; }
        if (c === "y" && voc(n)) { r += "ש"; i++; continue; }
        if (voc(c)) { const ini = !i || (i === 1 && q[0] === "h"); const v = { a: ini || i === q.length - 1 ? "א" : "א", e: ini || voc(q[i - 1]) && !/[qg]u$/.test(q.slice(0, i)) ? "א" : i === q.length - 1 ? "ה" : "", i: "י", o: "ו", u: "ו" }[c]; r += ini && c !== "a" && c !== "e" ? "א" + v : i === q.length - 1 && c === "a" ? "ה" : v; i++; continue; }
        r += LAT[c] || c; i++;
      }
      return r.replace(/כ$/, "ך").replace(/מ$/, "ם").replace(/נ$/, "ן").replace(/פ$/, "ף").replace(/צ$/, "ץ");
    }).join(" ");
  }
  const fon = (w) => (dir() === "he" ? M().fon(w.t).replace(/["״]/g, "") : enHebreo(w.t));
  const fonH = (w) => (C().op.fon ? `<i class="cu-fon">${esc(fon(w))}</i>` : "");
  let vozOk = null;
  const hayVoz = () => { try { if (!X().hayVozDisp()) return false; if (!vozOk || vozOk.d !== dir() || Date.now() - vozOk.t > 4000) { vozOk = { d: dir(), t: Date.now(), si: !!X().vozPara(dir()) }; } return vozOk.si; } catch (e) { return false; } };
  function decir(txt, lento, btn) {
    if (!hayVoz()) return; const p = X().prefs, v = p.velocidad; p.velocidad = lento ? .55 : .9;
    try { X().callarSuelto(); X().leerEnVoz([{ txt: String(txt).replace(/[«»]/g, ""), lang: dir() }], btn || null); } catch (e) { /* sin voz */ } p.velocidad = v;
  }
  const callar = () => setTimeout(() => { try { X().callarSuelto(); } catch (e) { /* nada */ } }, 0);
  let ac = null;
  function son(q) {
    if (!C().op.son) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
      ({ ok: [[660, 0], [880, .09]], no: [[220, 0], [185, .12]], fin: [[523, 0], [659, .12], [784, .24], [1047, .38]], par: [[740, 0]], toca: [[430, 0]] })[q].forEach(([f, t]) => { const o = ac.createOscillator(), g = ac.createGain(), z = ac.currentTime + t; o.type = q === "no" ? "triangle" : "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, z); g.gain.linearRampToValueAtTime(q === "toca" ? .045 : .13, z + (q === "toca" ? .004 : .015)); g.gain.exponentialRampToValueAtTime(.001, z + (q === "toca" ? .07 : .32)); o.connect(g).connect(ac.destination); o.start(z); o.stop(z + .34); });
    } catch (e) { /* sin sonido */ }
  }

  /* ---------- Armado de ejercicios ---------- */
  const PUN = /^[¿¡«"(]+|[.,;:!?»")…]+$/g, limpiaTok = (x) => x.replace(PUN, "");
  let propias = null;
  const fichas = (txt) => {
    if (!propias || propias.k !== dirU) { propias = new Set(); propias.k = dirU; U.forEach((u) => u.s.concat(u.d ? u.d.l : []).forEach((s) => [s.t, s.n].forEach((z) => z.split(/\s+/).forEach((p, i) => { p = p.replace(/^[¿¡«"(]+/, ""); if (i && /^[A-ZÁÉÍÓÚ]/.test(p) && !/[.!?…:]["»]?$/.test(z.split(/\s+/)[i - 1])) propias.add(limpiaTok(p)); })))); }
    return txt.split(/\s+/).map(limpiaTok).filter((x) => x && x !== "-").map((x) => (/^[A-ZÁÉÍÓÚ]/.test(x) && !propias.has(x) && x !== "I" ? x[0].toLowerCase() + x.slice(1) : x));
  };
  const plano = (s) => sinN(String(s)).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\u05d0-\u05ea ]/g, " ").replace(/\s+/g, " ").trim();
  const CORTAS = new Set("yo vos el ella nosotros ellos un una la los las lo mi me te se muy no si que de en a al es son esta este esto the a an i you he she we they is are am it this that to of in my not very her his".split(" "));
  // Palabras de relleno para distraer: de la misma unidad y de las anteriores del mismo nivel
  const cerca = (u) => { const l = deNivel(u.n), i = l.indexOf(u); return l.slice(Math.max(0, i - 3), i).flatMap((x) => x.w).concat(l[i + 1] ? l[i + 1].w : []); };
  function opciones(w, u, campo, n = 4) {
    const v = new Set([plano(w[campo])]), nat = new Set([plano(w.n)]), tar = new Set([plano(w.t)]), r = [];
    for (const x of mezcla(u.w).concat(mezcla(cerca(u)), mezcla(todas()).slice(0, 40))) { if (r.length >= n - 1) break; if (!!x.t.includes(" ") !== !!w.t.includes(" ") && r.length < 2 && u.w.length > 8 && Math.random() < .6) continue; const k = plano(x[campo]); if (!k || v.has(k) || nat.has(plano(x.n)) || tar.has(plano(x.t))) continue; v.add(k); nat.add(plano(x.n)); tar.add(plano(x.t)); r.push(x); }
    return mezcla(r.concat(w));
  }
  const F = {
    nueva: (w) => ({ k: "nueva", w }),
    aN: (w, u) => ({ k: "el", w, tit: L("¿Qué quiere decir?", "What does it mean?", "מה הפירוש?"), q: "t", ops: opciones(w, u, "n"), campo: "n" }),
    aT: (w, u) => ({ k: "el", w, tit: L("¿Cómo se dice?", "How do you say it?", "איך אומרים?"), q: "n", ops: opciones(w, u, "t"), campo: "t" }),
    oir: (w, u) => ({ k: "el", w, tit: L("Escuchá y elegí", "Listen and choose", "הקשיבו ובחרו"), q: "a", ops: opciones(w, u, "n"), campo: "n", audio: 1 }),
    pares: (ws) => ({ k: "par", ws }),
    letras: (w) => ({ k: "lt", w }),
    escribir: (w, haciaT) => ({ k: "esc", w, t: haciaT ? 1 : 0 }),
    frase: (s, haciaT) => ({ k: "esc", w: s, t: haciaT ? 1 : 0, fr: 1 }),
    dictado: (w) => ({ k: "esc", w, t: 1, audio: 1 }),
    armar: (s, u, haciaT, aud) => {
      const campo = haciaT ? "t" : "n", ans = fichas(s[campo]), ya = new Set(ans.map(plano)), otras = [];
      for (const x of mezcla(u.s.filter((z) => z !== s).flatMap((z) => fichas(z[campo])))) { const k = plano(x); if (otras.length >= (ans.length > 5 ? 3 : 4)) break; if (!k || ya.has(k) || CORTAS.has(k)) continue; ya.add(k); otras.push(x); }
      return { k: "ar", s, haciaT, ans, pool: mezcla(ans.concat(otras)), audio: aud };
    },
    completar: (s, u) => {
      const tk = s.t.split(/\s+/), pal = u.w.map((w) => plano(w.t)), cand = tk.map((x, i) => [i, plano(x)]).filter(([, p]) => p.length > 2 && !CORTAS.has(p));
      const i = (cand.find(([, p]) => pal.some((q) => q === p)) || cand.sort((a, b) => b[1].length - a[1].length)[0] || [0])[0], ok = fichas(tk[i])[0] || limpiaTok(tk[i]), v = new Set([plano(ok)]), o = [];
      for (const x of mezcla(u.s.filter((z) => z !== s).flatMap((z) => fichas(z.t))).concat(mezcla(u.w.map((w) => w.t).filter((t) => !t.includes(" "))))) { const k = plano(x); if (o.length >= 3) break; if (k.length < 3 || v.has(k) || CORTAS.has(k)) continue; v.add(k); o.push(x); }
      return { k: "co", s, i, ok, ops: mezcla(o.concat(ok)) };
    },
    vf: (s, u) => { const bien = Math.random() < .5, ps = new Set(plano(s.n).split(" "));
      // La falsa es la que más se le parece, para que haya que leer de verdad
      const otra = bien ? s : mezcla(u.s.filter((x) => plano(x.n) !== plano(s.n))).map((x) => [x, plano(x.n).split(" ").filter((z) => ps.has(z)).length]).sort((a, b) => b[1] - a[1]).slice(0, 2).sort(() => Math.random() - .5)[0][0]; return { k: "vf", s, n: otra.n, bien: bien || !otra }; },
    dialogo: (u) => ({ k: "di", d: u.d }),
  };
  F.hablar = (w) => ({ k: "ha", w });
  const oirFr = (s, u) => F.armar(s, u, true, 1);
  // Las letras: tarjetas, sonido y sílabas
  const letra = (c) => M().LETRAS.find((l) => l[0] === c), vocal = (n) => M().VOCALES.find((v) => v[1] === n);
  const nomL = (l) => l[1];
  function selLetra(c, vistas, inv) {
    const l = letra(c), o = mezcla(vistas.filter((x) => x !== c)).slice(0, 3); for (const x of mezcla(M().LETRAS.map((y) => y[0]))) { if (o.length >= 3) break; if (x !== c && !o.includes(x)) o.push(x); }
    const par = l[8]; if (par && letra(par) && !o.includes(par)) o[0] = par;
    return { k: "sel", tit: inv ? L("¿Cuál es?", "Which one is it?") : L("¿Qué letra es?", "Which letter is this?"), q: inv ? nomL(l) : c, qHe: !inv, ops: mezcla(o.concat(c)).map((x) => ({ x: inv ? x : nomL(letra(x)), he: inv, ok: x === c })), dice: l[2], res: `${c} · ${nomL(l)}` };
  }
  const silaba = (c, v) => { const d = "בכפ".includes(c) && Math.random() < .5 ? "\u05BC" : "", s = c === "ש" ? "\u05C1" : ""; return v[0] === "וּ" ? c + s + d + "וּ" : c + s + d + v[0]; };
  function selSil(vistas, vocs, inv) {
    const cons = vistas.filter((c) => !"אהעו".includes(c)), m = new Map(); let g = 0;
    while (m.size < 4 && g++ < 90) { const s = silaba(uno(cons), vocal(uno(vocs))), f = fon({ t: s }); if (f && !m.has(f)) m.set(f, s); }
    const op = [...m], ok = op[0]; return { k: "sel", tit: inv ? L("¿Cuál se lee así?", "Which one reads like this?") : L("¿Cómo se lee?", "How is it read?"), q: inv ? ok[0] : ok[1], qHe: !inv, ops: mezcla(op).map((x) => ({ x: inv ? x[1] : x[0], he: inv, ok: x === ok })), dice: ok[1], res: `${ok[1]} · ${ok[0]}` };
  }
  function lecLetras(u, i, dif) {
    const L8 = deNivel("A").filter((x) => x.let != null), k = L8.indexOf(u), vist = L8.slice(0, k + 1).map((x) => x.let).join("").split(""), vocs = L8.slice(0, k + 1).flatMap((x) => x.voc).filter((v) => v !== "Shva"), nue = u.let.split(""), pals = L8.slice(0, k + 1).flatMap((x) => x.w), r = [];
    const med = Math.ceil(nue.length / 2), sil = (n) => Array.from({ length: n }, (_, j) => selSil(vist, vocs, j % 2));
    if (i < 2 && nue.length) {
      const g = i === 0 ? nue.slice(0, med) : nue.slice(med), vv = u.voc.slice(i === 0 ? 0 : Math.ceil(u.voc.length / 2), i === 0 ? Math.ceil(u.voc.length / 2) : 9);
      g.forEach((c) => { r.push({ k: "nl", l: letra(c) }, selLetra(c, vist, false)); }); g.forEach((c) => r.push(selLetra(c, vist, true)));
      vv.forEach((n) => r.push({ k: "nv", v: vocal(n) })); r.push(...sil(3)); (i ? nue : g).concat(mezcla(vist).slice(0, 3)).forEach((c, j) => r.push(selLetra(c, vist, j % 2)));
      return r;
    }
    if (i === 2 && nue.length) return sil(4).concat(mezcla(nue).map((c) => selLetra(c, vist, true)), sil(6));
    const w = i === 4 ? mezcla(pals).slice(0, 6) : mezcla(u.w);
    if (i <= 3) { const g = i < 2 ? (i ? w.slice(4) : w.slice(0, 4)) : u.w.slice(0, 5); g.forEach((x) => r.push(F.nueva(x), F.aN(x, u))); g.forEach((x) => r.push(uno([F.aT(x, u), F.letras(x)]))); r.push(F.pares(mezcla(u.w).slice(0, 5))); return r; }
    if (i === 4) { u.w.slice(5).forEach((x) => r.push(F.nueva(x), F.aN(x, u))); w.forEach((x) => r.push(hayAud() ? F.oir(x, u) : F.aT(x, u), F.letras(x))); return r; }
    r.push(...sil(nue.length ? 4 : 0), ...mezcla(nue).map((c) => selLetra(c, vist, dif)), ...w.slice(0, 6).map((x, j) => (j % 3 === 0 ? F.letras(x) : j % 3 === 1 ? F.aT(x, u) : F.aN(x, u)))); if (i === 5) r.unshift(F.pares(w.slice(0, 5)));
    return mezcla(r).slice(0, 14);
  }
  const hayAud = () => C().op.aud && hayVoz();
  // En cada lección hay que escribir algo. En la primera vuelta, palabras; en las siguientes también frases y dictado
  function armarLeccion(u, i) {
    const r = armarBase(u, i), c = C(), habla = c.op.mic && oidoYa && puedeHablar(); if (!c.op.esc && !habla) return r; const dif = est(c, u, i), L1 = u.let != null; if (L1 && i < 3) return r;
    const ap = (w) => limpio(w.n).length < 26 && w.t.split(/\s+/).length < 4, usadas = r.filter((e) => ["el", "lt", "nueva"].includes(e.k)).map((e) => e.w).filter((w) => w.k && ap(w)), ws = mezcla([...new Set(usadas)]).slice(0, dif ? 4 : i > 2 ? 3 : 2), resto = mezcla(u.w.filter((w) => ap(w) && !ws.includes(w)));
    while (ws.length < 2 && resto.length) ws.push(resto.pop());
    const E = !c.op.esc ? [] : ws.map((w, j) => (dif && j === 1 && hayAud() ? F.dictado(w) : F.escribir(w, (j + dif) % 2 === 1)));
    if (c.op.esc && !L1 && (dif || i > 3)) { const fs = mezcla(u.s.filter((s) => s.t.split(/\s+/).length <= (dif > 1 ? 7 : 5))); if (fs[0]) E.push(F.frase(fs[0], false)); if (dif > 1 && fs[1]) E.push(F.frase(fs[1], true)); }
    if (habla) { const a = usadas.find((w) => !ws.includes(w)) || usadas[0], b = mezcla(u.s).find((w) => w.t.split(/\s+/).length < 7); if (a) E.push(F.hablar(a)); if (b && i > 2) E.push(F.hablar(b)); }
    // Lo escrito va en la segunda mitad, después de haber visto la palabra
    E.forEach((e, j) => { const min = Math.max(Math.ceil(r.length / 2), 1 + r.reduce((a, x, z) => (x.k === "nueva" && x.w === e.w ? z : a), 0)); r.splice(Math.min(r.length, min + Math.floor(((r.length - min) * (j + 1)) / (E.length + .5))), 0, e); }); return r;
  }
  const limpio = (s) => s.replace(/\(.*?\)/g, "").trim();
  function armarBase(u, i) {
    const c = C(), dif = est(c, u, i); if (u.let != null) return lecLetras(u, i, dif);
    const corta = (w) => !w.t.includes(" ") && [...sinN(w.t)].length <= 9 && [...sinN(w.t)].length > 2, a = hayAud(), r = [];
    const fr = (s, j) => { const m = (j + dif) % 5; return m === 0 ? F.armar(s, u, false) : m === 1 ? F.completar(s, u) : m === 2 ? F.armar(s, u, true) : m === 3 ? (a ? oirFr(s, u) : F.vf(s, u)) : F.vf(s, u); };
    const util = (w) => uno([F.aT(w, u), ...(a ? [F.oir(w, u)] : []), ...(corta(w) ? [F.letras(w)] : [])]);
    if (i < 3) {
      const g = u.w.slice(i * 4, i * 4 + 4), v = u.w.slice(0, i * 4), con = u.s.filter((s) => g.some((w) => plano(s.t).split(" ").includes(plano(w.t)))), fs = mezcla(con.length > 1 ? con : u.s).slice(0, 4);
      g.slice(0, 2).forEach((w) => r.push(...(dif ? [] : [F.nueva(w)]), F.aN(w, u))); g.slice(2).forEach((w) => r.push(...(dif ? [] : [F.nueva(w)]), F.aN(w, u)));
      r.push(F.pares(g.concat(mezcla(v)).slice(0, 5))); mezcla(g).forEach((w) => r.push(util(w)));
      fs.forEach((s, j) => r.push(fr(s, j * 2 + (dif ? 1 : 0)))); if (v.length) r.push(util(uno(v)));
      return r;
    }
    if (i === 3) { u.s.slice(0, 5).forEach((s, j) => r.push(F.armar(s, u, false), j % 2 ? F.completar(s, u) : F.armar(s, u, true))); mezcla(u.w).slice(0, 3).forEach((w) => r.splice(azar(r.length), 0, util(w))); return r; }
    if (i === 4) { if (u.d) r.push(F.dialogo(u)); (u.s.length > 9 ? u.s.slice(5) : mezcla(u.s)).forEach((s, j) => r.push(fr(s, j), fr(s, j + 2))); return r.slice(0, 13); }
    const ws = mezcla(u.w), ss = mezcla(u.s);
    if (i === 5) { r.push(F.pares(ws.slice(0, 5))); ws.slice(4, 10).forEach((w) => r.push(util(w))); ss.slice(0, 6).forEach((s, j) => r.push(fr(s, j))); return r; }
    ws.slice(0, 6).forEach((w, j) => r.push(j % 2 ? F.aT(w, u) : corta(w) ? F.letras(w) : F.aN(w, u))); ss.slice(0, 7).forEach((s, j) => r.push(j % 3 === 0 ? F.armar(s, u, true) : j % 3 === 1 ? F.completar(s, u) : F.armar(s, u, false)));
    return mezcla(r);
  }
  function armarRepaso() {
    const c = C(), v = mezcla(vencidas(c)), s = sabidas(c).sort((a, b) => c.p[a.k][0] - c.p[b.k][0] || c.p[a.k][1] - c.p[b.k][1]), ws = [...new Set(v.concat(s))].slice(0, 12), a = hayAud(); if (!ws.length) return [];
    const r = ws.length > 3 ? [F.pares(ws.slice(0, 5))] : [];
    ws.forEach((w, j) => { const u = porId(w.u), f = u.s.find((s2) => plano(s2.t).split(" ").includes(plano(w.t))); r.push(f && j % 3 === 2 ? Object.assign(F.completar(f, u), { w }) : c.op.esc && j % 3 === 1 && limpio(w.n).length < 26 ? F.escribir(w, j % 2) : j % 4 === 1 && a ? F.oir(w, u) : j % 2 ? F.aT(w, u) : F.aN(w, u)); });
    return r;
  }
  // Prueba de nivel: cuatro preguntas de cada nivel, de fácil a difícil
  function armarPrueba() {
    return ["A", "B", "C"].flatMap((n) => mezcla(deNivel(n).filter((u) => u.s.length)).slice(0, 4).map((u, j) => {
      const e = j % 2 ? { k: "frase", s: uno(u.s) } : F.aN(uno(u.w), u); e.niv = n;
      if (e.k === "frase") { const o = mezcla(deNivel(n).flatMap((x) => x.s).filter((x) => plano(x.n) !== plano(e.s.n))).slice(0, 3); return { k: "el", w: e.s, tit: L("¿Qué quiere decir?", "What does it mean?", "מה הפירוש?"), q: "t", ops: mezcla(o.concat(e.s)), campo: "n", niv: n }; }
      return e;
    }));
  }

  /* ---------- La lección en pantalla completa ---------- */
  let ses = null;
  const IC = {
    x: '<path d="M6 6l12 12M18 6 6 18"/>', alt: '<path d="M5 9.500v5h3.500L13 18.500v-13L8.500 9.500z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>', lib: '<path d="M4 5.500c3-1.200 5.500-1 8 1 2.500-2 5-2.200 8-1V18c-3-1.200-5.500-1-8 1-2.500-2-5-2.200-8-1zM12 6.500V19"/>', fra: '<path d="M4 5h16v11h-8l-4.500 4V16H4z"/>', oir: '<path d="M5 14v-2a7 7 0 0 1 14 0v2"/><rect x="3.500" y="13.500" width="4" height="6" rx="1.500" fill="currentColor"/><rect x="16.500" y="13.500" width="4" height="6" rx="1.500" fill="currentColor"/>', rep: '<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300M19.500 3.500v4h-4"/>', cor: '<path d="m4 8 4 4 4-7 4 7 4-4-1.600 10H5.600z" fill="currentColor"/>', can: '<rect x="6" y="11" width="12" height="9" rx="2.500" fill="currentColor"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>', ok: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', fue: '<path d="M12 3c.5 3.500 5 5.500 5 10.500A5 5 0 0 1 12 19a5 5 0 0 1-5-5.500c0-2 1-3.500 2-4.500.2 1.500 1 2.300 1.700 2.500C10.500 8.500 10.500 5.500 12 3z" fill="currentColor"/>', est: '<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z" fill="currentColor"/>', lap: '<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z"/><path d="M13.500 7l3.500 3.500"/>', aju: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', len: '<path d="M4 15a7 7 0 0 1 13-3.500M4 15h15c1 0 1.500-1 1-2l-1.500-1.500M7 15v2.500M15 15v2.500"/>', ltr: '<path d="M5 19 12 5l7 14M7.500 14h9"/>',
  };
  const ic = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
  const atrT = () => (dir() === "he" ? 'lang="he" dir="rtl"' : 'lang="es" dir="ltr"'), atrN = () => (lg() === "he" ? 'lang="he" dir="rtl"' : `lang="${lg()}" dir="ltr"`);
  const btnAlt = (gr) => (hayVoz() ? `<button class="cu-alt${gr ? " gr" : ""}" data-oir aria-label="${esc(L("Escuchar", "Listen", "להשמיע"))}">${ic("alt")}</button>${gr ? `<button class="cu-alt len" data-oirl aria-label="${esc(L("Escuchar despacio", "Listen slowly", "לאט"))}">${ic("len")}</button>` : ""}` : "");

  function empezar(op) { // op: {clave, tit, ejs, tipo: lec|exa|sal|rep|pru, u, i}
    cerrarSes(true);
    const el = document.createElement("div"); el.className = "cu-lec"; el.dir = lg() === "he" ? "rtl" : "ltr"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", op.tit);
    el.innerHTML = `<header><button class="cu-x" data-salir aria-label="${esc(L("Salir", "Exit", "יציאה"))}">${ic("x")}</button><div class="cu-barra"><i></i></div><span class="cu-seg" hidden></span></header><main></main><footer><button class="btn pri cu-ok" disabled></button></footer>`;
    document.body.appendChild(el); document.documentElement.classList.add("cu-abierta");
    ses = Object.assign({ el, cola: op.ejs.slice(), n: 0, total: op.ejs.length, bien: 0, mal: 0, seg: 0, segM: 0, t0: Date.now(), prim: {}, hechos: 0 }, op);
    ses.cola.forEach((e, j) => (e.o = j));
    el.querySelector("[data-salir]").onclick = () => preguntarSalir(); requestAnimationFrame(() => el.classList.add("ver")); setTimeout(() => el.classList.add("ver"), 60); mostrar(); [250, 1200].forEach((t) => setTimeout(vigilar, t)); alTeclado();
  }
  function cerrarSes(ya) { if (!ses) return; if (window.Oido) window.Oido.cancelar(); callar(); const el = ses.el; ses = null; document.documentElement.classList.remove("cu-abierta"); if (ya) el.remove(); else { el.classList.remove("ver"); setTimeout(() => el.remove(), 260); } }
  // Con el teclado abierto la lección se achica, para que el botón de comprobar quede a la vista
  function alTeclado() { const v = window.visualViewport; if (!v || !ses) return; const el = ses.el, ab = innerHeight - v.height > 120 && !!el.querySelector("input:focus"); el.classList.toggle("teclado", ab); el.style.height = ab ? Math.round(v.height) + "px" : ""; el.style.top = ab ? Math.round(v.offsetTop) + "px" : ""; el.style.bottom = ab ? "auto" : ""; }
  if (window.visualViewport) ["resize", "scroll"].forEach((q) => visualViewport.addEventListener(q, alTeclado));
  const irCurso = () => { location.hash = "#/hebreo"; };
  function preguntarSalir() {
    if (!ses || (!ses.n && !ses.hechos)) return irCurso(); const d = document.createElement("div"); d.className = "cu-pre";
    d.innerHTML = `<div><b>${esc(L("¿Salís de la lección?", "Leave the lesson?", "לצאת מהשיעור?"))}</b><p>${esc(L("Lo que hiciste en esta lección no se guarda.", "Your progress in this lesson won't be saved.", "ההתקדמות בשיעור הזה לא תישמר."))}</p><button class="btn pri" data-q>${esc(L("Seguir con la lección", "Keep going", "להמשיך"))}</button><button class="cu-txt" data-s>${esc(L("Salir", "Leave", "לצאת"))}</button></div>`;
    ses.el.appendChild(d); d.querySelector("[data-q]").onclick = () => d.remove(); d.querySelector("[data-s]").onclick = irCurso; d.onclick = (e) => { if (e.target === d) d.remove(); };
  }
  const $ = (s) => ses && ses.el.querySelector(s), $$ = (s) => [...ses.el.querySelectorAll(s)];
  function pie(txt, on, f) { const b = $(".cu-ok"); if (!b) return; b.textContent = txt; b.disabled = !on; b.onclick = f; }
  function barraP() { $(".cu-barra i").style.width = Math.round((ses.hechos / Math.max(1, ses.total)) * 100) + "%"; const s = $(".cu-seg"); s.hidden = ses.seg < 3; if (s.dataset.v !== String(ses.seg)) { s.dataset.v = ses.seg; s.innerHTML = ic("fue") + `<b>${ses.seg}</b>`; } }
  const COMP = () => L("Comprobar", "Check", "בדיקה"), SIG = () => L("Seguir", "Continue", "המשך");
  // Las palabras conocidas de la frase se pueden tocar para ver qué quieren decir
  function conPistas(txt) {
    const dic = new Map(todas().map((w) => [plano(w.t), w.n]));
    return txt.split(/(\s+)/).map((p) => { const k = plano(p), n = k && (dic.get(k) || (dir() === "he" && k.length > 3 && dic.get(k.slice(1)))); return n ? `<button class="cu-pis" data-pis="${esc(n)}">${esc(p)}</button>` : esc(p); }).join("");
  }
  const tarj = (w, pistas) => `<div class="cu-q"><div class="cu-q-t" ${atrT()}>${pistas ? conPistas(verT(w)) : esc(verT(w))}</div>${fonH(w)}${btnAlt()}</div>`;

  function dibujar() {
    const e = ses.cola[ses.n]; if (!e) return terminar(); barraP();
    const m = $("main"), f = $("footer"); f.className = ""; const r = f.querySelector(".cu-res"); if (r) r.remove(); m.scrollTop = 0;
    m.classList.remove("entra", "bien", "mal"); void m.offsetWidth; m.classList.add("entra");
    ({ nueva: pNueva, nl: pLetra, nv: pVocal, el: pElegir, sel: pSel, par: pPares, ar: pArmar, co: pCompletar, lt: pLetras, esc: pEscribir, vf: pVF, di: pDialogo, ha: pHablar, ch: pCharla })[e.k](e, m);
    m.querySelectorAll("[data-oir]").forEach((b) => (b.onclick = () => decir(e.dice || (e.w || e.s).t, false, b))); m.querySelectorAll("[data-oirl]").forEach((b) => (b.onclick = () => decir(e.dice || (e.w || e.s).t, true, b)));
    m.querySelectorAll("[data-pis]").forEach((b) => (b.onclick = (ev) => { ev.stopPropagation(); m.querySelectorAll(".cu-glo").forEach((g) => g.remove()); const g = document.createElement("span"); g.className = "cu-glo"; g.dir = "auto"; g.textContent = b.dataset.pis; b.appendChild(g); setTimeout(() => g.remove(), 2200); }));
    if (e.audio || e.auto) setTimeout(() => { if (ses && ses.cola[ses.n] === e && C().op.aud) decir(e.dice || (e.w || e.s).t); }, 260);
  }
  // Si un ejercicio no se puede dibujar, se saltea: la lección nunca queda en blanco
  function mostrar() {
    if (!ses) return; if (window.Oido) window.Oido.cancelar(); callar();
    for (let z = 0; z < 6; z++) {
      try { dibujar(); return; } catch (er) { console.error("curso", er); if (!ses) return; if (ses.cola[ses.n]) { ses.cola.splice(ses.n, 1); ses.total = Math.max(1, ses.total - 1); } else break; }
    }
    $("main").innerHTML = `<div class="cu-nueva"><p class="cu-exp">${esc(L("Esta lección no cargó bien.", "This lesson didn't load properly.", "השיעור לא נטען כראוי."))}</p></div>`;
    pie(L("Cargar de nuevo", "Reload", "טעינה מחדש"), true, () => location.reload());
  }
  // Guardia: si el teléfono volvió de estar bloqueado, o algo se trabó, y la pantalla está vacía, se dibuja de nuevo
  const vigilar = () => { if (ses && !ses.fin && !$("main").children.length) mostrar(); };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) vigilar(); }); addEventListener("pageshow", vigilar);
  let ultAv = 0; const avanzar = () => { const t = Date.now(); if (!ses || t - ultAv < 30) return; ultAv = t; ses.n++; mostrar(); };
  // casi === "ver": acertó, pero igual se muestra la palabra entera con cómo se lee
  function resolver(e, ok, sol, casi) {
    const ver = casi === "ver"; if (ver) casi = 0;
    if (!ses) return; const w = e.w; son(ok ? "ok" : "no"); if (!(e.o in ses.prim)) ses.prim[e.o] = ok;
    if (ses.tipo !== "pru") cambiar((c) => anotar(c, w, ok));
    if (ok) { ses.bien++; ses.seg++; ses.segM = Math.max(ses.segM, ses.seg); ses.hechos++; } else { ses.mal++; ses.seg = 0; if (["lec", "rep"].includes(ses.tipo) && (e.rep || 0) < 2) { ses.cola.push(Object.assign({}, e, { rep: (e.rep || 0) + 1, ops: e.ops && mezcla(e.ops), pool: e.pool && mezcla(e.pool) })); } else ses.hechos++; }
    if (ses.tipo === "pru") { ses.niv = ses.niv || {}; ses.niv[e.niv] = (ses.niv[e.niv] || 0) + (ok ? 1 : 0); }
    barraP(); const f = $("footer"), d = document.createElement("div"); f.className = ok ? "bien" : "mal"; $("main").classList.add(ok ? "bien" : "mal"); if (navigator.vibrate) try { navigator.vibrate(ok ? 12 : [18, 50, 18]); } catch (er) { /* nada */ } d.className = "cu-res"; d.setAttribute("role", "status");
    const lin = uno([L("¡Bien!", "Nice!", "יפה!"), L("¡Eso!", "That's it!", "בדיוק!"), L("¡Joya!", "Great!", "מצוין!"), L("¡Muy bien!", "Very good!", "טוב מאוד!")]);
    d.innerHTML = `<span class="cu-res-ic">${ic(ok ? "ok" : "x")}</span><div><b>${esc(ok ? (typeof casi === "string" && casi ? casi : casi ? L("¡Vale! Lo más común es:", "OK! More common:", "נכון! נפוץ יותר:") : ses.seg >= 5 && ses.seg % 5 === 0 ? L(`¡${ses.seg} seguidas!`, `${ses.seg} in a row!`, `${ses.seg} ברצף!`) : lin) : L("La respuesta es:", "The answer is:", "התשובה:"))}</b>${sol && (!ok || casi || ver || e.audio) ? `<p>${sol}</p>` : ""}</div>`;
    f.insertBefore(d, f.firstChild); pie(SIG(), true, avanzar); $(".cu-ok").focus({ preventScroll: true });
  }
  const sol = (w) => `<span ${atrT()}>${esc(verT(w))}</span>${C().op.fon ? ` · <i class="cu-fon-r">${esc(fon(w))}</i>` : ""} · ${esc(w.n)}`;

  function pNueva(e, m) {
    const w = e.w; e.auto = 1;
    m.innerHTML = `<h2>${esc(L("Palabra nueva", "New word", "מילה חדשה"))}</h2><div class="cu-nueva"><div class="cu-gr${w.t.length > 14 ? " la" : ""}" ${atrT()}>${esc(verT(w))}</div>${fonH(w)}<div class="cu-sig" ${atrN()}>${esc(w.n)}</div><div class="cu-alts">${btnAlt(1)}</div></div>`;
    pie(SIG(), true, () => { cambiar((c) => { if (!c.p[w.k]) c.p[w.k] = [1, Date.now() + ALTO / 2]; }); ses.hechos++; avanzar(); });
  }
  function pLetra(e, m) {
    const l = e.l, en = lg() === "en" ? 1 : 0; e.dice = l[2]; e.auto = 1;
    m.innerHTML = `<h2>${esc(L("Letra nueva", "New letter"))}</h2><div class="cu-nueva"><div class="cu-gr let" lang="he">${l[0]}${l[7] ? `<small>${l[7]}</small>` : ""}</div><div class="cu-sig">${esc(l[1])}</div><p class="cu-exp">${esc(l[3][en])}</p>${l[7] ? `<p class="cu-exp ch">${esc(L("La chiquita es la misma letra cuando va al final de la palabra.", "The small one is the same letter at the end of a word."))}</p>` : ""}<div class="cu-alts">${btnAlt(1)}</div></div>`;
    pie(SIG(), true, () => { ses.hechos++; avanzar(); });
  }
  function pVocal(e, m) {
    const v = e.v, en = lg() === "en" ? 1 : 0, s = v[0] === "וּ" ? "מוּ" : "מ" + v[0]; e.dice = s; e.auto = 1;
    m.innerHTML = `<h2>${esc(L("Vocal nueva", "New vowel"))}</h2><div class="cu-nueva"><div class="cu-gr let" lang="he">${s}</div><div class="cu-sig">${v[2] ? "«m" + v[2] + "»" : esc(v[1])}</div><p class="cu-exp"><b>${esc(v[1])}.</b> ${esc(v[3][en])}.</p><div class="cu-alts">${btnAlt(1)}</div></div>`;
    pie(SIG(), true, () => { ses.hechos++; avanzar(); });
  }
  // Opciones en botones: se elige una y se comprueba
  function botones(m, sel, alVer) { let el = -1; m.querySelectorAll(sel).forEach((b, i) => (b.onclick = () => { if (b.disabled) return; el = i; m.querySelectorAll(sel).forEach((y) => y.setAttribute("aria-pressed", String(y === b))); pie(COMP(), true, () => { m.querySelectorAll(sel).forEach((y) => (y.disabled = true)); alVer(el, m.querySelectorAll(sel)); }); })); pie(COMP(), false); }
  function pElegir(e, m) {
    const w = e.w, tt = e.campo === "t"; if (e.q === "t") e.auto = 1;
    m.innerHTML = `<h2>${esc(e.tit)}</h2>${e.q === "t" ? tarj(w) : e.q === "a" ? `<div class="cu-solo">${btnAlt(1)}</div>` : `<div class="cu-q"><div class="cu-q-n" ${atrN()}>${esc(w.n)}</div></div>`}
      <div class="cu-ops${e.ops.some((o) => o[e.campo].length > 20) ? " una" : ""}">${e.ops.map((o, i) => `<button data-o="${i}" ${tt ? atrT() : atrN()} class="${tt ? "t" : ""}">${esc(tt ? verT(o) : o.n)}</button>`).join("")}</div>${e.q === "a" ? noPuedo() : ses.tipo !== "pru" && w.k && limpio(w.n).length < 26 ? btnEsc() : ""}`; atarEsc(e, m, () => F.escribir(w, tt));
    botones(m, "[data-o]", (i, bs) => { const ok = e.ops[i] === w; bs[e.ops.indexOf(w)].classList.add("ok"); if (!ok) bs[i].classList.add("no"); if (tt && ok) decir(w.t); resolver(e, ok, sol(w), tt ? "ver" : 0); }); atarNo(m);
  }
  function pSel(e, m) {
    m.innerHTML = `<h2>${esc(e.tit)}</h2><div class="cu-q"><div class="${e.qHe ? "cu-gr let" : "cu-q-n"}" ${e.qHe ? 'lang="he" dir="rtl"' : ""}>${esc(e.q)}</div></div><div class="cu-ops">${e.ops.map((o, i) => `<button data-o="${i}" class="${o.he ? "t let" : ""}" ${o.he ? 'lang="he" dir="rtl"' : ""}>${esc(o.x)}</button>`).join("")}</div>`;
    botones(m, "[data-o]", (i, bs) => { const ok = e.ops[i].ok; bs[e.ops.findIndex((o) => o.ok)].classList.add("ok"); if (!ok) bs[i].classList.add("no"); if (C().op.aud) decir(e.dice); resolver(e, ok, esc(e.res)); });
  }
  const noPuedo = () => `<button class="cu-txt" data-noaud>${esc(L("Ahora no puedo escuchar", "I can't listen now", "אי אפשר לשמוע עכשיו"))}</button>`;
  function atarNo(m) { const b = m.querySelector("[data-noaud]"); if (b) b.onclick = () => { cambiar((c) => { c.op.aud = false; }); ses.cola = ses.cola.filter((x, j) => j < ses.n || !x.audio); ses.total = ses.cola.length; J().aviso(L("Listo, sin ejercicios de audio. Se vuelve a prender en Ajustes del curso.", "Audio exercises are off. Turn them on in the course settings.", "תרגילי השמע כבויים.")); mostrar(); }; }
  function pPares(e, m) {
    const a = mezcla(e.ws); let b = mezcla(e.ws); for (let z = 0; z < 20 && a.filter((x, i) => b[i] === x).length > 1; z++) b = mezcla(e.ws); let sa = null, sb = null, faltan = e.ws.length, err = 0;
    m.innerHTML = `<h2>${esc(L("Uní las parejas", "Match the pairs", "חברו את הזוגות"))}</h2><div class="cu-pares"><div>${a.map((w, i) => `<button data-a="${i}" ${atrN()}>${esc(w.n)}</button>`).join("")}</div><div>${b.map((w, i) => `<button data-b="${i}" class="t" ${atrT()}>${esc(verT(w))}</button>`).join("")}</div></div>`; pie(COMP(), false);
    const ver = () => { if (!sa || !sb) return; const x = sa, y = sb; sa = sb = null; const ok = a[+x.dataset.a] === b[+y.dataset.b]; [x, y].forEach((z) => { z.setAttribute("aria-pressed", "false"); z.classList.add(ok ? "ok" : "no"); });
      if (ok) { x.disabled = y.disabled = true; if (--faltan) son("par"); else resolver(e, true, ""); } else { err++; son("no"); setTimeout(() => [x, y].forEach((z) => z.classList.remove("no")), 480); } };
    m.querySelectorAll("[data-a]").forEach((z) => (z.onclick = () => { if (sa) sa.setAttribute("aria-pressed", "false"); sa = z; z.setAttribute("aria-pressed", "true"); ver(); }));
    m.querySelectorAll("[data-b]").forEach((z) => (z.onclick = () => { if (sb) sb.setAttribute("aria-pressed", "false"); sb = z; z.setAttribute("aria-pressed", "true"); if (C().op.aud) decir(b[+z.dataset.b].t); ver(); }));
  }
  // Fichas que vuelan entre el banco y la respuesta. Con «lugares» se ven los casilleros vacíos.
  const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function tablero(m, pool, atr, clase, alCambiar, lugares) {
    const caja = m.querySelector(".cu-resp"), ban = m.querySelector(".cu-banco"); let r = [];
    const donde = () => { const o = {}; ban.querySelectorAll("[data-f]").forEach((b) => (o[b.dataset.f] = b.getBoundingClientRect())); caja.querySelectorAll("[data-q]").forEach((b) => (o[b.dataset.q] = b.getBoundingClientRect())); return o; };
    const volar = (b, de) => { if (!de || !b.animate || quieto()) return; const a = b.getBoundingClientRect(), x = de.left - a.left, y = de.top - a.top; if (Math.abs(x) + Math.abs(y) < 1) return; b.animate([{ transform: `translate(${x}px, ${y}px) scale(${Math.abs(y) > 20 ? 1.06 : 1})` }, { transform: "none" }], { duration: Math.abs(y) > 20 ? 300 : 200, easing: "cubic-bezier(.3, .9, .3, 1)" }); };
    const pinta = (ini) => {
      const antes = ini ? {} : donde(), usadas = new Set(r);
      caja.innerHTML = r.map((i, k) => `<button data-q="${i}" class="${clase}" style="--k:${k}">${esc(pool[i])}</button>`).join("") + (lugares ? '<i class="cu-lugar"></i>'.repeat(Math.max(0, lugares - r.length)) : "");
      caja.classList.toggle("vacia", !r.length);
      ban.querySelectorAll("[data-f]").forEach((b) => { const u = usadas.has(+b.dataset.f), volvio = b.disabled && !u; b.classList.toggle("usada", u); b.disabled = u; if (volvio) volar(b, antes[b.dataset.f]); });
      caja.querySelectorAll("[data-q]").forEach((b) => { volar(b, antes[b.dataset.q]); b.onclick = () => { r = r.filter((x) => x !== +b.dataset.q); son("toca"); pinta(); }; }); alCambiar(r);
    };
    ban.innerHTML = pool.map((x, i) => `<button data-f="${i}" class="${clase}">${esc(x)}</button>`).join("");
    ban.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { if (lugares && r.length >= lugares) { if (caja.animate) caja.animate([{ transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }], { duration: 180 }); return; } r.push(+b.dataset.f); son("toca"); pinta(); })); pinta(true);
    return { fin: () => m.querySelectorAll(".cu-resp button, .cu-banco button").forEach((b) => (b.disabled = true)) };
  }
  function pArmar(e, m) {
    const s = e.s, t = e.haciaT, pool = t && dir() === "he" && !C().op.nik ? e.pool.map(sinN) : e.pool; if (!t && !e.audio) e.auto = 1;
    m.innerHTML = `<h2>${esc(e.audio ? L("Armá lo que escuchás", "Build what you hear", "הרכיבו את מה ששמעתם") : t ? (dir() === "he" ? L("Pasalo al hebreo", "Put it into Hebrew") : "תרגמו לספרדית") : L("¿Qué dice?", "What does it say?", "מה כתוב?"))}</h2>
      ${e.audio ? `<div class="cu-solo">${btnAlt(1)}</div>` : t ? `<div class="cu-q"><div class="cu-q-n" ${atrN()}>${esc(s.n)}</div></div>` : tarj(s, 1)}<div class="cu-resp" ${t ? atrT() : atrN()}></div><div class="cu-banco" ${t ? atrT() : atrN()}></div>${e.audio ? noPuedo() : btnEsc()}`;
    const tb = tablero(m, pool, "", t ? "t" : "", (r) => pie(COMP(), r.length > 0, () => {
      tb.fin(); const a = r.map((i) => plano(pool[i])), b = e.ans.map(plano), ig = a.join(" ") === b.join(" "), casi = !ig && a.slice().sort().join(" ") === b.slice().sort().join(" ") && (!t || a.length <= 6) && !e.audio;
      if (t && (ig || casi) && C().op.aud) decir(s.t); resolver(e, ig || casi, e.audio ? sol(s) : `<span ${t ? atrT() : atrN()}>${esc(t ? verT(s) : s.n)}</span>`, casi);
    })); pie(COMP(), false); atarNo(m); atarEsc(e, m, () => F.frase(s, t));
  }
  const atarEsc = (e, m, f) => { const b = m.querySelector("[data-aesc]"); if (b) b.onclick = () => cambiarPor(e, f()); };
  // Letras que se confunden entre sí: son las mejores para distraer
  const PARECE = { "ב": "כפ", "כ": "בק", "ד": "רך", "ר": "דו", "ה": "חת", "ח": "הכ", "ו": "יז", "ז": "וס", "ט": "תמ", "ת": "טח", "ק": "כה", "א": "עה", "ע": "אצ", "ס": "שם", "ש": "סצ", "צ": "סע", "נ": "גכ", "ג": "נז", "י": "ונ", "ל": "כר", "מ": "טס", "פ": "בכ" };
  const FINAL = { "כ": "ך", "מ": "ם", "נ": "ן", "פ": "ף", "צ": "ץ" };
  function pLetras(e, m) {
    // Las fichas van sin nekudot: con los puntitos se adivinaba el orden y cuáles sobraban
    const w = e.w, he = dir() === "he", b = he ? [...sinN(w.t)].filter((c) => /[\u05D0-\u05EA]/.test(c)) : [...w.t.toLowerCase().replace(/[^a-záéíóúñü]/g, "")];
    let ex = [];
    if (he) {
      const fin = b[b.length - 1], raiz = FIN_HE[fin]; if (raiz && !b.includes(raiz)) ex.push(raiz); else if (FINAL[fin] && !b.includes(FINAL[fin])) ex.push(FINAL[fin]);
      ex = ex.concat(mezcla(b.flatMap((c) => [...(PARECE[FIN_HE[c] || c] || "")])), mezcla([..."בלמנרשתדק"]));
    } else ex = mezcla([..."aeosrlnt"]);
    const extra = [...new Set(ex)].filter((c) => !b.includes(c)).slice(0, he ? 3 : 2), pool = mezcla(b.concat(extra));
    m.innerHTML = `<h2>${esc(L("Armá la palabra", "Build the word", "הרכיבו את המילה"))}</h2><div class="cu-q"><div class="cu-q-n" ${atrN()}>${esc(w.n)}</div></div><div class="cu-resp lt${b.length > 9 ? " muchas" : ""}" style="--n:${b.length}" ${atrT()}></div><div class="cu-banco lt" ${atrT()}></div>${btnEsc()}`;
    const tb = tablero(m, pool, "", "t", (r) => pie(COMP(), r.length > 0, () => { tb.fin(); const ok = r.map((i) => pool[i]).join("") === b.join(""); if (C().op.aud) decir(w.t); resolver(e, ok, sol(w), "ver"); }), b.length); pie(COMP(), false); atarEsc(e, m, () => F.escribir(w, true));
  }
  function pCompletar(e, m) {
    const tk = e.s.t.split(/\s+/), v = (x) => (dir() === "he" && !C().op.nik ? sinN(x) : x);
    m.innerHTML = `<h2>${esc(L("Completá la frase", "Fill in the blank", "השלימו את המשפט"))}</h2><div class="cu-q"><div class="cu-q-t" ${atrT()}>${tk.map((x, i) => (i === e.i ? `<span class="cu-pega"><span class="cu-hueco">${"&nbsp;".repeat(8)}</span>${esc((x.match(/[.,;:!?»…]+$/) || [""])[0])}</span>` : esc(v(x)))).join(" ")}</div><p class="cu-tr" ${atrN()}>${esc(e.s.n)}</p></div><div class="cu-ops">${e.ops.map((o, i) => `<button data-o="${i}" class="t" ${atrT()}>${esc(v(o))}</button>`).join("")}</div>`;
    const h = m.querySelector(".cu-hueco"); m.querySelectorAll("[data-o]").forEach((b, i) => b.addEventListener("click", () => { h.textContent = v(e.ops[i]); h.classList.add("lleno"); }));
    botones(m, "[data-o]", (i, bs) => { const ok = e.ops[i] === e.ok; bs[e.ops.indexOf(e.ok)].classList.add("ok"); if (!ok) bs[i].classList.add("no"); if (C().op.aud) decir(e.s.t); resolver(e, ok, `<span ${atrT()}>${esc(verT(e.s))}</span>`); });
    const bs = m.querySelectorAll("[data-o]"); bs.forEach((b, i) => { const f = b.onclick; b.onclick = () => { f(); h.textContent = v(e.ops[i]); h.classList.add("lleno"); }; });
  }
  /* ---------- Escribir: el corrector ----------
     Vale la respuesta exacta, un sinónimo de la lista, y también con errores de tipeo.
     No vale si lo que escribió es otra palabra que existe en el curso (hermano por hermana). */
  function lev(a, b) { // distancia de edición, con letras cambiadas de lugar como un solo error
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
    return d[a.length][b.length];
  }
  const FIN_HE = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
  const perdona = (n) => (n < 4 ? 0 : n < 7 ? 1 : n < 11 ? 2 : 3);
  const chau = { es: /^(el|la|los|las|un|una|unos|unas|lo|al|yo|es|son) /, en: /^(the|a|an|to|i|it is|its|is) /, he: /^(את|ה) / };
  const base = (s, l) => { s = plano(limpio(s)); if (l === "he") s = s.replace(/[ךםןףץ]/g, (c) => FIN_HE[c]); const z = s.replace(chau[l], ""); return z || s; };
  // El hebreo sin vocales se escribe de más de una forma: con o sin ו y י
  const flaco = (s) => s.replace(/[וי]/g, "").replace(/(.)\1+/g, "$1");
  const mismaHe = (a, b) => a === b || (a.length !== b.length && flaco(a) === flaco(b) && flaco(a).length > 1);
  // Hebreo escrito como suena: shalom, javer / chaver / haver, todá
  const suena = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’`"״׳-]/g, "").replace(/ts|tz|zz/g, "z").replace(/sh|sch/g, "S").replace(/ch|kh|jh/g, "j").replace(/ph/g, "f").replace(/ee/g, "i").replace(/oo|ou/g, "u").replace(/[ckq]/g, "k").replace(/[vbw]/g, "b").replace(/y/g, "i").replace(/th/g, "t").replace(/[^a-zS ]/g, "").replace(/h(?=[aeiou])/g, "j").replace(/h/g, "").replace(/(.)\1+/g, "$1").replace(/ii?(?=[aeou])/g, "i").trim();
  const partes = (s) => { const q = limpio(s).split(/\s*(?:,|\/|;| o )\s*/).filter(Boolean); return q.length > 1 ? q.concat(s) : [s]; };
  let otrasP = null;
  // Todas las palabras del curso en un idioma: sirven para no perdonar una palabra por otra
  function lasOtras(l, campo) { const k = dirU + l + campo; if (!otrasP || otrasP.k !== k) { otrasP = new Set(); otrasP.k = k; U.forEach((u) => { u.w.forEach((w) => partes(w[campo]).forEach((x) => otrasP.add(base(x, l)))); u.s.forEach((x) => x[campo].split(/\s+/).forEach((z) => otrasP.add(base(z, l)))); }); } return otrasP; }
  // Devuelve "ok", "tipo" (bien pero con un error), "otra" (sinónimo) o "" (mal)
  function corregir(txt, w, campo) {
    const l = campo === "t" ? dir() : lg(), r = base(txt, l); if (!r) return "";
    const buenas = partes(w[campo]).concat(campo === "t" && w.p && w.p !== w.t ? [w.p] : []).map((x) => base(x, l)).filter(Boolean), dic = RESP[l] || {}, sin = new Set();
    if (buenas.includes(r)) return "ok";
    if (l === "he" && !lasOtras(l, campo).has(r) && buenas.some((b) => mismaHe(b, r))) return "ok";
    // Otra palabra del curso con la misma traducción también vale
    const otro = campo === "t" ? "n" : "t", cl = (x) => (otro === "t" ? String(x.t).normalize("NFC") : base(x.n, lg())), kk = cl(w); U.forEach((u) => u.w.forEach((x) => { if (x !== w && cl(x) === kk) partes(x[campo]).forEach((z) => sin.add(base(z, l))); }));
    partes(w[campo]).concat(limpio(w[campo])).forEach((x) => [plano(limpio(x)), base(x, l)].forEach((k) => (dic[k] || []).forEach((z) => sin.add(base(z, l))))); buenas.forEach((b) => sin.delete(b));
    if (sin.has(r) || (l === "he" && !lasOtras(l, campo).has(r) && [...sin].some((b) => mismaHe(b, r)))) return "otra";
    if (l === "he" && campo === "t" && /[a-z]/i.test(txt)) { const a = suena(txt), b = suena(fon(w)); if (!a) return ""; const x = lev(a, b); return x === 0 ? "ok" : x <= Math.max(1, Math.floor(b.length / 4)) && b.length > 2 && !U.some((u) => u.w.some((y) => y.k !== w.k && suena(fon(y)) === a)) ? "ok" : ""; }
    if (lasOtras(l, campo).has(r)) return "";
    if (buenas.some((b) => lev(b, r) <= perdona(b.length))) return "tipo";
    if ([...sin].some((b) => b.length > 4 && lev(b, r) <= Math.min(1, perdona(b.length)))) return "otra";
    return "";
  }
  const VACIAS = { es: new Set("el la los las un una unos unas yo vos tu el ella nosotros ellos ellas ustedes usted a de al del que y es son esta estan muy me te se lo le en mi su con para por ya".split(" ")), en: new Set("the a an i you he she it we they is are am to of in on at my his her and that this very do does for with your".split(" ")), he: new Set("את של אני אתה הוא היא אנחנו הם זה על עם".split(" ")) };
  const NEGA = { es: /\b(no|nunca|nada|nadie|ni|sin)\b/, en: /\b(not|no|never|nothing|dont|doesnt|didnt|isnt|arent|cant|wont|without)\b/, he: /(^| )(לא|אין|בלי|אף|אל)( |$)/ };
  const sing = (x) => (x.length > 4 && /s$/.test(x) ? [x, x.slice(0, -1), x.slice(0, -2)] : [x]);
  // Las frases se corrigen palabra por palabra: puede faltar un artículo, pero no una palabra importante
  function corregirFrase(txt, s, campo) {
    const l = campo === "t" ? dir() : lg(); let a = plano(txt), b = plano(limpio(s[campo])); if (!a) return ""; if (a === b) return "ok";
    if (l === "he" && campo === "t" && /[a-z]/i.test(txt)) { const x = suena(txt).replace(/ /g, ""), y = suena(fon(s)).replace(/ /g, ""); return lev(x, y) <= Math.max(1, Math.floor(y.length / 5)) ? "ok" : ""; }
    if (l === "en") [[/\bi m\b/g, "i am"], [/\b(he|she|it|that|what|where|who) s\b/g, "$1 is"], [/\b(you|we|they) re\b/g, "$1 are"], [/\b(\w+)n t\b/g, "$1 not"], [/\b(\w+) ll\b/g, "$1 will"], [/\b(\w+) ve\b/g, "$1 have"], [/\b(do|does|did|is|are|ca|wo|was)nt\b/g, "$1 not"]].forEach(([q, z]) => { a = a.replace(q, z); b = b.replace(q, z); });
    if (l === "he") { a = a.replace(/[ךםןףץ]/g, (c) => FIN_HE[c]); b = b.replace(/[ךםןףץ]/g, (c) => FIN_HE[c]); }
    if (NEGA[l].test(a) !== NEGA[l].test(b)) return ""; if (a === b) return "ok";
    const dic = RESP[l] || {}, A = a.split(" "), B = b.split(" "), us = new Set(), otras = lasOtras(l, campo); let falla = 0, tip = 0, sinon = 0, ult = -1, salto = 0;
    const ig = (x, y) => { if (x === y || (l === "he" && mismaHe(x, y))) return 3; if (sing(y).some((q) => sing(x).some((z) => (dic[q] || []).includes(z) || (dic[z] || []).includes(q)))) return 2; if (x.length > 3 && y.length > 3 && lev(x, y) <= perdona(Math.min(x.length, y.length)) && !otras.has(base(x, l))) return 1; return 0; };
    B.forEach((y) => { let me = -1, q = 0; A.forEach((x, k) => { if (us.has(k)) return; const v = ig(x, y); if (v > q) { q = v; me = k; } }); if (!q) { if (!VACIAS[l].has(y)) falla++; return; } us.add(me); if (q === 1) tip++; if (q === 2) sinon++; if (me < ult) salto++; ult = Math.max(ult, me); });
    const demas = A.filter((x, k) => !us.has(k) && !VACIAS[l].has(x)).length, imp = B.filter((y) => !VACIAS[l].has(y)).length || 1;
    // Con «dos palabras por una» (buen día / buenos días) se permite una diferencia si la frase es larga
    if (falla + demas > (imp > 4 ? 1 : 0) || tip > Math.ceil(imp / 2) || salto > Math.ceil(B.length / 2)) return ""; return falla + demas || sinon || us.size < B.length || A.length > us.size ? "otra" : "tipo";
  }
  // El teclado hebreo de la pantalla, para el que no lo tiene en el teléfono
  const TECLAS = ["קראטוןםפ", "שדגכעיחלךף", "זסבהנמצתץ"];
  function pEscribir(e, m) {
    const w = e.w, t = !!e.t, he = t && dir() === "he", l = t ? dir() : lg(); if (!t && !e.audio) e.auto = 1;
    const tit = e.audio ? L("Escribí lo que escuchás", "Type what you hear", "כתבו מה ששמעתם") : t ? (dir() === "he" ? L("Escribilo en hebreo", "Write it in Hebrew") : "כתבו בספרדית") : L("Escribí qué quiere decir", "Type what it means", "כתבו את הפירוש");
    m.innerHTML = `<h2>${esc(tit)}</h2>${e.audio ? `<div class="cu-solo">${btnAlt(1)}</div>` : t ? `<div class="cu-q"><div class="cu-q-n" ${atrN()}>${esc(w.n)}</div></div>` : tarj(w, e.fr)}
      <div class="cu-esc">${e.fr ? "<textarea rows=\"2\"" : "<input"} class="cu-inp" ${t && !he ? 'lang="es" dir="ltr"' : he ? 'lang="he" dir="auto"' : atrN()} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="${esc(he ? L("En hebreo, o como suena: shalom", "In Hebrew, or as it sounds: shalom") : l === "es" ? (lg() === "he" ? "בספרדית…" : "En español…") : l === "en" ? "In English…" : "בעברית…")}">${e.fr ? "</textarea>" : ""}
      <div class="cu-esc-b">${he ? `<button data-tecl><b lang="he">א</b>${esc(L("Teclado hebreo", "Hebrew keyboard"))}</button>` : ""}<button data-op>${ic("fra")}${esc(L("Prefiero elegir", "I'd rather choose", "עדיף לבחור"))}</button></div><div class="cu-tecl" lang="he" dir="rtl" hidden></div></div>${e.audio ? noPuedo() : ""}`;
    const i = m.querySelector(".cu-inp"), ver = () => {
      if (!i.value.trim() || i.disabled) return; const campo = t ? "t" : "n", q = e.fr ? corregirFrase(i.value, w, campo) : corregir(i.value, w, campo); i.disabled = true; i.blur(); m.querySelectorAll(".cu-esc-b, .cu-tecl").forEach((z) => z.remove()); if (t && q && C().op.aud) decir(w.t);
      const lat = he && /[a-z]/i.test(i.value), buena = `<span ${t ? atrT() : atrN()}>${esc(t ? verT(w) : w.n)}</span>`;
      resolver(e, !!q, q ? (e.audio ? sol(w) : buena) : sol(w), q === "tipo" ? L("¡Bien! Se escribe así:", "Right! It's spelled:", "נכון! כותבים כך:") : q === "otra" ? L("¡Bien! También se dice:", "Right! You can also say:", "נכון! אפשר גם לומר:") : q && lat ? L("¡Bien! En hebreo se escribe:", "Right! In Hebrew it's:") : "");
      if (!q) protesta(e);
    };
    i.oninput = () => pie(COMP(), !!i.value.trim(), ver); i.onkeydown = (ev) => { if (ev.key === "Enter") { ev.preventDefault(); ver(); } }; i.onfocus = () => { setTimeout(alTeclado, 60); setTimeout(alTeclado, 400); }; i.onblur = () => setTimeout(alTeclado, 60); pie(COMP(), false);
    m.querySelector("[data-op]").onclick = () => { const u = porId(w.u) || ses.u || U[U.length - 1]; cambiarPor(e, e.fr ? F.armar(w, conFrases(w, u), t) : t ? F.aT(w, u) : F.aN(w, u)); };
    const k = m.querySelector("[data-tecl]"), caja = m.querySelector(".cu-tecl");
    if (k) k.onclick = () => { caja.hidden = !caja.hidden; k.setAttribute("aria-pressed", String(!caja.hidden)); i.inputMode = caja.hidden ? "" : "none"; if (!caja.hidden && !caja.children.length) caja.innerHTML = TECLAS.map((f, z) => `<div>${[...f].map((c) => `<button data-c="${c}">${c}</button>`).join("")}${z === 2 ? `<button data-c="<" aria-label="${esc(L("Borrar", "Delete"))}">⌫</button>` : ""}</div>`).join("") + '<div><button data-c=" " class="esp" aria-label="espacio"></button></div>'; if (!caja.hidden) i.blur(); };
    caja.onclick = (ev) => { const b = ev.target.closest("[data-c]"); if (!b) return; const c = b.dataset.c; if (/[a-z]/i.test(i.value)) i.value = ""; i.value = c === "<" ? [...i.value].slice(0, -1).join("") : i.value + c; son("toca"); i.oninput(); };
    if (ses.n && !e.audio && matchMedia("(hover: none)").matches) try { i.focus({ preventScroll: true }); } catch (er) { /* sin foco */ }
  }
  const conFrases = (s, u) => (u.s.length ? u : { s: [s], w: u.w });
  // Pasa de elegir a escribir (o al revés) sin perder el lugar en la lección
  function cambiarPor(e, n) { n.o = e.o; n.rep = e.rep; ses.cola[ses.n] = n; mostrar(); }
  const btnEsc = () => `<button class="cu-txt cu-aesc" data-aesc>${ic("lap")}${esc(L("Prefiero escribir", "I'd rather type", "עדיף לכתוב"))}</button>`;
  // «Lo mío también estaba bien»: el corrector no puede saber todo, así que se puede reclamar
  function protesta(e) {
    const p = $(".cu-res > div"); if (!p) return; p.insertAdjacentHTML("beforeend", `<button class="cu-prot">${esc(L("Lo mío también estaba bien", "My answer was right too", "גם התשובה שלי נכונה"))}</button>`);
    p.querySelector(".cu-prot").onclick = () => { if (!ses) return; const u = ses.cola[ses.cola.length - 1]; if (u && u.o === e.o && u.rep === (e.rep || 0) + 1 && ses.cola.length - 1 > ses.n) { ses.cola.pop(); ses.hechos++; } if (!e.rep) ses.prim[e.o] = true; ses.mal--; ses.bien++; if (ses.tipo !== "pru") cambiar((c) => { if (e.w && e.w.k) c.p[e.w.k] = [2, Date.now() + ALTO]; }); avanzar(); };
  }
  function pVF(e, m) {
    e.auto = 1; m.innerHTML = `<h2>${esc(L("¿Está bien traducido?", "Is this translation right?", "האם התרגום נכון?"))}</h2>${tarj(e.s)}<p class="cu-igual" ${atrN()}>${esc(e.n)}</p><div class="cu-ops"><button data-o="0">${esc(L("Sí", "Yes", "כן"))}</button><button data-o="1">${esc(L("No", "No", "לא"))}</button></div>`;
    botones(m, "[data-o]", (i, bs) => { const ok = (i === 0) === e.bien; bs[i].classList.add(ok ? "ok" : "no"); resolver(e, ok, sol(e.s)); });
  }
  function pDialogo(e, m) {
    const d = e.d, q = d.q, ops = mezcla(q[1]); let n = 1; e.dice = d.l[0].t; e.auto = 1;
    const linea = (l, i) => `<div class="cu-bur ${i % 2 ? "b" : "a"}"><button data-dl="${i}" ${atrT()}>${esc(verT(l))}</button>${fonH(l)}<small ${atrN()}>${esc(l.n)}</small></div>`;
    m.innerHTML = `<h2>${esc(d.t)}</h2><div class="cu-dia">${linea(d.l[0], 0)}</div>`;
    const at = () => m.querySelectorAll("[data-dl]").forEach((b) => (b.onclick = () => decir(d.l[+b.dataset.dl].t))); at();
    const mas = () => { const c = m.querySelector(".cu-dia"); if (n < d.l.length) { c.insertAdjacentHTML("beforeend", linea(d.l[n], n)); at(); if (C().op.aud) decir(d.l[n].t); n++; c.lastElementChild.scrollIntoView({ block: "end", behavior: "smooth" }); return; }
      const [preg] = q[0]; m.insertAdjacentHTML("beforeend", `<div class="cu-dq"><p ${atrN()}><b>${esc(preg)}</b></p><div class="cu-ops una">${ops.map((o, i) => `<button data-o="${i}" ${atrN()}>${esc(o)}</button>`).join("")}</div></div>`);
      m.querySelector(".cu-dq").scrollIntoView({ block: "end", behavior: "smooth" }); botones(m, "[data-o]", (i, bs) => { const ok = ops[i] === q[1][0]; bs[ops.indexOf(q[1][0])].classList.add("ok"); if (!ok) bs[i].classList.add("no"); e.dice = null; resolver(Object.assign(e, { w: null }), ok, esc(q[1][0])); }); };
    pie(SIG(), true, mas);
  }

  /* ---------- Hablar: el micrófono y las charlas ----------
     La app ya sabe qué se puede contestar: compara lo grabado con esas frases, en el teléfono y sin internet. */
  const puedeHablar = () => !!(window.Oido && window.Oido.hay());
  let oidoYa = false; setTimeout(() => { try { if (puedeHablar() && (todo().he || todo().es)) window.VozPropia.oidoListo().then((s) => { oidoYa = !!s; }).catch(() => {}); } catch (e) { /* nada */ } }, 2500);
  const cargarVozD = () => (VOZ ? Promise.resolve(VOZ) : fetch("data/curso-voz.json").then((z) => { if (!z.ok) throw 0; return z.json(); }).then((z) => (VOZ = z)));
  const sinPar = (t) => String(t).replace(/\(.*?\)/g, "").trim();
  const clavesVoz = (t, p) => { const m = VOZ && VOZ[dir()]; return m && (m[p] || m[sinN(t)] || m[sinPar(t)]) || null; };
  let prep = null; // se baja y arranca una sola vez
  const prepararOido = () => prep || (prep = cargarVozD().then(() => window.VozPropia.prepararOido()).then(() => { oidoYa = true; }).catch((e) => { prep = null; throw e; }));
  // Frases ajenas para comparar: si lo que dijiste se parece más a una de estas, no era la respuesta
  function senuelos(no, n) { const v = new Set(no), m = VOZ[dir()], k = Object.keys(m), r = []; for (let g = 0; r.length < n && g < 60; g++) { const x = uno(k); if (!v.has(x) && m[x].length <= 5) { v.add(x); r.push(m[x]); } } return r; }
  // buenas: [{ s, fij }] → { i: cuál dijiste, ok, bien: palabra por palabra }
  async function juzgar(pcm, buenas) {
    const val = buenas.map((b, i) => { const c = clavesVoz(b.s.t, b.s.p); return [c && (b.fij ? c.slice(0, b.fij) : c), i]; }).filter((x) => x[0]), otros = senuelos(buenas.map((b) => b.s.p), 4);
    if (!val.length) throw new Error("sin claves"); const r = await window.VozPropia.oir(pcm, VOZ.ini[dir()], val.map((x) => x[0]).concat(otros));
    let me = 0; val.forEach((_, k) => { if (r[k].m > r[me].m) me = k; }); const aj = Math.max(...r.slice(val.length).map((x) => x.m)), m = r[me].m;
    return { i: val[me][1], ok: m > -2.7 && m > aj - .25, bien: r[me].w.map((q) => q > -3.4), m };
  }
  // Escrito a mano, para el que no puede hablar
  const juzgarTxt = (txt, buenas) => { const i = buenas.findIndex((b) => { if (!b.fij) return corregirFrase(txt, b.s, "t"); const z = (x) => x.split(/\s+/).slice(0, b.fij).join(" "), q = txt.trim().split(/\s+/); return q.length > b.fij && corregirFrase(q.slice(0, b.fij).join(" "), Object.assign({}, b.s, { t: z(b.s.t), p: z(b.s.p) }), "t"); }); return { i: Math.max(0, i), ok: i >= 0, bien: [] }; };
  const pintaPal = (w, bien) => verT(w).split(/\s+/).map((x, k) => `<span class="${bien && k < bien.length && !bien[k] ? "no" : ""}">${esc(x)}</span>`).join(" ");
  const micSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/></svg>';
  const barraMic = () => `<div class="cu-mic"><button class="cu-mic-b" data-mic aria-label="${esc(L("Hablar", "Speak", "לדבר"))}"><i></i>${micSvg}</button><p class="cu-mic-t" role="status"></p><div class="cu-mic-e" hidden><input class="cu-inp" ${dir() === "he" ? 'lang="he" dir="auto"' : 'lang="es" dir="ltr"'} autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="${esc(dir() === "he" ? L("En hebreo, o como suena: shalom", "In Hebrew, or as it sounds: shalom") : "בספרדית…")}"><button class="btn pri" data-manda>${esc(COMP())}</button></div></div>`;
  // Conecta el botón del micrófono. alSaber(resultado) se llama con lo que se entendió
  function atarMic(m, buenas, alSaber) {
    const b = m.querySelector("[data-mic]"), t = m.querySelector(".cu-mic-t"), n = ses.n, vivo = () => ses && ses.n === n && b.isConnected, di = (x) => { if (vivo()) t.textContent = x; };
    let ocupado = false; di(L("Tocá y hablá", "Tap and speak", "לחצו ודברו"));
    const abrirTxt = (msj) => { m.querySelector(".cu-mic-e").hidden = false; b.hidden = true; di(msj || ""); const z = m.querySelector("[data-escr]"); if (z) z.remove(); };
    b.onclick = async () => {
      if (window.Oido.grabando()) return window.Oido.parar(); if (ocupado) return; ocupado = true; callar(); b.classList.add("prep");
      try {
        if (!prep || !oidoYa) {
          const era = oidoYa; di(L("Preparando el oído…", "Getting ready to listen…", "מתכוננים להקשיב…"));
          const no = era ? () => {} : window.VozPropia.alBajar((d) => { if (d.id === "oido" && d.total) di(L("Preparando el oído (una sola vez)…", "Getting ready (just once)…", "מתכוננים (פעם אחת)…") + " " + window.VozPropia.pct(d) + "%"); });
          try { await prepararOido(); } finally { if (typeof no === "function") no(); }
          if (!era) { ocupado = false; b.classList.remove("prep"); return di(L("¡Listo! Tocá y hablá", "Ready! Tap and speak", "מוכן! לחצו ודברו")); }
        }
        if (!vivo()) return; b.classList.remove("prep"); b.classList.add("graba"); di(L("Te escucho…", "Listening…", "מקשיבים…"));
        const pcm = await window.Oido.grabar({ nivel: (v) => b.style.setProperty("--v", v) }); b.classList.remove("graba"); b.style.setProperty("--v", 0); if (!vivo()) return;
        if (!pcm || pcm.length < 3200) { ocupado = false; return di(L("No escuché nada. Tocá y probá de nuevo", "I didn't hear anything. Tap and try again", "לא נשמע כלום. נסו שוב")); }
        b.classList.add("prep"); di(L("A ver…", "Let's see…", "רגע…")); const r = await juzgar(pcm, buenas); if (!vivo()) return; b.classList.remove("prep"); ocupado = false; di(""); alSaber(r);
      } catch (e) {
        ocupado = false; if (!vivo()) return; b.classList.remove("prep", "graba"); const nom = e && e.name; console.warn("oido", nom, e && e.message);
        if (nom === "NotAllowedError" || nom === "SecurityError") abrirTxt(L("Sin permiso para el micrófono. Dáselo en los ajustes del teléfono, o contestá escribiendo.", "No microphone permission. Allow it in your phone settings, or type your answer.", "אין הרשאה למיקרופון. אפשר לאשר בהגדרות, או לכתוב."));
        else if (nom === "NotFoundError") abrirTxt(L("No encontré un micrófono. Contestá escribiendo.", "No microphone found. Type your answer.", "לא נמצא מיקרופון. אפשר לכתוב."));
        else { console.error("oido", e); di(!navigator.onLine && !oidoYa ? L("La primera vez hace falta internet.", "The first time needs internet.", "בפעם הראשונה צריך אינטרנט.") : L("Algo falló. Tocá y probá de nuevo", "Something went wrong. Tap to retry", "משהו השתבש. נסו שוב")); }
      }
    };
    const i = m.querySelector(".cu-mic-e input"), env = () => { if (i.value.trim()) alSaber(juzgarTxt(i.value, buenas)); }; m.querySelector("[data-manda]").onclick = env; i.onkeydown = (ev) => { if (ev.key === "Enter") { ev.preventDefault(); env(); } }; i.onfocus = () => { setTimeout(alTeclado, 60); setTimeout(alTeclado, 400); }; i.onblur = () => setTimeout(alTeclado, 60);
    if (!puedeHablar()) abrirTxt(""); else if (oidoYa) prepararOido().catch(() => {}); return { abrirTxt, di };
  }
  const NOENT = () => uno([L("No te entendí bien. Escuchala y probá otra vez.", "I didn't quite get that. Listen and try again.", "לא הבנתי. הקשיבו ונסו שוב."), L("Casi. Decilo un poco más despacio.", "Almost. Say it a bit slower.", "כמעט. קצת יותר לאט.")]);
  // «Decilo en voz alta», adentro de las lecciones
  function pHablar(e, m) {
    const w = e.w; let fallos = 0;
    m.innerHTML = `<h2>${esc(L("Decilo en voz alta", "Say it out loud", "אמרו בקול"))}</h2>${tarj(w)}<p class="cu-igual ch" ${atrN()}>${esc(w.n)}</p>${barraMic()}<button class="cu-txt" data-nomic>${esc(L("Ahora no puedo hablar", "I can't speak now", "אי אפשר לדבר עכשיו"))}</button>`;
    pie(COMP(), false); cargarVozD().then(() => { if (!ses || ses.cola[ses.n] !== e) return;
      const ctl = atarMic(m, [{ s: w, fij: 0 }], (r) => { if (r.ok) return resolver(e, true, sol(w)); if (++fallos >= 3) return resolver(e, false, sol(w)); son("no"); ctl.di(NOENT()); decir(w.t, fallos > 1); });
    }).catch(() => avanzar());
    m.querySelector("[data-nomic]").onclick = () => { if (window.Oido) window.Oido.cancelar(); cambiar((c) => { c.op.mic = false; }); ses.cola = ses.cola.filter((x, j) => j < ses.n || x.k !== "ha"); ses.total = Math.max(1, ses.cola.length); J().aviso(L("Listo, sin ejercicios de hablar. Se prenden de nuevo en Ajustes del curso.", "Speaking exercises are off. Turn them on in the course settings.", "תרגילי הדיבור כבויים.")); if (ses.n >= ses.cola.length) return avanzar(); mostrar(); };
  }
  const burb = (h, k) => `<div class="cu-bur ${h[1] ? "b" : "a"}"><button data-dl="${k}" ${atrT()}>${pintaPal(h[0], h[2])}</button>${fonH(h[0])}<small ${atrN()}>${esc(h[0].n)}</small></div>`;
  // Una vuelta de charla: la app dice algo, vos contestás hablando, y ella te responde según lo que dijiste
  function pCharla(e, m) {
    const p = e.p, H = (ses.hist = ses.hist || []); let fallos = 0, listo = false; if (!e.puso) { H.push([p.a, 0]); e.puso = 1; }
    const dia = () => H.map(burb).join(""), abajo = () => m.scrollTo({ top: m.scrollHeight, behavior: "smooth" }), sigo = () => ses && ses.cola[ses.n] === e;
    m.innerHTML = `<div class="cu-dia ch">${dia()}</div><div class="cu-toca"><h3>${esc(L("Te toca", "Your turn", "תורכם"))}</h3><p ${atrN()}>${esc(p.q)}</p><ul>${p.r.map((x, k) => `<li><button data-op="${k}"><span ${atrN()}>${esc(x.s.n)}</span><b ${atrT()} hidden>${esc(verT(x.s))}</b><i class="cu-fon" hidden>${esc(fon(x.s) || "")}</i></button></li>`).join("")}</ul><small class="cu-toca-t">${esc(p.r.length > 1 ? L("Elegí una y decila. Tocala si necesitás ver cómo se dice.", "Pick one and say it. Tap it to see how.", "בחרו אחת ואמרו אותה. לחצו כדי לראות איך אומרים.") : L("Tocala si necesitás ver cómo se dice.", "Tap it to see how to say it.", "לחצו כדי לראות איך אומרים."))}</small></div>${barraMic()}${puedeHablar() ? `<button class="cu-txt" data-escr>${esc(L("Prefiero escribir", "I'd rather type", "עדיף לכתוב"))}</button>` : ""}`;
    const at = () => m.querySelectorAll("[data-dl]").forEach((d) => (d.onclick = () => decir(H[+d.dataset.dl][0].t))); at(); setTimeout(() => { if (sigo()) abajo(); }, 80);
    const verOp = (k, habla) => { const b = m.querySelector(`[data-op="${k}"]`); if (!b) return; b.classList.add("abierta"); b.querySelector("b").hidden = false; if (C().op.fon) b.querySelector("i").hidden = false; if (habla) decir(p.r[k].s.t, fallos > 1); };
    m.querySelectorAll("[data-op]").forEach((b) => (b.onclick = () => { if (!window.Oido || !window.Oido.grabando()) verOp(+b.dataset.op, true); }));
    if (C().op.aud) setTimeout(() => { if (sigo() && !listo) decir(p.a.t); }, 320); pie(SIG(), false);
    const cerrar = (x, bien, ok) => {
      listo = true; H.push([x.s, 1, bien]); m.querySelectorAll(".cu-toca, .cu-mic, .cu-txt").forEach((z) => z.remove()); if (x.re) H.push([x.re, 0]);
      m.querySelector(".cu-dia").innerHTML = dia(); at(); son(ok ? "ok" : "par"); ok ? ses.bien++ : ses.mal++; ses.hechos++; barraP(); if (x.re && C().op.aud) setTimeout(() => { if (sigo()) decir(x.re.t); }, 350);
      if (!ok || !bien.every(Boolean)) (ses.flojas = ses.flojas || []).push(x.s); pie(SIG(), true, avanzar); setTimeout(() => { if (sigo()) abajo(); }, 60);
    };
    cargarVozD().catch(() => {}).then(() => { if (!sigo()) return;
      const ctl = atarMic(m, p.r, (r) => {
        if (listo) return; if (r.ok) return cerrar(p.r[r.i], r.bien, true); fallos++; son("no"); ctl.di(NOENT()); verOp(r.i, true);
        if (fallos > 1 && !m.querySelector("[data-pasa]")) { m.insertAdjacentHTML("beforeend", `<button class="cu-txt" data-pasa>${esc(L("Seguir igual", "Continue anyway", "להמשיך בכל זאת"))}</button>`); m.querySelector("[data-pasa]").onclick = () => { if (window.Oido) window.Oido.cancelar(); cerrar(p.r[r.i], [], false); }; abajo(); }
      });
      const z = m.querySelector("[data-escr]"); if (z) z.onclick = () => { window.Oido.cancelar(); ctl.abrirTxt(""); z.remove(); abajo(); };
    });
  }
  const armarCharla = (h) => h.p.map((p) => ({ k: "ch", p, w: null }));
  const estCh = (c, h) => (c.ch || {})[h.id] || 0;
  const filaCh = (c, h, ab) => `<a class="cu-ch${ab ? "" : " cerr"}" ${ab ? `href="#/hebreo/c-${h.id}"` : 'aria-disabled="true"'}><span class="cu-ch-i">${micSvg}</span><span><small>${esc(L("Charla con la app", "Talk with the app", "שיחה עם האפליקציה"))}</small><b>${esc(h.tit)}</b></span><em class="cu-ch-e" aria-label="${estCh(c, h)}/3">${[1, 2, 3].map((k) => `<i class="${estCh(c, h) >= k ? "si" : ""}">★</i>`).join("")}</em></a>`;
  function pantallaCharlas() {
    const { pintar, barra } = J(), c = C(); barra({ titulo: L("Charlas", "Conversations", "שיחות"), atras: "#/hebreo" });
    pintar(`<div class="cu"><p class="hb-intro">${esc(L("La app te habla y vos le contestás en voz alta. Te escucha en el mismo teléfono: tu voz no sale de acá.", "The app speaks and you answer out loud. It listens on your phone: your voice never leaves it.", "האפליקציה מדברת ואתם עונים בקול. ההקשבה נעשית בטלפון עצמו, והקול לא יוצא ממנו."))}</p>${NIV().map((n) => { const l = CH.filter((h) => h.n === n[0]).sort((a, b) => (a.id[0] === b.id[0] ? 0 : a.id[0] === "c" ? -1 : 1)); return l.length ? `<h3 class="cu-ch-n">${esc(n[1])} <small dir="ltr">${l.filter((h) => estCh(c, h)).length}/${l.length}</small></h3>${l.map((h) => filaCh(c, h, true)).join("")}` : ""; }).join("")}</div>`);
  }

  /* ---------- Final de la lección ---------- */
  function sumar(c, xp) {
    if (c.hoy.d !== dia()) c.hoy = { d: dia(), xp: 0 }; const antes = c.hoy.xp; c.hoy.xp += xp; c.xp += xp; c.dias = Object.assign({}, c.dias, { [dia()]: c.hoy.xp }); Object.keys(c.dias).sort((a, b) => nDia(a) - nDia(b)).slice(0, -14).forEach((k) => delete c.dias[k]);
    let nueva = false; if (c.ult !== dia()) { c.racha = c.ult === ayer() ? c.racha + 1 : 1; c.ult = dia(); nueva = true; } c.rm = Math.max(c.rm, c.racha); return { nueva, meta: antes < c.meta && c.hoy.xp >= c.meta };
  }
  function terminar() {
    const z = ses, pr = Object.values(z.prim), pct = pr.length ? Math.round(pr.filter(Boolean).length / pr.length * 100) : 100, min = Math.max(1, Math.round((Date.now() - z.t0) / 60000)); callar();
    if (z.tipo === "pru") {
      const v = z.niv || {}, n = (v.A || 0) < 3 ? "A" : (v.B || 0) < 3 ? "B" : "C"; cambiar((c) => { c.niv = n; if (n === "A" && dir() === "he" && (v.A || 0) >= 1) c.ab.saludos = 1; }); vista = n;
      return fin("est", L("Listo, ya sé por dónde empezás", "Now we know where you start", "מצאנו את הרמה שלך"), `<p class="cu-exp">${esc(L("Tu nivel:", "Your level:", "הרמה שלך:"))} <b>${esc(NIV().find((x) => x[0] === n)[1])}</b>. ${esc(L("Lo podés cambiar cuando quieras.", "You can change it any time.", "אפשר לשנות מתי שרוצים."))}</p>`, []);
    }
    if (z.tipo === "cha") {
      const nu = z.bien >= z.total ? 3 : z.bien * 2 >= z.total ? 2 : 1, fl = [...new Map((z.flojas || []).map((w) => [w.t, w])).values()]; cambiar((c) => { sumar(c, 15); c.lec++; c.ch = Object.assign({}, c.ch); c.ch[z.ch.id] = Math.max(nu, c.ch[z.ch.id] || 0); }); son("fin");
      fin("fra", L("¡Buena charla!", "Good talk!", "שיחה יפה!"), fl.length ? `<p class="cu-exp">${esc(L("Para practicar un poco más:", "To practice a bit more:", "כדאי לתרגל עוד:"))}</p><ul class="cu-flo">${fl.map((w) => `<li><button data-dice="${esc(w.t)}" ${atrT()}>${esc(verT(w))}</button><span ${atrN()}>${esc(w.n)}</span></li>`).join("")}</ul>` : `<p class="cu-exp">${esc(L("Se te entendió todo.", "Everything you said was clear.", "הכול היה ברור."))}</p>`, [["+15", L("puntos", "points", "נקודות")], [`${z.bien}/${z.total}`, L("respuestas", "answers", "תשובות")], [min + (lg() === "he" ? " דק׳" : " min"), L("hablando", "talking", "של שיחה")]], fl.length ? () => empezar({ clave: z.clave, tipo: "cha", tit: z.tit, ch: z.ch, ejs: armarCharla(z.ch) }) : null); atarDice(ses.el); return;
    }
    const exa = z.tipo === "exa" || z.tipo === "sal", paso = !exa || pct >= 80; let inf = {};
    const xp = paso ? (exa ? 20 : 10) + (pct === 100 ? 5 : 0) + Math.min(5, Math.floor(z.segM / 4)) : 3;
    cambiar((c) => {
      const base = C(); inf = sumar(c, xp); c.lec++; if (pct === 100) c.perf++;
      if (paso && z.tipo === "sal") c.ab[z.u.id] = 1;
      if (paso && (z.tipo === "lec" || z.tipo === "exa")) { const h = c.h[z.u.id] || (c.h[z.u.id] = Array(NLEC).fill(0)); h[z.i] = Math.min(3, (h[z.i] || 0) + 1); }
      inf.uni = paso && z.tipo === "exa" && est(base, z.u, NLEC - 1) === 0;
    });
    son(paso ? "fin" : "no"); const c = C();
    fin(paso ? (inf.uni || z.tipo === "sal" ? "cor" : "est") : "rep", !paso ? L("Casi. Una vuelta más y sale", "Almost. One more try", "כמעט. עוד ניסיון אחד") : inf.uni ? L("¡Unidad completa!", "Unit complete!", "היחידה הושלמה!") : z.tipo === "sal" ? L("¡Pasaste! Quedó abierta esta unidad", "You passed! This unit is open", "עברתם! היחידה פתוחה") : pct === 100 ? L("¡Lección perfecta!", "Perfect lesson!", "שיעור מושלם!") : L("¡Lección terminada!", "Lesson complete!", "השיעור הושלם!"),
      `${!paso ? `<p class="cu-exp">${esc(L("Para pasar hace falta un 80 % de aciertos.", "You need 80% to pass.", "כדי לעבור צריך 80%."))}</p>` : ""}${inf.nueva ? `<p class="cu-rach">${ic("fue")} ${esc(c.racha === 1 ? L("Empezó tu racha", "Your streak has started", "הרצף התחיל") : L(`${c.racha} días seguidos`, `${c.racha} days in a row`, `${c.racha} ימים ברצף`))}</p>` : ""}${inf.meta ? `<p class="cu-rach m">${ic("ok")} ${esc(L("Cumpliste la meta de hoy", "Daily goal reached", "היעד היומי הושג"))}</p>` : ""}`,
      [["+" + xp, L("puntos", "points", "נקודות")], [pct + "%", L("aciertos", "accuracy", "דיוק")], [min + (lg() === "he" ? " דק׳" : " min"), L("de estudio", "of study", "דקות לימוד")]], paso ? null : () => { const x = z; empezar(Object.assign({}, x, { ejs: x.tipo === "sal" ? armarSalto(x.u) : armarLeccion(x.u, x.i) })); });
  }
  function fin(icono, tit, html, nums, otra) {
    const m = $("main"), f = $("footer"); $("header").style.visibility = "hidden"; f.className = ""; const r = f.querySelector(".cu-res"); if (r) r.remove(); $(".cu-barra i").style.width = "100%"; m.classList.remove("entra"); void m.offsetWidth; m.classList.add("entra");
    m.innerHTML = `<div class="cu-fin"><div class="cu-med">${ic(icono)}${Array.from({ length: 14 }, (_, i) => `<i style="--a:${i * 25.7}deg;--d:${(i % 5) * .05}s"></i>`).join("")}</div><h1>${esc(tit)}</h1>${html}<div class="cu-nums">${nums.map((n) => `<div><b dir="ltr">${esc(n[0])}</b><small>${esc(n[1])}</small></div>`).join("")}</div></div>`;
    ses.fin = true; if (otra) { pie(L("Probar de nuevo", "Try again", "לנסות שוב"), true, otra); m.insertAdjacentHTML("beforeend", `<button class="cu-txt" data-v>${esc(L("Volver al camino", "Back to the path", "חזרה למסלול"))}</button>`); m.querySelector("[data-v]").onclick = irCurso; } else pie(SIG(), true, irCurso);
  }
  // Para saltar una unidad se rinde un repaso de las anteriores del nivel
  function armarSalto(u) { const l = deNivel(u.n), ant = l.slice(0, l.indexOf(u)).slice(-6), r = []; mezcla(ant).slice(0, 6).forEach((x) => { const e = mezcla(armarLeccion(x, NLEC - 1)).filter((y) => y.k !== "par"); r.push(...e.slice(0, Math.ceil(12 / Math.min(6, ant.length)))); }); return mezcla(r).slice(0, 12); }

  /* ---------- Bienvenida, camino y hojas ---------- */
  let vista = "", saltado = "";
  function bienvenida() {
    const { pintar, barra } = J(), he = dir() === "he"; barra({ titulo: L("Aprender hebreo", "Learn Hebrew", "לימוד ספרדית"), atras: "#/explorar" });
    let niv = "", lee = null;
    const op = (d, t, s, x) => `<button class="cu-op" data-${d}>${x[1] ? `<b class="cu-op-num" dir="ltr">${x[1]}</b>` : `<img class="cu-op-med" src="assets/ui/niv-${x[0]}.webp" alt="" width="192" height="192">`}<span><b>${esc(t)}</b><small>${esc(s)}</small></span></button>`;
    const paso = (k) => {
      const v = NIV(), G = (he ? ["alef", "abierto", "corona", "rollo"] : ["enie", "abierto", "corona", "pluma"]).map((k) => [k]);
      const cab = (t, s) => `<div class="cu-bien"><img src="assets/ui/${window.Extras.imgHebreo()}.webp" alt="" width="353" height="360"><h1>${esc(t)}</h1><p>${esc(s)}</p>`;
      if (k === 1) {
        pintar(cab(he ? L("¿Cuánto hebreo sabés?", "How much Hebrew do you know?") : "מה רמת הספרדית שלכם?", L("Así arrancás desde el lugar justo. Después lo podés cambiar.", "So you start in the right place. You can change it later.", "נתחיל בדיוק מהמקום המתאים. אפשר לשנות בכל רגע.")) + `<div class="cu-lista">${v.map((n, i) => op(`niv="${n[0]}"`, n[1], n[2], G[i])).join("")}</div><button class="cu-txt" data-prueba>${esc(L("No sé, tomame una prueba corta", "Not sure, give me a short test", "לא בטוחים? מבחן רמה קצר"))} ›</button></div>`);
        document.querySelectorAll("[data-niv]").forEach((b) => (b.onclick = () => { niv = b.dataset.niv; paso(niv === "A" && he ? 2 : 3); })); document.querySelector("[data-prueba]").onclick = () => { location.hash = "#/hebreo/prueba"; };
      } else if (k === 2) {
        pintar(cab(L("¿Sabés leer las letras?", "Can you read the letters?"), L("Si ya leés, salteamos el abecedario.", "If you already read, we skip the alphabet.")) + `<div class="cu-lista">${op('lee="0"', L("No, quiero empezar por ahí", "No, start me there"), L("Letras, puntitos y tus primeras palabras", "Letters, vowels and your first words"), G[0])}${op('lee="1"', L("Sí, ya leo", "Yes, I can read"), L("Vamos directo a hablar", "Straight to speaking"), G[1])}</div></div>`);
        document.querySelectorAll("[data-lee]").forEach((b) => (b.onclick = () => { lee = b.dataset.lee === "1"; paso(3); }));
      } else {
        pintar(cab(L("¿Cuánto querés estudiar por día?", "How much do you want to study a day?", "כמה זמן ביום תרצו ללמוד?"), L("Un ratito todos los días rinde más que mucho una vez.", "A little every day beats a lot once.", "עדיף קצת בכל יום מהרבה בבת אחת.")) + `<div class="cu-lista">${[[20, "5", L("Tranqui", "Easy", "בנחת")], [40, "10", L("Constante", "Steady", "קבוע")], [60, "15", L("En serio", "Serious", "ברצינות")], [100, "25", L("A full", "All in", "בכל הכוח")]].map((x) => op(`meta="${x[0]}"`, x[2], L(`Unos ${x[1]} minutos por día`, `About ${x[1]} minutes a day`, `כ־${x[1]} דקות ביום`), ["", x[1]])).join("")}</div></div>`);
        document.querySelectorAll("[data-meta]").forEach((b) => (b.onclick = () => { cambiar((c) => { c.niv = niv; c.meta = +b.dataset.meta; if (lee) c.ab.saludos = 1; if (niv !== "A") c.op.fon = niv !== "C"; }); vista = niv; camino(); scrollTo(0, 0); }));
      }
      scrollTo(0, 0);
    };
    paso(1);
  }
  const NOMI = ["lib", "lib", "lib", "fra", "oir", "rep", "cor"], NOMI_L = ["ltr", "ltr", "ltr", "lib", "oir", "rep", "cor"], X_ZIG = [0, 46, 70, 46, 0, -46, 0];
  const nomLec = (u, i) => (u.let != null ? [L("Letras nuevas", "New letters"), L("Más letras", "More letters"), L("Sílabas", "Syllables"), L("Primeras palabras", "First words"), L("Leer y escuchar", "Read and listen"), L("Repaso", "Review"), L("Examen", "Exam")] : [L("Palabras 1", "Words 1", "מילים א׳"), L("Palabras 2", "Words 2", "מילים ב׳"), L("Palabras 3", "Words 3", "מילים ג׳"), L("Frases", "Sentences", "משפטים"), u.d ? L("Conversación", "Conversation", "שיחה") : L("Más frases", "More sentences", "עוד משפטים"), L("Repaso", "Review", "חזרה"), L("Examen", "Exam", "מבחן")])[i];
  const he0 = () => dir() === "he";
  // La línea que une las lecciones: dorada hasta donde llegaste, punteada lo que falta
  function trazar() {
    document.querySelectorAll(".cu-cam").forEach((cam) => {
      const ns = [...cam.querySelectorAll(".cu-nodo")], w = cam.clientWidth, h = cam.clientHeight; if (!w || !ns.length) return;
      const P = ns.map((n) => { const z = n.querySelector(".cu-circ"); return [w / 2 + parseFloat(n.style.getPropertyValue("--x")), n.offsetTop + z.offsetTop + z.offsetHeight / 2]; });
      const via = (q) => q.map((a, i) => (i ? `C${q[i - 1][0]} ${(q[i - 1][1] + a[1]) / 2} ${a[0]} ${(q[i - 1][1] + a[1]) / 2} ${a[0]} ${a[1]}` : `M${a[0]} ${a[1]}`)).join("");
      const k = ns.filter((n) => n.classList.contains("hecho")).length; let v = cam.querySelector("svg.cu-via"); if (!v) { cam.insertAdjacentHTML("afterbegin", '<svg class="cu-via" aria-hidden="true"><path class="a"/><path class="b"/></svg>'); v = cam.querySelector("svg.cu-via"); }
      v.setAttribute("viewBox", `0 0 ${w} ${h}`); v.querySelector(".a").setAttribute("d", via(P)); v.querySelector(".b").setAttribute("d", k ? via(P.slice(0, Math.min(P.length, k + 1))) : "");
    });
  }
  addEventListener("resize", () => { if (document.querySelector(".cu-cam")) trazar(); });
  function camino() {
    const { pintar, barra } = J(), c = C(), v = NIV(); if (!v.some((x) => x[0] === vista)) vista = c.niv; const us = deNivel(vista), act = actual(c, vista), ven = vencidas(c).length, hoy = xpHoy(c), r = rachaViva(c), p = Math.min(1, hoy / c.meta);
    barra({ titulo: L("Aprender hebreo", "Learn Hebrew", "לימוד ספרדית"), atras: "#/explorar" });
    const nodo = (u, i, ab) => { const e = est(c, u, i), li = ab && libre(c, u, i), es = act && act.u === u && act.i === i; return `<a class="cu-nodo${e ? " hecho" : ""}${es ? " act" : ""}${li ? "" : " cerr"}" style="--x:${(lg() === "he" ? -1 : 1) * X_ZIG[i]}px" ${li ? `href="#/hebreo/x-${u.id}-${i}"` : 'aria-disabled="true"'} data-nodo aria-label="${esc(nomLec(u, i) + (e ? ", " + e + "/3" : ""))}">${es ? `<span class="cu-glob">${esc(L("Empezar", "Start", "להתחיל"))}</span>` : ""}<span class="cu-circ">${ic(li ? (u.let != null ? NOMI_L : NOMI)[i] : "can")}${e ? `<span class="cu-tic">${ic("ok")}</span>` : ""}</span><small>${esc(nomLec(u, i))}</small><span class="cu-est">${[1, 2, 3].map((k) => `<i class="${e >= k ? "si" : ""}"></i>`).join("")}</span></a>`; };
    const imgs = he0() ? ["alef", "abierto", "corona", "rollo"] : ["enie", "abierto", "corona", "pluma"], num = (z, n) => String(n).length > z ? " ch" : "";
    pintar(`<div class="cu niv-${vista}"><div class="cu-cab"><button class="cu-dato fue${r ? " si" : ""}" data-prog>${ic("fue")}<span><b>${r}</b><small>${esc(r === 1 ? L("día", "day", "יום") : L("días", "days", "ימים"))}</small></span></button><button class="cu-dato" data-prog>${ic("est")}<span><b class="${num(4, c.xp)}">${c.xp}</b><small>${esc(L("puntos", "points", "נקודות"))}</small></span></button><button class="cu-dato meta" data-prog><span class="cu-anillo" style="--p:${p}">${p >= 1 ? ic("ok") : ""}</span><span><b dir="ltr">${Math.min(hoy, 999)}/${c.meta}</b><small>${esc(L("hoy", "today", "היום"))}</small></span></button></div>
      <div class="cu-nivs" role="group">${v.map((x, i) => `<button data-nv="${x[0]}" aria-pressed="${x[0] === vista}"><img src="assets/ui/niv-${imgs[i]}.webp" alt="" width="192" height="192"><span>${esc(x[1])}</span></button>`).join("")}</div>
      <div class="cu-acc"><a href="#/hebreo/repaso" class="${ven ? "hay" : ""}">${ic("rep")}<span>${esc(L("Repasar", "Review", "חזרה"))}</span>${ven ? `<em>${ven > 99 ? "99+" : ven}</em>` : ""}</a><a href="#/hebreo/palabras">${ic("lib")}<span>${esc(L("Palabras", "Words", "המילים שלי"))}</span></a>${dir() === "he" ? `<a href="#/hebreo/letras"><b lang="he" class="cu-alef">א</b><span>${esc(L("Letras", "Letters"))}</span></a>` : ""}<button data-aju>${ic("aju")}<span>${esc(L("Ajustes", "Settings", "הגדרות"))}</span></button></div>
      ${CH.length ? `<a class="cu-ch-gran" href="#/hebreo/charlas"><span class="cu-ch-i">${micSvg}</span><span><b>${esc(L("Charlas habladas", "Spoken conversations", "שיחות בקול"))}</b><small>${esc(L("La app te pregunta y vos contestás hablando", "The app asks and you answer out loud", "האפליקציה שואלת ואתם עונים בקול"))}</small></span><em dir="ltr">${CH.filter((h) => estCh(c, h)).length}/${CH.length}</em></a>` : ""}
      ${us.map((u, k) => { const ab = abierta(c, u), n = (c.h[u.id] || []).filter(Boolean).length; return `<section class="cu-uni${ab ? "" : " cerr"}" id="cu-${u.id}"><header><div><small>${esc(L("Unidad", "Unit", "יחידה"))} ${k + 1}${n ? ` · ${n}/${NLEC}` : ""}</small><h2>${esc(u.tit)}</h2><p><bdi>${esc(u.sub)}</bdi></p>${ab ? `<span class="cu-pro"><i style="width:${Math.round(n / NLEC * 100)}%"></i></span>` : ""}</div><button data-guia="${u.id}">${ic("lib")}<span>${esc(L("Guía", "Guide", "מדריך"))}</span></button></header>${ab ? "" : `<button class="cu-salto" data-salto="${u.id}">${esc(L("Rendir para saltar hasta acá", "Test out to jump here", "מבחן קצר כדי לדלג לכאן"))}</button>`}<div class="cu-cam">${Array.from({ length: NLEC }, (_, i) => nodo(u, i, ab)).join("")}</div>${CH.filter((h) => h.u === u.id).map((h) => filaCh(c, h, ab)).join("")}</section>`; }).join("")}
      ${act ? "" : `<p class="cu-exp cu-finniv">${esc(L("¡Terminaste este nivel! Seguí con el próximo o repetí lecciones para juntar las tres estrellas.", "You finished this level! Go on to the next or repeat lessons for all three stars.", "סיימתם את הרמה! אפשר להמשיך לבאה."))}</p>`}</div>`);
    document.querySelectorAll("[data-nv]").forEach((b) => (b.onclick = () => { vista = b.dataset.nv; const y = scrollY; camino(); scrollTo(0, y); const z = document.querySelector(".cu"); if (z) z.classList.add("cambia"); }));
    document.querySelectorAll("[data-guia]").forEach((b) => (b.onclick = () => hojaGuia(porId(b.dataset.guia)))); document.querySelectorAll("[data-salto]").forEach((b) => (b.onclick = () => { location.hash = "#/hebreo/s-" + b.dataset.salto; }));
    document.querySelectorAll("[data-prog]").forEach((b) => (b.onclick = hojaProgreso)); document.querySelector("[data-aju]").onclick = hojaAjustes;
    document.querySelectorAll(".cu-nodo.cerr").forEach((b) => (b.onclick = (e) => { e.preventDefault(); J().aviso(L("Se abre cuando terminás la anterior.", "Finish the previous one to unlock it.", "נפתח כשמסיימים את השיעור הקודם.")); }));
    trazar(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(trazar);
    const k = vista + (act ? act.u.id + act.i : ""); if (act && saltado !== k && (us.indexOf(act.u) || act.i > 1)) { saltado = k; setTimeout(() => { const n = document.querySelector(".cu-nodo.act"); if (n && !ses) n.scrollIntoView({ block: "center", behavior: "smooth" }); }, 420); }
  }
  const filaPal = (w, c) => { const n = c && c.p[w.k] ? c.p[w.k][0] : 0; return `<li><button data-dice="${esc(w.t)}" ${atrT()}>${esc(verT(w))}</button><i>${esc(fon(w))}</i><span ${atrN()}>${esc(w.n)}</span>${c ? `<em class="cu-fza" style="--f:${n / 6}"></em>` : ""}</li>`; };
  const atarDice = (r) => r.querySelectorAll("[data-dice]").forEach((b) => (b.onclick = () => decir(b.dataset.dice)));
  function hojaGuia(u) {
    J().abrirHoja(`<div class="cu-guia niv-${u.n}"><h2>${esc(u.tit)}</h2>${u.g.length ? `<div class="cu-tips">${u.g.map((g) => `<p>${esc(g)}</p>`).join("")}</div>` : ""}${u.let ? `<div class="cu-tips"><p>${esc(L("Letras de esta unidad:", "Letters in this unit:"))} ${u.let.split("").map((c) => `<b lang="he">${c}</b> ${esc(letra(c)[1])}`).join(", ")}.</p></div>` : ""}<h3>${esc(L("Palabras", "Words", "מילים"))}</h3><ul class="cu-pals">${u.w.map((w) => filaPal(w)).join("")}</ul>${u.s.length ? `<h3>${esc(L("Frases", "Sentences", "משפטים"))}</h3><ul class="cu-frs">${u.s.map((s) => `<li><button data-dice="${esc(s.t)}" ${atrT()}>${esc(verT(s))}</button><span ${atrN()}>${esc(s.n)}</span></li>`).join("")}</ul>` : ""}</div>`, () => atarDice(document.getElementById("hoja")));
  }
  function hojaProgreso() {
    const c = C(), s = sabidas(c), fir = s.filter((w) => c.p[w.k][0] >= 4).length, uc = U.filter((u) => completa(c, u)).length, tot = U.length * NLEC, hec = U.reduce((a, u) => a + (c.h[u.id] || []).filter(Boolean).length, 0);
    const LG = [[c.lec, 1, "lib", L("Primera lección", "First lesson", "השיעור הראשון")], [c.rm, 3, "fue", L("3 días seguidos", "3 days in a row", "3 ימים ברצף")], [c.rm, 7, "fue", L("Una semana entera", "A whole week", "שבוע שלם")], [c.rm, 30, "fue", L("Un mes sin aflojar", "A month straight", "חודש שלם")], [s.length, 50, "fra", L("50 palabras", "50 words", "50 מילים")], [s.length, 200, "fra", L("200 palabras", "200 words", "200 מילים")], [c.perf, 5, "ok", L("5 lecciones perfectas", "5 perfect lessons", "5 שיעורים מושלמים")], [uc, 1, "cor", L("Primera unidad", "First unit", "היחידה הראשונה")], [uc, 10, "cor", L("10 unidades", "10 units", "10 יחידות")], [c.xp, 1000, "est", L("1000 puntos", "1000 points", "1000 נקודות")], [c.lec, 50, "lib", L("50 lecciones", "50 lessons", "50 שיעורים")], [c.xp, 5000, "est", L("5000 puntos", "5000 points", "5000 נקודות")]];
    const v = NIV(), ni = Math.max(0, v.findIndex((x) => x[0] === c.niv)), img = (he0() ? ["alef", "abierto", "corona", "rollo"] : ["enie", "abierto", "corona", "pluma"])[ni], hoy = xpHoy(c), p = Math.min(1, hoy / c.meta), gan = LG.filter((l) => l[0] >= l[1]).length;
    const sem = Array.from({ length: 7 }, (_, i) => { const f = new Date(); f.setDate(f.getDate() - 6 + i); return { n: i === 6 ? hoy : ((c.dias || {})[dia(f)] || 0), t: f.toLocaleDateString(lg() === "he" ? "he-IL" : lg(), { weekday: "narrow" }), h: i === 6 }; }), mx = Math.max(c.meta, ...sem.map((x) => x.n));
    J().abrirHoja(`<div class="cu-guia cu-pg"><h2>${esc(L("Mi progreso", "My progress", "ההתקדמות שלי"))}</h2>
      <div class="cu-hero"><div class="cu-aro" style="--p:${p}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle class="v" cx="60" cy="60" r="54" pathLength="1"/></svg><img src="assets/ui/niv-${img}.webp" alt="" width="192" height="192"></div>
        <div><small>${esc(L("Tu nivel", "Your level", "הרמה שלכם"))}</small><b>${esc(v[ni][1])}</b><p>${esc(p >= 1 ? L("Meta de hoy cumplida", "Daily goal reached", "היעד היומי הושג") : L(`Te faltan ${c.meta - hoy} puntos hoy`, `${c.meta - hoy} points to go today`, `עוד ${c.meta - hoy} נקודות להיום`))}</p></div></div>
      <div class="cu-sem">${sem.map((x, i) => `<span class="${x.h ? "h" : ""}${x.n >= c.meta ? " si" : ""}"><i style="--h:${x.n ? Math.max(.1, x.n / mx) : 0};--k:${i}"></i><small>${esc(x.t)}</small></span>`).join("")}</div>
      <div class="cu-tab">${[["fue", rachaViva(c), L("días seguidos", "day streak", "ימים ברצף")], ["est", c.xp, L("puntos", "points", "נקודות")], ["lib", hec, L("de " + tot + " lecciones", "of " + tot + " lessons", "מתוך " + tot + " שיעורים")], ["fra", s.length, L("palabras vistas", "words seen", "מילים")], ["ok", fir, L("bien sabidas", "well known", "ידועות היטב")], ["cor", c.rm, L("mejor racha", "best streak", "הרצף הארוך")]].map((n) => `<div>${ic(n[0])}<b dir="ltr" data-sube="${n[1]}">${n[1]}</b><small>${esc(n[2])}</small></div>`).join("")}</div>
      <h3>${esc(L("Logros", "Achievements", "הישגים"))}<em dir="ltr">${gan}/${LG.length}</em></h3><div class="cu-logros">${LG.map((l, i) => { const q = Math.min(1, l[0] / l[1]); return `<div class="${q >= 1 ? "si" : ""}" style="--p:${q};--k:${i}"><span>${ic(l[2])}</span><b>${esc(l[3])}</b><small dir="ltr">${q >= 1 ? "" : Math.min(l[0], l[1]) + "/" + l[1]}</small></div>`; }).join("")}</div></div>`, () => {
      if (quieto()) return; document.querySelectorAll("#hoja [data-sube]").forEach((b) => { const n = +b.dataset.sube; if (n < 2) return; const t0 = performance.now(), pas = (t) => { const k = Math.min(1, (t - t0) / 750); b.textContent = Math.round(n * (1 - (1 - k) ** 3)); if (k < 1 && b.isConnected) requestAnimationFrame(pas); }; requestAnimationFrame(pas); });
    });
  }
  function hojaAjustes() {
    const c = C(), he = he0(), v = NIV(), ni = Math.max(0, v.findIndex((x) => x[0] === c.niv)), img = (he ? ["alef", "abierto", "corona", "rollo"] : ["enie", "abierto", "corona", "pluma"])[ni];
    const sw = (k, i, t, s) => `<label class="cu-sw"><em>${i}</em><span><b>${esc(t)}</b><small>${esc(s)}</small></span><input type="checkbox" data-op="${k}" ${c.op[k] ? "checked" : ""}></label>`, let_ = (x) => `<b lang="he">${x}</b>`;
    J().abrirHoja(`<div class="cu-guia cu-ajs"><h2>${esc(L("Ajustes del curso", "Course settings", "הגדרות הקורס"))}</h2><h3>${esc(L("Meta de cada día", "Daily goal", "יעד יומי"))}</h3><div class="cu-metas">${[[20, 5], [40, 10], [60, 15], [100, 25]].map((x) => `<button data-mt="${x[0]}" aria-pressed="${c.meta === x[0]}"><b dir="ltr">${x[1]}</b><small>${lg() === "he" ? "דקות" : "min"}</small></button>`).join("")}</div>
      <h3>${esc(L("En las lecciones", "In lessons", "בשיעורים"))}</h3><div class="cu-grupo">
      ${sw("fon", ic("fra"), L("Ver cómo se pronuncia", "Show pronunciation", "הצגת ההגייה"), he ? L("El hebreo escrito con nuestras letras", "Hebrew in Latin letters") : "ספרדית באותיות עבריות")}${he ? sw("nik", let_("אָ"), L("Ver los puntitos", "Show vowels"), L("Sacalos para leer como en la calle", "Hide them to read like in the street")) : ""}${sw("esc", ic("lap"), L("Ejercicios de escribir", "Typing exercises", "תרגילי כתיבה"), L("Perdona los errores de tipeo", "Typos are forgiven", "שגיאות הקלדה לא נחשבות"))}${puedeHablar() ? sw("mic", micSvg, L("Ejercicios de hablar", "Speaking exercises", "תרגילי דיבור"), L("Decís la palabra y la app te corrige", "Say the word and the app checks it", "אומרים את המילה והאפליקציה בודקת")) : ""}${sw("aud", ic("oir"), L("Ejercicios de audio", "Audio exercises", "תרגילי שמע"), hayVoz() ? L("Escuchás y contestás", "Listen and answer", "מקשיבים ועונים") : L("Tu teléfono no tiene voz para este idioma", "Your phone has no voice for this language", "אין קול לשפה הזאת בטלפון"))}${sw("son", ic("alt"), L("Sonidos", "Sounds", "צלילים"), L("Al acertar y al terminar", "When you get it right and finish", "כשעונים נכון"))}</div>
      <h3>${esc(L("Tu nivel", "Your level", "הרמה שלכם"))}</h3><button class="cu-grupo cu-niv" data-nivel><img src="assets/ui/niv-${img}.webp" alt="" width="192" height="192"><span><b>${esc(v[ni][1])}</b><small>${esc(v[ni][2])}</small></span><em>${esc(L("Cambiar", "Change", "שינוי"))}</em></button><button class="cu-txt" data-cero>${esc(L("Empezar de cero", "Start over", "התחלה מחדש"))}</button></div>`, () => {
      const h = document.getElementById("hoja"); h.querySelectorAll("[data-op]").forEach((i) => (i.onchange = () => cambiar((x) => { x.op[i.dataset.op] = i.checked; }))); h.querySelectorAll("[data-mt]").forEach((b) => (b.onclick = () => { cambiar((x) => { x.meta = +b.dataset.mt; }); h.querySelectorAll("[data-mt]").forEach((y) => y.setAttribute("aria-pressed", String(y === b))); son("toca"); if (!ses) camino(); }));
      h.querySelector("[data-nivel]").onclick = () => { J().cerrarHoja(); bienvenida(); }; const z = h.querySelector("[data-cero]"); z.onclick = () => { if (!z.dataset.si) { z.dataset.si = 1; z.textContent = L("¿Seguro? Se borra todo tu progreso. Tocá de nuevo", "Sure? This erases your progress. Tap again", "בטוח? הכול יימחק. לחצו שוב"); z.classList.add("rojo"); return; } guardar(VACIO()); vista = ""; J().cerrarHoja(); bienvenida(); };
    });
  }
  function pantallaPalabras() {
    const { pintar, barra } = J(), c = C(), s = sabidas(c).sort((a, b) => c.p[a.k][0] - c.p[b.k][0]); barra({ titulo: L("Mis palabras", "My words", "המילים שלי"), atras: "#/hebreo" });
    pintar(`<div class="cu"><p class="hb-intro">${esc(s.length ? L(`${s.length} palabras hasta ahora. Arriba, las que más conviene repasar.`, `${s.length} words so far. The ones to review come first.`, `${s.length} מילים עד עכשיו.`) : L("Acá se van juntando las palabras que aprendés.", "The words you learn gather here.", "כאן יופיעו המילים שתלמדו."))}</p>${s.length ? `<ul class="cu-pals">${s.map((w) => filaPal(w, c)).join("")}</ul><a class="btn pri ms-sig" href="#/hebreo/repaso">${esc(L("Repasar", "Review", "חזרה"))} ›</a>` : `<a class="btn pri ms-sig" href="#/hebreo">${esc(L("Empezar", "Start", "להתחיל"))} ›</a>`}</div>`); atarDice(document);
  }
  function pantalla(sub) {
    cargar().then(() => {
      sub = sub || ""; const c = C(), x = /^([xsc])-([a-z0-9]+)(?:-(\d))?$/.exec(sub), sesion = x || sub === "repaso" || sub === "prueba";
      if (!sesion) cerrarSes();
      if (sub === "palabras") return pantallaPalabras();
      if (sub === "charlas") return pantallaCharlas();
      if (!sesion) return c.niv ? camino() : bienvenida();
      if (ses && ses.clave === sub) return; // la app repintó sola: la lección sigue
      if (!document.querySelector(".cu, .cu-bien")) { if (c.niv) camino(); else bienvenida(); }
      if (sub === "prueba") return empezar({ clave: sub, tipo: "pru", tit: L("Prueba de nivel", "Level test", "מבחן רמה"), ejs: armarPrueba() });
      if (sub === "repaso") { const e = armarRepaso(); if (!e.length) { J().aviso(L("Todavía no hay palabras para repasar. Hacé una lección primero.", "Nothing to review yet. Do a lesson first.", "עוד אין מה לחזור.")); return irCurso(); } return empezar({ clave: sub, tipo: "rep", tit: L("Repaso", "Review", "חזרה"), ejs: e }); }
      if (x[1] === "c") { const h = CH.find((z) => z.id === x[2]); return h ? empezar({ clave: sub, tipo: "cha", tit: h.tit, ch: h, ejs: armarCharla(h) }) : irCurso(); }
      const u = porId(x[2]), i = +(x[3] || 0); if (!u || i >= NLEC || (x[1] === "x" && !libre(c, u, i))) return irCurso(); vista = u.n;
      empezar(x[1] === "s" ? { clave: sub, tipo: "sal", tit: u.tit, u, ejs: armarSalto(u) } : { clave: sub, tipo: i === NLEC - 1 ? "exa" : "lec", tit: u.tit, u, i, ejs: armarLeccion(u, i) });
    }).catch((e) => { console.error(e); J().aviso(L("No se pudo cargar. Probá de nuevo.", "Couldn't load. Try again.", "הטעינה נכשלה.")); });
  }
  window.addEventListener("hashchange", () => { if (ses && !location.hash.startsWith("#/hebreo/")) cerrarSes(); });
  // Una palabra para el destacado del día
  const palabraDelDia = (n) => cargar().then(() => { const l = U.filter((u) => u.let == null && "AB".includes(u.n)).flatMap((u) => u.w), w = l[(n * 11) % l.length]; return { t: w.t, n: w.n, f: fon(w) }; });
  window.Curso = { pantalla, unir, palabraDelDia, _: { cargar, CH: () => CH, juzgar, prepararOido, juzgarTxt, U: () => U, armarLeccion, armarSalto, armarPrueba, C, cambiar, ses: () => ses, empezar, mostrar, fichas, plano, enHebreo, NLEC, corregir, corregirFrase, suena, fon, armarRepaso } };
})();
