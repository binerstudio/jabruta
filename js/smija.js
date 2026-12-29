// Jabruta · Smijá: melijá, basar bejalav y taarovot, siman por siman.
// Textos: los mismos libros de la biblioteca. Explicaciones amplias: data/smija/<siman>.json. Preguntas: data/smija.json.
(function () {
  "use strict";
  const J = () => window.Jabruta, X = () => window.Jabruta.x, E = () => window.Extras;
  const lg = () => (X() && X().prefs.idiomaApp) || "es";
  const L = (es, en, he) => ({ es, en, he })[lg()] || es;
  const L3 = (o) => o[lg()] || o.es;
  const esc = (s) => J().esc(s), alm = () => X().alm;
  const OBRA = { sa: "shulchan-aruj-yore-dea", shaj: "shaj-yore-dea", taz: "taz-yore-dea" };
  const NOM = { sa: { es: "Shulján Aruj", en: "Shulchan Aruch", he: "שולחן ערוך" }, shaj: { es: "Shaj", en: "Shach", he: "ש״ך" }, taz: { es: "Taz", en: "Taz", he: "ט״ז" }, preguntas: { es: "Preguntas", en: "Questions", he: "שאלות" } };
  const TEMAS = [
    { id: 1, a: 69, b: 78, t: { es: "Melijá", en: "Melichah (salting)", he: "הלכות מליחה" }, s: { es: "Sacar la sangre de la carne", en: "Removing blood from meat", he: "הוצאת הדם מן הבשר" } },
    { id: 2, a: 87, b: 97, t: { es: "Basar bejalav", en: "Basar b'chalav (meat and milk)", he: "הלכות בשר בחלב" }, s: { es: "Carne con leche", en: "Meat with milk", he: "איסור בשר בחלב" } },
    { id: 3, a: 98, b: 111, t: { es: "Taarovot", en: "Ta'arovot (mixtures)", he: "הלכות תערובות" }, s: { es: "Lo prohibido que se mezcló", en: "Forbidden food that got mixed in", he: "איסור שנתערב בהיתר" } },
  ];
  const MAS = { "bavli-julin": ["Julín", "Chullin", "חולין"], "bavli-pesajim": ["Pesajim", "Pesachim", "פסחים"], "bavli-avoda-zara": ["Avodá Zará", "Avodah Zarah", "עבודה זרה"], "bavli-beitza": ["Beitzá", "Beitzah", "ביצה"], "bavli-guitin": ["Guitín", "Gittin", "גיטין"], "bavli-yevamot": ["Yevamot", "Yevamot", "יבמות"], "bavli-zevajim": ["Zevajim", "Zevachim", "זבחים"] };
  const daf = (g) => { const [o, d] = g.split("/"), m = MAS[o], n = parseInt(d); return L(`${m[0]} ${d}`, `${m[1]} ${d}`, `${m[2]} ${J().gem(n).replace(/[״׳]/g, "")}${/b$/.test(d) ? "." + "" : "."}`.replace(/\.$/, /b$/.test(d) ? " ע״ב" : " ע״א")); };
  let idx = null, heb = null; const amp = {}, ampHe = {};
  // En hebreo, las preguntas y las explicaciones salen de data/smija/he*.json; lo que todavía no está queda en castellano
  const cargarHe = () => (lg() !== "he" || heb ? Promise.resolve() : fetch("data/smija/he.json").then((r) => { if (!r.ok) throw 0; return r.json(); }).then((d) => { heb = d; }).catch(() => {}));
  const cargarAmpHe = (n) => (lg() !== "he" ? Promise.resolve({}) : ampHe[n] ? Promise.resolve(ampHe[n]) : !enHe(n).a ? Promise.resolve({}) : fetch(`data/smija/he-${n}.json`).then((r) => (r.ok ? r.json() : {})).then((d) => (ampHe[n] = d)).catch(() => ({})));
  const enHe = (n) => (lg() === "he" && heb && heb[n]) || {};
  // Las preguntas de un siman: [id, seif, tipo, datos, idioma]. En hebreo, solo las que ya están en hebreo (o todas en castellano si no hay ninguna)
  function pregs(s) {
    const h = enHe(s.n), r = [], he = !!h.p, sale = new Set(he ? [] : s.q || []);
    const de = (k, l, q) => (l || []).forEach((x, i) => { if (he ? (q || [])[i] : !(k === "" && sale.has(i))) r.push([s.n + "." + k + i, x[0], k, he ? q[i] : x.slice(1), he ? "he" : "es"]); });
    de("", s.p, h.p); de("m", s.m, h.m); de("e", s.e, h.e);
    if (he) (h.w || []).forEach((x, i) => r.push([s.n + ".w" + i, x[4], "w", x, "he"]));
    return r;
  }
  const total = (s) => pregs(s).length;
  const cargar = () => cargarHe().then(() => cargarIdx());
  const cargarIdx = () => (idx ? Promise.resolve(idx) : fetch("data/smija.json").then((r) => { if (!r.ok) throw 0; return r.json(); }).then((d) => (idx = d)));
  const cargarAmp = (s) => (!s.a ? Promise.resolve({ x: {}, t: {} }) : amp[s.n] ? Promise.resolve(amp[s.n]) : fetch(`data/smija/${s.n}.json`).then((r) => { if (!r.ok) throw 0; return r.json(); }).then((d) => (amp[s.n] = d)));
  const falla = () => J().aviso(L("No se pudo cargar. Probá de nuevo.", "Couldn't load. Try again.", "הטעינה נכשלה."));
  const num = (n) => (lg() === "he" ? J().gem(n) : n);
  const tit = (s) => (lg() === "he" ? s.he : s.t);
  const temaDe = (n) => TEMAS.find((t) => n >= t.a && n <= t.b);

  /* ===== Avance: usa los mismos tildes de los libros, así se guarda en la cuenta ===== */
  const est = () => X().datos.est;
  function hechos() { const h = {}; Object.keys(est()).forEach((r) => { const p = r.split("."), k = Object.keys(OBRA).find((o) => OBRA[o] === p[0]); if (k) { const c = k + p[1]; h[c] = (h[c] || 0) + 1; } }); return h; }
  const KS = ["sa", "shaj", "taz"];
  const av = (s, h) => { const n = s.c.reduce((a, b) => a + b, 0), y = KS.reduce((a, k, i) => a + Math.min(s.c[i], h[k + s.n] || 0), 0); return { n, y, p: Math.round((y / n) * 100) }; };
  const Q = () => alm().get("smijaQ", { v: {}, rec: {} });
  const sabe = (s, S) => pregs(s).filter((q) => (S.v[q[0]] || 0) > 0).length;

  const aviso = () => `<p class="sm-aviso">${esc(L("Esto te ayuda a prepararte. La smijá la da un rav después de tomarte examen, y en la práctica siempre se le pregunta a un rav. Las explicaciones están en revisión: si algo no te cierra, fijate en el hebreo.", "This helps you prepare. Semichah is given by a rav after an exam, and for practice always ask a rav. The explanations are under review: if something seems off, check the Hebrew.", "הלימוד כאן הוא הכנה בלבד. הסמיכה ניתנת על ידי רב אחרי מבחן, ולמעשה יש לשאול רב."))}</p>`;
  const soloEs = (ok) => (lg() === "es" || ok ? "" : `<p class="ms-enes">${esc(L("", "The explanations and questions are only in Spanish for now.", "הביאורים והשאלות מופיעים בינתיים בספרדית בלבד."))}</p>`);

  function inicio() {
    const { barra, pintar } = J(), v = E().SECC.smija;
    barra({ titulo: L3(v.t), atras: "#/explorar" });
    const h = hechos(), S = Q(), T = idx.reduce((a, s) => { const x = av(s, h); a.n += x.n; a.y += x.y; return a; }, { n: 0, y: 0 });
    const ult = alm().get("smijaUlt", null), su = ult && idx.find((s) => s.n === ult.n), preg = idx.reduce((a, s) => a + total(s), 0), ok = idx.reduce((a, s) => a + sabe(s, S), 0);
    const plan = alm().get("smijaPlan", null);
    pintar(`<section class="sx-cab"><img src="assets/ui/${v.img}.webp" alt="" width="353" height="360"><h1>${esc(L3(v.t))}</h1><p>${esc(L("Los tres temas clásicos de Ioré Deá, con el Shaj, el Taz y preguntas en cada siman", "The three classic Yoreh De'ah topics, with Shach, Taz and questions in every siman", "שלושת הנושאים הקלאסיים ביורה דעה, עם ש״ך, ט״ז ושאלות בכל סימן"))}</p></section>
      <div class="ap-marc"><div><b>${Math.floor((T.y / T.n) * 100)}%</b><small>${esc(L("estudiado", "studied", "נלמד"))}</small></div><div><b>${idx.filter((s) => av(s, h).p === 100).length}/${idx.length}</b><small>${esc(L("simanim completos", "simanim finished", "סימנים שהושלמו"))}</small></div><div><b>${ok}/${preg}</b><small>${esc(L("preguntas que sabés", "answers you know", "תשובות שידעתם"))}</small></div></div>
      <a class="ap-jugar" href="#/smija/${su ? su.n + (ult.k && ult.k !== "sa" ? "-" + ult.k : "") : 87}"><span><b>${esc(su ? L("Seguir estudiando", "Keep studying", "להמשיך ללמוד") : L("Empezar", "Start", "להתחיל"))}</b><small>${esc(L("Siman", "Siman", "סימן") + " " + num(su ? su.n : 87) + " · " + tit(su || idx.find((s) => s.n === 87)))}</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l11-6.500z" fill="currentColor"/></svg></a>
      <details class="sm-plan"${plan ? "" : ""}><summary><b>${esc(L("Mi plan", "My plan", "התוכנית שלי"))}</b><small id="sm-res">${esc(resumenPlan(plan, T))}</small></summary><div class="sm-pl"><p>${esc(L("¿Para cuándo querés terminar?", "When do you want to finish?", "מתי תרצו לסיים?"))}</p><div class="sm-plz" role="group">${[3, 6, 12, 24].map((m) => `<button data-plz="${enMeses(m)}" aria-pressed="${!!plan && plan.f === enMeses(m)}">${esc(({ 3: L("3 meses", "3 months", "3 חודשים"), 6: L("6 meses", "6 months", "חצי שנה"), 12: L("1 año", "1 year", "שנה"), 24: L("2 años", "2 years", "שנתיים") })[m])}</button>`).join("")}</div><label class="sm-otra"><span id="sm-ft">${esc(fechaLinda(plan))}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16M8 3v4M16 3v4M5.500 5h13A1.500 1.500 0 0 1 20 6.500v12a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18.500v-12A1.500 1.500 0 0 1 5.500 5z" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"/></svg><input type="date" id="sm-f" aria-label="${esc(L("Elegir la fecha", "Choose the date", "בחירת תאריך"))}" value="${esc((plan && plan.f) || "")}" min="${iso(new Date(Date.now() + 864e5))}"></label></div></details>
      ${btnBaja(L("Descargar para estudiar sin internet", "Download to study offline", "הורדה ללימוד בלי אינטרנט"))}
      ${TEMAS.map((t) => { const ss = idx.filter((s) => s.n >= t.a && s.n <= t.b); return `<h2 class="bj-cat">${esc(L3(t.t))} <span>${num(t.a)}–${num(t.b)}</span></h2><p class="sm-sub">${esc(L3(t.s))}</p><ul class="lista ms-lista">${ss.map((s) => { const x = av(s, h), q = sabe(s, S); return `<li><a class="fila ms-fila sm-fila" href="#/smija/${s.n}"><span class="sm-aro${x.p === 100 ? " ok" : ""}" style="--p:${x.p}"><i>${num(s.n)}</i></span><span class="fila-txt"><b>${esc(tit(s))}</b><small>${s.c[0]} ${esc(L("seifim", "seifim", "סעיפים"))} · ${total(s)} ${esc(L("preguntas", "questions", "שאלות"))}${q ? ` (${q} ✓)` : ""}</small></span></a></li>`; }).join("")}</ul><a class="btn sm-ex" href="#/smija/examen-${t.id}">${esc(L("Examen de ", "Exam: ", "מבחן: ") + L3(t.t))}</a>`; }).join("")}
      <a class="btn pri sm-ex" href="#/smija/examen">${esc(L("Examen de todo", "Exam on everything", "מבחן על הכול"))}</a>${aviso()}`);
    const f = document.getElementById("sm-f");
    const poner = (v) => { const p = v ? { f: v } : null; alm().set("smijaPlan", p); document.getElementById("sm-res").textContent = resumenPlan(p, T); document.getElementById("sm-ft").textContent = fechaLinda(p); document.querySelectorAll("[data-plz]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.plz === v))); };
    f.onchange = () => poner(f.value); f.onclick = () => { try { f.showPicker(); } catch (e) { /* lo abre el navegador solo */ } };
    document.querySelectorAll("[data-plz]").forEach((b) => (b.onclick = () => { f.value = b.dataset.plz; poner(b.dataset.plz); }));
  }
  const enMeses = (m) => { const d = new Date(); d.setMonth(d.getMonth() + m); return iso(d); };
  const fechaLinda = (p) => (p && p.f ? new Date(p.f + "T12:00:00").toLocaleDateString({ es: "es-AR", en: "en-US", he: "he-IL" }[lg()], { day: "numeric", month: "long", year: "numeric" }) : L("Elegir otra fecha", "Pick another date", "בחירת תאריך אחר"));
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function resumenPlan(p, T) {
    const q = T.n - T.y; if (!q) return L("Terminaste todo. ¡Mazal tov!", "You finished everything. Mazal tov!", "סיימתם הכול. מזל טוב!");
    if (!p || !p.f) return L("Elegí una fecha y te decimos cuánto por día", "Pick a date and we'll tell you how much per day", "בחרו תאריך ונאמר לכם כמה ללמוד בכל יום");
    // Shabat no se marca en el teléfono: se reparte entre los demás días
    const hoy = new Date(); hoy.setHours(12, 0, 0, 0); const fin = new Date(p.f + "T12:00:00"); let d = 0; for (const x = new Date(hoy); x <= fin && d < 5000; x.setDate(x.getDate() + 1)) if (x.getDay() !== 6) d++;
    if (fin <= hoy || !d) return L("Elegí una fecha más adelante", "Pick a later date", "בחרו תאריך מאוחר יותר");
    const n = Math.ceil(q / d); return L(`${n} ${n === 1 ? "párrafo" : "párrafos"} por día, sin contar Shabat`, `${n} ${n === 1 ? "paragraph" : "paragraphs"} a day, not counting Shabbat`, `${n === 1 ? "קטע אחד" : n + " קטעים"} ביום, בלי שבת`);
  }

  /* ===== Un siman ===== */
  // En la explicación, el comienzo corto de cada párrafo va en negrita
  const parrafos = (t) => t.split(/\n+/).filter((x) => x.trim()).map((x) => { const m = !/^\d/.test(x) && /^(.{4,46}?[.?:])\s+(?=\S)/.exec(x); return `<p>${m ? `<b>${esc(m[1])}</b> ${esc(x.slice(m[0].length))}` : esc(x)}</p>`; }).join("");
  function siman(n, k) {
    const { barra, pintar, gem } = J(), i = idx.findIndex((s) => s.n === n), s = idx[i]; if (!s) return inicio();
    const aqui = location.hash, T = temaDe(n), h = hechos(), S = Q();
    alm().set("smijaUlt", { n, k });
    barra({ titulo: L("Siman ", "Siman ", "סימן ") + num(n), atras: "#/smija" });
    const pest = KS.concat("preguntas").map((x, j) => `<a href="#/smija/${n}${x === "sa" ? "" : "-" + x}" ${x === k ? 'aria-current="page"' : ""}><b>${esc(L3(NOM[x]))}</b><small id="sm-c-${x}">${x === "preguntas" ? `${sabe(s, S)}/${total(s)}` : `${Math.min(s.c[j], h[x + n] || 0)}/${s.c[j]}`}</small></a>`).join("");
    const cab = `<header class="sm-cab"><small>${esc(L3(T.t))}</small><h1>${esc(tit(s))}</h1>${lg() === "he" ? "" : `<p class="sm-he" lang="he" dir="rtl">סימן ${gem(n)} · ${esc(s.he)}</p>`}${lg() === "es" || enHe(n).d ? `<p>${esc(enHe(n).d || s.d)}</p>` : ""}</header>${soloEs(k === "preguntas" ? enHe(n).p : enHe(n).a)}<nav class="sm-pest" aria-label="${esc(L("Partes del siman", "Parts of the siman", "חלקי הסימן"))}">${pest}</nav>`;
    const sig = idx[i + 1], ant = idx[i - 1];
    const otra = { sa: "shaj", shaj: "taz", taz: "preguntas" }[k];
    const pie = `<div class="sm-pie">${otra ? `<a class="btn pri" href="#/smija/${n}-${otra}">${esc(L("Seguir con ", "Continue: ", "המשך: ") + ({ shaj: L("el Shaj", "Shach", "ש״ך"), taz: L("el Taz", "Taz", "ט״ז"), preguntas: L("las preguntas", "questions", "שאלות") })[otra])}</a>` : ""}<div>${ant ? `<a class="btn" href="#/smija/${ant.n}">${esc(L("Siman ", "Siman ", "סימן ") + num(ant.n))}</a>` : ""}${sig ? `<a class="btn" href="#/smija/${sig.n}">${esc(L("Siman ", "Siman ", "סימן ") + num(sig.n))}</a>` : ""}</div></div>`;
    if (k === "preguntas") return pintar(cab + `<div class="sm-qs"><p>${esc(L(`${total(s)} preguntas sobre este siman, para elegir, para marcar varias y para escribir con tus palabras. Si errás una, te explica por qué y vuelve a salir.`, `${total(s)} questions on this siman. If you miss one, it explains why and comes back.`, `${total(s)} שאלות על הסימן: לבחירה, לסימון כמה תשובות, ולכתיבה במילים שלכם. אם טעיתם, תקבלו הסבר והשאלה תחזור.`))}</p><a class="btn pri" href="#/smija/${n}-jugar">${esc(L("Empezar", "Start", "להתחיל"))}</a></div>` + pie + aviso());
    pintar(cab + `<div class="sm-carga" role="status">${esc(L("Abriendo el texto…", "Opening the text…", "הטקסט נפתח…"))}</div>`);
    Promise.all([window.cargarSeccion(OBRA[k], String(n)), cargarAmp(s).catch(() => ({ x: {}, t: {} })), cargarAmpHe(n)]).then(([d, a, aH]) => {
      if (location.hash !== aqui) return;
      if (!d || !(d.segmentos || []).length) throw 0;
      const V = Object.assign({ tr: 1, ex: 1 }, alm().get("smijaVer", {})), nik = X().prefs.capas && X().prefs.capas.nikud;
      const items = d.segmentos.map((g) => {
        const he = nik && g.nikud ? g.nikud : g.original || X().sinNikud(g.nikud), tr = (a.t || {})[g.ref] || (g.traduccion && (g.traduccion[lg()] || g.traduccion.es)) || "", [ex, exL] = explica(g, a, aH);
        const corta = /\[(\.\.\.|…|Resumen)/.test(tr);
        return `<article class="sm-seif" id="sm-${esc(g.ref)}"><div class="sm-top"><span lang="he">${esc(g.num || "")}</span><button class="seif-est" data-sm="${esc(g.ref)}" aria-pressed="${!!est()[g.ref]}" aria-label="${esc(L("Marcar como estudiado", "Mark as studied", "סימון כנלמד"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.200 4.200L19 7" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>${k === "sa" ? botones(s, g) : ""}
          <p class="original" lang="he" dir="rtl">${esc(he)}</p>
          ${tr && lg() !== "he" ? `<div class="sm-tr" lang="${g.traduccion && g.traduccion[lg()] && !(a.t || {})[g.ref] ? lg() : "es"}"><small>${esc(L("Traducción", "Translation", "תרגום"))}</small><p>${esc(tr)}</p>${corta ? `<em>${esc(L("La traducción de este párrafo todavía está resumida.", "This paragraph's translation is still abridged.", ""))}</em>` : ""}</div>` : ""}
          ${ex ? htmlEx(ex, exL) : ""}</article>`;
      });
      const falta = d.segmentos.some((g) => !(a.x || {})[g.ref] && ((g.explicacion && g.explicacion.es) || "").length < 200);
      pintar(cab + `<div class="sm-ver" role="group">${[["tr", L("Traducción", "Translation", "תרגום")], ["ex", L("Explicación", "Explanation", "ביאור")]].filter(([z]) => !(z === "tr" && lg() === "he")).map(([z, t]) => `<button data-smv="${z}" aria-pressed="${!!V[z]}">${esc(t)}</button>`).join("")}<button type="button" class="sm-bic" data-smb="${n}">${IC_BAJA}${esc(L("Descargar", "Download", "הורדה"))}</button></div>
        ${falta ? `<p class="sm-falta">${esc(L("La explicación amplia de este siman todavía se está escribiendo. Mientras, tenés el texto con su traducción y las preguntas.", "The full explanation of this siman is still being written. Meanwhile you have the text with its translation, and the questions.", "הביאור המורחב לסימן הזה עדיין נכתב."))}</p>` : ""}
        <div class="sm-txt${V.tr ? "" : " sin-tr"}${V.ex ? "" : " sin-ex"}">${items.join("")}</div>
        ${k === "sa" ? `<h2 class="bj-cat">${esc(L("De dónde sale", "Sources", "מקורות"))}</h2><div class="sm-fu">${s.g.map((g) => `<a href="#/leer/${esc(g)}">${esc(daf(g))}</a>`).join("")}<a href="#/leer/tur-yd/${n}">${esc(L("Tur", "Tur", "טור"))}</a><a href="#/leer/beit-iosef-yd/${n}">${esc(L("Beit Iosef", "Beit Yosef", "בית יוסף"))}</a></div>` : ""}${pie}${aviso()}`);
      // Los otros dos libros del siman se van guardando, para pasar de uno a otro al instante y sin internet
      KS.filter((y) => y !== k).forEach((y) => window.cargarSeccion(OBRA[y], String(n), { fondo: false }).catch(() => {}));
      document.querySelectorAll("[data-smc]").forEach((b) => (b.onclick = () => comentarios(s, d.segmentos.find((g) => g.ref === b.dataset.smr), b.dataset.smc)));
      document.querySelectorAll("[data-sm]").forEach((b) => (b.onclick = () => {
        const r = b.dataset.sm, ya = !!est()[r]; if (ya) delete est()[r]; else est()[r] = { obra: OBRA[k], seccion: String(n), at: Date.now() };
        X().persistir("est"); b.setAttribute("aria-pressed", String(!ya));
        const c = document.getElementById("sm-c-" + k), hh = hechos(); if (c) c.textContent = `${Math.min(s.c[KS.indexOf(k)], hh[k + n] || 0)}/${s.c[KS.indexOf(k)]}`;
        if (!ya && window.UI && window.UI.sonido) try { window.UI.sonido("marcar"); } catch (e) { /* sin sonido */ }
      }));
      document.querySelectorAll("[data-smv]").forEach((b) => (b.onclick = () => { const z = b.dataset.smv; V[z] = V[z] ? 0 : 1; alm().set("smijaVer", V); b.setAttribute("aria-pressed", String(!!V[z])); document.querySelector(".sm-txt").classList.toggle("sin-" + z, !V[z]); }));
    }).catch(() => { const c = document.querySelector(".sm-carga"); if (c && location.hash === aqui) c.textContent = L("No se pudo abrir el texto. Con internet una vez, después queda guardado.", "Couldn't open the text. Open it once online and it stays saved.", "לא ניתן לפתוח את הטקסט. פתחו פעם אחת עם אינטרנט והוא יישמר."); });
  }

  // La explicación de un párrafo y en qué idioma está
  function explica(g, a, aH) { if ((aH || {})[g.ref]) return [aH[g.ref], "he"]; const x = (a.x || {})[g.ref] || (g.explicacion && g.explicacion.es) || ""; return x.length >= 200 || (a.x || {})[g.ref] ? [x, "es"] : ["", "es"]; }
  const htmlEx = (ex, l) => `<div class="sm-ex-t" lang="${l}" dir="${l === "he" ? "rtl" : "ltr"}"><small>${esc(l === "he" ? "ביאור" : L("Explicación", "Explanation (Spanish)", "ביאור (בספרדית)"))}</small>${parrafos(ex)}</div>`;
  // Como en el libro: arriba de cada seif, un botón por comentarista con la cantidad (s.v = a qué seif va cada comentario)
  const deSeif = (s, j, g) => { const m = +g.ref.split(".").pop(); return ((s.v || [])[j] || []).map((x, i) => (x === m ? i + 1 : 0)).filter(Boolean); };
  function botones(s, g) {
    const h = ["shaj", "taz"].map((c, j) => { const l = deSeif(s, j, g); return l.length ? `<button type="button" class="coment-btn" data-smc="${c}" data-smr="${esc(g.ref)}" aria-haspopup="dialog"><bdi>${esc(L3(NOM[c]))}</bdi><span aria-hidden="true">·</span><span>${l.length}</span></button>` : ""; }).join("");
    return h ? `<div class="coment-btns">${h}</div>` : "";
  }
  function comentarios(s, g, c) {
    const nik = X().prefs.capas && X().prefs.capas.nikud, he = (x) => (nik && x.nikud ? x.nikud : x.original || X().sinNikud(x.nikud || "")), l = deSeif(s, c === "shaj" ? 0 : 1, g);
    J().abrirHoja(`<div class="aj-cab"><h2>${esc(L3(NOM[c]))} · ${esc(L("seif ", "seif ", "סעיף ") + num(+g.ref.split(".").pop()))}</h2></div><blockquote class="vc-base" lang="he" dir="rtl">${esc(he(g))}</blockquote><div id="sm-vc"><p class="h-nota">…</p></div>`);
    Promise.all([window.cargarSeccion(OBRA[c], String(s.n)), cargarAmp(s).catch(() => ({ x: {}, t: {} })), cargarAmpHe(s.n)]).then(([d, a, aH]) => {
      const el = document.getElementById("sm-vc"); if (!el) return;
      el.innerHTML = (d.segmentos || []).filter((x) => l.includes(+x.ref.split(".").pop())).map((x) => {
        const t = he(x), dh = /^[^.):]{2,90}[.):]/.exec(t), tr = (a.t || {})[x.ref] || (x.traduccion && (x.traduccion[lg()] || x.traduccion.es)) || "", [ex, exL] = explica(x, a, aH);
        return `<article class="sm-vc"><span class="vc-n" lang="he">${esc(x.num || "")}</span><p class="original" lang="he" dir="rtl">${dh ? `<b>${esc(dh[0])}</b>${esc(t.slice(dh[0].length))}` : esc(t)}</p>${tr && lg() !== "he" ? `<p class="vc-tr" lang="${x.traduccion && x.traduccion[lg()] && !(a.t || {})[x.ref] ? lg() : "es"}">${esc(tr)}</p>` : ""}${ex ? `<details><summary>${esc(L("Explicación", "Explanation (Spanish)", "ביאור"))}</summary>${htmlEx(ex, exL)}</details>` : ""}</article>`;
      }).join("") + `<a class="btn sm-ex" href="#/smija/${s.n}-${c}">${esc(L("Ver completo: ", "Open in full: ", "לפתיחה מלאה: ") + L3(NOM[c]))}</a>`;
    }).catch(() => { const el = document.getElementById("sm-vc"); if (el) el.innerHTML = `<p class="h-nota">${esc(L("No se pudo cargar. Probá de nuevo con internet.", "Couldn't load. Try again online.", "הטעינה נכשלה. נסו שוב עם אינטרנט."))}</p>`; });
  }

  /* ===== Descargar: PDF del siman, o todo guardado en el teléfono ===== */
  const IC_BAJA = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m-4.500-4.500L12 15l4.500-4.500M5 19.500h14"/></svg>';
  const btnBaja = (t, n) => `<button class="btn sm-baja" type="button" data-smb="${n || ""}">${IC_BAJA}<span>${esc(t)}</span></button>`;
  document.addEventListener("click", (e) => { const b = e.target.closest && e.target.closest("[data-smb]"); if (b) hojaBaja(+b.dataset.smb || 0); });
  const guardado = () => { const d = (X().descargas() || {})[OBRA.sa] || [], G = new Set(d.map(String)); return idx.every((s) => G.has(String(s.n))); };
  function hojaBaja(n) {
    const op = Object.assign({ sa: 1, shaj: 1, taz: 1, ex: 1 }, alm().get("smijaPdf", {})), s = idx.find((y) => y.n === n), chk = (k, t) => `<label class="pdf-chk"><input type="checkbox" data-smo="${k}" ${op[k] ? "checked" : ""}><span>${esc(t)}</span></label>`;
    J().abrirHoja(`<div class="sm-bj"><div class="aj-cab"><h2>${esc(L("Descargar", "Download", "הורדה"))}</h2></div>
      ${s ? `<h3>${esc(L("PDF del siman ", "PDF of siman ", "PDF של סימן ") + num(n))}</h3><p>${esc(L("Para imprimir, guardar o mandar.", "To print, save or send.", "להדפסה, לשמירה או לשליחה."))}</p><div class="sm-bjo">${KS.map((k) => chk(k, L3(NOM[k]))).join("")}${chk("ex", L("Con explicación", "With explanation", "עם ביאור"))}</div><button class="btn pri" id="sm-pdf">${esc(L("Crear PDF", "Create PDF", "יצירת PDF"))}</button>` : ""}
      <h3>${esc(L("Todo Smijá sin internet", "All of Semichah offline", "כל הסמיכה בלי אינטרנט"))}</h3><p>${esc(L("Guarda en este teléfono los 35 simanim, con el Shaj, el Taz, las explicaciones y las preguntas.", "Saves all 35 simanim on this phone, with Shach, Taz, explanations and questions.", "שומר בטלפון הזה את 35 הסימנים, עם הש״ך, הט״ז, הביאורים והשאלות."))}</p>
      <button class="btn${s ? "" : " pri"}" id="sm-off" ${guardado() ? "disabled" : ""}>${esc(guardado() ? L("Ya está guardado ✓", "Already saved ✓", "כבר נשמר ✓") : L("Guardar todo", "Save everything", "לשמור הכול"))}</button><p class="sm-bje" role="status" aria-live="polite"></p></div>`);
    const est = document.querySelector(".sm-bje"), pdf = document.getElementById("sm-pdf"), off = document.getElementById("sm-off");
    document.querySelectorAll("[data-smo]").forEach((c) => (c.onchange = () => { op[c.dataset.smo] = c.checked ? 1 : 0; alm().set("smijaPdf", op); pdf.disabled = !KS.some((k) => op[k]); }));
    if (pdf) pdf.disabled = !KS.some((k) => op[k]);
    if (pdf) pdf.onclick = async () => {
      pdf.disabled = true; est.textContent = L("Armando el PDF…", "Building the PDF…", "מכינים את הקובץ…");
      try {
        const [a, aH] = await Promise.all([cargarAmp(s), cargarAmpHe(n)]), he = lg() === "he", datos = [];
        for (const k of KS.filter((y) => op[y])) {
          const d = await window.cargarSeccion(OBRA[k], String(n)); if (!d || !(d.segmentos || []).length) throw 0;
          datos.push({ s: { titulo: { he: `סימן ${J().gem(n)} · ${NOM[k].he}`, es: he ? "" : `Siman ${n} · ${NOM[k].es}`, en: he ? "" : `Siman ${n} · ${NOM[k].en}` } }, cs: [], base: d.segmentos.map((g) => { const [ex, l] = op.ex ? explica(g, a, aH) : ["", ""], t = (a.t || {})[g.ref]; return Object.assign({}, g, { traduccion: he ? null : t ? { es: t, en: (g.traduccion || {}).en || t } : g.traduccion, explicacion: null, exP: ex ? ex.split(/\n+/).filter((x) => x.trim()) : null, exL: l }); }) });
        }
        window.PDF.directo({ id: "smija", titulo: { he: `סמיכה · סימן ${J().gem(n)}`, es: `Smijá · Siman ${n}`, en: `Semichah · Siman ${n}` }, secciones: datos.map((x) => x.s) }, datos, { textos: he ? "he" : "ambos" });
      } catch (e) { est.textContent = L("No se pudo armar. Probá de nuevo con internet.", "Couldn't build it. Try again online.", "לא הצלחנו. נסו שוב עם אינטרנט."); pdf.disabled = false; }
    };
    off.onclick = async () => {
      off.disabled = true; const o = X().obraPorId(OBRA.sa), pc = (x) => { est.textContent = L("Guardando… ", "Saving… ", "שומרים… ") + Math.round(x) + "%"; };
      try {
        pc(0); await X().descargarSecciones(o, idx.map((y) => String(y.n)), (h, t) => pc((h / t) * 85));
        let i = 0; for (const y of idx) { await cargarAmp(y); if (heb && (heb[y.n] || {}).a) await cargarAmpHe(y.n); pc(85 + (++i / idx.length) * 15); }
        off.textContent = L("Ya está guardado ✓", "Already saved ✓", "כבר נשמר ✓"); est.textContent = L("Listo. Ya podés estudiar sin internet.", "Done. You can now study offline.", "מוכן. אפשר ללמוד בלי אינטרנט.");
      } catch (e) { est.textContent = L("Se cortó. Probá de nuevo con internet.", "It stopped. Try again online.", "ההורדה נקטעה. נסו שוב עם אינטרנט."); off.disabled = false; }
    };
  }

  /* ===== Respuestas escritas =====
     Cada pregunta trae ideas que tienen que estar, y muchas formas de decir cada una. Se aceptan otras terminaciones y errores de tipeo. */
  const NUMS = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce quince veinte treinta cuarenta cincuenta sesenta setenta ochenta noventa cien שש שלוש ששים שבעים שמונים חמישים תשעים".split(" ");
  const llano = (t) => X().sinNikud(String(t).toLowerCase()).normalize("NFD").replace(/[\u0300-\u036f\u0591-\u05c7]/g, "").replace(/[״"׳']/g, "").replace(/[^a-z0-9א-ת]+/g, " ").trim();
  function lev(a, b) { let f = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const g = [i]; for (let j = 1; j <= b.length; j++) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] !== b[j - 1])); f = g; } return f[b.length]; }
  function igual(w, k) {
    if (w === k) return true; if (/\d/.test(k) || NUMS.includes(k) || NUMS.includes(w)) return false;
    if (/[א-ת]/.test(k)) { const q = w.replace(/^[ושהבלכמ]{1,3}(?=.{2})/, ""); return k.length > 2 && (q === k || w.includes(k) || (k.length > 3 && Math.min(lev(w, k), lev(q, k)) <= 1)); }
    if (k.length < 4 || w.length < 4) return false;
    let c = 0; while (c < k.length && w[c] === k[c]) c++;
    if (c >= 4 && c >= Math.max(w.length, k.length) * 0.6) return true;
    return k.length > 5 && lev(w, k) <= (k.length > 8 ? 2 : 1);
  }
  function corregir(txt, claves) {
    const w = llano(txt).split(" ").filter(Boolean);
    if (w.length < 6 && /^(no (lo |la )?(se|recuerdo|me acuerdo|tengo idea)|ni idea|לא יודע|אין לי מושג)/.test(w.join(" "))) w.length = 0;
    const esta = (f) => { const k = llano(f).split(" "); return w.some((_, i) => k.every((y, j) => w[i + j] !== undefined && igual(w[i + j], y))); };
    return claves.split(";").map((g) => { const f = g.split("/"); return { t: f[0].trim(), ok: f.some(esta) }; });
  }

  /* ===== Preguntas y examen ===== */
  const mezclar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function jugar(lista, op) {
    const { barra, pintar } = J(), aqui = location.hash; barra({ titulo: op.t, atras: op.atras });
    const S = Q(), todas = lista.flatMap((s) => pregs(s).map(([id, f, k, d, l]) => {
      const q = { id, s, f, l, q: d[0], x: d[d.length - 1] };
      if (k === "") q.ops = mezclar(d[1].map((o, j) => ({ o, ok: j === 0 })));
      else if (k === "m") { q.v = 1; q.ops = mezclar(d[1].map((o) => ({ o, ok: true })).concat(d[2].map((o) => ({ o, ok: false })))); }
      else { q.r = d[1]; q.k = d[2]; q.x = d[3]; }
      return q;
    }));
    // Primero las erradas y las nuevas; las que ya sabe, al final. En el examen, repartidas al azar.
    const tomar = (a, n) => mezclar(a).sort((a, b) => (S.v[a.id] > 0) - (S.v[b.id] > 0)).slice(0, n), esc6 = tomar(todas.filter((q) => q.r), 6), var6 = tomar(todas.filter((q) => q.v), 6);
    const qs = op.max ? tomar(todas.filter((q) => !q.r && !q.v), op.max - esc6.length - var6.length).concat(esc6, var6) : todas.sort((a, b) => a.f - b.f).sort((a, b) => Math.sign(S.v[a.id] || 0) - Math.sign(S.v[b.id] || 0));
    if (op.max) qs.sort((a, b) => a.s.n - b.s.n || a.f - b.f);
    let i = 0, bien = 0; const mal = [];
    const donde = (q) => L("Siman ", "Siman ", "סימן ") + num(q.s.n) + ", " + L("seif ", "seif ", "סעיף ") + num(q.f);
    const ver = () => {
      if (location.hash !== aqui) return; const q = qs[i]; let ya = false;
      const dir = q.l === "he" ? "rtl" : "ltr";
      pintar(`<div class="ap-juego"><div class="ap-prog"><i style="width:${(i / qs.length) * 100}%"></i></div><p class="ap-num"><span>${esc(donde(q))}</span><b>${i + 1}/${qs.length}</b></p>${i ? "" : soloEs(q.l === "he")}<h2 class="ap-preg sm-preg" lang="${q.l}" dir="${dir}">${esc(q.q)}</h2>${q.r
        ? `<form class="sm-esc" lang="${q.l}" dir="${dir}"><textarea rows="3" maxlength="600" enterkeyhint="done" aria-label="${esc(L("Tu respuesta", "Your answer", "התשובה שלכם"))}" placeholder="${esc(L("Contestá con tus palabras", "Answer in your own words (Spanish)", q.l === "he" ? "כתבו במילים שלכם" : "כתבו במילים שלכם (בספרדית)"))}"></textarea><button class="btn pri" type="submit" disabled>${esc(L("Revisar", "Check", "בדיקה"))}</button><button class="btn sm-nose" type="button">${esc(L("No sé", "I don't know", "לא יודע"))}</button></form>`
        : `${q.v ? `<p class="sm-var">${esc(L("Marcá todas las correctas. Puede ser una sola o varias.", "Mark every correct one. There may be one or several.", "סמנו את כל התשובות הנכונות. ייתכן שיש אחת או כמה."))}</p>` : ""}<div class="ap-ops${q.v ? " varias" : ""}" lang="${q.l}" dir="${dir}">${q.ops.map((o, k) => `<button data-op="${k}" style="--i:${k}"${q.v ? ' role="checkbox" aria-checked="false"' : ""}><i>${q.v ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.200 4.200L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' : (q.l === "he" ? "אבג" : "ABC")[k]}</i><span>${esc(o.o)}</span></button>`).join("")}</div>${q.v ? `<button class="btn pri sm-rev" disabled>${esc(L("Revisar", "Check", "בדיקה"))}</button>` : ""}`}<div class="ap-pie" aria-live="polite" hidden></div></div>`);
      scrollTo(0, 0);
      const anotar = (ok) => { const Z = Q(); Z.v[q.id] = ok ? Math.min(9, Math.max(0, Z.v[q.id] || 0) + 1) : -1; alm().set("smijaQ", Z); };
      const pieDe = (ok, tit, cuerpo) => {
        try { if (navigator.vibrate) navigator.vibrate(ok ? 12 : [20, 40, 20]); } catch (e) { /* sin vibración */ }
        const pie = document.querySelector(".ap-pie"); pie.hidden = false; pie.className = "ap-pie " + (ok ? "si" : "no");
        pie.innerHTML = `<b>${esc(tit)}</b>${cuerpo}<p lang="${q.l}" dir="${dir}">${esc(q.x)}</p><button class="btn pri" data-sig>${esc(i + 1 < qs.length ? L("Seguir", "Continue", "המשך") : L("Ver cómo te fue", "See your result", "לתוצאה"))}</button>`;
        document.querySelector(".ap-prog i").style.width = ((i + 1) / qs.length) * 100 + "%";
        pie.querySelector("[data-sig]").onclick = () => { i++; if (i < qs.length) ver(); else fin(); };
        requestAnimationFrame(() => pie.scrollIntoView({ block: "nearest", behavior: "smooth" }));
        return pie;
      };
      if (q.r) {
        const f = document.querySelector(".sm-esc"), ta = f.querySelector("textarea"), rev = f.querySelector("[type=submit]");
        ta.oninput = () => { rev.disabled = llano(ta.value).length < 1; ta.style.height = "auto"; ta.style.height = Math.min(320, ta.scrollHeight + 2) + "px"; };
        ta.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!rev.disabled) f.requestSubmit ? f.requestSubmit() : rev.click(); } };
        const cerrar = (nada) => {
          if (ya) return; ya = true; ta.disabled = true; ta.blur(); f.classList.add("lista"); f.querySelectorAll("button").forEach((b) => b.remove());
          const g = nada ? [] : corregir(ta.value, q.k), n = g.filter((x) => x.ok).length, ok = !nada && n === g.length, parte = !ok && n > 0, falta = g.filter((x) => !x.ok).map((x) => x.t);
          anotar(ok); if (ok) bien++; else mal.push(q);
          const pie = pieDe(ok, ok ? L("¡Bien!", "Right!", "נכון!") : parte ? L("Casi", "Almost", "כמעט") : nada ? L("La respuesta es:", "The answer is:", "התשובה:") : L("Compará con la respuesta", "Compare with the answer", "השוו לתשובה"),
            `${parte ? `<p>${esc(L("No encontré esto en lo que escribiste: ", "I didn't find this in your answer: ", "לא מצאתי בתשובה שלכם: "))}<bdi>${esc(falta.join(" · "))}</bdi></p>` : ""}<p class="sm-mod" lang="${q.l}" dir="${dir}">${esc(q.r)}</p>`);
          if (!ok && !nada) {
            // Una máquina no entiende todas las formas de decirlo: si estaba bien, lo decide el que estudia
            pie.insertAdjacentHTML("beforeend", `<button class="btn sm-valia">${esc(L("Lo mío estaba bien", "Mine was right", "התשובה שלי הייתה נכונה"))}</button>`);
            pie.querySelector(".sm-valia").onclick = (e) => { anotar(true); bien++; mal.splice(mal.indexOf(q), 1); pie.className = "ap-pie si"; pie.querySelector("b").textContent = L("¡Bien!", "Right!", "נכון!"); e.currentTarget.remove(); };
          }
        };
        f.onsubmit = (e) => { e.preventDefault(); if (!rev.disabled) cerrar(false); }; f.querySelector(".sm-nose").onclick = () => cerrar(true);
        return;
      }
      const bs = [...document.querySelectorAll("[data-op]")];
      if (q.v) {
        const rev = document.querySelector(".sm-rev"), marc = (b) => b.getAttribute("aria-checked") === "true";
        bs.forEach((b) => (b.onclick = () => { if (ya) return; b.setAttribute("aria-checked", String(!marc(b))); rev.disabled = !bs.some(marc); }));
        rev.onclick = () => {
          if (ya) return; ya = true; rev.remove(); let falto = 0, sobro = 0, bienM = 0;
          bs.forEach((b) => { const o = q.ops[+b.dataset.op], m = marc(b); b.disabled = true; if (o.ok) { if (m) bienM++; else falto++; } else if (m) sobro++; b.classList.add(o.ok ? (m ? "si" : "falto") : m ? "no" : "ap"); });
          const ok = !falto && !sobro; anotar(ok); if (ok) bien++; else mal.push(q);
          const n = (x, u, v) => (x === 1 ? u : v.replace("#", x)), que = [falto && n(falto, L("Te faltó una correcta", "You missed one", "חסרה תשובה נכונה אחת"), L("Te faltaron # correctas", "You missed #", "חסרות # תשובות נכונות")), sobro && n(sobro, L("marcaste una que no era", "one you marked was wrong", "אחת שסימנתם אינה נכונה"), L("marcaste # que no eran", "# you marked were wrong", "# שסימנתם אינן נכונות"))].filter(Boolean).join(L(" y ", " and ", " · "));
          pieDe(ok, ok ? L("¡Bien!", "Right!", "נכון!") : bienM ? L("Casi", "Almost", "כמעט") : L("No era así", "Not quite", "לא מדויק"), ok ? "" : `<p>${esc(que[0].toUpperCase() + que.slice(1))}.</p>`);
        };
        return;
      }
      bs.forEach((b) => (b.onclick = () => {
        if (ya) return; ya = true; const ok = q.ops[+b.dataset.op].ok;
        bs.forEach((y) => { y.disabled = true; y.classList.add(q.ops[+y.dataset.op].ok ? "si" : y === b ? "no" : "ap"); });
        anotar(ok); if (ok) bien++; else mal.push(q);
        pieDe(ok, ok ? L("¡Bien!", "Right!", "נכון!") : L("Era:", "It was:", "התשובה:") + " " + q.ops.find((o) => o.ok).o, "");
      }));
    };
    const fin = () => {
      if (location.hash !== aqui) return; const p = Math.round((bien / qs.length) * 100), C = 2 * Math.PI * 52;
      const fr = p === 100 ? L("Perfecto. No erraste ni una.", "Perfect. Not one mistake.", "מושלם. בלי אף טעות.") : p >= 75 ? L("Muy bien. Repasá las que erraste.", "Very good. Review the ones you missed.", "יפה מאוד. חזרו על מה שטעיתם.") : p >= 50 ? L("Vas bien. Leé de nuevo esos seifim.", "Getting there. Reread those seifim.", "בדרך הנכונה. קראו שוב את הסעיפים.") : L("Volvé al texto con calma y probá otra vez.", "Go back to the text and try again.", "חזרו לטקסט בנחת ונסו שוב.");
      pintar(`<div class="ap-juego ap-fin"><div class="ap-aro"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-a="${C * (1 - bien / qs.length)}"/></svg><b>${bien}<small>/${qs.length}</small></b></div><h1>${esc(fr)}</h1>
        <button class="btn pri" id="sm-otra">${esc(L("Otra vuelta", "Another round", "עוד סיבוב"))}</button><a class="btn" href="${op.atras}">${esc(L("Volver", "Back", "חזרה"))}</a>
        ${mal.length ? `<h2 class="bj-cat">${esc(L("Para repasar", "To review", "לחזרה"))}</h2><ul class="ap-rep">${mal.map((q) => `<li lang="${q.l}" dir="${q.l === "he" ? "rtl" : "ltr"}"><small>${esc(donde(q))} · ${esc(q.q)}</small>${q.v ? `<ul class="sm-okv">${q.ops.filter((o) => o.ok).map((o) => `<li>${esc(o.o)}</li>`).join("")}</ul>` : `<b>${esc(q.r || q.ops.find((o) => o.ok).o)}</b>`}<p>${esc(q.x)}</p><a href="#/smija/${q.s.n}">${esc(L("Ver el siman", "Open the siman", "לסימן"))} ›</a></li>`).join("")}</ul>` : ""}</div>`);
      scrollTo(0, 0); document.getElementById("sm-otra").onclick = () => jugar(lista, op);
      setTimeout(() => { const v = document.querySelector(".ap-aro .v"); if (v) v.style.strokeDashoffset = v.dataset.a; }, 80);
    };
    ver();
  }

  function smija(sub) {
    cargar().then(() => {
      const m = /^(\d+)(?:-(sa|shaj|taz|preguntas|jugar))?$/.exec(sub || ""), x = /^examen(?:-([123]))?$/.exec(sub || "");
      if (x) { const t = TEMAS.find((y) => y.id === +x[1]); return jugar(t ? idx.filter((s) => s.n >= t.a && s.n <= t.b) : idx, { max: 20, t: L("Examen", "Exam", "מבחן") + (t ? " · " + L3(t.t) : ""), atras: "#/smija" }); }
      if (m && m[2] === "jugar") { const s = idx.find((y) => y.n === +m[1]); if (s) return jugar([s], { t: L("Siman ", "Siman ", "סימן ") + num(s.n), atras: `#/smija/${s.n}-preguntas` }); }
      if (m) return siman(+m[1], m[2] || "sa");
      inicio();
    }).catch(falla);
  }
  const reg = () => { if (window.Apartados) window.Apartados.smija = smija; };
  reg(); document.addEventListener("DOMContentLoaded", reg);
  window.Smija = { cargar, _: { hechos, av, resumenPlan, daf, TEMAS } };
})();
