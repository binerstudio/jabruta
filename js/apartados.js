// Jabruta · Apartados de Explorar: Fiestas, Trivia, Tus fechas y Línea del tiempo.
(function () {
  "use strict";
  const J = () => window.Jabruta, X = () => window.Jabruta.x, E = () => window.Extras, M = () => window.Mundo;
  const lg = () => (X() && X().prefs.idiomaApp) || "es";
  const L = (es, en, he) => ({ es, en, he })[lg()] || es;
  const L3 = (o) => o[lg()] || o.es;
  const esc = (s) => J().esc(s), alm = () => X().alm;
  const cab = (k, sub, extra) => { const v = E().SECC[k]; return `<section class="sx-cab"><img src="assets/ui/${v.img}.webp" alt="" width="353" height="360"><h1>${esc(L3(v.t))}</h1><p>${esc(sub || L3(v.s))}</p>${extra || ""}</section>`; };
  const falla = () => J().aviso(L("No se pudo cargar. Probá de nuevo.", "Couldn't load. Try again.", "הטעינה נכשלה."));
  let datos = null, preg = null;
  const cargar = () => (datos ? Promise.resolve(datos) : fetch("data/mundo.json").then((r) => r.json()).then((d) => (datos = d)));
  const cargarPreg = () => (preg ? Promise.resolve(preg) : fetch("data/trivia.json").then((r) => r.json()).then((d) => (preg = d)));

  /* ===== Fechas hebreas ===== */
  const MES = { Tishri: ["Tishrei", "Tishrei", "תשרי"], Heshvan: ["Jeshván", "Cheshvan", "חשון"], Kislev: ["Kislev", "Kislev", "כסלו"], Tevet: ["Tevet", "Tevet", "טבת"], Shevat: ["Shvat", "Shevat", "שבט"], Adar: ["Adar", "Adar", "אדר"], "Adar I": ["Adar I", "Adar I", "אדר א׳"], "Adar II": ["Adar II", "Adar II", "אדר ב׳"], Nisan: ["Nisán", "Nissan", "ניסן"], Iyar: ["Iyar", "Iyar", "אייר"], Sivan: ["Siván", "Sivan", "סיון"], Tamuz: ["Tamuz", "Tammuz", "תמוז"], Av: ["Av", "Av", "אב"], Elul: ["Elul", "Elul", "אלול"] };
  const mes = (m) => MES[m][{ es: 0, en: 1, he: 2 }[lg()] || 0];
  const fHeb = (d, m) => (lg() === "he" ? `${J().gem(d)} ב${mes(m)}` : lg() === "en" ? `${d} ${mes(m)}` : `${d} de ${mes(m)}`);
  const aHeb = (y) => J().gem(y % 1000);
  const dia = (d, n) => { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() + (n || 0)); return x; };
  const civil = (f, anio) => { const t = f.toLocaleDateString(lg() === "he" ? "he-IL" : lg() === "en" ? "en-GB" : "es", Object.assign({ weekday: "long", day: "numeric", month: "long" }, anio ? { year: "numeric" } : {})); return t.charAt(0).toUpperCase() + t.slice(1); };
  const enDias = (k) => (k <= 0 ? L("Hoy", "Today", "היום") : k === 1 ? L("Mañana", "Tomorrow", "מחר") : k === 2 && lg() === "he" ? "בעוד יומיים" : L(`En ${k} días`, `In ${k} days`, `בעוד ${k} ימים`));
  const hoja = (d, m, cl) => `<span class="ap-hoja ${cl || ""}" lang="he" aria-hidden="true"><i>${MES[m][2].replace(/ .*/, "")}</i><b>${J().gem(d).replace(/[״׳]/g, "")}</b></span>`;
  // Los próximos 400 días y los últimos 10, una sola vez por día
  let tabla = null, tablaDia = "";
  function dias() {
    const h = new Date().toDateString(); if (tabla && tablaDia === h) return tabla;
    tabla = []; for (let k = -10; k < 400; k++) { const f = dia(new Date(), k), z = window.Luach.heb(f); tabla.push({ k, f, d: z.d, m: z.m, w: f.getDay() }); }
    tablaDia = h; return tabla;
  }
  const mismo = (z, m) => z.m === m || (m === "Adar" && z.m === "Adar II");
  // Largo de la fiesta según dónde está la persona: en Israel Pésaj son 7 días y Shavuot 1
  const largo = (o) => (window.Luach.enIsrael ? o.n : { pesaj: 8, shavuot: 2, "simjat-tora": 2 }[o.id] || o.n);
  // Un ayuno que cae en Shabat pasa al domingo (el de Ester se adelanta al jueves)
  const corre = (o, w) => (o.c !== "a" || w !== 6 ? 0 : o.id === "ester" ? -2 : 1);
  function cuando(o) {
    const T = dias(), n = largo(o);
    for (let i = 0; i < T.length; i++) if (T[i].d === o.f[0] && mismo(T[i], o.f[1])) { const c = corre(o, T[i].w), k = T[i].k + c; if (k + n > 0) return { k, f: dia(T[i].f, c), n, c }; }
    return null;
  }
  const conFechas = (d) => d.fiestas.map((o) => ({ o, p: cuando(o) })).filter((x) => x.p).sort((a, b) => a.p.k - b.p.k);

  /* ===== Fiestas ===== */
  const TIPO = { g: { es: "Fiestas de la Torá", en: "Torah festivals", he: "מועדי התורה" }, r: { es: "Días de alegría", en: "Joyful days", he: "ימי שמחה" }, a: { es: "Ayunos", en: "Fasts", he: "צומות" }, j: { es: "Jabad", en: "Chabad", he: "חב״ד" } };
  let tipo = "";
  const falta = (p) => (p.k <= 0 ? (p.n > 1 ? L("Es ahora", "Happening now", "עכשיו") : L("Es hoy", "It's today", "היום")) : enDias(p.k));
  function fiestas(id) {
    const { barra, pintar } = J();
    cargar().then((d) => {
      const T = conFechas(d), m = id && T.find((x) => x.o.id === id);
      if (m) {
        const o = m.o, p = m.p, l = lg(), sig = T[(T.indexOf(m) + 1) % T.length].o, libros = o.libros.map((x) => X().obraPorId(x)).filter(Boolean), t = L3(o.t);
        const noche = o.c !== "a" || o.id === "tisha-beav", fin = dia(p.f, p.n - 1);
        barra({ titulo: t, atras: "#/fiestas" });
        pintar(`<article class="ms-hist tz-vida ap-fiesta">${hoja(o.f[0], o.f[1], "gr")}<h1>${esc(t)}</h1><p class="ms-quien">${esc(L3(TIPO[o.c]))}</p>
          ${E().acciones(E().btnOir([t + ".", L3(o.q)].concat(L3(o.h), [L3(o.s)]).map((x) => ({ txt: x, lang: l }))), E().btnCompartir(t, L3(o.q) + "\n\n" + L3(o.h).map((x) => "• " + x).join("\n"), "#/fiestas/" + o.id))}
          <div class="ap-cuando"><b>${esc(falta(p))}</b><span>${esc(p.n > 1 ? L(`Del ${civil(p.f).toLowerCase()} al ${civil(fin).toLowerCase()}`, `${civil(p.f)} to ${civil(fin)}`, `מ${civil(p.f)} עד ${civil(fin)}`) : civil(p.f))}</span><small>${esc(fHeb(o.f[0], o.f[1]))}${p.c ? " · " + esc(p.c > 0 ? L("se corre por Shabat", "moved because of Shabbat", "נדחה מפני השבת") : L("se adelanta por Shabat", "brought forward because of Shabbat", "מוקדם מפני השבת")) : ""} · ${esc(noche ? L("empieza la noche anterior", "begins the evening before", "מתחיל בערב הקודם") : L("empieza al amanecer", "begins at dawn", "מתחיל בעלות השחר"))}</small></div>
          <p>${esc(L3(o.q))}</p>
          <h2 class="bj-cat">${esc(L("Qué se hace", "What we do", "מה עושים"))}</h2><ul class="ap-hace">${L3(o.h).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          <aside class="tz-lleva"><small>${esc(L("Para pensar", "To think about", "למחשבה"))}</small><b>${esc(L3(o.s))}</b></aside>
          ${libros.length ? `<h2 class="bj-cat">${esc(L("Para estudiar", "To study", "ללימוד"))}</h2><ul class="lista ms-lista">${libros.map((b) => `<li><a class="fila ms-fila" href="#/obra/${esc(b.id)}"><span class="ms-n">${J().I.biblioteca || ""}</span><span class="fila-txt"><b>${/^mishna-\d/.test(b.id) ? esc(L("Mishná", "Mishnah", "משנה")) + " · " : ""}${esc(J().nom(b.titulo))}</b></span></a></li>`).join("")}</ul>` : ""}
          <a class="btn pri ms-sig" href="#/fiestas/${esc(sig.id)}">${esc(L("La que sigue", "Next one", "הבא"))}: ${esc(L3(sig.t))} ›</a>
          <p class="ms-fuente">${esc(L("Es una explicación general. Las costumbres cambian según la comunidad: ante una duda, preguntale a tu rab.", "A general explanation. Customs vary: when in doubt, ask your rabbi.", "הסבר כללי. המנהגים משתנים בין הקהילות, ובכל ספק שואלים רב."))}</p></article>`);
        return;
      }
      barra({ titulo: L3(E().SECC.fiestas.t), atras: "#/explorar" });
      const px = T[0], fila = ({ o, p }) => `<li><a class="fila ms-fila" href="#/fiestas/${esc(o.id)}">${hoja(o.f[0], o.f[1])}<span class="fila-txt"><b>${esc(L3(o.t))}</b><small>${esc(civil(p.f))}</small></span><em class="ap-falta${p.k <= 7 ? " ya" : ""}">${esc(falta(p))}</em></a></li>`;
      const filas = () => T.filter((x) => !tipo || x.o.c === tipo).map(fila).join("");
      pintar(`${cab("fiestas")}
        <a class="ap-prox" href="#/fiestas/${esc(px.o.id)}">${hoja(px.o.f[0], px.o.f[1], "med")}<span><small>${esc(px.p.k <= 0 ? L("Estamos en", "We are in", "אנחנו ב") : L("Lo que viene", "Coming up", "מה בדרך"))}</small><b>${esc(L3(px.o.t))}</b><i>${esc(civil(px.p.f))}</i></span>${px.p.k > 0 ? `<em><b>${px.p.k}</b>${esc(px.p.k === 1 ? L("día", "day", "יום") : L("días", "days", "ימים"))}</em>` : ""}</a>
        <div class="ms-cats" role="group">${[["", { es: "Todas", en: "All", he: "הכול" }]].concat(Object.entries(TIPO)).map(([k, t]) => `<button data-apt="${k}" aria-pressed="${tipo === k}">${esc(L3(t))}</button>`).join("")}</div>
        <ul class="lista ms-lista" id="ap-lista">${filas()}</ul>`);
      document.querySelectorAll("[data-apt]").forEach((b) => (b.onclick = () => { tipo = b.dataset.apt; document.querySelectorAll("[data-apt]").forEach((y) => y.setAttribute("aria-pressed", String(y === b))); document.getElementById("ap-lista").innerHTML = filas(); }));
    }).catch(falla);
  }
  // Para el destacado de Explorar: una fiesta que está por llegar
  const cerca = (max) => cargar().then((d) => { const x = conFechas(d)[0]; return x && x.p.k <= max ? { t: L3(x.o.t), s: civil(x.p.f), et: falta(x.p), href: "#/fiestas/" + x.o.id, ic: hoja(x.o.f[0], x.o.f[1], "med") } : null; });

  /* ===== Trivia ===== */
  const TEMA = { mezcla: { es: "Mezcla", en: "Mix", he: "הכול ביחד" }, tanaj: { es: "Tanaj", en: "Tanach", he: "תנ״ך" }, fiestas: { es: "Fiestas", en: "Festivals", he: "חגים" }, mitzvot: { es: "Mitzvot", en: "Mitzvot", he: "מצוות" }, guemara: { es: "Guemará", en: "Gemara", he: "גמרא" }, tefila: { es: "Tefilá", en: "Prayer", he: "תפילה" }, historia: { es: "Historia", en: "History", he: "היסטוריה" }, tzadikim: { es: "¿Quién es?", en: "Who is it?", he: "מי זה?" } };
  const LETRA = { mezcla: "✡", tanaj: "ת", fiestas: "ח", mitzvot: "מ", guemara: "ג", tefila: "ש", historia: "ד", tzadikim: "צ" };
  const mezclar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const TRI = () => Object.assign({ pts: 0, jug: 0, rec: {}, v: {} }, alm().get("trivia", {}));
  // Preguntas de «¿Quién es?»: salen solas de las biografías
  const sinAc = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u0591-\u05C7]/g, "");
  function deTz(d) {
    const nom = (x) => (lg() === "he" ? x.he : x.n);
    return d.tzadikim.map((x) => {
      const f = sinAc(x.frase), nombre = sinAc(nom(x)).split(/[\s,]+/).filter((p) => p.length > 3 && !/^(rabi|rebe|raban|rabenu|rabbi)$/.test(p));
      if (nombre.some((p) => f.includes(p))) return null;
      const resto = mezclar(d.tzadikim.filter((y) => y !== x && y.ep === x.ep)).slice(0, 3); if (resto.length < 3) return null;
      return { c: "tzadikim", n: 3, id: "tz" + x.id, q: x.frase, et: L("¿Quién es?", "Who is it?", "מי זה?"), ops: [nom(x)].concat(resto.map(nom)), x: x.vivio + " · " + x.donde, href: "#/tzadikim/" + x.id };
    }).filter(Boolean);
  }
  const deData = (p, i) => { const z = p[lg()] || p.es; return { c: p.c, n: p.n, id: p.c + i, q: z[0], ops: z[1], x: z[2] }; };
  function ronda(tema) {
    return Promise.all([cargarPreg(), tema === "tzadikim" || (tema === "mezcla" && lg() !== "en") ? M().cargarTz() : null]).then(([p, tz]) => {
      const v = TRI().v, base = p.map(deData).filter((q) => tema === "mezcla" || q.c === tema), t = tz ? deTz(tz) : [];
      // Primero las que todavía no salieron o se erraron; las que ya sabés, al final
      const orden = (a) => mezclar(a).sort((x, y) => (v[x.id] || 0) - (v[y.id] || 0));
      const el = tema === "tzadikim" ? orden(t).slice(0, 10) : tema === "mezcla" ? orden(base).slice(0, tz ? 8 : 10).concat(orden(t).slice(0, 2)) : orden(base).slice(0, 10);
      return el.sort((x, y) => x.n - y.n).map((q) => Object.assign(q, { ops: mezclar(q.ops.map((o, i) => ({ o, ok: i === 0 }))) }));
    });
  }
  function trivia(tema) {
    const { barra, pintar } = J(), S = TRI();
    if (tema && TEMA[tema]) return jugar(tema);
    barra({ titulo: L3(E().SECC.trivia.t), atras: "#/explorar" });
    const pct = (k) => { const r = S.rec[k]; return r == null ? "" : `<i>${L("Récord", "Best", "שיא")} ${r}/10</i>`; };
    pintar(`${cab("trivia")}
      <div class="ap-marc"><div><b>${S.pts}</b><small>${esc(L("puntos", "points", "נקודות"))}</small></div><div><b>${S.jug}</b><small>${esc(L("partidas", "games", "משחקים"))}</small></div><div><b>${Object.values(S.v).filter((x) => x > 0).length}</b><small>${esc(L("preguntas que sabés", "answers you know", "תשובות שידעתם"))}</small></div></div>
      <a class="ap-jugar" href="#/trivia/mezcla"><span><b>${esc(L("Jugar", "Play", "למשחק"))}</b><small>${esc(L("10 preguntas de todo un poco", "10 questions, a bit of everything", "10 שאלות מכל הנושאים"))}</small></span>${pct("mezcla")}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l11-6.500z" fill="currentColor"/></svg></a>
      <h2 class="bj-cat">${esc(L("Elegí un tema", "Pick a topic", "בחרו נושא"))}</h2>
      <div class="ap-temas">${Object.keys(TEMA).filter((k) => k !== "mezcla" && !(k === "tzadikim" && lg() === "en")).map((k) => `<a class="tile" href="#/trivia/${k}"><span class="tz-mini" lang="he" aria-hidden="true">${LETRA[k]}</span><b>${esc(L3(TEMA[k]))}</b>${pct(k)}</a>`).join("")}</div>`);
  }
  function jugar(tema) {
    const { barra, pintar } = J();
    barra({ titulo: L3(TEMA[tema]), atras: "#/trivia" });
    ronda(tema).then((qs) => {
      const aqui = "#/trivia/" + tema; let i = 0, bien = 0, seguidas = 0, pts = 0; const mal = [];
      const ver = () => {
        if (location.hash !== aqui) return;
        const q = qs[i]; let ya = false;
        pintar(`<div class="ap-juego"><div class="ap-prog"><i style="width:${(i / qs.length) * 100}%"></i></div>
          <p class="ap-num"><span>${esc(L3(TEMA[q.c]))}</span><b>${i + 1}/${qs.length}</b></p>
          <h2 class="ap-preg">${q.et ? `<small>${esc(q.et)}</small>` : ""}${esc(q.q)}</h2>
          <div class="ap-ops">${q.ops.map((o, k) => `<button data-op="${k}" style="--i:${k}"><i>${lg() === "he" ? "אבגד"[k] : "ABCD"[k]}</i><span>${esc(o.o)}</span></button>`).join("")}</div>
          <div class="ap-pie" aria-live="polite" hidden></div></div>`);
        scrollTo(0, 0);
        document.querySelectorAll("[data-op]").forEach((b) => (b.onclick = () => {
          if (ya) return; ya = true; const ok = q.ops[+b.dataset.op].ok;
          document.querySelectorAll("[data-op]").forEach((y) => { y.disabled = true; if (q.ops[+y.dataset.op].ok) y.classList.add("si"); else if (y === b) y.classList.add("no"); else y.classList.add("ap"); });
          const S = TRI(); S.v[q.id] = ok ? Math.min(9, Math.max(0, S.v[q.id] || 0) + 1) : -1; alm().set("trivia", S);
          if (ok) { bien++; seguidas++; pts += q.n * 10 + (seguidas >= 3 ? 5 : 0); } else { seguidas = 0; mal.push(q); }
          try { if (navigator.vibrate) navigator.vibrate(ok ? 12 : [20, 40, 20]); } catch (e) { /* sin vibración */ }
          const pie = document.querySelector(".ap-pie"); pie.hidden = false; pie.className = "ap-pie " + (ok ? "si" : "no");
          pie.innerHTML = `<b>${esc(ok ? (seguidas >= 3 ? L(`¡${seguidas} seguidas!`, `${seguidas} in a row!`, `${seguidas} ברצף!`) : L("¡Bien!", "Right!", "נכון!")) : L("Casi. Era:", "Almost. It was:", "כמעט. התשובה:") + " " + q.ops.find((o) => o.ok).o)}</b><p>${esc(q.x)}</p><button class="btn pri">${esc(i + 1 < qs.length ? L("Seguir", "Continue", "המשך") : L("Ver cómo te fue", "See your result", "לתוצאה"))}</button>`;
          document.querySelector(".ap-prog i").style.width = ((i + 1) / qs.length) * 100 + "%";
          const sg = pie.querySelector("button"); sg.onclick = () => { i++; if (i < qs.length) ver(); else fin(); };
          requestAnimationFrame(() => pie.scrollIntoView({ block: "nearest", behavior: "smooth" }));
        }));
      };
      const fin = () => {
        if (location.hash !== aqui) return;
        const S = TRI(), n = Math.round((bien / qs.length) * 10), nuevo = S.rec[tema] != null && n > S.rec[tema]; S.pts += pts; S.jug++; S.rec[tema] = Math.max(n, S.rec[tema] || 0); alm().set("trivia", S);
        const C = 2 * Math.PI * 52, frase = n === 10 ? L("Perfecto. No erraste ni una.", "Perfect. Not one mistake.", "מושלם. בלי אף טעות.") : n >= 7 ? L("Muy bien. Se nota que estudiás.", "Very good. Your study shows.", "יפה מאוד. רואים שלומדים.") : n >= 4 ? L("Bien ahí. Otra ronda y las sacás.", "Nice. One more round and you'll have them.", "יפה. עוד סיבוב ותדעו הכול.") : L("Ahora ya las sabés. Probá de nuevo.", "Now you know them. Try again.", "עכשיו אתם כבר יודעים. נסו שוב.");
        pintar(`<div class="ap-juego ap-fin"><div class="ap-aro"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-a="${C * (1 - bien / qs.length)}"/></svg><b>${bien}<small>/${qs.length}</small></b></div>
          <h1>${esc(frase)}</h1><p>+${pts} ${esc(L("puntos", "points", "נקודות"))}${nuevo ? " · " + esc(L("récord nuevo", "new record", "שיא חדש")) : ""}</p>
          <button class="btn pri" id="ap-otra">${esc(L("Otra ronda", "Another round", "עוד סיבוב"))}</button><a class="btn" href="#/trivia">${esc(L("Cambiar de tema", "Change topic", "החלפת נושא"))}</a>
          ${mal.length ? `<h2 class="bj-cat">${esc(L("Para repasar", "To review", "לחזרה"))}</h2><ul class="ap-rep">${mal.map((q) => `<li><small>${esc(q.q)}</small><b>${esc(q.ops.find((o) => o.ok).o)}</b><p>${esc(q.x)}</p>${q.href ? `<a href="${esc(q.href)}">${esc(L("Leer su vida", "Read about them", "לקרוא עליו"))} ›</a>` : ""}</li>`).join("")}</ul>` : ""}</div>`);
        scrollTo(0, 0); document.getElementById("ap-otra").onclick = () => jugar(tema);
        setTimeout(() => { const v = document.querySelector(".ap-aro .v"); if (v) v.style.strokeDashoffset = v.dataset.a; }, 80);
      };
      ver();
    }).catch(falla);
  }

  /* ===== Tus fechas: cumpleaños hebreo y iortzait ===== */
  const LISTA = () => alm().get("fechasHeb", []);
  const deIso = (s) => { const [a, m, d] = s.split("-").map(Number), x = new Date(2000, 0, 1, 12); x.setFullYear(a, m - 1, d); return x; };
  const hebDe = (x) => window.Luach.heb(dia(deIso(x.f), x.noche ? 1 : 0));
  // Día en que cae en el año hebreo `anio`. Adar: ver la nota de la pantalla.
  function caeEn(h, anio, tipo, base) {
    const est = dia(base, Math.round((anio - h.y) * 365.2468)), Z = [];
    for (let k = -45; k <= 45; k++) { const f = dia(est, k), z = window.Luach.heb(f); if (z.y === anio) Z.push({ f, d: z.d, m: z.m }); }
    const bis = Z.some((z) => z.m === "Adar I" || z.m === "Adar II"); let m = h.m;
    if (/^Adar/.test(m)) { if (!bis) m = "Adar"; else if (m === "Adar") m = tipo === "ior" ? "Adar I" : "Adar II"; }
    const r = Z.find((z) => z.d === h.d && z.m === m); if (r) return r.f;
    // El 30 no existe ese año: el día que sigue al 29
    const u = Z.find((z) => z.d === 29 && z.m === m); return u ? dia(u.f, 1) : null;
  }
  function proximas(x, n) {
    const h = hebDe(x), base = dia(deIso(x.f), x.noche ? 1 : 0), hoy = dia(new Date()), y0 = window.Luach.heb(hoy).y, out = [];
    for (let y = Math.max(y0, h.y + 1); out.length < n && y < y0 + n + 3; y++) { const f = caeEn(h, y, x.t, base); if (f && f >= hoy) out.push({ f, y, anios: y - h.y, k: Math.round((f - hoy) / 864e5) }); }
    return { h, r: out };
  }
  const ordinal = (n) => L(`${n}`, `${n}`, `${n}`);
  function fechas() {
    const { barra, pintar } = J(), H = window.Luach.heb(new Date());
    barra({ titulo: L3(E().SECC.fechas.t), atras: "#/explorar" });
    const xs = LISTA().map((x, i) => Object.assign({ i }, x, proximas(x, 5))).filter((x) => x.r.length).sort((a, b) => a.r[0].k - b.r[0].k);
    const txt = (x, p) => (x.t === "ior" ? L(`${p.anios}.º iortzait`, `Yahrzeit no. ${p.anios}`, `יארצייט ${ordinal(p.anios)}`) : L(`Cumple ${p.anios}`, `Turns ${p.anios}`, `גיל ${ordinal(p.anios)}`));
    pintar(`${cab("fechas")}
      <div class="ap-hoy">${hoja(H.d, H.m, "med")}<span><small>${esc(L("Hoy es", "Today is", "היום"))}</small><b>${esc(fHeb(H.d, H.m))} ${lg() === "he" ? esc("ה׳" + aHeb(H.y)) : H.y}</b><i>${esc(civil(new Date()))}</i></span></div>
      <button class="btn pri ap-mas" id="ap-nueva">+ ${esc(L("Agregar una fecha", "Add a date", "הוספת תאריך"))}</button>
      ${xs.length ? `<ul class="ap-fechas">${xs.map((x) => { const p = x.r[0]; return `<li><details><summary>${hoja(x.h.d, x.h.m)}<span><b>${esc(x.nom)}</b><small>${esc(txt(x, p))} · ${esc(civil(p.f))}</small></span><em class="ap-falta${p.k <= 7 ? " ya" : ""}">${esc(enDias(p.k))}</em></summary>
        <div class="ap-det"><p>${esc(L("Fecha hebrea", "Hebrew date", "תאריך עברי"))}: <b>${esc(fHeb(x.h.d, x.h.m))} ${lg() === "he" ? esc("ה׳" + aHeb(x.h.y)) : x.h.y}</b></p><ul>${x.r.map((q) => `<li><b>${q.y === undefined ? "" : lg() === "he" ? esc(aHeb(q.y)) : q.y}</b><span>${esc(civil(q.f, true))}</span></li>`).join("")}</ul>
        ${x.t === "ior" ? `<p class="ap-nota">${esc(L("Se acostumbra prender una vela desde la noche anterior, decir Kadish, dar tzedaká y estudiar Mishná en su nombre.", "It is customary to light a candle from the evening before, say Kaddish, give tzedakah and learn Mishnah in their name.", "נוהגים להדליק נר מן הערב, לומר קדיש, לתת צדקה וללמוד משניות לעילוי נשמתו."))}</p><a class="btn" href="#/obra/mishna-01">${esc(L("Estudiar Mishná", "Learn Mishnah", "ללימוד משנה"))}</a> <a class="btn" href="#/dedicaciones">${esc(L("Dedicar el estudio", "Dedicate study", "הקדשת לימוד"))}</a>` : `<p class="ap-nota">${esc(L("Se acostumbra sumar algo bueno, dar tzedaká y empezar a decir el capítulo de Tehilim de los años que cumplís más uno.", "It is customary to take on something good, give tzedakah, and begin saying the Tehillim chapter of your age plus one.", "נוהגים להוסיף בטוב, לתת צדקה ולהתחיל לומר את פרק התהילים של השנה החדשה."))}</p><a class="btn" href="#/obra/tanaj-27">${esc(L("Abrir Tehilim", "Open Tehillim", "לתהילים"))}</a>`}
        <button class="btn ap-borra" data-borra="${x.i}">${esc(L("Borrar", "Delete", "מחיקה"))}</button></div></details></li>`; }).join("")}</ul>` : `<p class="ap-vacio">${esc(L("Guardá el cumpleaños hebreo de tu familia o un iortzait, y acá vas a ver cuándo cae cada año.", "Save your family's Hebrew birthdays or a yahrzeit, and see here when it falls each year.", "שמרו יום הולדת עברי או יארצייט, וכאן תראו מתי הוא חל בכל שנה."))}</p>`}
      <p class="ms-fuente">${esc(L("Las fechas quedan guardadas solo en este teléfono. Para Adar en un año de dos Adar y para el día 30 hay costumbres distintas: consultá con tu rab.", "Dates are saved only on this phone. Customs differ for Adar in a leap year and for the 30th: ask your rabbi.", "התאריכים נשמרים רק בטלפון הזה. באדר בשנה מעוברת ובתאריך ל׳ יש מנהגים שונים, ושואלים רב."))}</p>`);
    document.getElementById("ap-nueva").onclick = nueva;
    document.querySelectorAll("[data-borra]").forEach((b) => (b.onclick = () => {
      if (!b.dataset.si) { b.dataset.si = 1; b.textContent = L("Tocá de nuevo para borrar", "Tap again to delete", "לחצו שוב למחיקה"); return; }
      const l = LISTA(); l.splice(+b.dataset.borra, 1); alm().set("fechasHeb", l); fechas();
    }));
  }
  function nueva() {
    const { abrirHoja, cerrarHoja } = J(); let t = "cum"; const hoy = new Date(), iso = hoy.getFullYear() + "-" + String(hoy.getMonth() + 1).padStart(2, "0") + "-" + String(hoy.getDate()).padStart(2, "0");
    abrirHoja(`<div class="ap-form"><h2>${esc(L("Agregar una fecha", "Add a date", "הוספת תאריך"))}</h2>
      <div class="ap-seg" role="group"><button type="button" data-t="cum" aria-pressed="true">${esc(L("Cumpleaños", "Birthday", "יום הולדת"))}</button><button type="button" data-t="ior" aria-pressed="false">${esc(L("Iortzait", "Yahrzeit", "יארצייט"))}</button></div>
      <label><span>${esc(L("Nombre", "Name", "שם"))}</span><input id="ap-nom" type="text" maxlength="60" autocomplete="off"></label>
      <label><span id="ap-et">${esc(L("Cuándo nació", "Date of birth", "תאריך הלידה"))}</span><input id="ap-f" type="date" min="1800-01-01" max="${iso}"></label>
      <label class="ap-chk"><input id="ap-noche" type="checkbox"><span>${esc(L("Fue de noche, después de la puesta del sol", "It was at night, after sunset", "זה היה בערב, אחרי השקיעה"))}</span></label>
      <p class="ap-res" id="ap-res" aria-live="polite"></p><button class="btn pri" id="ap-ok" disabled>${esc(L("Guardar", "Save", "שמירה"))}</button></div>`, () => {
      const $ = (i) => document.getElementById(i), f = $("ap-f"), nom = $("ap-nom"), no = $("ap-noche"), res = $("ap-res"), ok = $("ap-ok");
      const re = () => {
        const v = f.value && f.value >= "1800-01-01" && f.value <= iso; ok.disabled = !v || !nom.value.trim(); if (!v) { res.textContent = ""; return; }
        const p = proximas({ f: f.value, noche: no.checked, t }, 1), h = p.h; res.innerHTML = `<b>${esc(fHeb(h.d, h.m))} ${lg() === "he" ? esc("ה׳" + aHeb(h.y)) : h.y}</b>${p.r[0] ? `<span>${esc(L("La próxima vez cae el", "Next time:", "הפעם הבאה:"))} ${esc(civil(p.r[0].f, true).replace(/^./, (c) => (lg() === "es" ? c.toLowerCase() : c)))}</span>` : ""}`;
      };
      document.querySelectorAll("#hoja [data-t]").forEach((b) => (b.onclick = () => { t = b.dataset.t; document.querySelectorAll("#hoja [data-t]").forEach((y) => y.setAttribute("aria-pressed", String(y === b))); $("ap-et").textContent = t === "ior" ? L("Cuándo falleció", "Date of passing", "תאריך הפטירה") : L("Cuándo nació", "Date of birth", "תאריך הלידה"); re(); }));
      f.oninput = f.onchange = nom.oninput = no.onchange = re;
      ok.onclick = () => { const l = LISTA(); l.push({ nom: nom.value.trim(), f: f.value, noche: no.checked, t }); alm().set("fechasHeb", l); cerrarHoja(); if (/^#\/fechas/.test(location.hash)) fechas(); };
    });
  }

  /* ===== Línea del tiempo ===== */
  const TRAMO = [[0, { es: "El comienzo", en: "The beginning", he: "ההתחלה" }], [2448, { es: "Pueblo y Templo", en: "People and Temple", he: "עם ומקדש" }], [3829, { es: "Mishná y Guemará", en: "Mishnah and Gemara", he: "משנה וגמרא" }], [4688, { es: "Rishonim", en: "Rishonim", he: "ראשונים" }], [5280, { es: "Shulján Aruj y jasidut", en: "Shulchan Aruch and Chassidut", he: "שולחן ערוך וחסידות" }], [5644, { es: "Hasta hoy", en: "Until today", he: "עד היום" }]];
  const anioHeb = (a) => (lg() === "he" ? (a < 1000 ? J().gem(a) : J().gem(Math.floor(a / 1000)).replace(/[״׳]/g, "") + "׳" + J().gem(a % 1000)) : String(a));
  let hondo = null, yLinea = 0;
  const cargarHondo = () => (hondo ? Promise.resolve(hondo) : fetch("data/tiempo.json").then((r) => r.json()).then((d) => (hondo = d)));
  // Un momento contado a fondo, en su propia página
  function momento(id) {
    const { barra, pintar } = J(), aqui = location.hash;
    Promise.all([cargar(), cargarHondo(), M().cargarTz()]).then(([d, h, tz]) => {
      if (location.hash !== aqui) return;
      const T = d.tiempo, i = T.findIndex((e) => e.id === id), e = T[i], x = h[id]; if (!e || !x) { window.Jabruta.reenviar("#/tiempo"); return; }
      const l = lg() === "he" ? "he" : "es", caps = x[l], t = L3(e.t), nom = (y) => (lg() === "he" ? y.he : y.n), ant = T[i - 1], sig = T[i + 1];
      const libros = x.libros.map((b) => X().obraPorId(b)).filter(Boolean), gente = e.tz.map((g) => tz.tzadikim.find((y) => y.id === g)).filter(Boolean);
      barra({ titulo: t, atras: "#/tiempo" });
      pintar(`<article class="ms-hist tz-vida ap-mom"><div class="ap-anio"><small>${esc(L("Año", "Year", "שנת"))}${e.ap ? " · " + esc(L("hacia", "about", "בערך")) : ""}</small><b>${esc(anioHeb(e.a))}</b>${e.c ? `<i dir="ltr">${e.c}</i>` : ""}</div>
        <h1>${esc(t)}</h1><p class="ms-quien">${esc(L3(e.x))}</p>
        ${E().acciones(E().btnOir([t + "."].concat(caps.flatMap(([a, ps]) => [a + "."].concat(ps))).map((z) => ({ txt: z, lang: l }))), E().btnCompartir(t, L3(e.x), "#/tiempo/" + id))}
        ${lg() === "en" ? E().notaEs() : ""}${caps.map((c) => `<section class="tz-cap"><h2>${esc(c[0])}</h2>${c[1].map((z) => `<p>${esc(z)}</p>`).join("")}</section>`).join("")}
        ${gente.length ? `<h2 class="bj-cat">${esc(L("Tzadikim de ese tiempo", "Tzaddikim of that time", "צדיקי אותם ימים"))}</h2><ul class="lista ms-lista">${gente.map((g) => `<li><a class="fila ms-fila" href="#/tzadikim/${esc(g.id)}"><span class="tz-mini" lang="he" aria-hidden="true">${esc(M().inicial(g))}</span><span class="fila-txt"><b>${esc(nom(g))}</b><small>${esc(g.frase)}</small></span></a></li>`).join("")}</ul>` : ""}
        <div data-mom-hist></div>
        ${libros.length ? `<h2 class="bj-cat">${esc(L("Para estudiar", "To study", "ללימוד"))}</h2><ul class="lista ms-lista">${libros.map((b) => `<li><a class="fila ms-fila" href="#/obra/${esc(b.id)}"><span class="ms-n">${J().I.biblioteca || ""}</span><span class="fila-txt"><b>${/^mishna-\d/.test(b.id) ? esc(L("Mishná", "Mishnah", "משנה")) + " · " : ""}${esc(J().nom(b.titulo))}</b></span></a></li>`).join("")}</ul>` : ""}
        <nav class="ap-pasos">${ant ? `<a class="btn" href="#/tiempo/${esc(ant.id)}"><small>‹ ${esc(L("Antes", "Before", "לפני"))}</small><b>${esc(L3(ant.t))}</b></a>` : "<span></span>"}${sig ? `<a class="btn pri" href="#/tiempo/${esc(sig.id)}"><small>${esc(L("Después", "After", "אחרי"))} ›</small><b>${esc(L3(sig.t))}</b></a>` : `<a class="btn pri" href="#/"><small>${esc(L("Hoy", "Today", "היום"))} ›</small><b>${esc(L("Abrir un libro", "Open a book", "לפתוח ספר"))}</b></a>`}</nav></article>`);
      if (x.hist.length) E().cargarMaasiot().then((mm) => { const c = document.querySelector("[data-mom-hist]"), hs = x.hist.map((q) => mm.find((y) => y.id === q)).filter(Boolean); if (c && hs.length) c.innerHTML = `<h2 class="bj-cat">${esc(L("Historias de ese tiempo", "Stories from that time", "סיפורים מאותם ימים"))}</h2><ul class="lista ms-lista">${hs.map((q, k) => `<li><a class="fila ms-fila" href="#/maasiot/${esc(q.id)}"><span class="ms-n">${lg() === "he" ? J().gem(k + 1) : k + 1}</span><span class="fila-txt"><b>${esc(q.t)}</b></span></a></li>`).join("")}</ul>`; }).catch(() => {});
    }).catch(falla);
  }
  function tiempo(id) {
    if (id) return momento(id);
    const { barra, pintar } = J();
    Promise.all([cargar(), M().cargarTz()]).then(([d, tz]) => {
      barra({ titulo: L3(E().SECC.tiempo.t), atras: "#/explorar" });
      const nom = (x) => (lg() === "he" ? x.he : x.n), H = window.Luach.heb(new Date());
      const ev = (e) => `<li class="aptl-e"><span class="aptl-p" aria-hidden="true"></span><div class="aptl-a"><b>${e.ap ? `<i>${esc(L("hacia", "about", "בערך"))}</i> ` : ""}${esc(anioHeb(e.a))}</b>${e.c ? `<small dir="ltr">${e.c}</small>` : ""}</div><div class="aptl-c"><h3><a class="aptl-ab" href="#/tiempo/${esc(e.id)}">${esc(L3(e.t))}</a><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.500 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></h3><p>${esc(L3(e.x))}</p>${e.tz.length ? `<div class="aptl-tz">${e.tz.map((id) => { const x = tz.tzadikim.find((y) => y.id === id); return x ? `<a href="#/tzadikim/${esc(id)}"><span class="tz-mini" lang="he" aria-hidden="true">${esc(M().inicial(x))}</span>${esc(nom(x))}</a>` : ""; }).join("")}</div>` : ""}</div></li>`;
      pintar(`${cab("tiempo")}<div class="ms-cats aptl-ir" role="group">${TRAMO.map((t, i) => `<button data-tl="${i}">${esc(L3(t[1]))}</button>`).join("")}</div>
        <div class="aptl">${TRAMO.map((t, i) => `<section id="tl-${i}"><h2>${esc(L3(t[1]))}</h2><ol>${d.tiempo.filter((e) => e.a >= t[0] && (!TRAMO[i + 1] || e.a < TRAMO[i + 1][0])).map(ev).join("")}${i === TRAMO.length - 1 ? `<li class="aptl-e aptl-hoy"><span class="aptl-p" aria-hidden="true"></span><div class="aptl-a"><b>${lg() === "he" ? esc("ה׳" + aHeb(H.y)) : H.y}</b><small dir="ltr">${new Date().getFullYear()}</small></div><div class="aptl-c"><h3>${esc(L("Hoy, vos", "Today, you", "היום, אתם"))}</h3><p>${esc(L("La cadena sigue con cada persona que abre un libro.", "The chain goes on with everyone who opens a book.", "השרשרת נמשכת עם כל מי שפותח ספר."))}</p><a class="btn pri" href="#/">${esc(L("Abrir un libro", "Open a book", "לפתוח ספר"))}</a></div></li>` : ""}</ol></section>`).join("")}</div>
        <p class="ms-fuente">${esc(L("Los años antiguos siguen la cuenta tradicional del Seder Olam, que en esa época no siempre coincide con la de los historiadores. Los marcados con «hacia» son aproximados.", "Ancient years follow the traditional count of Seder Olam, which for that period doesn't always match historians' dates. Those marked “about” are approximate.", "השנים הקדומות הן לפי סדר עולם, ולא תמיד הן תואמות את חשבון ההיסטוריונים. ״בערך״ מציין שנה משוערת."))}</p>`);
      document.querySelectorAll("[data-tl]").forEach((b) => (b.onclick = () => { const s = document.getElementById("tl-" + b.dataset.tl); if (s) scrollTo({ top: s.getBoundingClientRect().top + scrollY - 118, behavior: "smooth" }); }));
      document.querySelectorAll(".aptl a").forEach((a) => a.addEventListener("click", () => { yLinea = scrollY; }));
      // Al volver de un momento, la línea queda donde estaba
      const y = yLinea; yLinea = 0; if (y) { const ir = () => scrollTo({ top: y, behavior: "instant" }); ir(); requestAnimationFrame(ir); }
      if (!y && window.IntersectionObserver && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const o = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("ve"); o.unobserve(x.target); } }), { rootMargin: "0px 0px -6% 0px" });
        document.querySelector(".aptl").classList.add("mov"); document.querySelectorAll(".aptl-e").forEach((x) => o.observe(x));
      }
    }).catch(falla);
  }
  window.Apartados = { fiestas, trivia, fechas, tiempo, cerca, _: { mes, cuando, conFechas, cargar, cargarPreg, proximas, ronda, deTz, dias } };
})();
