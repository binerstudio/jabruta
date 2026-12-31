// Jabruta · Preguntas para repasar: en cada capítulo de los libros y en los apartados de Explorar.
// Todo sale de los textos guardados y de data/preg (preguntas escritas): anda sin internet y no llama a ninguna IA.
// Formato de data/preg: cada pregunta es [pregunta, [correcta, otra, otra, otra], explicación]. Guía: trad/PREGUNTAS.md
window.Preguntas = (() => {
  const J = () => window.Jabruta, X = () => J().x, lg = () => X().prefs.idiomaApp, esc = (s) => J().esc(s);
  const L = (es, en, he) => ({ es, en, he }[lg()] || es), L3 = (o) => (o && (typeof o === "string" ? o : o[lg()] || o.es || o.en || o.he)) || "";
  const IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.4 9.3a2.7 2.7 0 1 1 3.9 2.4c-.9.5-1.3 1-1.3 1.9"/><path d="M12 16.8h.01"/></svg>';
  const mezclar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const corta = (t, n) => { t = String(t || "").replace(/\s+/g, " ").trim(); if (t.length <= n) return t; const c = t.slice(0, n); return c.slice(0, Math.max(c.lastIndexOf(" "), n - 20)).replace(/[\s,.;:«(—-]+$/, "") + "…"; };
  const esHe = (t) => (String(t).match(/[א-ת]/g) || []).length > String(t).length * .3;
  const guard = {};
  const pedir = (u) => (guard[u] = guard[u] || fetch(u).then((r) => (r.ok ? r.json() : null)).catch(() => { delete guard[u]; return null; }));

  /* ---------- Ventana de preguntas: ps = [{p, cita, op: [correcta, …], por}] ---------- */
  function abrir(titulo, generar) {
    const cab = `<div class="ia-cab"><span class="ia-logo">${IC}</span><div><h2>${esc(L("Repasar con preguntas", "Review with questions", "חזרה עם שאלות"))}</h2><small>${esc(titulo)}</small></div></div>`;
    J().abrirHoja(`<div class="rp" id="rp">${cab}<div class="rp-cargando"><span class="ia-pensando"><i></i><i></i><i></i></span></div></div>`);
    const nada = () => { const c = document.querySelector("#rp .rp-cargando"); if (c) c.innerHTML = `<p>${esc(L("No se pudieron armar las preguntas. Probá de nuevo con conexión.", "Couldn't prepare the questions. Try again online.", "לא הצלחנו להכין שאלות. נסו שוב עם חיבור."))}</p>`; };
    Promise.resolve().then(generar).then((ps) => {
      if (!ps || !ps.length) return nada();
      let i = 0, bien = 0;
      const dir = (t) => (esHe(t) ? ' lang="he" dir="rtl"' : ' dir="auto"');
      const paso = () => {
        const el = document.getElementById("rp"); if (!el) return;
        const p = ps[i], ok = p.op[0], op = mezclar(p.op);
        el.innerHTML = cab + `<div class="rp-prog"><i style="width:${(i / ps.length) * 100}%"></i></div><small class="rp-num">${i + 1} ${esc(L("de", "of", "מתוך"))} ${ps.length}</small>
          <h3 class="rp-preg"${dir(p.p)}>${esc(p.p)}</h3>${p.cita ? `<p class="rp-cita"${dir(p.cita)}>${esc(p.cita)}</p>` : ""}
          <div class="rp-ops">${op.map((o, k) => `<button class="rp-op" data-k="${k}"><b>${lg() === "he" ? "אבגד"[k] : "ABCD"[k]}</b><span${dir(o)}>${esc(o)}</span></button>`).join("")}</div><div class="rp-por" id="rp-por"></div>`;
        el.querySelectorAll(".rp-op").forEach((b) => (b.onclick = () => {
          if (el.querySelector(".rp-op[disabled]")) return;
          const acerto = op[+b.dataset.k] === ok; if (acerto) bien++;
          el.querySelectorAll(".rp-op").forEach((x) => { x.disabled = true; if (op[+x.dataset.k] === ok) x.classList.add("ok"); });
          if (!acerto) b.classList.add("mal");
          if (navigator.vibrate) navigator.vibrate(acerto ? 12 : [20, 40, 20]);
          el.querySelector("#rp-por").innerHTML = `<p class="${acerto ? "rp-bien" : "rp-mal"}"${dir(p.por || "")}><b>${esc(acerto ? L("¡Bien!", "Correct!", "נכון!") : L("Casi.", "Not quite.", "כמעט."))}</b> ${esc(p.por || "")}</p><button class="btn pri rp-sig">${esc(i + 1 < ps.length ? L("Siguiente", "Next", "הבא") : L("Ver resultado", "See result", "לתוצאה"))}</button>`;
          const s = el.querySelector(".rp-sig"); s.onclick = () => { i++; i < ps.length ? paso() : final(); };
          s.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }));
      };
      const final = () => {
        const el = document.getElementById("rp"); if (!el) return;
        const f = bien / ps.length;
        el.innerHTML = cab + `<div class="rp-final"><div class="rp-anillo" style="--p:${f}"><b>${bien}/${ps.length}</b></div><h3>${esc(f === 1 ? L("¡Todas bien!", "All correct!", "הכול נכון!") : f >= .6 ? L("¡Muy bien!", "Well done!", "יפה מאוד!") : L("Dale otra leída", "Give it another read", "כדאי לקרוא שוב"))}</h3>
          <div class="hoja-botones"><button class="btn" id="rp-otra">${esc(L("Otra vez", "Again", "שוב"))}</button><button class="btn pri" id="rp-cerrar">${esc(L("Cerrar", "Close", "סגירה"))}</button></div></div>`;
        el.querySelector("#rp-otra").onclick = () => abrir(titulo, generar); el.querySelector("#rp-cerrar").onclick = () => J().cerrarHoja();
      };
      paso();
    }).catch(nada);
  }
  // Tres opciones distintas de la correcta (y entre sí)
  const otras = (ok, lista, n) => { const v = new Set([ok]), r = []; for (const x of mezclar(lista)) { if (!x || v.has(x)) continue; v.add(x); r.push(x); if (r.length === (n || 3)) break; } return r; };
  const escrita = (q) => ({ p: q[0], op: q[1], por: q[2] || "" });
  const deBanco = async (arch, id) => { const ind = await pedir("data/preg/indice.json"); if (!ind || !(ind[arch] || []).includes(id)) return []; const d = await pedir("data/preg/" + arch + ".json"); return ((d && d[id]) || []).map(escrita); };

  /* ---------- Un capítulo de cualquier libro ---------- */
  // Con nekudot, sin teamim, y el Nombre escrito ה׳
  const heb = (t) => String(t || "").replace(/<[^>]+>/g, "").replace(/[\u0591-\u05AF\u05BD]/g, "").replace(/י[\u05B0-\u05C7]*ה[\u05B0-\u05C7]*ו[\u05B0-\u05C7]*ה(?![\u05B0-\u05C7]*[א-ת])[\u05B0-\u05C7]*/g, "ה׳").replace(/יְ?יָ(?![א-ת])/g, "ה׳");
  const deLec = () => {
    const l = X().lec, c = X().prefs.idiomaCapas; if (!l || !l.d) return null;
    const S = (l.d.segmentos || []).map((g) => { const T = g.traduccion || {}, E = g.explicacion || {}; return { he: heb(g.nikud || g.original), t: String((c === "en" ? T.en || T.es : c === "he" && lg() === "he" ? T.he : T.es || T.en) || "").replace(/<[^>]+>/g, "").trim(), e: String((c === "en" ? E.en || E.es : E.es || E.en) || "") }; });
    return { l, S };
  };
  const sirve = () => { const x = deLec(); if (!x || !x.l.obra) return false; return x.S.filter((s) => (lg() === "he" && !s.t ? s.he : s.t).length > 24).length >= 5; };
  function armarCap(S) {
    const he = lg() === "he", R = [];
    const U = S.filter((s, i) => s.t.length > 24 && s.he.length > 8 && !S.slice(0, i).some((y) => corta(y.t, 90) === corta(s.t, 90)));
    // 1. ¿Qué quiere decir?
    if (U.length >= 4) mezclar(U).slice(0, 4).forEach((s) => { const ok = corta(s.t, 115), o = otras(ok, U.filter((y) => y !== s).map((y) => corta(y.t, 115))); if (o.length === 3) R.push({ k: 1, p: L("¿Qué quiere decir esta frase?", "What does this mean?", "מה הפירוש?"), cita: corta(s.he, 170), op: [ok].concat(o), por: s.e ? corta(s.e, 260) : "" }); });
    // 2. ¿Cómo sigue?
    const base = S.map((s) => (s.t || (he ? s.he : ""))), P = [];
    for (let i = 0; i + 1 < base.length; i++) if (base[i].length > 24 && base[i + 1].length > 24) P.push(i);
    mezclar(P).slice(0, 5).forEach((i) => { const ok = corta(base[i + 1], 95), o = otras(ok, base.filter((t, k) => k !== i && k !== i + 1 && t.length > 24).map((t) => corta(t, 95))); if (o.length === 3) R.push({ k: 2, p: L("¿Qué viene después de esto?", "What comes next?", "מה בא אחרי זה?"), cita: base[i].length > 130 ? "…" + base[i].slice(-120).replace(/^\S*\s/, "") : base[i], op: [ok].concat(o), por: "" }); });
    // 3. Completá con el nombre que falta
    const nombres = (t) => [...new Set((t.match(/[a-záéíóúñ,;] ([A-ZÁÉÍÓÚÑ][a-záéíóúüñ]{3,}(?: ben [A-ZÁÉÍÓÚÑ][a-záéíóúüñ]+)?)/g) || []).map((x) => x.slice(2)))].filter((x) => !/^(Dios|Hashem|Bendito|Torá|Nombre|Santo|Rabí|Rab|Rav|Padre|Señor|Elokim|Eterno|Talmud|Guemará|Mishná|Taná|Tanaím|Amoraím|Shemá|Baraitá|Jajamim|Sabios|Templo|Creador|Akedá|Akeidá|Mundo|Rey|Shabat|Israel|Egipto|Raban|Rabán|Rabino|Según|Salmo|Tehilim|Mitzvá|Halajá|Biblia|Escritura|Midrash|Tefilá|Santuario|Mishkán|Iom|Jódesh)$/.test(x));
    const N = [...new Set(S.flatMap((s) => nombres(s.t)))];
    if (N.length >= 4) mezclar(U).slice(0, 12).some((s) => { const f = s.t.split(/(?<=[.!?])\s/).find((q) => q.length > 40 && q.length < 210 && nombres(q).length === 1); if (!f) return false; const n = nombres(f)[0], o = otras(n, N.filter((x) => !f.includes(x))); if (o.length < 3) return false; R.push({ k: 3, p: L("¿Qué nombre falta?", "Which name is missing?", "איזה שם חסר?"), cita: f.split(n).join("____"), op: [n].concat(o), por: f }); return R.filter((q) => q.k === 3).length >= 2; });
    // Se alternan los tipos
    const G = [1, 2, 3].map((k) => R.filter((q) => q.k === k)), out = []; while (G.some((g) => g.length)) G.forEach((g) => g.length && out.push(g.shift()));
    return out;
  }
  async function capitulo() {
    const x = deLec(); if (!x || !x.l.obra) return;
    const o = x.l.obra, s = x.l.seccion;
    abrir(L3(o.titulo) + " · " + L3(s.titulo), async () => { const b = lg() === "es" ? mezclar(await deBanco(o.id, s.id)).slice(0, 8) : []; return b.concat(armarCap(x.S).slice(0, Math.max(b.length ? 2 : 0, 8 - b.length))); });
  }
  const boton = () => (sirve() || (X().lec.obra && X().lec.obra.id === "libro-sidur") ? `<div class="pr-fin pr-fin-uno"><button class="pr-fin-btn" data-pr="repaso">${IC}<span>${esc(L("Repasar con preguntas", "Review with questions", "חזרה עם שאלות"))}</span></button></div>` : "");

  /* ---------- Los apartados de Explorar ---------- */
  const AP = {
    maasiot: async () => {
      const m = await pedir("data/maasiot.json"), M = m.maasiot, b = lg() === "es" ? await bancoTodo("ap-maasiot") : [];
      const Q = mezclar(M).slice(0, 8).map((x) => ({ p: L("¿Qué historia empieza así?", "Which story starts like this?", "איזה סיפור מתחיל כך?"), cita: corta(x.txt[0], 230), op: [x.t].concat(otras(x.t, M.filter((y) => y.cat === x.cat).map((y) => y.t))), por: x.quien + ". " + x.fuente + "." }));
      return mezclar(b).slice(0, 6).concat(Q).slice(0, 10);
    },
    tzadikim: async () => {
      const d = await pedir(lg() === "he" ? "data/tzadikim-he.json" : "data/tzadikim.json").then((x) => (x && x.tzadikim ? x : pedir("data/tzadikim.json"))), T = d.tzadikim, ep = {}; d.epocas.forEach((e) => (ep[e.id] = L3(e.t)));
      return mezclar(T.filter((t) => t.frase && t.vivio)).slice(0, 10).map((t, i) => { const cerca = T.filter((y) => y.ep === t.ep && y !== t), nom = t.n;
        if (i % 3 === 0) return { p: L("¿En qué época vivió?", "When did he live?", "באיזו תקופה חי?"), cita: nom, op: [ep[t.ep]].concat(otras(ep[t.ep], Object.values(ep))), por: t.vivio + (t.donde ? " · " + t.donde : "") };
        if (i % 3 === 1 && t.lleva) return { p: L("¿De quién es esta enseñanza?", "Whose teaching is this?", "של מי האמרה?"), cita: corta(L3(t.lleva), 240), op: [nom].concat(otras(nom, cerca.map((y) => y.n))), por: L3(t.frase) };
        return { p: L("¿Quién es?", "Who is this?", "מי זה?"), cita: L3(t.frase), op: [nom].concat(otras(nom, cerca.map((y) => y.n))), por: corta(L3(t.txt && t.txt[0]), 220) }; });
    },
    brajot: async () => {
      const d = await pedir("data/brajot.json"), B = d.brajot.filter((b) => b.fin && b.cuando);
      return mezclar(B).slice(0, 10).map((b, i) => { const mis = B.filter((y) => y !== b && y.fin !== b.fin), por = L3(b.t) + ". " + L3(b.cuando);
        if (i % 3 === 0) return { p: L("¿Cuándo se dice esta brajá?", "When is this blessing said?", "מתי מברכים?"), cita: "… " + b.fin, op: [L3(b.cuando)].concat(otras(L3(b.cuando), mis.map((y) => L3(y.cuando)))), por };
        if (i % 3 === 1) return { p: L("¿Cómo termina la brajá?", "How does the blessing end?", "איך מסתיימת הברכה?"), cita: L3(b.cuando), op: [b.fin].concat(otras(b.fin, mis.map((y) => y.fin))), por };
        return { p: L("¿Qué brajá se dice?", "Which blessing is said?", "איזו ברכה?"), cita: L3(b.cuando), op: [L3(b.t)].concat(otras(L3(b.t), mis.map((y) => L3(y.t)))), por: "… " + b.fin }; });
    },
    ensenanzas: async () => {
      const ind = await pedir("data/ens/indice.json"), cs = mezclar(Object.keys(ind.cats)).slice(0, 3);
      const E = (await Promise.all(cs.map((c) => pedir(`data/ens/${c}-${1 + Math.floor(Math.random() * ind.cats[c][1])}.json`)))).filter(Boolean).flat();
      return mezclar(E).slice(0, 8).map((e, i) => (i % 2 ? { p: "¿De dónde sale esta enseñanza?", cita: corta(e.x, 330), op: [e.s].concat(otras(e.s, E.map((y) => y.s))), por: e.h || "" } : { p: "¿Qué título le va?", cita: corta(e.x, 330), op: [e.t].concat(otras(e.t, E.map((y) => y.t))), por: e.s }));
    },
    fiestas: async () => {
      const A = window.Apartados._, d = await A.cargar(), F = d.fiestas.filter((o) => o.q), f = (o) => { const n = o.f || []; return n[0] + " " + L("de ", "", "") + L3(A.mes(n[1])); };
      const conF = F.filter((o) => { try { return o.f && o.f[0] && !/undefined|object/.test(f(o)); } catch (e) { return false; } });
      return mezclar(F).slice(0, 10).map((o, i) => { const n = L3(o.t);
        if (i % 2 && conF.includes(o)) return { p: L("¿En qué fecha cae?", "On what date is it?", "באיזה תאריך?"), cita: n, op: [f(o)].concat(otras(f(o), conF.map(f))), por: corta(L3(o.q), 200) };
        return { p: L("¿Qué fecha es?", "Which day is this?", "איזה יום זה?"), cita: corta(L3(o.q).split(n).join("____"), 240), op: [n].concat(otras(n, F.map((y) => L3(y.t)))), por: "" }; });
    },
    tiempo: async () => {
      const d = await window.Apartados._.cargar(), T = d.tiempo;
      return Array.from({ length: 8 }, (_, i) => { const c = mezclar(T).slice(0, 4).sort((a, b) => a.a - b.a);
        if (i % 2) { const e = c[0]; return { p: L("¿Qué pasó acá?", "What happened here?", "מה קרה כאן?"), cita: corta(L3(e.x).split(L3(e.t)).join("____"), 240), op: c.map((y) => L3(y.t)), por: "" }; }
        return { p: L("¿Qué pasó primero?", "Which came first?", "מה קרה קודם?"), op: c.map((y) => L3(y.t)), por: c.map((y) => L3(y.t) + (y.c ? " (" + y.c + ")" : "")).join(" → ") }; });
    }
  };
  AP.diarias = AP.ensenanzas;
  async function bancoTodo(arch) { const ind = await pedir("data/preg/indice.json"); if (!ind || !ind[arch]) return []; const d = await pedir("data/preg/" + arch + ".json"); return d ? Object.values(d).flat().map(escrita) : []; }
  function apartado(k) { const v = window.Extras.SECC[k]; abrir(L3(v && v.t), async () => (await AP[k]()).filter((q) => q.op.length >= 3 && new Set(q.op).size === q.op.length)); }
  const btAp = (k) => `<button type="button" class="pr-fin-btn pq-ap" data-pq="${k}">${IC}<span>${esc(L("Repasar con preguntas", "Review with questions", "חזרה עם שאלות"))}</span></button>`;
  // El botón se suma solo cuando se pinta la portada de un apartado, o una historia que tiene preguntas propias
  async function sumar() {
    const m = location.hash.match(/^#\/([a-z]+)(?:\/([\w-]+))?$/); if (!m || !AP[m[1]]) return;
    if (lg() !== "es" && /ensenanzas|diarias/.test(m[1])) return;
    if (!m[2]) { const c = document.querySelector("#app .sx-cab, #app .ez-tit"); if (c && !document.querySelector("#app .pq-ap")) c.insertAdjacentHTML("beforeend", btAp(m[1])); return; }
    if (m[1] !== "maasiot" || lg() !== "es" || document.querySelector("#app .pq-ap")) return;
    const ps = await deBanco("ap-maasiot", m[2]), a = document.querySelector("#app .ms-hist"); if (!ps.length || !a || document.querySelector("#app .pq-ap") || !location.hash.endsWith("/" + m[2])) return;
    (a.querySelector(".ms-fuente") || a).insertAdjacentHTML("afterend", `<button type="button" class="pr-fin-btn pq-ap" data-pqm="${esc(m[2])}">${IC}<span>Repasar con preguntas</span></button>`);
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-pq], [data-pqm]"); if (!b) return; e.preventDefault();
    if (b.dataset.pq) return apartado(b.dataset.pq);
    const h = document.querySelector("#app .ms-hist h1"); abrir(h ? h.textContent : "", () => deBanco("ap-maasiot", b.dataset.pqm));
  });
  const app = document.getElementById("app"); if (app) new MutationObserver(() => { if (window.Jabruta && window.Extras) sumar(); }).observe(app, { childList: true });
  return { abrir, capitulo, apartado, boton, sirve, _: { armarCap, AP } };
})();
