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
  let idx = null; const amp = {};
  const cargar = () => (idx ? Promise.resolve(idx) : fetch("data/smija.json").then((r) => { if (!r.ok) throw 0; return r.json(); }).then((d) => (idx = d)));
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
  const sabe = (s, S) => s.p.filter((_, i) => (S.v[s.n + "." + i] || 0) > 0).length;

  const aviso = () => `<p class="sm-aviso">${esc(L("Esto te ayuda a prepararte. La smijá la da un rav después de tomarte examen, y en la práctica siempre se le pregunta a un rav.", "This helps you prepare. Semichah is given by a rav after an exam, and for practice always ask a rav.", "הלימוד כאן הוא הכנה בלבד. הסמיכה ניתנת על ידי רב אחרי מבחן, ולמעשה יש לשאול רב."))}</p>`;
  const soloEs = () => (lg() === "es" ? "" : `<p class="ms-enes">${esc(L("", "The explanations and questions are only in Spanish for now.", "הביאורים והשאלות מופיעים בינתיים בספרדית בלבד."))}</p>`);

  function inicio() {
    const { barra, pintar } = J(), v = E().SECC.smija;
    barra({ titulo: L3(v.t), atras: "#/explorar" });
    const h = hechos(), S = Q(), T = idx.reduce((a, s) => { const x = av(s, h); a.n += x.n; a.y += x.y; return a; }, { n: 0, y: 0 });
    const ult = alm().get("smijaUlt", null), su = ult && idx.find((s) => s.n === ult.n), preg = idx.reduce((a, s) => a + s.p.length, 0), ok = idx.reduce((a, s) => a + sabe(s, S), 0);
    const plan = alm().get("smijaPlan", null);
    pintar(`<section class="sx-cab"><img src="assets/ui/${v.img}.webp" alt="" width="353" height="360"><h1>${esc(L3(v.t))}</h1><p>${esc(L("Los tres temas clásicos de Ioré Deá, con el Shaj, el Taz y preguntas en cada siman", "The three classic Yoreh De'ah topics, with Shach, Taz and questions in every siman", "שלושת הנושאים הקלאסיים ביורה דעה, עם ש״ך, ט״ז ושאלות בכל סימן"))}</p></section>
      <div class="ap-marc"><div><b>${Math.floor((T.y / T.n) * 100)}%</b><small>${esc(L("estudiado", "studied", "נלמד"))}</small></div><div><b>${idx.filter((s) => av(s, h).p === 100).length}/${idx.length}</b><small>${esc(L("simanim completos", "simanim finished", "סימנים שהושלמו"))}</small></div><div><b>${ok}/${preg}</b><small>${esc(L("preguntas que sabés", "answers you know", "תשובות שידעתם"))}</small></div></div>
      <a class="ap-jugar" href="#/smija/${su ? su.n + (ult.k && ult.k !== "sa" ? "-" + ult.k : "") : 87}"><span><b>${esc(su ? L("Seguir estudiando", "Keep studying", "להמשיך ללמוד") : L("Empezar", "Start", "להתחיל"))}</b><small>${esc(L("Siman", "Siman", "סימן") + " " + num(su ? su.n : 87) + " · " + tit(su || idx.find((s) => s.n === 87)))}</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l11-6.500z" fill="currentColor"/></svg></a>
      <details class="sm-plan"${plan ? "" : ""}><summary><b>${esc(L("Mi plan", "My plan", "התוכנית שלי"))}</b><small id="sm-res">${esc(resumenPlan(plan, T))}</small></summary><label>${esc(L("¿Para cuándo querés terminar?", "When do you want to finish?", "מתי תרצו לסיים?"))}<input type="date" id="sm-f" value="${esc((plan && plan.f) || "")}" min="${iso(new Date(Date.now() + 864e5))}"></label></details>
      ${TEMAS.map((t) => { const ss = idx.filter((s) => s.n >= t.a && s.n <= t.b); return `<h2 class="bj-cat">${esc(L3(t.t))} <span>${num(t.a)}–${num(t.b)}</span></h2><p class="sm-sub">${esc(L3(t.s))}</p><ul class="lista ms-lista">${ss.map((s) => { const x = av(s, h), q = sabe(s, S); return `<li><a class="fila ms-fila sm-fila" href="#/smija/${s.n}"><span class="sm-aro${x.p === 100 ? " ok" : ""}" style="--p:${x.p}"><i>${num(s.n)}</i></span><span class="fila-txt"><b>${esc(tit(s))}</b><small>${s.c[0]} ${esc(L("seifim", "seifim", "סעיפים"))} · ${s.p.length} ${esc(L("preguntas", "questions", "שאלות"))}${q ? ` (${q} ✓)` : ""}</small></span></a></li>`; }).join("")}</ul><a class="btn sm-ex" href="#/smija/examen-${t.id}">${esc(L("Examen de ", "Exam: ", "מבחן: ") + L3(t.t))}</a>`; }).join("")}
      <a class="btn pri sm-ex" href="#/smija/examen">${esc(L("Examen de todo", "Exam on everything", "מבחן על הכול"))}</a>${aviso()}`);
    const f = document.getElementById("sm-f");
    if (f) f.onchange = () => { const p = f.value ? { f: f.value } : null; alm().set("smijaPlan", p); document.getElementById("sm-res").textContent = resumenPlan(p, T); };
  }
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function resumenPlan(p, T) {
    const q = T.n - T.y; if (!q) return L("Terminaste todo. ¡Mazal tov!", "You finished everything. Mazal tov!", "סיימתם הכול. מזל טוב!");
    if (!p || !p.f) return L("Elegí una fecha y te decimos cuánto por día", "Pick a date and we'll tell you how much per day", "בחרו תאריך ונאמר לכם כמה ללמוד בכל יום");
    // Shabat no se marca en el teléfono: se reparte entre los demás días
    const hoy = new Date(); hoy.setHours(12, 0, 0, 0); const fin = new Date(p.f + "T12:00:00"); let d = 0; for (const x = new Date(hoy); x <= fin && d < 5000; x.setDate(x.getDate() + 1)) if (x.getDay() !== 6) d++;
    if (fin < hoy || !d) return L("Esa fecha ya pasó. Elegí otra", "That date has passed. Pick another", "התאריך עבר. בחרו אחר");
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
    const pest = KS.concat("preguntas").map((x, j) => `<a href="#/smija/${n}${x === "sa" ? "" : "-" + x}" ${x === k ? 'aria-current="page"' : ""}><b>${esc(L3(NOM[x]))}</b><small id="sm-c-${x}">${x === "preguntas" ? `${sabe(s, S)}/${s.p.length}` : `${Math.min(s.c[j], h[x + n] || 0)}/${s.c[j]}`}</small></a>`).join("");
    const cab = `<header class="sm-cab"><small>${esc(L3(T.t))}</small><h1>${esc(tit(s))}</h1>${lg() === "he" ? "" : `<p class="sm-he" lang="he" dir="rtl">סימן ${gem(n)} · ${esc(s.he)}</p>`}${lg() === "es" ? `<p>${esc(s.d)}</p>` : ""}</header>${soloEs()}<nav class="sm-pest" aria-label="${esc(L("Partes del siman", "Parts of the siman", "חלקי הסימן"))}">${pest}</nav>`;
    const sig = idx[i + 1], ant = idx[i - 1];
    const otra = { sa: "shaj", shaj: "taz", taz: "preguntas" }[k];
    const pie = `<div class="sm-pie">${otra ? `<a class="btn pri" href="#/smija/${n}-${otra}">${esc(L("Seguir con ", "Continue: ", "המשך: ") + ({ shaj: L("el Shaj", "Shach", "ש״ך"), taz: L("el Taz", "Taz", "ט״ז"), preguntas: L("las preguntas", "questions", "שאלות") })[otra])}</a>` : ""}<div>${ant ? `<a class="btn" href="#/smija/${ant.n}">${esc(L("Siman ", "Siman ", "סימן ") + num(ant.n))}</a>` : ""}${sig ? `<a class="btn" href="#/smija/${sig.n}">${esc(L("Siman ", "Siman ", "סימן ") + num(sig.n))}</a>` : ""}</div></div>`;
    if (k === "preguntas") return pintar(cab + `<div class="sm-qs"><p>${esc(L(`${s.p.length} preguntas sobre este siman. Si errás una, te explica por qué y vuelve a salir.`, `${s.p.length} questions on this siman. If you miss one, it explains why and comes back.`, `${s.p.length} שאלות על הסימן. אם טעיתם, תקבלו הסבר והשאלה תחזור.`))}</p><a class="btn pri" href="#/smija/${n}-jugar">${esc(L("Empezar", "Start", "להתחיל"))}</a></div>` + pie + aviso());
    pintar(cab + `<div class="sm-carga" role="status">${esc(L("Abriendo el texto…", "Opening the text…", "הטקסט נפתח…"))}</div>`);
    Promise.all([window.cargarSeccion(OBRA[k], String(n)), cargarAmp(s).catch(() => ({ x: {}, t: {} }))]).then(([d, a]) => {
      if (location.hash !== aqui) return;
      if (!d || !(d.segmentos || []).length) throw 0;
      const V = Object.assign({ tr: 1, ex: 1 }, alm().get("smijaVer", {})), nik = X().prefs.capas && X().prefs.capas.nikud;
      const items = d.segmentos.map((g) => {
        const he = nik && g.nikud ? g.nikud : g.original || X().sinNikud(g.nikud), tr = (a.t || {})[g.ref] || (g.traduccion && (g.traduccion[lg()] || g.traduccion.es)) || "", x0 = (a.x || {})[g.ref] || (g.explicacion && g.explicacion.es) || "", ex = x0.length >= 200 || (a.x || {})[g.ref] ? x0 : "";
        const corta = /\[(\.\.\.|…|Resumen)/.test(tr);
        return `<article class="sm-seif" id="sm-${esc(g.ref)}"><div class="sm-top"><span lang="he">${esc(g.num || "")}</span><button class="seif-est" data-sm="${esc(g.ref)}" aria-pressed="${!!est()[g.ref]}" aria-label="${esc(L("Marcar como estudiado", "Mark as studied", "סימון כנלמד"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.200 4.200L19 7" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
          <p class="original" lang="he" dir="rtl">${esc(he)}</p>
          ${tr && lg() !== "he" ? `<div class="sm-tr" lang="${g.traduccion && g.traduccion[lg()] && !(a.t || {})[g.ref] ? lg() : "es"}"><small>${esc(L("Traducción", "Translation", "תרגום"))}</small><p>${esc(tr)}</p>${corta ? `<em>${esc(L("La traducción de este párrafo todavía está resumida.", "This paragraph's translation is still abridged.", ""))}</em>` : ""}</div>` : ""}
          ${ex ? `<div class="sm-ex-t" lang="es" dir="ltr"><small>${esc(L("Explicación", "Explanation (Spanish)", "ביאור (בספרדית)"))}</small>${parrafos(ex)}</div>` : ""}</article>`;
      });
      const falta = d.segmentos.some((g) => !(a.x || {})[g.ref] && ((g.explicacion && g.explicacion.es) || "").length < 200);
      pintar(cab + `<div class="sm-ver" role="group">${[["tr", L("Traducción", "Translation", "תרגום")], ["ex", L("Explicación", "Explanation", "ביאור")]].filter(([z]) => !(z === "tr" && lg() === "he")).map(([z, t]) => `<button data-smv="${z}" aria-pressed="${!!V[z]}">${esc(t)}</button>`).join("")}</div>
        ${falta ? `<p class="sm-falta">${esc(L("La explicación amplia de este siman todavía se está escribiendo. Mientras, tenés el texto con su traducción y las preguntas.", "The full explanation of this siman is still being written. Meanwhile you have the text with its translation, and the questions.", "הביאור המורחב לסימן הזה עדיין נכתב."))}</p>` : ""}
        <div class="sm-txt${V.tr ? "" : " sin-tr"}${V.ex ? "" : " sin-ex"}">${items.join("")}</div>
        ${k === "sa" ? `<h2 class="bj-cat">${esc(L("De dónde sale", "Sources", "מקורות"))}</h2><div class="sm-fu">${s.g.map((g) => `<a href="#/leer/${esc(g)}">${esc(daf(g))}</a>`).join("")}<a href="#/leer/tur-yd/${n}">${esc(L("Tur", "Tur", "טור"))}</a><a href="#/leer/beit-iosef-yd/${n}">${esc(L("Beit Iosef", "Beit Yosef", "בית יוסף"))}</a></div>` : ""}${pie}${aviso()}`);
      // Los otros dos libros del siman se van guardando, para pasar de uno a otro al instante y sin internet
      KS.filter((y) => y !== k).forEach((y) => window.cargarSeccion(OBRA[y], String(n), { fondo: false }).catch(() => {}));
      document.querySelectorAll("[data-sm]").forEach((b) => (b.onclick = () => {
        const r = b.dataset.sm, ya = !!est()[r]; if (ya) delete est()[r]; else est()[r] = { obra: OBRA[k], seccion: String(n), at: Date.now() };
        X().persistir("est"); b.setAttribute("aria-pressed", String(!ya));
        const c = document.getElementById("sm-c-" + k), hh = hechos(); if (c) c.textContent = `${Math.min(s.c[KS.indexOf(k)], hh[k + n] || 0)}/${s.c[KS.indexOf(k)]}`;
        if (!ya && window.UI && window.UI.sonido) try { window.UI.sonido("marcar"); } catch (e) { /* sin sonido */ }
      }));
      document.querySelectorAll("[data-smv]").forEach((b) => (b.onclick = () => { const z = b.dataset.smv; V[z] = V[z] ? 0 : 1; alm().set("smijaVer", V); b.setAttribute("aria-pressed", String(!!V[z])); document.querySelector(".sm-txt").classList.toggle("sin-" + z, !V[z]); }));
    }).catch(() => { const c = document.querySelector(".sm-carga"); if (c && location.hash === aqui) c.textContent = L("No se pudo abrir el texto. Con internet una vez, después queda guardado.", "Couldn't open the text. Open it once online and it stays saved.", "לא ניתן לפתוח את הטקסט. פתחו פעם אחת עם אינטרנט והוא יישמר."); });
  }

  /* ===== Preguntas y examen ===== */
  const mezclar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function jugar(lista, op) {
    const { barra, pintar } = J(), aqui = location.hash; barra({ titulo: op.t, atras: op.atras });
    const S = Q(), todas = lista.flatMap((s) => s.p.map((p, i) => ({ id: s.n + "." + i, s, f: p[0], q: p[1], ops: mezclar(p[2].map((o, j) => ({ o, ok: j === 0 }))), x: p[3] })));
    // Primero las erradas y las nuevas; las que ya sabe, al final. En el examen, repartidas al azar.
    const qs = op.max ? mezclar(todas).sort((a, b) => (S.v[a.id] > 0) - (S.v[b.id] > 0)).slice(0, op.max) : todas.sort((a, b) => Math.sign(S.v[a.id] || 0) - Math.sign(S.v[b.id] || 0));
    if (op.max) qs.sort((a, b) => a.s.n - b.s.n || a.f - b.f);
    let i = 0, bien = 0; const mal = [];
    const donde = (q) => L("Siman ", "Siman ", "סימן ") + num(q.s.n) + ", " + L("seif ", "seif ", "סעיף ") + num(q.f);
    const ver = () => {
      if (location.hash !== aqui) return; const q = qs[i]; let ya = false;
      pintar(`<div class="ap-juego"><div class="ap-prog"><i style="width:${(i / qs.length) * 100}%"></i></div><p class="ap-num"><span>${esc(donde(q))}</span><b>${i + 1}/${qs.length}</b></p>${i ? "" : soloEs()}<h2 class="ap-preg sm-preg" lang="es" dir="ltr">${esc(q.q)}</h2><div class="ap-ops" lang="es" dir="ltr">${q.ops.map((o, k) => `<button data-op="${k}" style="--i:${k}"><i>${"ABC"[k]}</i><span>${esc(o.o)}</span></button>`).join("")}</div><div class="ap-pie" aria-live="polite" hidden></div></div>`);
      scrollTo(0, 0);
      const bs = [...document.querySelectorAll("[data-op]")];
      bs.forEach((b) => (b.onclick = () => {
        if (ya) return; ya = true; const ok = q.ops[+b.dataset.op].ok, Z = Q();
        bs.forEach((y) => { y.disabled = true; y.classList.add(q.ops[+y.dataset.op].ok ? "si" : y === b ? "no" : "ap"); });
        Z.v[q.id] = ok ? Math.min(9, Math.max(0, Z.v[q.id] || 0) + 1) : -1; alm().set("smijaQ", Z); if (ok) bien++; else mal.push(q);
        try { if (navigator.vibrate) navigator.vibrate(ok ? 12 : [20, 40, 20]); } catch (e) { /* sin vibración */ }
        const pie = document.querySelector(".ap-pie"); pie.hidden = false; pie.className = "ap-pie " + (ok ? "si" : "no");
        pie.innerHTML = `<b>${esc(ok ? L("¡Bien!", "Right!", "נכון!") : L("Era:", "It was:", "התשובה:") + " " + q.ops.find((o) => o.ok).o)}</b><p lang="es" dir="ltr">${esc(q.x)}</p><button class="btn pri">${esc(i + 1 < qs.length ? L("Seguir", "Continue", "המשך") : L("Ver cómo te fue", "See your result", "לתוצאה"))}</button>`;
        document.querySelector(".ap-prog i").style.width = ((i + 1) / qs.length) * 100 + "%";
        pie.querySelector("button").onclick = () => { i++; if (i < qs.length) ver(); else fin(); };
        requestAnimationFrame(() => pie.scrollIntoView({ block: "nearest", behavior: "smooth" }));
      }));
    };
    const fin = () => {
      if (location.hash !== aqui) return; const p = Math.round((bien / qs.length) * 100), C = 2 * Math.PI * 52;
      const fr = p === 100 ? L("Perfecto. No erraste ni una.", "Perfect. Not one mistake.", "מושלם. בלי אף טעות.") : p >= 75 ? L("Muy bien. Repasá las que erraste.", "Very good. Review the ones you missed.", "יפה מאוד. חזרו על מה שטעיתם.") : p >= 50 ? L("Vas bien. Leé de nuevo esos seifim.", "Getting there. Reread those seifim.", "בדרך הנכונה. קראו שוב את הסעיפים.") : L("Volvé al texto con calma y probá otra vez.", "Go back to the text and try again.", "חזרו לטקסט בנחת ונסו שוב.");
      pintar(`<div class="ap-juego ap-fin"><div class="ap-aro"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-a="${C * (1 - bien / qs.length)}"/></svg><b>${bien}<small>/${qs.length}</small></b></div><h1>${esc(fr)}</h1>
        <button class="btn pri" id="sm-otra">${esc(L("Otra vuelta", "Another round", "עוד סיבוב"))}</button><a class="btn" href="${op.atras}">${esc(L("Volver", "Back", "חזרה"))}</a>
        ${mal.length ? `<h2 class="bj-cat">${esc(L("Para repasar", "To review", "לחזרה"))}</h2><ul class="ap-rep" lang="es" dir="ltr">${mal.map((q) => `<li><small>${esc(donde(q))} · ${esc(q.q)}</small><b>${esc(q.ops.find((o) => o.ok).o)}</b><p>${esc(q.x)}</p><a href="#/smija/${q.s.n}">${esc(L("Ver el siman", "Open the siman", "לסימן"))} ›</a></li>`).join("")}</ul>` : ""}</div>`);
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
