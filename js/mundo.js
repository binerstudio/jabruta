// Jabruta · Tzadikim (biografías) y Aprender hebreo.
(function () {
  const J = () => window.Jabruta, X = () => window.Jabruta.x, E = () => window.Extras;
  const lg = () => (X() && X().prefs.idiomaApp) || "es";
  const L = (es, en, he) => ({ es, en, he })[lg()] || es;
  const L3 = (o) => (typeof o === "string" ? o : o[lg()] || o.es);
  const plano = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u0591-\u05C7]/g, "");
  const cab = (k, sub, extra) => { const v = E().SECC[k], { esc } = J(); return `<section class="sx-cab"><img src="assets/ui/${k === "hebreo" ? E().imgHebreo() : v.img}.webp" alt="" width="353" height="360"><h1>${esc(L3(v.t))}</h1><p>${esc(sub || L3(v.s))}</p>${extra || ""}</section>`; };

  /* =========================================================
     Tzadikim: lista por época, buscador, próximo iortzait y la vida de cada uno
     ========================================================= */
  let tz = null, epoca = "";
  let tzLg = "";
  const cargarTz = () => tz && tzLg === lg() ? Promise.resolve(tz) : Promise.all([fetch("data/tzadikim.json").then((r) => r.json()), lg() === "he" ? fetch("data/tzadikim-he.json").then((r) => r.json()).catch(() => null) : null]).then(([d, h]) => {
    tzLg = lg(); if (h) d.tzadikim.forEach((x) => { const k = h[x.id]; if (k) Object.assign(x, k, { bus: [x.bus, x.n, x.frase].join(" "), n: x.he, enHe: true }); });
    return (tz = d);
  });
  const MES = { Tishri: ["Tishrei", "תשרי"], Heshvan: ["Jeshván", "חשון"], Kislev: ["Kislev", "כסלו"], Tevet: ["Tevet", "טבת"], Shevat: ["Shvat", "שבט"], Adar: ["Adar", "אדר"], "Adar I": ["Adar", "אדר"], "Adar II": ["Adar", "אדר"], Nisan: ["Nisán", "ניסן"], Iyar: ["Iyar", "אייר"], Sivan: ["Siván", "סיון"], Tamuz: ["Tamuz", "תמוז"], Av: ["Av", "אב"], Elul: ["Elul", "אלול"] };
  const fechaIor = (y) => lg() === "he" ? `${J().gem(y[0])} ב${MES[y[1]][1]}` : `${y[0]} ${lg() === "es" ? "de " : ""}${MES[y[1]][0]}`;
  // Cuántos días faltan para cada iortzait (0 = hoy)
  function proximos(d) {
    if (!window.Luach) return [];
    const con = d.tzadikim.filter((x) => x.yar), out = [], vistos = new Set(), hoy = new Date();
    for (let k = 0; k < 390 && vistos.size < con.length; k++) {
      const f = new Date(hoy); f.setHours(12, 0, 0, 0); f.setDate(f.getDate() + k); const h = window.Luach.heb(f);
      // En un año común no hay Adar I: ese iortzait cae en Adar. El de Adar, en año bisiesto, en Adar II.
      for (const x of con) if (!vistos.has(x.id) && x.yar[0] === h.d && (x.yar[1] === h.m || (x.yar[1] === "Adar" && h.m === "Adar II") || (/^Adar I/.test(x.yar[1]) && h.m === "Adar"))) { vistos.add(x.id); out.push({ x, k, f }); }
    }
    return out;
  }
  const enDias = (k) => k === 0 ? L("Hoy", "Today", "היום") : k === 1 ? L("Mañana", "Tomorrow", "מחר") : L(`En ${k} días`, `In ${k} days`, `בעוד ${k} ימים`);
  const inicial = (x) => plano(x.he).replace(/^(רבי|הרבי|רבן|אדמו״ר|הרבנית|הבעל|רבנו) /, "").replace(/^ה(?=[א-ת]{3}|[א-ת]{1,2}[״"])/, "").charAt(0);
  // Vida larga por capítulos: un archivo por tzadik, que se baja recién al abrirlo
  let conVida = null; const vidas = {};
  const js = (u) => fetch(u).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  async function vida(id) {
    if (!conVida) { const l = await js("data/vidas/indice.json"); if (!l) return null; conVida = new Set(l); }
    if (!conVida.has(id)) return null;
    const v = vidas[id] || (vidas[id] = (await js(`data/vidas/${id}.json`)) || ((await js("data/vidas-todas.json")) || {})[id]) /* el segundo se baja solo, para leer sin internet */; return v ? v[lg()] || v.es : null;
  }
  function pantallaTz(id) {
    const { esc, barra, pintar } = J(), v = E().SECC.tzadikim, hash = location.hash;
    Promise.all([cargarTz(), id ? vida(id) : null]).then(([d, larga]) => {
      if (id && location.hash !== hash) return;
      const lista = d.tzadikim, m = id && lista.find((x) => x.id === id), ep = (x) => d.epocas.find((e) => e.id === x.ep), nom = (x) => lg() === "he" ? x.he : x.n;
      if (m) {
        barra({ titulo: nom(m), atras: "#/tzadikim" });
        const sig = lista[(lista.indexOf(m) + 1) % lista.length], p = proximos(d).find((q) => q.x === m);
        const libros = m.libros.map((l) => X().obraPorId(l)).filter(Boolean);
        pintar(`<article class="ms-hist tz-vida"><div class="tz-sello" lang="he" aria-hidden="true"><span>${esc(inicial(m))}</span></div>
          <h1>${esc(nom(m))}</h1>${lg() === "he" ? "" : `<p class="tz-he" lang="he" dir="rtl">${esc(m.he)}</p>`}<p class="ms-quien">${esc(m.frase)}</p>
          ${E().acciones(E().btnOir([{ txt: m.n + ". " + m.frase + ".", lang: m.enHe ? "he" : "es" }].concat(m.txt.concat((larga || []).flatMap(([t, ps]) => [t + "."].concat(ps))).map((t) => ({ txt: t, lang: m.enHe ? "he" : "es" })), [{ txt: m.lleva, lang: m.enHe ? "he" : "es" }])), E().btnCompartir(m.n, m.frase + "\n\n" + m.txt.join("\n\n"), "#/tzadikim/" + m.id))}
          ${lg() === "en" ? E().notaEs() : ""}<dl class="tz-datos"><div><dt>${esc(L("Época", "When", "תקופה"))}</dt><dd>${esc(m.vivio.replace(/\d{4}–\d{4}/, (z) => (lg() === "he" ? "\u2066" + z + "\u2069" : z)))}</dd></div><div><dt>${esc(L("Dónde", "Where", "איפה"))}</dt><dd>${esc(m.donde)}</dd></div>${m.yar ? `<div><dt>${esc(L("Iortzait", "Yahrzeit", "יארצייט"))}</dt><dd>${esc(fechaIor(m.yar))}${p && p.k <= 30 ? ` <em>${esc(enDias(p.k))}</em>` : ""}</dd></div>` : ""}</dl>
          ${larga ? `<div class="tz-corta">${m.txt.map((t) => `<p>${esc(t)}</p>`).join("")}</div>
          <nav class="tz-caps" aria-label="${esc(L("Capítulos", "Chapters", "פרקים"))}"><small>${esc(L("Su vida", "Their life", "תולדות חייו"))} · ${Math.max(2, Math.round(larga.reduce((n, c) => n + c[1].join(" ").split(/\s+/).length, 0) / 170))} ${esc(L("min de lectura", "min read", "דקות קריאה"))}</small><ol>${larga.map((c, i) => `<li><button type="button" data-cap="${i}">${esc(c[0])}</button></li>`).join("")}</ol></nav>
          ${larga.map((c, i) => `<section class="tz-cap" id="cap-${i}"><h2>${esc(c[0])}</h2>${c[1].map((t) => `<p>${esc(t)}</p>`).join("")}</section>`).join("")}` : m.txt.map((t) => `<p>${esc(t)}</p>`).join("")}
          <aside class="tz-lleva"><small>${esc(L("Para llevarte", "To take with you", "לקחת לדרך"))}</small><b>${esc(m.lleva)}</b></aside>
          <div data-tz-hist></div>
          ${libros.length ? `<h2 class="bj-cat">${esc(L("Para estudiar", "To study", "ללימוד"))}</h2><ul class="lista ms-lista">${libros.map((o) => `<li><a class="fila ms-fila" href="#/obra/${esc(o.id)}"><span class="ms-n">${J().I ? J().I.biblioteca || "📖" : "📖"}</span><span class="fila-txt"><b>${esc(J().nom(o.titulo))}</b></span></a></li>`).join("")}</ul>` : ""}
          <a class="btn pri ms-sig" href="#/tzadikim/${esc(sig.id)}">${esc(L("Siguiente", "Next", "הבא"))}: ${esc(nom(sig))} ›</a>
          <p class="ms-fuente">${esc(L("Resumen escrito por Jabruta a partir de lo que se cuenta y se sabe de cada uno. Algunas fechas son aproximadas. ¿Viste un error? Avisanos.", "Summary written by Jabruta. Some dates are approximate. Spotted a mistake? Let us know.", "סיכום של חברותא לפי מה שידוע ומסופר על כל אחד. חלק מהתאריכים משוערים. ראיתם טעות? כתבו לנו."))}</p></article>`);
        document.querySelectorAll("[data-cap]").forEach((b) => (b.onclick = () => { const s = document.getElementById("cap-" + b.dataset.cap); if (s) scrollTo({ top: s.getBoundingClientRect().top + scrollY - 74, behavior: "smooth" }); }));
        if (m.hist.length) E().cargarMaasiot().then((mm) => {
          const c = document.querySelector("[data-tz-hist]"), hs = m.hist.map((h) => mm.find((y) => y.id === h)).filter(Boolean); if (!c || !hs.length) return;
          c.innerHTML = `<h2 class="bj-cat">${esc(L("Sus historias", "Stories", "סיפורים"))}</h2><ul class="lista ms-lista">${hs.map((h, i) => `<li><a class="fila ms-fila" href="#/maasiot/${esc(h.id)}"><span class="ms-n">${lg() === "he" ? J().gem(i + 1) : i + 1}</span><span class="fila-txt"><b>${esc(h.t)}</b></span></a></li>`).join("")}</ul>`;
        }).catch(() => {});
        return;
      }
      barra({ titulo: L3(v.t), atras: "#/explorar" });
      let q = ""; const px = proximos(d)[0];
      const fila = (x) => `<li><a class="fila ms-fila" href="#/tzadikim/${esc(x.id)}"><span class="tz-mini" lang="he" aria-hidden="true">${esc(inicial(x))}</span><span class="fila-txt"><b>${esc(nom(x))}</b><small>${esc(x.frase)}</small></span></a></li>`;
      const filas = () => d.epocas.filter((e) => !epoca || e.id === epoca).map((e) => {
        const r = lista.filter((x) => x.ep === e.id && (!q || plano([x.n, x.he, x.bus, x.donde, x.frase].join(" ")).includes(q)));
        return r.length ? `<li class="ms-cat-tit">${esc(L3(e.t))}</li>` + r.map(fila).join("") : "";
      }).join("") || `<li class="ms-nada">${esc(L("No encontramos a nadie con ese nombre.", "No one found with that name.", "לא מצאנו אף אחד בשם הזה."))}</li>`;
      pintar(`${cab("tzadikim", L3(v.s) + " · " + lista.length, `<label class="sx-buscar"><input type="search" id="tz-q" placeholder="${esc(L("Buscar un tzadik…", "Search…", "חיפוש צדיק…"))}"></label>`)}
        ${px ? `<a class="tz-prox" href="#/tzadikim/${esc(px.x.id)}"><span class="tz-mini" lang="he" aria-hidden="true">${esc(inicial(px.x))}</span><span><small>${esc(px.k ? L("Próximo iortzait", "Next yahrzeit", "היארצייט הבא") : L("Hoy es el iortzait de", "Today is the yahrzeit of", "היום היארצייט של"))}</small><b>${esc(nom(px.x))}</b></span><em>${esc(px.k ? enDias(px.k) : fechaIor(px.x.yar))}</em></a>` : ""}
        <div class="ms-cats" role="group">${[{ id: "", t: { es: "Todos", en: "All", he: "הכול" } }].concat(d.epocas).map((e) => `<button data-tzep="${e.id}" aria-pressed="${epoca === e.id}">${esc(L3(e.t))}</button>`).join("")}</div>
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
  const FON = { "אֹזֶן": "ozen", "תַּפּוּחַ": "tapúaj", "שֻׁלְחָן": "shuljan", "סָבְתָא": "savta", "מִצְוָה": "mitzvá" };
  const fon = (h) => { const a = X() && X().prefs.pron === "ashk"; return (!a && FON[h]) || (window.Fonetica ? h.split(" ").map((p) => window.Fonetica.texto(p, a)).join(" ").toLowerCase() : ""); };
  const idx = () => (lg() === "en" ? 1 : 0);
  const oir = (he) => E().btnOir([{ txt: he, lang: "he" }]);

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
      barra({ titulo: L("Las letras", "The letters", "האותיות"), atras: "#/hebreo" });
      pintar(`<div class="hb-pant"><p class="hb-intro">${esc(L("Se lee de derecha a izquierda. Tocá una letra para ver cómo suena.", "Hebrew reads right to left. Tap a letter to see how it sounds.", "לחצו על אות."))}</p>
        <div class="hb-letras" dir="rtl">${LETRAS.map((l, i) => `<button data-hb="${i}"><b lang="he">${l[0]}</b><small dir="ltr">${esc(l[1].split(" / ")[0])}</small></button>`).join("")}</div>
        <a class="btn pri ms-sig" href="#/hebreo/puntitos">${esc(L("Ver los puntitos", "See the vowels", "הניקוד"))} ›</a></div>`);
      document.querySelectorAll("[data-hb]").forEach((b) => (b.onclick = () => hojaLetra(+b.dataset.hb))); return;
    }
    if (sub === "puntitos") {
      barra({ titulo: L("Los puntitos", "The vowels", "הניקוד"), atras: "#/hebreo" });
      pintar(`<div class="hb-pant"><p class="hb-intro">${esc(L("Las letras son consonantes. Los puntitos te dicen qué vocal va después.", "Letters are consonants. The dots tell you which vowel follows.", "הניקוד."))}</p>
        <ul class="hb-voc">${VOCALES.map((x) => `<li><b lang="he">${x[0] === "וּ" ? "מוּ" : "מ" + x[0]}</b><span><strong>${esc(x[1])}${x[2] ? ` · «${x[2]}»` : ""}</strong><small>${esc(x[3][en])}</small></span><span class="hb-voc-ej"><b lang="he" dir="rtl">${x[4]}</b><small>${esc(fon(x[4]))}</small></span></li>`).join("")}</ul></div>`); return;
    }
    return window.Curso.pantalla(sub);
  }

  /* =========================================================
     Barra deslizable de cuadraditos del inicio
     ========================================================= */
  function atarCinta() {
    const c = document.querySelector(".cinta"); if (!c || c.dataset.lista) return; c.dataset.lista = "1";
    const m = c.querySelector(".medallas"), pos = () => Math.abs(m.scrollLeft), max = () => m.scrollWidth - m.clientWidth;
    const ver = () => c.classList.toggle("fin", max() < 9 || pos() >= max() - 8);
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
    const fi = await window.Apartados.cerca(3).catch(() => null);
    if (fi) r = fi;
    else if (px && px.k <= 1 && n % 2 === 0) r = deTz(px.x, px.k ? L("Mañana es su iortzait", "Yahrzeit tomorrow", "מחר היארצייט") : L("Hoy es su iortzait", "Yahrzeit today", "היום היארצייט"));
    else if (n % 10 === 5) r = { et: L("Una partida corta", "A quick game", "משחק קצר"), t: L("¿Cuánto sabés de Torá?", "How much Torah do you know?", "כמה תורה אתם יודעים?"), s: L("Trivia de 10 preguntas", "10-question trivia", "טריוויה של 10 שאלות"), href: "#/trivia", ic: med("trivia") };
    else if (n % 4 === 0) r = deTz(d.tzadikim[(n / 4 * 7) % d.tzadikim.length], L("Conocé a un tzadik", "Meet a tzaddik", "צדיק אחד להכיר"));
    else if (n % 4 === 1) { const p = await window.Curso.palabraDelDia(Math.floor(n / 4)); r = { et: L("La palabra de hoy", "Word of the day", "המילה של היום בספרדית"), t: p.t, he: lg() !== "he", s: p.f + " · " + p.n, href: "#/hebreo", ic: `<img src="assets/ui/${E().imgHebreo()}.webp" alt="" width="353" height="360">` }; }
    else if (n % 4 === 2) { const ms = await E().cargarMaasiot(), m = ms[(Math.floor(n / 4) * 13) % ms.length]; r = { et: L("Una historia para hoy", "A story for today", "סיפור להיום"), t: m.t, s: m.quien, href: "#/maasiot/" + m.id, ic: med("maasiot") }; }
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
    barra({ titulo: L("Explorar", "Explore", "גילוי") });
    const fila = (href, ic, t, s) => `<li><a class="fila ms-fila" href="${href}"><span class="ms-n">${ic}</span><span class="fila-txt"><b>${esc(t)}</b><small>${esc(s)}</small></span></a></li>`;
    pintar(`<div class="exp"><header class="exp-cab"><h1>${esc(L("Explorar", "Explore", "גילוי"))}</h1><p>${esc(L("Todo lo que hay en Jabruta además de los libros", "Everything in Jabruta beyond the books", "כל מה שיש בחברותא חוץ מהספרים"))}</p></header>
      ${htmlDestacado(1)}
      <div class="exp-grilla">${Object.entries(S).map(([k, v]) => `<a class="tile exp-c" href="#/${k}"><img src="assets/ui/${k === "hebreo" ? E().imgHebreo() : v.img}.webp" alt="" width="353" height="360"><b>${esc(L3(v.t))}</b><small>${esc(L3(v.s))}</small></a>`).join("")}</div>
      <h2 class="bj-cat">${esc(L("Todos los días", "Every day", "בכל יום"))}</h2><ul class="lista ms-lista">
        ${fila("#/diario", I.reloj || I.estudio, L("Jitas y Rambam", "Chitas and Rambam", "חת״ת ורמב״ם"), L("El estudio de hoy", "Today's study", "הלימוד של היום"))}
        ${fila("#/tefila/shajarit", I.estudio, L("El sidur", "The siddur", "הסידור"), L("Con traducción y fonética", "With translation and transliteration", "עם תרגום ותעתיק"))}
        ${fila("#/dedicaciones", I.corazon, L("Dedicaciones", "Dedications", "הקדשות"), L("Dedicá el estudio a alguien", "Dedicate study to someone", "לימוד לזכות מישהו"))}</ul></div>`);
    llenarDestacado();
  }
  window.Mundo = { LETRAS, VOCALES, pantallaExplorar, htmlDestacado, llenarDestacado, pantallaTz, pantallaHebreo, atarCinta, cargarTz, proximos, enDias, inicial, fon, L, L3 };
})();
