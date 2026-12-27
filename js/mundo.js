// Jabruta · Tzadikim (biografías) y Aprender hebreo.
(function () {
  const J = () => window.Jabruta, X = () => window.Jabruta.x, E = () => window.Extras;
  const lg = () => (X() && X().prefs.idiomaApp) || "es";
  const L = (es, en, he) => ({ es, en, he })[lg()] || es;
  const L3 = (o) => (typeof o === "string" ? o : o[lg()] || o.es);
  const plano = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u0591-\u05C7]/g, "");
  const cab = (k, sub, extra) => { const v = E().SECC[k], { esc } = J(); return `<section class="sx-cab"><img src="assets/ui/${v.img}.webp" alt="" width="353" height="360"><h1>${esc(L3(v.t))}</h1><p>${esc(sub || L3(v.s))}</p>${extra || ""}</section>`; };

  /* =========================================================
     Tzadikim: lista por época, buscador, próximo iortzait y la vida de cada uno
     ========================================================= */
  let tz = null, epoca = "";
  const cargarTz = () => tz ? Promise.resolve(tz) : fetch("data/tzadikim.json").then((r) => r.json()).then((d) => (tz = d));
  const MES = { Tishri: ["Tishrei", "תשרי"], Heshvan: ["Jeshván", "חשון"], Kislev: ["Kislev", "כסלו"], Tevet: ["Tevet", "טבת"], Shevat: ["Shvat", "שבט"], Adar: ["Adar", "אדר"], "Adar I": ["Adar", "אדר"], Nisan: ["Nisán", "ניסן"], Iyar: ["Iyar", "אייר"], Sivan: ["Siván", "סיון"], Tamuz: ["Tamuz", "תמוז"], Av: ["Av", "אב"], Elul: ["Elul", "אלול"] };
  const fechaIor = (y) => lg() === "he" ? `${y[0]} ב${MES[y[1]][1]}` : `${y[0]} ${lg() === "es" ? "de " : ""}${MES[y[1]][0]}`;
  // Cuántos días faltan para cada iortzait (0 = hoy)
  function proximos(d) {
    if (!window.Luach) return [];
    const con = d.tzadikim.filter((x) => x.yar), out = [], vistos = new Set(), hoy = new Date();
    for (let k = 0; k < 390 && vistos.size < con.length; k++) {
      const f = new Date(hoy); f.setHours(12, 0, 0, 0); f.setDate(f.getDate() + k); const h = window.Luach.heb(f);
      // En un año común no hay Adar I: ese iortzait cae en Adar. El de Adar, en año bisiesto, en Adar II.
      for (const x of con) if (!vistos.has(x.id) && x.yar[0] === h.d && (x.yar[1] === h.m || (x.yar[1] === "Adar" && h.m === "Adar II") || (x.yar[1] === "Adar I" && h.m === "Adar"))) { vistos.add(x.id); out.push({ x, k, f }); }
    }
    return out;
  }
  const enDias = (k) => k === 0 ? L("Hoy", "Today", "היום") : k === 1 ? L("Mañana", "Tomorrow", "מחר") : L(`En ${k} días`, `In ${k} days`, `בעוד ${k} ימים`);
  const inicial = (x) => plano(x.he).replace(/^(רבי|הרבי|רבן|אדמו״ר|הרבנית|הבעל|רבנו) /, "").replace(/^ה(?=[א-ת]{3})/, "").charAt(0);
  function pantallaTz(id) {
    const { esc, barra, pintar } = J(), v = E().SECC.tzadikim;
    cargarTz().then((d) => {
      const lista = d.tzadikim, m = id && lista.find((x) => x.id === id), ep = (x) => d.epocas.find((e) => e.id === x.ep), nom = (x) => lg() === "he" ? x.he : x.n;
      if (m) {
        barra({ titulo: nom(m), atras: "#/tzadikim" });
        const sig = lista[(lista.indexOf(m) + 1) % lista.length], p = proximos(d).find((q) => q.x === m);
        const libros = m.libros.map((l) => X().obraPorId(l)).filter(Boolean);
        pintar(`<article class="ms-hist tz-vida"><div class="tz-sello" lang="he" aria-hidden="true"><span>${esc(inicial(m))}</span></div>
          <h1>${esc(nom(m))}</h1>${lg() === "he" ? "" : `<p class="tz-he" lang="he" dir="rtl">${esc(m.he)}</p>`}<p class="ms-quien">${esc(m.frase)}</p>
          ${E().acciones(E().btnOir([{ txt: m.n + ". " + m.frase + ".", lang: "es" }].concat(m.txt.map((t) => ({ txt: t, lang: "es" })), [{ txt: m.lleva, lang: "es" }])), E().btnCompartir(m.n, m.frase + "\n\n" + m.txt.join("\n\n"), "#/tzadikim/" + m.id))}
          <dl class="tz-datos"><div><dt>${esc(L("Época", "When", "תקופה"))}</dt><dd>${esc(m.vivio)}</dd></div><div><dt>${esc(L("Dónde", "Where", "היכן"))}</dt><dd>${esc(m.donde)}</dd></div>${m.yar ? `<div><dt>${esc(L("Iortzait", "Yahrzeit", "יארצייט"))}</dt><dd>${esc(fechaIor(m.yar))}${p && p.k <= 30 ? ` <em>${esc(enDias(p.k))}</em>` : ""}</dd></div>` : ""}</dl>
          ${m.txt.map((t) => `<p>${esc(t)}</p>`).join("")}
          <aside class="tz-lleva"><small>${esc(L("Para llevarte", "To take with you", "לקחת לדרך"))}</small><b>${esc(m.lleva)}</b></aside>
          <div data-tz-hist></div>
          ${libros.length ? `<h2 class="bj-cat">${esc(L("Para estudiar", "To study", "ללימוד"))}</h2><ul class="lista ms-lista">${libros.map((o) => `<li><a class="fila ms-fila" href="#/obra/${esc(o.id)}"><span class="ms-n">${J().I ? J().I.biblioteca || "📖" : "📖"}</span><span class="fila-txt"><b>${esc(J().nom(o.titulo))}</b></span></a></li>`).join("")}</ul>` : ""}
          <a class="btn pri ms-sig" href="#/tzadikim/${esc(sig.id)}">${esc(L("Siguiente", "Next", "הבא"))}: ${esc(nom(sig))} ›</a>
          <p class="ms-fuente">${esc(L("Resumen escrito por Jabruta a partir de lo que se cuenta y se sabe de cada uno. Algunas fechas son aproximadas. ¿Viste un error? Avisanos.", "Summary written by Jabruta. Some dates are approximate. Spotted a mistake? Let us know.", "סיכום של חברותא. חלק מהתאריכים משוערים."))}</p></article>`);
        if (m.hist.length) fetch("data/maasiot.json").then((r) => r.json()).then((mm) => {
          const c = document.querySelector("[data-tz-hist]"), hs = m.hist.map((h) => mm.maasiot.find((y) => y.id === h)).filter(Boolean); if (!c || !hs.length) return;
          c.innerHTML = `<h2 class="bj-cat">${esc(L("Sus historias", "Stories", "סיפורים"))}</h2><ul class="lista ms-lista">${hs.map((h, i) => `<li><a class="fila ms-fila" href="#/maasiot/${esc(h.id)}"><span class="ms-n">${i + 1}</span><span class="fila-txt"><b>${esc(h.t)}</b></span></a></li>`).join("")}</ul>`;
        }).catch(() => {});
        return;
      }
      barra({ titulo: L3(v.t), atras: "#/explorar" });
      let q = ""; const px = proximos(d)[0];
      const fila = (x) => `<li><a class="fila ms-fila" href="#/tzadikim/${esc(x.id)}"><span class="tz-mini" lang="he" aria-hidden="true">${esc(inicial(x))}</span><span class="fila-txt"><b>${esc(nom(x))}</b><small>${esc(x.frase)}</small></span></a></li>`;
      const filas = () => d.epocas.filter((e) => !epoca || e.id === epoca).map((e) => {
        const r = lista.filter((x) => x.ep === e.id && (!q || plano([x.n, x.he, x.bus, x.donde, x.frase].join(" ")).includes(q)));
        return r.length ? `<li class="ms-cat-tit">${esc(L3(e.t))}</li>` + r.map(fila).join("") : "";
      }).join("") || `<li class="ms-nada">${esc(L("No encontramos a nadie con ese nombre.", "No one found with that name.", "לא נמצא."))}</li>`;
      pintar(`${cab("tzadikim", L3(v.s) + " · " + lista.length, `<label class="sx-buscar"><input type="search" id="tz-q" placeholder="${esc(L("Buscar un tzadik…", "Search…", "חיפוש צדיק…"))}"></label>`)}
        ${px ? `<a class="tz-prox" href="#/tzadikim/${esc(px.x.id)}"><span class="tz-mini" lang="he" aria-hidden="true">${esc(inicial(px.x))}</span><span><small>${esc(px.k ? L("Próximo iortzait", "Next yahrzeit", "היארצייט הבא") : L("Hoy es el iortzait de", "Today is the yahrzeit of", "היום היארצייט של"))}</small><b>${esc(nom(px.x))}</b></span><em>${esc(px.k ? enDias(px.k) : fechaIor(px.x.yar))}</em></a>` : ""}
        <div class="ms-cats" role="group">${[{ id: "", t: { es: "Todos", en: "All", he: "הכל" } }].concat(d.epocas).map((e) => `<button data-tzep="${e.id}" aria-pressed="${epoca === e.id}">${esc(L3(e.t))}</button>`).join("")}</div>
        <ul class="lista ms-lista" id="tz-lista">${filas()}</ul>`);
      const re = () => { document.getElementById("tz-lista").innerHTML = filas(); };
      document.getElementById("tz-q").oninput = (ev) => { q = plano(ev.target.value.trim()); re(); };
      document.querySelectorAll("[data-tzep]").forEach((b) => (b.onclick = () => { epoca = b.dataset.tzep; document.querySelectorAll("[data-tzep]").forEach((y) => y.setAttribute("aria-pressed", String(y === b))); re(); }));
    }).catch(() => J().aviso(L("No se pudo cargar. Probá de nuevo.", "Couldn't load. Try again.", "הטעינה נכשלה.")));
  }

  /* =========================================================
     Aprender hebreo: letras, puntitos, lectura, palabras y juego
     ========================================================= */
  // letra, nombre, nombre en hebreo, sonido, valor, palabra, significado (es/en), forma final, con cuál se confunde
  const LETRAS = [
    ["א", "Álef", "אָלֶף", ["Muda: suena solo su vocal", "Silent: only its vowel sounds"], 1, "אַבָּא", ["papá", "dad"], "", ""],
    ["ב", "Bet / Vet", "בֵּית", ["Con puntito, B. Sin puntito, V", "With a dot, B. Without, V"], 2, "בַּיִת", ["casa", "house"], "", "כ"],
    ["ג", "Guímel", "גִּימֶל", ["G de gato", "G as in go"], 3, "גָּמָל", ["camello", "camel"], "", "נ"],
    ["ד", "Dálet", "דָּלֶת", ["D", "D"], 4, "דֶּלֶת", ["puerta", "door"], "", "ר"],
    ["ה", "Hei", "הֵא", ["H soplada, como en «hello»", "H as in hello"], 5, "הַר", ["montaña", "mountain"], "", "ח"],
    ["ו", "Vav", "וָו", ["V. También hace de O y de U", "V. Also works as O and U"], 6, "וֶרֶד", ["rosa", "rose"], "", "ז"],
    ["ז", "Zain", "זַיִן", ["Z vibrada, como una abeja", "Z as in zoo"], 7, "זָהָב", ["oro", "gold"], "", "ו"],
    ["ח", "Jet", "חֵית", ["J fuerte", "Guttural ch, as in Bach"], 8, "חַלָּה", ["jalá", "challah"], "", "ה"],
    ["ט", "Tet", "טֵית", ["T", "T"], 9, "טַלִּית", ["talit", "tallit"], "", "מ"],
    ["י", "Iud", "יוּד", ["I o Y, como en «ya»", "Y as in yes"], 10, "יָד", ["mano", "hand"], "", "ו"],
    ["כ", "Kaf / Jaf", "כַּף", ["Con puntito, K. Sin puntito, J", "With a dot, K. Without, ch"], 20, "כּוֹס", ["copa", "cup"], "ך", "ב"],
    ["ל", "Lámed", "לָמֶד", ["L", "L"], 30, "לֵב", ["corazón", "heart"], "", ""],
    ["מ", "Mem", "מֵם", ["M", "M"], 40, "מַיִם", ["agua", "water"], "ם", "ט"],
    ["נ", "Nun", "נוּן", ["N", "N"], 50, "נֵר", ["vela", "candle"], "ן", "ג"],
    ["ס", "Sámej", "סָמֶךְ", ["S", "S"], 60, "סֻכָּה", ["sucá", "sukkah"], "", "ם"],
    ["ע", "Áin", "עַיִן", ["Hoy casi todos la dicen muda", "Mostly silent today"], 70, "עֵץ", ["árbol", "tree"], "", "צ"],
    ["פ", "Pei / Fei", "פֵּא", ["Con puntito, P. Sin puntito, F", "With a dot, P. Without, F"], 80, "פֶּה", ["boca", "mouth"], "ף", "כ"],
    ["צ", "Tzadi", "צָדִי", ["TZ, como en «pizza»", "TZ as in pizza"], 90, "צְדָקָה", ["tzedaká", "charity"], "ץ", "ע"],
    ["ק", "Kuf", "קוּף", ["K", "K"], 100, "קוֹל", ["voz", "voice"], "", "ה"],
    ["ר", "Reish", "רֵישׁ", ["R suave", "Soft R"], 200, "רֹאשׁ", ["cabeza", "head"], "", "ד"],
    ["ש", "Shin / Sin", "שִׁין", ["Puntito a la derecha, SH. A la izquierda, S", "Dot on the right, SH. On the left, S"], 300, "שֶׁמֶשׁ", ["sol", "sun"], "", ""],
    ["ת", "Tav", "תָּו", ["T. En ashkenazí, sin puntito, S", "T. In Ashkenazi, without a dot, S"], 400, "תּוֹרָה", ["Torá", "Torah"], "", "ח"],
  ];
  // signo, nombre, vocal, explicación, ejemplo
  const VOCALES = [
    ["\u05B7", "Pataj", "a", ["Una rayita abajo", "One line below"], "בַּר"],
    ["\u05B8", "Kamatz", "a", ["Una T chiquita abajo. En ashkenazí suena O", "A small T below. In Ashkenazi it sounds O"], "יָד"],
    ["\u05B6", "Segol", "e", ["Tres puntitos en triángulo", "Three dots in a triangle"], "לֶחֶם"],
    ["\u05B5", "Tzeire", "e", ["Dos puntitos acostados. En ashkenazí suena EI", "Two dots side by side. In Ashkenazi it sounds EI"], "נֵר"],
    ["\u05B4", "Jirik", "i", ["Un solo puntito abajo", "One dot below"], "אִמָּא"],
    ["\u05B9", "Jolam", "o", ["Un puntito arriba, o arriba de la vav: וֹ", "A dot on top, or on top of the vav: וֹ"], "טוֹב"],
    ["וּ", "Shuruk", "u", ["Vav con el puntito en el medio", "Vav with a dot in the middle"], "סוּס"],
    ["\u05BB", "Kubutz", "u", ["Tres puntitos en diagonal", "Three diagonal dots"], "סֻכָּה"],
    ["\u05B0", "Shva", "", ["Dos puntitos parados: casi no suena, o es una E cortita", "Two stacked dots: almost silent, or a very short E"], "שְׁמַע"],
  ];
  const TEMAS = [
    ["Saludos", "Greetings", [["שָׁלוֹם", "hola, paz", "hello, peace"], ["בֹּקֶר טוֹב", "buen día", "good morning"], ["לַיְלָה טוֹב", "buenas noches", "good night"], ["תּוֹדָה", "gracias", "thank you"], ["בְּבַקָּשָׁה", "por favor, de nada", "please, you're welcome"], ["סְלִיחָה", "perdón", "sorry"], ["מַזָּל טוֹב", "felicitaciones", "congratulations"], ["בָּרוּךְ הַבָּא", "bienvenido", "welcome"], ["לְחַיִּים", "¡salud!", "cheers!"]]],
    ["Shabat", "Shabbat", [["שַׁבָּת", "Shabat", "Shabbat"], ["נֵר", "vela", "candle"], ["יַיִן", "vino", "wine"], ["חַלָּה", "jalá", "challah"], ["קִדּוּשׁ", "Kidush", "Kiddush"], ["שֻׁלְחָן", "mesa", "table"], ["מְנוּחָה", "descanso", "rest"], ["זְמִירוֹת", "canciones de la mesa", "table songs"]]],
    ["Familia", "Family", [["אַבָּא", "papá", "dad"], ["אִמָּא", "mamá", "mom"], ["בֵּן", "hijo", "son"], ["בַּת", "hija", "daughter"], ["אָח", "hermano", "brother"], ["אָחוֹת", "hermana", "sister"], ["סַבָּא", "abuelo", "grandfather"], ["סָבְתָא", "abuela", "grandmother"], ["מִשְׁפָּחָה", "familia", "family"]]],
    ["Estudio y tefilá", "Study and prayer", [["תּוֹרָה", "Torá", "Torah"], ["סֵפֶר", "libro", "book"], ["סִדּוּר", "sidur", "prayer book"], ["תְּפִלָּה", "tefilá", "prayer"], ["מִצְוָה", "mitzvá", "mitzvah"], ["בְּרָכָה", "brajá", "blessing"], ["חָבֵר", "compañero, amigo", "friend"], ["רַב", "rabino", "rabbi"], ["אָמֵן", "amén", "amen"]]],
    ["Números", "Numbers", [["אַחַת", "uno", "one"], ["שְׁתַּיִם", "dos", "two"], ["שָׁלוֹשׁ", "tres", "three"], ["אַרְבַּע", "cuatro", "four"], ["חָמֵשׁ", "cinco", "five"], ["שֵׁשׁ", "seis", "six"], ["שֶׁבַע", "siete", "seven"], ["שְׁמוֹנֶה", "ocho", "eight"], ["תֵּשַׁע", "nueve", "nine"], ["עֶשֶׂר", "diez", "ten"]]],
    ["Comida", "Food", [["לֶחֶם", "pan", "bread"], ["מַיִם", "agua", "water"], ["חָלָב", "leche", "milk"], ["בָּשָׂר", "carne", "meat"], ["דָּג", "pescado", "fish"], ["תַּפּוּחַ", "manzana", "apple"], ["בֵּיצָה", "huevo", "egg"], ["דְּבַשׁ", "miel", "honey"]]],
    ["Cuerpo", "Body", [["רֹאשׁ", "cabeza", "head"], ["עַיִן", "ojo", "eye"], ["אֹזֶן", "oreja", "ear"], ["פֶּה", "boca", "mouth"], ["יָד", "mano", "hand"], ["רֶגֶל", "pie, pierna", "foot, leg"], ["לֵב", "corazón", "heart"]]],
  ];
  const FON = { "אֹזֶן": "ozen", "תַּפּוּחַ": "tapúaj", "שֻׁלְחָן": "shuljan", "סָבְתָא": "savta", "מִצְוָה": "mitzvá" };
  const fon = (h) => { const a = X() && X().prefs.pron === "ashk"; return (!a && FON[h]) || (window.Fonetica ? h.split(" ").map((p) => window.Fonetica.texto(p, a)).join(" ").toLowerCase() : ""); };
  const idx = () => (lg() === "en" ? 1 : 0);
  const sabe = () => X().alm.get("hebreo", {}) || {};
  const META = 2; // aciertos en el juego para dar algo por aprendido
  const cuantas = (pre, n) => { const s = sabe(); return Object.keys(s).filter((k) => k.startsWith(pre) && s[k] >= META).length + "/" + n; };
  const nPal = TEMAS.reduce((a, t) => a + t[2].length, 0);
  const oir = (he) => E().btnOir([{ txt: he, lang: "he" }]);
  const mezcla = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function hojaLetra(i) {
    const { esc, abrirHoja } = J(), l = LETRAS[i], en = idx();
    abrirHoja(`<div class="hb-hoja"><h2>${esc(l[1])}</h2><div class="hb-grande" lang="he"><b>${l[0]}</b>${l[7] ? `<span><b>${l[7]}</b><small>${esc(L("al final de la palabra", "at the end of a word", "סופית"))}</small></span>` : ""}</div>
      <p class="hb-son">${esc(l[3][en])}</p>${oir(l[2])}
      <div class="hb-ej"><small>${esc(L("Por ejemplo", "For example", "לדוגמה"))}</small><b lang="he" dir="rtl">${l[5]}</b><span>${esc(fon(l[5]))} · ${esc(l[6][en])}</span></div>
      <p class="hb-dato">${esc(L("En números vale", "As a number:", "בגימטריה"))} <b>${l[4]}</b>${l[8] ? ` · ${esc(L("No la confundas con", "Don't mix it up with", "לא להתבלבל עם"))} <b lang="he">${l[8]}</b>` : ""}</p>
      <div class="hb-pasa"><button class="btn" data-hbl="${(i + 21) % 22}">‹ ${esc(L("Anterior", "Previous", "הקודם"))}</button><button class="btn pri" data-hbl="${(i + 1) % 22}">${esc(L("Siguiente", "Next", "הבא"))} ›</button></div></div>`,
      () => document.querySelectorAll("#hoja [data-hbl]").forEach((b) => (b.onclick = () => hojaLetra(+b.dataset.hbl))));
  }
  function pantallaHebreo(sub) {
    const { esc, barra, pintar } = J(), en = idx(), v = E().SECC.hebreo;
    if (sub === "letras") {
      barra({ titulo: L("Las letras", "The letters", "האותיות"), atras: "#/hebreo" }); const s = sabe();
      pintar(`<div class="hb-pant"><p class="hb-intro">${esc(L("Se lee de derecha a izquierda. Tocá una letra para ver cómo suena.", "Hebrew reads right to left. Tap a letter to see how it sounds.", "לחצו על אות."))}</p>
        <div class="hb-letras" dir="rtl">${LETRAS.map((l, i) => `<button data-hb="${i}" class="${s["l" + l[0]] >= META ? "ya" : ""}"><b lang="he">${l[0]}</b><small dir="ltr">${esc(l[1].split(" / ")[0])}</small></button>`).join("")}</div>
        <a class="btn pri ms-sig" href="#/hebreo/jugar-letras">${esc(L("Practicar las letras", "Practice the letters", "לתרגל"))} ›</a></div>`);
      document.querySelectorAll("[data-hb]").forEach((b) => (b.onclick = () => hojaLetra(+b.dataset.hb))); return;
    }
    if (sub === "puntitos") {
      barra({ titulo: L("Los puntitos", "The vowels", "הניקוד"), atras: "#/hebreo" });
      pintar(`<div class="hb-pant"><p class="hb-intro">${esc(L("Las letras son consonantes. Los puntitos te dicen qué vocal va después.", "Letters are consonants. The dots tell you which vowel follows.", "הניקוד."))}</p>
        <ul class="hb-voc">${VOCALES.map((x) => `<li><b lang="he">${x[0] === "וּ" ? "מוּ" : "מ" + x[0]}</b><span><strong>${esc(x[1])}${x[2] ? ` · «${x[2]}»` : ""}</strong><small>${esc(x[3][en])}</small></span><span class="hb-voc-ej"><b lang="he" dir="rtl">${x[4]}</b><small>${esc(fon(x[4]))}</small></span></li>`).join("")}</ul>
        <a class="btn pri ms-sig" href="#/hebreo/jugar-puntitos">${esc(L("Practicar los puntitos", "Practice the vowels", "לתרגל"))} ›</a></div>`); return;
    }
    if (sub === "palabras") {
      barra({ titulo: L("Palabras", "Words", "מילים"), atras: "#/hebreo" });
      pintar(`<div class="hb-pant">${TEMAS.map((t) => `<h2 class="bj-cat">${esc(t[en])}</h2><ul class="hb-pals">${t[2].map((p) => `<li><b lang="he" dir="rtl">${p[0]}</b><i>${esc(fon(p[0]))}</i><span>${esc(p[1 + en])}</span></li>`).join("")}</ul>`).join("")}
        <a class="btn pri ms-sig" href="#/hebreo/jugar-palabras">${esc(L("Practicar las palabras", "Practice the words", "לתרגל"))} ›</a></div>`); return;
    }
    if (sub === "leer") return leer();
    if (/^jugar/.test(sub || "")) return jugar(sub.split("-")[1] || "todo");
    barra({ titulo: L3(v.t), atras: "#/explorar" });
    const card = (href, he, tit, txt, n) => `<a class="hb-card" href="#/hebreo/${href}"><b class="hb-card-he" lang="he">${he}</b><span><b>${esc(tit)}</b><small>${esc(txt)}</small></span>${n ? `<em>${n}</em>` : ""}</a>`;
    pintar(`${cab("hebreo")}<div class="hb-pant hb-menu">
      ${card("letras", "אב", L("1. Las letras", "1. The letters", "1. האותיות"), L("Las 22, con su sonido", "All 22, with their sound", "כל 22 האותיות"), cuantas("l", 22))}
      ${card("puntitos", "מָ", L("2. Los puntitos", "2. The vowels", "2. הניקוד"), L("Las vocales del hebreo", "Hebrew vowels", "התנועות"), cuantas("v", 8))}
      ${card("leer", "שָׁ", L("3. A leer", "3. Let's read", "3. קוראים"), L("De a poquito: sílabas y palabras", "Step by step: syllables and words", "הברות ומילים"))}
      ${card("palabras", "לֵב", L("4. Palabras", "4. Words", "4. מילים"), L("Las que más vas a escuchar", "The ones you'll hear the most", "מילים שימושיות"), cuantas("p", nPal))}
      <a class="btn pri ms-sig" href="#/hebreo/jugar">${esc(L("Jugar: 10 preguntas", "Play: 10 questions", "משחק: 10 שאלות"))} ›</a>
      <p class="hb-intro">${esc(L("Cuando acertás dos veces algo en el juego, queda como aprendido.", "Get something right twice in the game and it counts as learned.", "שתי תשובות נכונות – ונלמד."))}</p></div>`);
  }
  // Leer: se muestra en hebreo, la persona lo lee y toca para ver si estuvo bien
  function leer() {
    const { esc, barra, pintar } = J(); let nivel = 0, ac = 0, act = null, vista = false;
    barra({ titulo: L("A leer", "Let's read", "קוראים"), atras: "#/hebreo" });
    const VS = ["\u05B7", "\u05B6", "\u05B4", "\u05B9", "\u05BB"], CS = ["בּ", "ב", "ג", "ד", "ז", "ח", "ט", "כּ", "ל", "מ", "נ", "ס", "פּ", "צ", "ק", "ר", "שׁ", "תּ"], al = (a) => a[Math.floor(Math.random() * a.length)];
    const cortas = TEMAS.flatMap((t) => t[2]).filter((p) => !p[0].includes(" ")), frases = TEMAS.flatMap((t) => t[2]).filter((p) => p[0].includes(" ")).concat([["שַׁבָּת שָׁלוֹם", "Shabat Shalom", "Shabbat Shalom"], ["תּוֹדָה רַבָּה", "muchas gracias", "thank you very much"], ["חַג שָׂמֵחַ", "feliz fiesta", "happy holiday"], ["שָׁנָה טוֹבָה", "buen año", "good year"]]);
    const junta = (c, vo) => c.charAt(0) + vo + c.slice(1);
    const nueva = () => { const a = act && act.he; do { act = nivel === 0 ? { he: junta(al(CS), al(VS)) } : nivel === 1 ? { he: junta(al(CS), al(VS)) + junta(al(CS), al(VS)) } : ((p) => ({ he: p[0], tr: p[1 + idx()] }))(al(nivel === 2 ? cortas : frases)); } while (act.he === a); vista = false; };
    const F = { "שַׁבָּת שָׁלוֹם": "shabat shalom", "חַג שָׂמֵחַ": "jag saméaj" };
    const ver = () => {
      const c = document.getElementById("hb-leer"); if (!c) return;
      const f = (X().prefs.pron !== "ashk" && F[act.he]) || fon(act.he);
      c.innerHTML = `<button class="hb-tarj${vista ? " vista" : ""}" id="hb-t"><b lang="he" dir="rtl" class="${act.he.length > 12 ? "larga" : ""}">${act.he}</b>${vista ? `<i>${esc(f)}</i>${act.tr ? `<span>${esc(act.tr)}</span>` : ""}` : `<small>${esc(L("Leelo en voz alta y tocá para ver", "Read it aloud, then tap to check", "קראו בקול ולחצו"))}</small>`}</button>
        <div class="hb-pasa">${vista ? `<button class="btn" id="hb-no">${esc(L("Me costó", "Tricky", "היה קשה"))}</button><button class="btn pri" id="hb-si">${esc(L("La leí bien", "Got it", "קראתי נכון"))}</button>` : `<button class="btn pri" id="hb-ver">${esc(L("Ver cómo se lee", "Show me", "להציג"))}</button>`}</div><p class="hb-cuenta">${ac ? esc(L(`${ac} bien leídas`, `${ac} read correctly`, `${ac} נכונות`)) : ""}</p>`;
      const mo = () => { vista = true; ver(); }, sg = (b) => { if (b) ac++; nueva(); ver(); };
      if (vista) { document.getElementById("hb-si").onclick = () => sg(true); document.getElementById("hb-no").onclick = () => sg(false); } else { document.getElementById("hb-t").onclick = mo; document.getElementById("hb-ver").onclick = mo; }
    };
    pintar(`<div class="hb-pant"><div class="ms-cats" role="group">${[L("Una sílaba", "One syllable", "הברה"), L("Dos sílabas", "Two syllables", "שתי הברות"), L("Palabras", "Words", "מילים"), L("Frases", "Phrases", "ביטויים")].map((x, i) => `<button data-hbn="${i}" aria-pressed="${!i}">${esc(x)}</button>`).join("")}</div><div id="hb-leer"></div></div>`);
    document.querySelectorAll("[data-hbn]").forEach((b) => (b.onclick = () => { nivel = +b.dataset.hbn; document.querySelectorAll("[data-hbn]").forEach((y) => y.setAttribute("aria-pressed", String(y === b))); nueva(); ver(); }));
    nueva(); ver();
  }
  // Juego de 10 preguntas con cuatro opciones
  function jugar(que) {
    const { esc, barra, pintar } = J(), en = idx();
    barra({ titulo: L("Practicar", "Practice", "תרגול"), atras: "#/hebreo" });
    const s = sabe(), nl = LETRAS.map((l) => ({ k: "l" + l[0], tipo: "l", he: l[0], r: l[1], conf: l[8] })), nv = VOCALES.slice(0, 8).map((x) => ({ k: "v" + x[1], tipo: "v", he: x[0] === "וּ" ? "מוּ" : "מ" + x[0], r: "m" + x[2] })), np = TEMAS.flatMap((t) => t[2].map((p) => ({ k: "p" + p[0], tipo: "p", he: p[0], r: p[1 + en] })));
    const banco = que === "letras" ? nl : que === "puntitos" ? nv : que === "palabras" ? np : nl.concat(nv, mezcla(np).slice(0, 18));
    // Primero lo que todavía no se sabe
    let cola = mezcla(banco).sort((a, b) => Math.min(s[a.k] || 0, META) - Math.min(s[b.k] || 0, META)).slice(0, 10); while (cola.length < 10) cola.push(mezcla(banco)[0]); cola = mezcla(cola);
    let i = 0, bien = 0; const mal = [];
    const pregunta = () => {
      const c = document.getElementById("hb-juego"); if (!c) return;
      if (i >= cola.length) {
        const mm = [...new Map(mal.map((x) => [x.k, x])).values()];
        c.innerHTML = `<div class="hb-fin"><b>${bien}/10</b><p>${esc(bien === 10 ? L("¡Impecable!", "Perfect!", "מושלם!") : bien >= 7 ? L("¡Muy bien! Ya casi.", "Very good! Almost there.", "יפה מאוד!") : L("Vas bien. Una vuelta más y sale.", "Good start. One more round.", "עוד סיבוב."))}</p>
          ${mm.length ? `<h2 class="bj-cat">${esc(L("Para repasar", "To review", "לחזרה"))}</h2><ul class="hb-pals">${mm.map((x) => `<li><b lang="he" dir="rtl">${x.he}</b><i>${esc(x.tipo === "p" ? fon(x.he) : "")}</i><span>${esc(x.r)}</span></li>`).join("")}</ul>` : ""}
          <div class="hb-pasa"><a class="btn" href="#/hebreo">${esc(L("Volver", "Back", "חזרה"))}</a><button class="btn pri" id="hb-otra">${esc(L("Otra ronda", "Play again", "שוב"))}</button></div></div>`;
        document.getElementById("hb-otra").onclick = () => jugar(que); return;
      }
      const q = cola[i], mism = (q.tipo === "l" ? nl : q.tipo === "v" ? nv : np).filter((x) => x.r !== q.r && x.k !== q.k), inv = q.tipo !== "v" && i % 2 === 1;
      const otras = []; const parecida = q.conf && mism.find((x) => x.he === q.conf); if (parecida) otras.push(parecida);
      for (const x of mezcla(mism)) { if (otras.length >= 3) break; if (!otras.some((o) => o.r === x.r)) otras.push(x); }
      const ops = mezcla(otras.concat(q));
      const tit = q.tipo === "l" ? (inv ? L("¿Cuál es?", "Which one is it?", "איזו אות?") : L("¿Qué letra es?", "Which letter is this?", "איזו אות זו?")) : q.tipo === "v" ? L("¿Cómo se lee?", "How is it read?", "איך קוראים?") : inv ? L("¿Cómo se dice?", "How do you say it?", "איך אומרים?") : L("¿Qué quiere decir?", "What does it mean?", "מה הפירוש?");
      c.innerHTML = `<div class="hb-prog"><i style="width:${i * 10}%"></i></div><p class="hb-preg">${esc(tit)}</p><div class="hb-que${inv ? " txt" : ""}" ${inv ? "" : 'lang="he" dir="rtl"'}>${inv ? esc(q.r) : q.he}</div>
        <div class="hb-ops">${ops.map((o, n) => `<button data-op="${n}" class="${inv ? "he" : ""}" ${inv ? 'lang="he" dir="rtl"' : ""}>${inv ? o.he : esc(o.r)}</button>`).join("")}</div><p class="hb-resp" role="status"></p>`;
      c.querySelectorAll("[data-op]").forEach((b) => (b.onclick = () => {
        const o = ops[+b.dataset.op], ok = o === q; c.querySelectorAll("[data-op]").forEach((y) => { y.disabled = true; if (ops[+y.dataset.op] === q) y.classList.add("ok"); }); if (!ok) b.classList.add("no");
        const z = sabe(); z[q.k] = ok ? Math.min((z[q.k] || 0) + 1, META) : 0; X().alm.set("hebreo", z);
        if (ok) bien++; else mal.push(q);
        c.querySelector(".hb-resp").textContent = (ok ? L("¡Bien!", "Right!", "נכון!") : L("Era", "It was", "התשובה:") + " " + (inv ? q.he : q.r)) + (q.tipo === "p" ? " · " + fon(q.he) : "");
        setTimeout(() => { i++; pregunta(); }, ok ? 850 : 2100);
      }));
    };
    pintar(`<div class="hb-pant" id="hb-juego"></div>`); pregunta();
  }

  /* =========================================================
     Barra deslizable de cuadraditos del inicio: flechas suaves que aparecen solo si hay más
     ========================================================= */
  function atarCinta() {
    const c = document.querySelector(".cinta"); if (!c || c.dataset.lista) return; c.dataset.lista = "1";
    const m = c.querySelector(".medallas"), [iz, de] = c.querySelectorAll(".cinta-fl"), rtl = getComputedStyle(m).direction === "rtl";
    const pos = () => Math.abs(m.scrollLeft), max = () => m.scrollWidth - m.clientWidth;
    const ver = () => { const hay = max() > 8; iz.classList.toggle("ver", hay && pos() > 8); de.classList.toggle("ver", hay && pos() < max() - 8); c.classList.toggle("fin", !hay || pos() >= max() - 8); };
    const mover = (s) => { const paso = m.clientWidth * .7, a = s > 0 && pos() >= max() - 8 ? 0 : Math.max(0, Math.min(max(), pos() + s * paso)); m.scrollTo({ left: rtl ? -a : a, behavior: "smooth" }); };
    iz.onclick = () => mover(-1); de.onclick = () => mover(1);
    let r = 0; m.addEventListener("scroll", () => { if (!r) r = requestAnimationFrame(() => { r = 0; ver(); }); }, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(ver).observe(m); ver();
    // La primera vez que aparece en pantalla hace un pasito, para que se note que hay más
    if (window.IntersectionObserver && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const o = new IntersectionObserver((es) => { if (!es[0].isIntersecting) return; o.disconnect(); if (X().alm.get("cintaVista", false) || max() < 9 || pos() > 4) return; X().alm.set("cintaVista", true);
        setTimeout(() => { if (pos() > 4) return; m.classList.add("asoma"); setTimeout(() => m.classList.remove("asoma"), 1300); }, 350); }, { threshold: .7 });
      o.observe(m);
    }
  }
  /* =========================================================
     Destacado del día: una sola tarjeta que cambia sola (iortzait, tzadik, palabra, historia o brajá)
     ========================================================= */
  let dest = null, destDia = "";
  async function elegir() {
    const hoy = new Date(), clave = hoy.toDateString() + lg(); if (dest && destDia === clave) return dest;
    const n = Math.floor((Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) / 864e5), en = idx(), es = lg() === "es";
    const js = (u) => fetch(u).then((r) => r.json()), d = await cargarTz(), nom = (x) => (lg() === "he" ? x.he : x.n), px = proximos(d)[0];
    const deTz = (x, et) => ({ et, t: nom(x), s: x.frase, href: "#/tzadikim/" + x.id, ic: `<span class="tz-mini" lang="he" aria-hidden="true">${inicial(x)}</span>` });
    const med = (k) => `<img src="assets/ui/${E().SECC[k].img}.webp" alt="" width="353" height="360">`;
    let r;
    if (px && px.k <= 1) r = deTz(px.x, px.k ? L("Mañana es su iortzait", "Yahrzeit tomorrow", "מחר היארצייט") : L("Hoy es su iortzait", "Yahrzeit today", "היום היארצייט"));
    else if (n % 4 === 0) r = deTz(d.tzadikim[(n / 4 * 7) % d.tzadikim.length], L("Conocé a un tzadik", "Meet a tzaddik", "להכיר צדיק"));
    else if (n % 4 === 1) { const ps = TEMAS.flatMap((t) => t[2]), p = ps[(Math.floor(n / 4) * 11) % ps.length]; r = { et: L("La palabra de hoy", "Word of the day", "מילת היום"), t: p[0], he: 1, s: fon(p[0]) + " · " + p[1 + en], href: "#/hebreo", ic: med("hebreo") }; }
    else if (n % 4 === 2) { const ms = (await js("data/maasiot.json")).maasiot, m = ms[(Math.floor(n / 4) * 13) % ms.length]; r = { et: L("Una historia para hoy", "A story for today", "סיפור להיום"), t: m.t, s: m.quien, href: "#/maasiot/" + m.id, ic: med("maasiot") }; }
    else { const bs = (await js("data/brajot.json")).brajot.filter((b) => b.tipo !== "info"), b = bs[(Math.floor(n / 4) * 5) % bs.length]; r = { et: L("¿Conocés esta brajá?", "Do you know this blessing?", "מכירים את הברכה?"), t: L3(b.t), s: L3(b.cuando), href: "#/brajot/" + b.id, ic: med("brajot") }; }
    dest = r; destDia = clave; return r;
  }
  const htmlDestacado = (gr) => `<div class="desta${gr ? " gr" : ""}" data-desta></div>`;
  function llenarDestacado() {
    const c = document.querySelector("[data-desta]"); if (!c) return; const { esc } = J();
    elegir().then((r) => { if (!c.isConnected) return; c.innerHTML = `<a href="${esc(r.href)}">${r.ic}<span><small>${esc(r.et)}</small><b${r.he ? ' lang="he"' : ""}>${esc(r.t)}</b><i>${esc(r.s)}</i></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.500 6 6 6-6 6"/></svg></a>`; }).catch(() => c.remove());
  }
  function pantallaExplorar() {
    const { esc, barra, pintar, I } = J(), S = E().SECC;
    barra({ titulo: L("Explorar", "Explore", "לגלות") });
    const fila = (href, ic, t, s) => `<li><a class="fila ms-fila" href="${href}"><span class="ms-n">${ic}</span><span class="fila-txt"><b>${esc(t)}</b><small>${esc(s)}</small></span></a></li>`;
    pintar(`<div class="exp"><header class="exp-cab"><h1>${esc(L("Explorar", "Explore", "לגלות"))}</h1><p>${esc(L("Todo lo que hay en Jabruta además de los libros", "Everything in Jabruta beyond the books", "כל מה שיש בחברותא מעבר לספרים"))}</p></header>
      ${htmlDestacado(1)}
      <div class="exp-grilla">${Object.entries(S).map(([k, v]) => `<a class="tile exp-c" href="#/${k}"><img src="assets/ui/${v.img}.webp" alt="" width="353" height="360"><b>${esc(L3(v.t))}</b><small>${esc(L3(v.s))}</small></a>`).join("")}</div>
      <h2 class="bj-cat">${esc(L("Todos los días", "Every day", "כל יום"))}</h2><ul class="lista ms-lista">
        ${fila("#/diario", I.reloj || I.estudio, L("Jitas y Rambam", "Chitas and Rambam", "חת״ת ורמב״ם"), L("El estudio de hoy", "Today's study", "הלימוד של היום"))}
        ${fila("#/tefila/shajarit", I.estudio, L("El sidur", "The siddur", "הסידור"), L("Con traducción y fonética", "With translation and transliteration", "עם תרגום ותעתיק"))}
        ${fila("#/dedicaciones", I.corazon, L("Dedicaciones", "Dedications", "הקדשות"), L("Dedicá el estudio a alguien", "Dedicate study to someone", "להקדיש לימוד"))}</ul></div>`);
    llenarDestacado();
  }
  window.Mundo = { pantallaExplorar, htmlDestacado, llenarDestacado, pantallaTz, pantallaHebreo, atarCinta, cargarTz, proximos, enDias, inicial, TEMAS, fon, L, L3 };
})();
