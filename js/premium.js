// Jabruta Premium: Jabruta IA, repaso con preguntas, estadísticas, planes de estudio e impresión.
window.Premium = (() => {
  "use strict";
  const J = () => window.Jabruta, X = () => window.Jabruta.x;
  const lang = () => (["es", "en", "he"].includes(document.documentElement.lang) ? document.documentElement.lang : "es");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nom = (o) => (o ? o[lang()] || o.es || o.en || o.he || "" : "");
  const IC = {
    chispa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.9L19 9.7l-5.2 1.8L12 16.5l-1.8-5L5 9.7l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
    preg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.3-2.5 4"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/></svg>',
    impr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/></svg>',
    graf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>',
    plan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M8 14l2.5 2.5L16 12"/></svg>',
    enviar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    corona: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5z"/></svg>',
    fuego: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-2.6 1.4-4 2.5-5 0 2 1 3 2 3 0-3-1-6 .5-9z"/></svg>',
  };
  const TX = {
    es: { prem: "Premium", ia: "Jabruta IA", preguntar: "Preguntar a Jabruta IA", sobreCap: "Preguntar sobre este capítulo", repasar: "Repasar con preguntas", imprimir: "Imprimir o guardar PDF",
      estad: "Estadísticas", planes: "Planes de estudio", soloPrem: "Esto es parte de Jabruta Premium", soloPremSub: "Jabruta IA, repaso con preguntas, estadísticas, planes de estudio e impresión.", verPrem: "Ver Premium",
      hola: "¡Hola! Soy tu jabruta. Preguntame lo que quieras sobre este texto: qué significa, por qué, qué dicen los comentaristas…", escribi: "Escribí tu pregunta…", pensando: "Pensando…",
      chips: ["Explicámelo más simple", "¿Cuál es la pregunta acá?", "¿Qué dicen los comentaristas?", "Explicámelo en profundidad", "¿Cuál es la halajá práctica?"],
      sinSesion: "Entrá a tu cuenta para usar Jabruta IA.", limite: "Llegaste al límite de preguntas de hoy. Mañana seguimos.", errIA: "No pude responder ahora. Probá de nuevo.", aviso: "Jabruta IA puede equivocarse. Para halajá práctica, consultá a tu rab.",
      armando: "Armando las preguntas…", de: "de", sig: "Siguiente", fin: "Ver resultado", bien: "¡Bien!", mal: "No es esa", resultado: (a, n) => `Acertaste ${a} de ${n}`, otraVez: "Otras preguntas", cerrar: "Cerrar",
      msjRes: (a, n) => (a === n ? "¡Perfecto! Lo tenés clarísimo." : a / n >= 0.8 ? "¡Muy bien! Casi perfecto." : a / n >= 0.5 ? "Bien, pero vale la pena repasar." : "Conviene volver a estudiarlo."),
      racha: "Racha actual", mejor: "Mejor racha", dias30: "Días en los últimos 30", caps: "Capítulos terminados", libros: "Libros que estudiaste", empezados: "Capítulos empezados", diasU: (n) => (n === 1 ? "día" : "días"),
      actividad: "Tu actividad", ultimas: "Últimas 16 semanas", porDia: "Qué días estudiás más", masEst: "Lo que más estudiaste", sinDatos: "Todavía no hay datos. Empezá a estudiar y acá vas a ver tu avance.", semana: ["D", "L", "M", "M", "J", "V", "S"],
      nuevoPlan: "Nuevo plan", libro: "Libro", terminar: "Terminar en", meses: (n) => (n === 1 ? "1 mes" : n + " meses"), semanas: (n) => n + " semanas", anio: "1 año", crear: "Crear plan", hoy: "Hoy",
      porDiaTxt: (n) => `${n} ${n === 1 ? "capítulo" : "capítulos"} por día`, vas: (a, n) => `${a} de ${n} capítulos`, alDia: "¡Estás al día!", atras: (n) => `Vas ${n} ${n === 1 ? "capítulo" : "capítulos"} atrasado`, adelante: (n) => `Vas ${n} adelantado`,
      borrar: "Borrar plan", sinPlanes: "Armá un plan y Jabruta te dice cada día qué te toca para terminar a tiempo.", tuPlan: "Tu plan de hoy", terminado: "¡Plan terminado! Mazal tov", seguir: "Estudiar", fechaFin: "Termina el" },
    en: { prem: "Premium", ia: "Jabruta AI", preguntar: "Ask Jabruta AI", sobreCap: "Ask about this chapter", repasar: "Review with questions", imprimir: "Print or save PDF",
      estad: "Statistics", planes: "Study plans", soloPrem: "This is part of Jabruta Premium", soloPremSub: "Jabruta AI, review questions, statistics, study plans and printing.", verPrem: "See Premium",
      hola: "Hi! I'm your chavruta. Ask me anything about this text: what it means, why, what the commentators say…", escribi: "Type your question…", pensando: "Thinking…",
      chips: ["Explain it more simply", "What's the question here?", "What do the commentators say?", "Explain it in depth", "What's the practical halacha?"],
      sinSesion: "Sign in to use Jabruta AI.", limite: "You've reached today's question limit. See you tomorrow.", errIA: "I couldn't answer right now. Try again.", aviso: "Jabruta AI can make mistakes. For practical halacha, ask your rav.",
      armando: "Preparing the questions…", de: "of", sig: "Next", fin: "See result", bien: "Correct!", mal: "Not that one", resultado: (a, n) => `You got ${a} of ${n}`, otraVez: "New questions", cerrar: "Close",
      msjRes: (a, n) => (a === n ? "Perfect! You've got it." : a / n >= 0.8 ? "Great! Almost perfect." : a / n >= 0.5 ? "Good, but worth a review." : "Better study it again."),
      racha: "Current streak", mejor: "Best streak", dias30: "Days in the last 30", caps: "Chapters finished", libros: "Books studied", empezados: "Chapters started", diasU: (n) => (n === 1 ? "day" : "days"),
      actividad: "Your activity", ultimas: "Last 16 weeks", porDia: "Which days you study most", masEst: "What you studied most", sinDatos: "No data yet. Start learning and you'll see your progress here.", semana: ["S", "M", "T", "W", "T", "F", "S"],
      nuevoPlan: "New plan", libro: "Book", terminar: "Finish in", meses: (n) => (n === 1 ? "1 month" : n + " months"), semanas: (n) => n + " weeks", anio: "1 year", crear: "Create plan", hoy: "Today",
      porDiaTxt: (n) => `${n} ${n === 1 ? "chapter" : "chapters"} a day`, vas: (a, n) => `${a} of ${n} chapters`, alDia: "You're on track!", atras: (n) => `${n} ${n === 1 ? "chapter" : "chapters"} behind`, adelante: (n) => `${n} ahead`,
      borrar: "Delete plan", sinPlanes: "Make a plan and Jabruta will tell you each day what to learn to finish on time.", tuPlan: "Today's plan", terminado: "Plan complete! Mazal tov", seguir: "Learn", fechaFin: "Ends on" },
    he: { prem: "פרימיום", ia: "חברותא AI", preguntar: "לשאול את חברותא AI", sobreCap: "לשאול על הפרק הזה", repasar: "חזרה עם שאלות", imprimir: "הדפסה או שמירה כ-PDF",
      estad: "סטטיסטיקה", planes: "תוכניות לימוד", soloPrem: "זה חלק מחברותא פרימיום", soloPremSub: "חברותא AI, שאלות חזרה, סטטיסטיקה, תוכניות לימוד והדפסה.", verPrem: "לפרימיום",
      hola: "שלום! אני החברותא שלך. שאל אותי כל דבר על הטקסט: מה הפירוש, למה, מה אומרים המפרשים…", escribi: "כתבו שאלה…", pensando: "חושב…",
      chips: ["תסביר יותר פשוט", "מה השאלה כאן?", "מה אומרים המפרשים?", "תסביר לעומק", "מה ההלכה למעשה?"],
      sinSesion: "התחברו כדי להשתמש בחברותא AI.", limite: "הגעתם למגבלת השאלות של היום. נמשיך מחר.", errIA: "לא הצלחתי לענות עכשיו. נסו שוב.", aviso: "חברותא AI יכולה לטעות. להלכה למעשה, שאלו רב.",
      armando: "מכין את השאלות…", de: "מתוך", sig: "הבא", fin: "לתוצאה", bien: "נכון!", mal: "לא זה", resultado: (a, n) => `צדקת ב-${a} מתוך ${n}`, otraVez: "שאלות אחרות", cerrar: "סגירה",
      msjRes: (a, n) => (a === n ? "מושלם!" : a / n >= 0.8 ? "יפה מאוד!" : a / n >= 0.5 ? "טוב, כדאי לחזור." : "כדאי ללמוד שוב."),
      racha: "רצף נוכחי", mejor: "הרצף הטוב ביותר", dias30: "ימים ב-30 האחרונים", caps: "פרקים שהושלמו", libros: "ספרים שלמדת", empezados: "פרקים שהתחלת", diasU: () => "ימים",
      actividad: "הפעילות שלך", ultimas: "16 השבועות האחרונים", porDia: "באילו ימים לומדים יותר", masEst: "מה למדת הכי הרבה", sinDatos: "עדיין אין נתונים. התחילו ללמוד ותראו כאן את ההתקדמות.", semana: ["א", "ב", "ג", "ד", "ה", "ו", "ש"],
      nuevoPlan: "תוכנית חדשה", libro: "ספר", terminar: "לסיים בעוד", meses: (n) => (n === 1 ? "חודש" : n + " חודשים"), semanas: (n) => n + " שבועות", anio: "שנה", crear: "יצירת תוכנית", hoy: "היום",
      porDiaTxt: (n) => `${n} פרקים ליום`, vas: (a, n) => `${a} מתוך ${n} פרקים`, alDia: "אתם בזמן!", atras: (n) => `פיגור של ${n} פרקים`, adelante: (n) => `${n} לפני הזמן`,
      borrar: "מחיקת התוכנית", sinPlanes: "צרו תוכנית וחברותא תגיד לכם כל יום מה ללמוד כדי לסיים בזמן.", tuPlan: "התוכנית להיום", terminado: "התוכנית הושלמה! מזל טוב", seguir: "ללמוד", fechaFin: "מסתיים ב" },
  };
  const T = () => TX[lang()];

  /* ---------- Acceso ---------- */
  // La IA (que gasta crédito) es sólo para las cuentas habilitadas; lo demás es para todos
  const puedeIA = () => { const s = J() && J().sesion; return !!(s && s.usuario && (s.premium || s.rol === "admin")); };
  const esPremium = () => true;
  function exigir() {
    if (puedeIA()) return true;
    J().aviso(T().errIA); return false;
  }
  function exigirViejo() {
    if (esPremium()) return true;
    const t = T();
    J().abrirHoja(`<div class="pr-pide"><span class="pr-corona">${IC.corona}</span><h2>${esc(t.soloPrem)}</h2><p>${esc(t.soloPremSub)}</p>
      <a class="btn pri" href="#/premium">${esc(t.verPrem)}</a></div>`, () => { const a = document.querySelector("#hoja .pr-pide a"); if (a) a.addEventListener("click", () => J().cerrarHoja()); });
    return false;
  }
  const insignia = () => "";

  /* ---------- Jabruta IA (chat) ---------- */
  const charlas = {};   // historial por contexto, mientras la app está abierta
  function formato(txt) {
    return esc(txt).split(/\n{2,}/).map((p) => `<p>${p.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>")}</p>`).join("");
  }
  async function llamar(body) {
    const r = await J().sb.functions.invoke("jabruta-ia", { body: Object.assign({ lang: lang() }, body) });
    if (r.error) { let d = null; try { d = await r.error.context.json(); } catch (e) {} throw new Error((d && d.error) || "error"); }
    return r.data;
  }
  const msjError = (e) => { const t = T(); return e.message === "limite" ? t.limite : e.message === "sin_sesion" ? t.sinSesion : e.message === "no_premium" ? t.soloPrem : t.errIA; };

  function chat(ctx) {
    if (!exigir()) return;
    const t = T(), clave = ctx.ref || ctx.obra + "/" + ctx.seccion;
    const hist = (charlas[clave] = charlas[clave] || []);
    const g = ctx.ref && X().segPorRef ? X().segPorRef(ctx.ref) : null;
    const cita = g ? (g.original || g.nikud || "").replace(/[֑-ׇ]/g, "").slice(0, 140) : "";
    J().abrirHoja(`<div class="ia">
      <div class="ia-cab"><span class="ia-logo">${IC.chispa}</span><div><h2>${esc(t.ia)}</h2><small>${esc(ctx.titulo || clave)}</small></div>${insignia()}</div>
      ${cita ? `<blockquote class="ia-cita" lang="he" dir="rtl">${esc(cita)}${cita.length >= 140 ? "…" : ""}</blockquote>` : ""}
      <div class="ia-msjs" id="ia-msjs" aria-live="polite"></div>
      <div class="ia-chips" id="ia-chips">${t.chips.map((c) => `<button class="chip" data-iachip>${esc(c)}</button>`).join("")}</div>
      <form class="ia-form" id="ia-form"><textarea id="ia-q" rows="1" placeholder="${esc(t.escribi)}" maxlength="1500"></textarea><button class="ia-enviar" aria-label="Enviar">${IC.enviar}</button></form>
      <p class="ia-aviso">${esc(t.aviso)}</p></div>`, () => {
      const $m = document.getElementById("ia-msjs"), $q = document.getElementById("ia-q"), $f = document.getElementById("ia-form");
      const pintar = (pensando) => {
        $m.innerHTML = `<div class="ia-msj ia-bot">${formato(t.hola)}</div>` + hist.map((m) => `<div class="ia-msj ${m.role === "user" ? "ia-yo" : "ia-bot"}">${formato(m.content)}</div>`).join("")
          + (pensando ? `<div class="ia-msj ia-bot ia-pensando"><i></i><i></i><i></i><span>${esc(t.pensando)}</span></div>` : "");
        const h = document.getElementById("hoja"); const sc = h && (h.querySelector(".hoja-cuerpo") || h);
        requestAnimationFrame(() => { $m.lastElementChild && $m.lastElementChild.scrollIntoView({ block: "end", behavior: "smooth" }); if (sc) sc.scrollTop = 1e9; });
      };
      let ocupado = false;
      const preguntar = async (q) => {
        q = (q || "").trim(); if (!q || ocupado) return;
        ocupado = true; hist.push({ role: "user", content: q }); $q.value = ""; $q.style.height = ""; pintar(true);
        document.getElementById("ia-chips").hidden = true;
        try {
          const d = await llamar({ modo: "chat", ref: ctx.ref, obra: ctx.obra, seccion: ctx.seccion, mensajes: hist });
          hist.push({ role: "assistant", content: d.respuesta });
          if (window.UI) window.UI.sonar("papel", 0);
        } catch (e) { hist.pop(); J().aviso(msjError(e)); $q.value = q; }
        ocupado = false; pintar(false); $q.focus();
      };
      $f.onsubmit = (e) => { e.preventDefault(); preguntar($q.value); };
      $q.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); preguntar($q.value); } };
      $q.oninput = () => { $q.style.height = ""; $q.style.height = Math.min(140, $q.scrollHeight) + "px"; };
      document.querySelectorAll("[data-iachip]").forEach((b) => (b.onclick = () => preguntar(b.textContent)));
      if (hist.length) document.getElementById("ia-chips").hidden = true;
      pintar(false);
    });
  }

  /* ---------- Repaso con preguntas ---------- */
  async function repaso(obra, seccion, titulo) {
    if (!exigir()) return;
    const t = T();
    J().abrirHoja(`<div class="rp" id="rp"><div class="ia-cab"><span class="ia-logo">${IC.preg}</span><div><h2>${esc(t.repasar)}</h2><small>${esc(titulo || seccion)}</small></div>${insignia()}</div>
      <div class="rp-cargando"><span class="ia-pensando"><i></i><i></i><i></i></span><p>${esc(t.armando)}</p></div></div>`);
    let ps;
    try { ps = ((await llamar({ modo: "repaso", obra, seccion })).preguntas || []).filter((p) => p && p.p && Array.isArray(p.op) && p.op.length >= 2); }
    catch (e) { const c = document.querySelector("#rp .rp-cargando"); if (c) c.innerHTML = `<p>${esc(msjError(e))}</p>`; return; }
    if (!ps.length) { const c = document.querySelector("#rp .rp-cargando"); if (c) c.innerHTML = `<p>${esc(t.errIA)}</p>`; return; }
    let i = 0, aciertos = 0;
    const cab = document.querySelector("#rp .ia-cab").outerHTML;
    const paso = () => {
      const el = document.getElementById("rp"); if (!el) return;
      const p = ps[i];
      el.innerHTML = cab + `<div class="rp-prog"><i style="width:${(i / ps.length) * 100}%"></i></div><small class="rp-num">${i + 1} ${esc(t.de)} ${ps.length}</small>
        <h3 class="rp-preg">${esc(p.p)}</h3><div class="rp-ops">${p.op.map((o, k) => `<button class="rp-op" data-k="${k}"><b>${"ABCD"[k] || k + 1}</b><span>${esc(o)}</span></button>`).join("")}</div><div class="rp-por" id="rp-por"></div>`;
      el.querySelectorAll(".rp-op").forEach((b) => (b.onclick = () => {
        if (el.querySelector(".rp-op[disabled]")) return;
        const k = +b.dataset.k, ok = k === +p.ok;
        if (ok) aciertos++;
        el.querySelectorAll(".rp-op").forEach((x) => { x.disabled = true; if (+x.dataset.k === +p.ok) x.classList.add("ok"); });
        if (!ok) b.classList.add("mal");
        if (navigator.vibrate) navigator.vibrate(ok ? 12 : [20, 40, 20]);
        el.querySelector("#rp-por").innerHTML = `<p class="${ok ? "rp-bien" : "rp-mal"}"><b>${esc(ok ? t.bien : t.mal)}</b> ${esc(p.por || "")}</p><button class="btn pri rp-sig">${esc(i + 1 < ps.length ? t.sig : t.fin)}</button>`;
        el.querySelector(".rp-sig").onclick = () => { i++; i < ps.length ? paso() : final(); };
      }));
    };
    const final = () => {
      const el = document.getElementById("rp"); if (!el) return;
      const pct = aciertos / ps.length;
      el.innerHTML = cab + `<div class="rp-final"><div class="rp-anillo" style="--p:${pct}"><b>${aciertos}/${ps.length}</b></div><h3>${esc(t.resultado(aciertos, ps.length))}</h3><p>${esc(t.msjRes(aciertos, ps.length))}</p>
        <div class="hoja-botones"><button class="btn" id="rp-otra">${esc(t.otraVez)}</button><button class="btn pri" id="rp-cerrar">${esc(t.cerrar)}</button></div></div>`;
      el.querySelector("#rp-otra").onclick = () => repaso(obra, seccion, titulo);
      el.querySelector("#rp-cerrar").onclick = () => J().cerrarHoja();
      if (window.UI) window.UI.sonar("hoja", 0);
    };
    paso();
  }

  /* ---------- Imprimir / PDF ---------- */
  function imprimir() {
    const L = X().lec; if (!L || !L.d) return;
    const p = X().prefs, LC = p.idiomaCapas || lang(), c = p.capas || {};
    const segs = L.d.segmentos || [];
    const html = `<div id="impresion" dir="ltr">
      <header><img src="assets/logo.png" alt=""><div><h1>${esc(nom(L.obra.titulo))} · ${esc(nom(L.seccion.titulo))}</h1><p lang="he">${esc(L.obra.titulo.he || "")} ${esc((L.seccion.titulo || {}).he || "")}</p></div></header>
      ${segs.map((g) => `<section class="imp-seg">
        <p class="imp-he" lang="he" dir="rtl">${esc(c.nikud ? g.nikud || g.original : g.original || g.nikud)}</p>
        ${c.traduccion !== false && g.traduccion && g.traduccion[LC] ? `<p class="imp-tr" ${LC === "he" ? 'dir="rtl"' : ""}>${esc(g.traduccion[LC])}</p>` : ""}
        ${c.explicacion && g.explicacion && g.explicacion[LC] ? `<p class="imp-ex" ${LC === "he" ? 'dir="rtl"' : ""}>${esc(g.explicacion[LC])}</p>` : ""}
      </section>`).join("")}
      <footer>Jabruta · jabruta.pages.dev</footer></div>`;
    document.getElementById("impresion")?.remove();
    document.body.insertAdjacentHTML("beforeend", html);
    document.body.classList.add("imprimiendo");
    const fin = () => { document.body.classList.remove("imprimiendo"); document.getElementById("impresion")?.remove(); removeEventListener("afterprint", fin); };
    addEventListener("afterprint", fin);
    setTimeout(() => window.print(), 300);
  }

  /* ---------- Estadísticas ---------- */
  const isoD = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  function diasEstudiados() {
    const D = X().datos, s = new Set(D.dias || []);
    (D.hist || []).forEach((h) => h.at && s.add(isoD(new Date(h.at))));
    return s;
  }
  function rachas(s) {
    let actual = 0; const d = new Date();
    if (!s.has(isoD(d))) d.setDate(d.getDate() - 1);   // si hoy todavía no estudió, la racha sigue viva
    while (s.has(isoD(d))) { actual++; d.setDate(d.getDate() - 1); }
    const orden = [...s].sort(); let mejor = 0, run = 0, prev = null;
    orden.forEach((x) => { const t = new Date(x + "T12:00"); run = prev && (t - prev) / 864e5 < 1.5 ? run + 1 : 1; mejor = Math.max(mejor, run); prev = t; });
    return { actual, mejor: Math.max(mejor, actual) };
  }
  function pantallaEstadisticas(el) {
    const t = T();
    const D = X().datos, s = diasEstudiados(), { actual, mejor } = rachas(s), hist = D.hist || [];
    const hoy = new Date(); let d30 = 0;
    for (let k = 0; k < 30; k++) { const d = new Date(hoy); d.setDate(d.getDate() - k); if (s.has(isoD(d))) d30++; }
    const term = hist.filter((h) => (h.pct || 0) >= 85).length, libros = new Set(hist.map((h) => h.obra));
    const porDia = [0, 0, 0, 0, 0, 0, 0]; s.forEach((x) => porDia[new Date(x + "T12:00").getDay()]++);
    const maxDia = Math.max(1, ...porDia);
    const porLibro = {}; hist.forEach((h) => { porLibro[h.obra] = (porLibro[h.obra] || 0) + 1; });
    const top = Object.entries(porLibro).sort((a, b) => b[1] - a[1]).slice(0, 6), maxTop = top.length ? top[0][1] : 1;
    // Mapa de calor: 16 semanas
    const ini = new Date(hoy); ini.setDate(ini.getDate() - ini.getDay() - 7 * 15);
    let celdas = "";
    for (let k = 0; k < 16 * 7; k++) { const d = new Date(ini); d.setDate(ini.getDate() + k); const fut = d > hoy; celdas += `<i class="${fut ? "fut" : s.has(isoD(d)) ? "si" : ""}" title="${isoD(d)}"></i>`; }
    const tarj = (ic, n, txt, cls = "") => `<div class="st-tarj ${cls}"><span class="st-ic">${ic}</span><b>${n}</b><small>${esc(txt)}</small></div>`;
    el.innerHTML = `<div class="st">
      <div class="st-hero"><span class="st-fuego">${IC.fuego}</span><div><b>${actual}</b><small>${esc(t.racha)} · ${esc(t.diasU(actual))}</small></div>${insignia()}</div>
      ${!s.size && !hist.length ? `<p class="st-vacio">${esc(t.sinDatos)}</p>` : ""}
      <div class="st-grid">${tarj(IC.fuego, mejor, t.mejor)}${tarj(IC.plan, d30, t.dias30)}${tarj(IC.graf, term, t.caps)}${tarj(window.Jabruta.I.biblioteca, libros.size, t.libros)}</div>
      <section class="st-caja"><h3>${esc(t.actividad)} <small>${esc(t.ultimas)}</small></h3><div class="st-calor">${celdas}</div></section>
      <section class="st-caja"><h3>${esc(t.porDia)}</h3><div class="st-barras">${porDia.map((n, k) => `<div><span style="height:${Math.round((n / maxDia) * 100)}%"><em>${n || ""}</em></span><small>${t.semana[k]}</small></div>`).join("")}</div></section>
      ${top.length ? `<section class="st-caja"><h3>${esc(t.masEst)}</h3><ul class="st-top">${top.map(([id, n]) => { const o = X().obraPorId(id); return `<li><a href="#/obra/${esc(id)}"><span>${esc(o ? nom(o.titulo) : id)}</span><i style="width:${Math.round((n / maxTop) * 100)}%"></i><b>${n}</b></a></li>`; }).join("")}</ul></section>` : ""}
    </div>`;
  }

  /* ---------- Planes de estudio ---------- */
  const CL = "jabruta.planes";
  const leerPlanes = () => { try { return JSON.parse(localStorage.getItem(CL) || "[]"); } catch (e) { return []; } };
  const guardarPlanes = (p) => { try { localStorage.setItem(CL, JSON.stringify(p)); } catch (e) {} };
  function estadoPlan(p) {
    const o = X().obraPorId(p.obra); if (!o) return null;
    const secs = o.secciones || [], total = secs.length;
    const hechas = new Set((X().datos.hist || []).filter((h) => h.obra === p.obra && (h.pct || 0) >= 85).map((h) => h.seccion));
    const n = secs.filter((s) => hechas.has(s.id)).length;
    const ini = new Date(p.inicio + "T00:00"), fin = new Date(p.fin + "T00:00"), hoy = new Date(isoD(new Date()) + "T00:00");
    const diasTot = Math.max(1, Math.round((fin - ini) / 864e5) + 1), diaN = Math.min(diasTot, Math.max(1, Math.round((hoy - ini) / 864e5) + 1));
    const porDia = Math.max(1, Math.ceil(total / diasTot));
    // Lo que tendría que estar hecho hasta AYER (lo de hoy todavía se puede hacer)
    const debe = Math.min(total, Math.floor((total * (diaN - 1)) / diasTot));
    const pend = secs.filter((s) => !hechas.has(s.id));
    const hoyToca = pend.slice(0, porDia + Math.max(0, Math.min(debe - n, porDia * 2)));
    return { o, total, n, porDia, debe, dif: n - debe, hoyToca, fin };
  }
  function tarjetaPlanHoy() {
    const ps = leerPlanes(); if (!ps.length) return "";
    const t = T();
    return `<section class="sec"><div class="pl-hoy">${ps.slice(0, 2).map((p) => {
      const e = estadoPlan(p); if (!e) return "";
      const listo = e.n >= e.total, sig = e.hoyToca[0];
      return `<div class="pl-hoy-it"><img src="assets/tapas/${X().tapaDe(e.o)}.webp" alt="" width="400" height="600"><div class="pl-hoy-txt"><small>${IC.plan}${esc(t.tuPlan)}</small><b>${esc(nom(e.o.titulo))}</b>
        <span>${listo ? esc(t.terminado) : esc(e.hoyToca.slice(0, 3).map((s) => nom(s.titulo)).join(" · "))}</span>
        <div class="pl-barra"><i style="width:${Math.round((e.n / e.total) * 100)}%"></i></div><em class="${e.dif < 0 ? "atras" : ""}">${esc(e.dif < 0 ? t.atras(-e.dif) : e.dif > 0 ? t.adelante(e.dif) : t.alDia)}</em></div>
        ${!listo && sig ? `<a class="btn pri pl-ir" href="#/leer/${esc(e.o.id)}/${esc(encodeURIComponent(sig.id))}">${esc(t.seguir)}</a>` : ""}</div>`;
    }).join("")}</div></section>`;
  }
  function pantallaPlanes(el) {
    const t = T();
    const ps = leerPlanes(), obras = (X().obras ? X().obras() : []).filter((o) => (o.secciones || []).length > 1);
    const fmt = (d) => d.toLocaleDateString(lang(), { day: "numeric", month: "long", year: "numeric" });
    el.innerHTML = `<div class="pl">
      ${ps.length ? ps.map((p, k) => { const e = estadoPlan(p); if (!e) return ""; return `<div class="pl-tarj">
        <img src="assets/tapas/${X().tapaDe(e.o)}.webp" alt="" width="400" height="600">
        <div class="pl-info"><b>${esc(nom(e.o.titulo))}</b><small>${esc(t.porDiaTxt(e.porDia))} · ${esc(t.fechaFin)} ${esc(fmt(e.fin))}</small>
          <div class="pl-barra"><i style="width:${Math.round((e.n / e.total) * 100)}%"></i></div>
          <small>${esc(t.vas(e.n, e.total))} · <em class="${e.dif < 0 ? "atras" : ""}">${esc(e.n >= e.total ? t.terminado : e.dif < 0 ? t.atras(-e.dif) : e.dif > 0 ? t.adelante(e.dif) : t.alDia)}</em></small>
          ${e.hoyToca.length ? `<div class="pl-toca"><span>${esc(t.hoy)}:</span>${e.hoyToca.slice(0, 6).map((s) => `<a href="#/leer/${esc(e.o.id)}/${esc(encodeURIComponent(s.id))}">${esc(nom(s.titulo))}</a>`).join("")}</div>` : ""}
          <button class="pl-borrar" data-borrar="${k}">${esc(t.borrar)}</button></div></div>`; }).join("") : `<p class="st-vacio">${esc(t.sinPlanes)}</p>`}
      <section class="st-caja pl-nuevo"><h3>${IC.plan}${esc(t.nuevoPlan)}</h3>
        <label class="campo"><span>${esc(t.libro)}</span><select class="entrada" id="pl-obra">${obras.map((o) => `<option value="${esc(o.id)}">${esc(nom(o.titulo))} (${(o.secciones || []).length})</option>`).join("")}</select></label>
        <label class="campo"><span>${esc(t.terminar)}</span><select class="entrada" id="pl-plazo">${[[14, t.semanas(2)], [30, t.meses(1)], [90, t.meses(3)], [180, t.meses(6)], [365, t.anio]].map(([v, n]) => `<option value="${v}" ${v === 90 ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>
        <p class="h-nota" id="pl-calc"></p>
        <button class="btn pri" id="pl-crear" style="width:100%;justify-content:center">${esc(t.crear)}</button></section></div>`;
    const calc = () => { const o = X().obraPorId(el.querySelector("#pl-obra").value), d = +el.querySelector("#pl-plazo").value; if (o) el.querySelector("#pl-calc").textContent = t.porDiaTxt(Math.max(1, Math.ceil((o.secciones || []).length / d))); };
    el.querySelector("#pl-obra").onchange = calc; el.querySelector("#pl-plazo").onchange = calc; calc();
    el.querySelector("#pl-crear").onclick = () => {
      const d = +el.querySelector("#pl-plazo").value, f = new Date(); f.setDate(f.getDate() + d - 1);
      const lista = leerPlanes().filter((p) => p.obra !== el.querySelector("#pl-obra").value);
      lista.unshift({ obra: el.querySelector("#pl-obra").value, inicio: isoD(new Date()), fin: isoD(f) });
      guardarPlanes(lista); pantallaPlanes(el); J().aviso("✓");
    };
    el.querySelectorAll("[data-borrar]").forEach((b) => (b.onclick = () => { const l = leerPlanes(); l.splice(+b.dataset.borrar, 1); guardarPlanes(l); pantallaPlanes(el); }));
  }
  function bloqueo() {
    const t = T();
    return `<div class="pr-pide"><span class="pr-corona">${IC.corona}</span><h2>${esc(t.soloPrem)}</h2><p>${esc(t.soloPremSub)}</p><a class="btn pri" href="#/premium">${esc(t.verPrem)}</a></div>`;
  }

  /* ---------- Accesos en Mi estudio y en el lector ---------- */
  function accesosMiEstudio() {
    const t = T(), cand = "";
    return `<div class="pr-accesos">
      <a class="pr-acc" href="#/estadisticas"><span class="pr-acc-ic">${IC.graf}</span><span><b>${esc(t.estad)}</b><small>${esc(t.racha)}, ${esc(t.caps.toLowerCase())}…</small></span>${cand}</a>
      <a class="pr-acc" href="#/planes"><span class="pr-acc-ic">${IC.plan}</span><span><b>${esc(t.planes)}</b><small>${esc(t.sinPlanes.split(".")[0])}</small></span>${cand}</a></div>`;
  }
  function seccionHerramientas() {
    const t = T(), L = X().lec; if (!L || !L.obra) return "";
    const ia = puedeIA();
    return `<section class="h-sec pr-herr"><h3>${ia ? IC.chispa + esc(t.ia) : IC.impr + esc(t.imprimir.split(" ")[0])}</h3>
      ${ia ? `<button class="btn h-ancho pr-btn-ia" data-pr="chat">${IC.chispa}${esc(t.sobreCap)}</button>
      <button class="btn h-ancho" data-pr="repaso">${IC.preg}${esc(t.repasar)}</button>` : ""}
      <button class="btn h-ancho" data-pr="imprimir">${IC.impr}${esc(t.imprimir)}</button></section>`;
  }
  function botonFinCapitulo() {
    if (!puedeIA()) return "";
    const t = T();
    return `<div class="pr-fin"><button class="pr-fin-btn" data-pr="repaso">${IC.preg}<span>${esc(t.repasar)}</span></button><button class="pr-fin-btn" data-pr="chat">${IC.chispa}<span>${esc(t.preguntar)}</span></button></div>`;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-pr]"); if (!b) return;
    const L = X().lec; if (!L || !L.obra || !L.seccion) return;
    const tit = nom(L.obra.titulo) + " · " + nom(L.seccion.titulo);
    e.preventDefault(); e.stopPropagation();
    if (b.dataset.pr === "chat") chat({ obra: L.obra.id, seccion: L.seccion.id, titulo: tit });
    else if (b.dataset.pr === "repaso") repaso(L.obra.id, L.seccion.id, tit);
    else if (b.dataset.pr === "imprimir") imprimir();
  });

  return { puedeIA, esPremium, exigir, chat, repaso, imprimir, pantallaEstadisticas, pantallaPlanes, tarjetaPlanHoy, accesosMiEstudio, seccionHerramientas, botonFinCapitulo, IC, T };
})();
