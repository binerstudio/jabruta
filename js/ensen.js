// Jabruta · Enseñanzas: ideas cortas, por apartado o según cómo estás hoy. Se pasan de a una, como tarjetas.
(function () {
  "use strict";
  const J = () => window.Jabruta, X = () => window.Jabruta.x, E = () => window.Extras;
  const lg = () => (X() && X().prefs.idiomaApp) || "es", L = (es, en, he) => ({ es, en, he })[lg()] || es, L3 = (o) => o[lg()] || o.es, esc = (s) => J().esc(s), alm = () => X().alm;
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  // Apartados: nombre, bajada, letra hebrea de la tarjeta y color
  const CAT = {
    rebe: [{ es: "Del Rebe", en: "From the Rebbe", he: "מהרבי" }, { es: "Ideas de sijot y maamarim", en: "Ideas from sichot and maamarim", he: "רעיונות משיחות וממאמרים" }, "תורת הרבי", "#7A2E2A"],
    talmud: [{ es: "Del Talmud", en: "From the Talmud", he: "מהתלמוד" }, { es: "Historias y frases de los sabios", en: "Stories and sayings of the Sages", he: "סיפורים ומאמרי חז״ל" }, "גמרא", "#1F4A3A"],
    parasha: [{ es: "De la parashá", en: "On the parashah", he: "פרשת השבוע" }, { es: "La de esta semana, primero", en: "This week's comes first", he: "קודם כול, הפרשה של השבוע" }, "פרשה", "#7A5320"],
    halaja: [{ es: "Del Shulján Aruj", en: "From the Shulchan Aruch", he: "משולחן ערוך" }, { es: "La ley judía, en la vida real", en: "Jewish law in real life", he: "ההלכה בחיי היום־יום" }, "הלכה", "#24406B"],
    avot: [{ es: "Pirkei Avot", en: "Pirkei Avot", he: "פרקי אבות" }, { es: "Una frase que te acomoda el día", en: "One line that sets your day straight", he: "משפט אחד שמסדר את היום" }, "אבות", "#5A3A6B"],
    tehilim: [{ es: "Tehilim y Mishlei", en: "Psalms and Proverbs", he: "תהלים ומשלי" }, { es: "Palabras de David y Shlomó", en: "Words of David and Solomon", he: "דברי דוד ושלמה" }, "תהלים", "#1D5C6B"],
    tania: [{ es: "Del Tania", en: "From the Tanya", he: "מהתניא" }, { es: "Lo que pasa adentro tuyo", en: "What goes on inside you", he: "מה שקורה בתוכנו" }, "תניא", "#3A4A22"],
    midrash: [{ es: "Del Midrash", en: "From the Midrash", he: "מהמדרש" }, { es: "La historia detrás de la historia", en: "The story behind the story", he: "הסיפור שמאחורי הסיפור" }, "מדרש", "#8A4A1E"],
    musar: [{ es: "Ser mejor persona", en: "Becoming better", he: "מוסר" }, { es: "Consejos de los libros de musar", en: "Advice from the works of Mussar", he: "עצות מספרי המוסר" }, "מוסר", "#3B3F4A"],
  };
  // «Hoy necesito…»: junta lo de todos los apartados
  const TEMA = {
    animo: ["Levantar el ánimo", "A lift", "עידוד", ["animo", "alegria"]], enojo: ["Bajar un cambio", "To calm down", "להירגע", ["enojo", "habla"]], fe: ["Creer un poco más", "More faith", "אמונה", ["fe", "tefila"]],
    casa: ["Paz en casa", "Peace at home", "שלום בית", ["familia", "pareja"]], plata: ["Trabajo y plata", "Work and money", "פרנסה", ["plata", "trabajo"]], amigos: ["Llevarme mejor", "Better relationships", "בין אדם לחברו", ["amigos", "habla"]],
    perdon: ["Perdonar", "To forgive", "לסלוח", ["perdon"]], crecer: ["Cambiar algo", "To change", "להשתנות", ["crecer"]], shabat: ["Shabat", "Shabbat", "שבת", ["shabat"]],
  };
  let ind = null; const bajadas = {};
  const indice = () => ind ? Promise.resolve(ind) : fetch("data/ens/indice.json").then((r) => { if (!r.ok) throw 0; return r.json(); }).then((d) => (ind = d));
  const tanda = (c, n) => bajadas[c + n] || (bajadas[c + n] = fetch(`data/ens/${c}-${n}.json`).then((r) => { if (!r.ok) throw 0; return r.json(); }).then((l) => l.map((x) => Object.assign(x, { c }))).catch((e) => { delete bajadas[c + n]; throw e; }));
  const ruta = (x) => "#/ensenanzas/" + x.c + "?e=" + x.i;
  const fuente = (x) => { if (!x.r) return ""; if (x.r.includes("/")) return "#/leer/" + x.r; const p = x.r.split("."); return `#/leer/${p[0]}/${p[1]}?s=${encodeURIComponent(x.r)}`; };
  const mil = (n) => n.toLocaleString(lg() === "he" ? "he-IL" : lg());
  const vistas = () => new Set(alm().get("ensVistas", [])), guard = () => alm().get("ensGuard", []);
  const verla = (i) => { const v = alm().get("ensVistas", []); if (!v.includes(i)) { v.push(i); alm().set("ensVistas", v.slice(-6000)); } };
  const deHoy = () => { const d = new Date(); return ind.dia[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % ind.dia.length]; };
  // La parashá de esta semana (de Shemot a Tzav de 5787); fuera de esas fechas van en su orden
  const PAR = ["Shemot", "Vaerá", "Bo", "Beshalaj", "Itró", "Mishpatim", "Terumá", "Tetzavé", "Ki Tisá", "Vaiakhel", "Pekudei", "Vaikrá", "Tzav"];
  const parAhora = () => PAR[Math.floor((Date.now() - new Date(2026, 11, 27).getTime()) / 6048e5)] || "";
  const mezcla = (l) => { for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
  const foto = (c, m, ya) => `<img src="assets/ens/${c}${m ? "-m" : ""}.webp" alt="" width="${m ? 320 : 900}" height="${m ? 360 : 694}" decoding="async"${ya ? "" : ' loading="lazy"'}>`;
  const chip = (href, t) => `<a class="ez-chip" href="${href}">${esc(t)}</a>`;
  const nota = () => (lg() === "es" ? "" : `<p class="ez-nota">${esc(L("", "For now, these are in Spanish.", "בינתיים הטקסטים בספרדית."))}</p>`);

  /* ---- Bloque grande del inicio (entre los horarios y «Tu semana») ---- */
  const htmlInicio = () => `<section class="b-ancho ez-ini" data-esini aria-label="${esc(L("Enseñanzas", "Teachings", "דברי תורה"))}"></section>`;
  function llenarInicio() {
    const el = document.querySelector("[data-esini]"); if (!el || el.firstChild) return;
    indice().then(() => {
      if (!el.isConnected) return; const x = deHoy();
      el.innerHTML = `<div class="ez-ini-cab"><h2>${esc(L("Enseñanzas", "Teachings", "דברי תורה"))}</h2><a href="#/ensenanzas">${esc(L("Ver todas", "See all", "הכול"))} ›</a></div>
        <a class="ez-hoy" style="--c:${CAT[x.c][3]}" href="${ruta(x)}"><span class="ez-foto">${foto(x.c, 0, 1)}</span><small>${esc(L("La de hoy", "Today's", "להיום"))} · ${esc(L3(CAT[x.c][0]))}</small><b lang="es" dir="ltr">${esc(x.t)}</b><p lang="es" dir="ltr">${esc(x.x)}</p><span class="ez-boton">${esc(L("Leerla", "Read it", "לקריאה"))}</span></a>
        <div class="ez-cats">${Object.keys(CAT).map((c) => `<a class="ez-cat" style="--c:${CAT[c][3]}" href="#/ensenanzas/${c}">${foto(c, 1)}<b>${esc(L3(CAT[c][0]))}</b></a>`).join("")}</div>
        <p class="ez-pre">${esc(L("Hoy necesito…", "Today I need…", "היום אני צריך…"))}</p><div class="ez-chips">${Object.entries(TEMA).map(([k, v]) => chip("#/ensenanzas/para-" + k, L(v[0], v[1], v[2]))).join("")}</div>`;
    }).catch(() => el.remove());
  }

  /* ---- Portada del apartado ---- */
  function portada() {
    const { barra, pintar } = J(); barra({ titulo: L("Enseñanzas", "Teachings", "דברי תורה"), atras: "#/" });
    indice().then(() => {
      const x = deHoy(), g = guard().length, v = vistas().size;
      pintar(`<section class="ez-tit"><span class="ez-foto">${foto("portada", 0, 1)}</span><h1>${esc(L("Una idea. Un minuto.", "One idea. One minute.", "רעיון אחד. דקה אחת."))}</h1><p>${esc(L("No hace falta saber nada antes. Abrí una y pasá a la siguiente.", "No background needed. Open one and swipe to the next.", "לא צריך לדעת כלום. פותחים אחת וגוללים לבאה."))}</p>
          <a class="btn pri ez-ya" href="#/ensenanzas/mezcladas">${esc(L("Dame una al azar", "Give me one at random", "תנו לי אחת"))}</a></section>
        ${nota()}
        <a class="ez-hoy" style="--c:${CAT[x.c][3]}" href="${ruta(x)}"><span class="ez-foto">${foto(x.c, 0, 1)}</span><small>${esc(L("La de hoy", "Today's", "להיום"))} · ${esc(L3(CAT[x.c][0]))}</small><b lang="es" dir="ltr">${esc(x.t)}</b><p lang="es" dir="ltr">${esc(x.x)}</p><span class="ez-boton">${esc(L("Leerla", "Read it", "לקריאה"))}</span></a>
        <section><p class="ez-pre">${esc(L("Hoy necesito…", "Today I need…", "היום אני צריך…"))}</p><div class="ez-chips ez-todos">${Object.entries(TEMA).map(([k, t]) => chip("#/ensenanzas/para-" + k, L(t[0], t[1], t[2]))).join("")}</div></section>
        <section class="ez-lista">${Object.keys(CAT).map((c) => `<a class="ez-fila" style="--c:${CAT[c][3]}" href="#/ensenanzas/${c}">${foto(c, 1)}<span><b>${esc(L3(CAT[c][0]))}</b><small>${esc(L3(CAT[c][1]))}</small></span><em>${mil(ind.cats[c][0])}</em></a>`).join("")}
          ${g ? `<a class="ez-fila" style="--c:#8A6A24" href="#/ensenanzas/guardadas"><i aria-hidden="true">♥</i><span><b>${esc(L("Las que guardaste", "Saved", "שמורים"))}</b></span><em>${g}</em></a>` : ""}</section>
        ${v ? `<p class="ez-cuenta">${esc(L(v === 1 ? "Ya leíste 1 enseñanza." : `Ya leíste ${mil(v)} enseñanzas.`, `You've read ${v}.`, `קראתם ${v}.`))}</p>` : ""}`);
    }).catch(falla);
  }
  const falla = () => J().pintar(`<div class="sx-vacio"><b>${esc(L("No se pudieron cargar", "Couldn't load", "הטעינה נכשלה"))}</b><p>${esc(L("Fijate la conexión y probá de nuevo.", "Check your connection and try again.", "בדקו את החיבור ונסו שוב."))}</p></div>`);

  /* ---- Tarjetas de a una ---- */
  const tarjeta = (x) => {
    const f = fuente(x), g = guard().includes(x.i);
    return `<article class="ez-tar" data-i="${x.i}" style="--c:${CAT[x.c][3]}"><div class="ez-hoja"><header><span>${esc(L3(CAT[x.c][0]))}</span><i lang="he" aria-hidden="true">${CAT[x.c][2]}</i></header><span class="ez-foto">${foto(x.c, 0, 1)}</span>
      <div class="ez-cuerpo" lang="es" dir="ltr"><h2>${esc(x.t)}</h2><p>${esc(x.x)}</p>${x.h ? `<div class="ez-hacer"><b>Para hoy</b><span>${esc(x.h)}</span></div>` : ""}</div>
      <footer>${f ? `<a class="ez-fte" href="${esc(f)}">${esc(x.s)} ›</a>` : `<span class="ez-fte">${esc(x.s)}</span>`}${x.c === "halaja" ? `<small>${esc(L("Para un caso práctico, preguntale a un rav.", "For a practical case, ask a rabbi.", "למעשה יש לשאול רב."))}</small>` : ""}
      <div class="ez-acc"><button type="button" class="ez-gua" data-gua="${x.i}" aria-pressed="${g}">${svg('<path d="M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/>')}<span>${esc(L("Guardar", "Save", "שמירה"))}</span></button>${E().btnOir([{ txt: x.t + ".", lang: "es" }, { txt: x.x, lang: "es" }], { tipo: "ens", id: x.i, lang: "es" })}${E().btnCompartir(x.t, x.x + "\n\n" + x.s, ruta(x))}</div></footer></div></article>`;
  };
  // Si la enseñanza no entra entera, se achica de a poco la letra (y la foto) hasta que entre
  const PASO = [[1, 150], [1, 132], [0.96, 124], [0.93, 116], [0.9, 112], [0.87, 104], [0.86, 84], [0.86, 66]];
  const ajustar = (e) => { const b = e.querySelector(".ez-cuerpo"); if (!b) return; e.classList.remove("ez-sigue"); for (const [k, f] of PASO) { e.style.setProperty("--k", k); e.style.setProperty("--f", f + "px"); if (b.scrollHeight <= b.clientHeight + 1) return; } e.style.setProperty("--f", "104px"); e.classList.add("ez-sigue"); };
  window.addEventListener("resize", () => document.querySelectorAll(".ez-tar").forEach(ajustar));
  async function flujo(k, inicial) {
    const { barra, pintar } = J(); await indice();
    const tema = k.startsWith("para-") && TEMA[k.slice(5)], cat = CAT[k];
    const titulo = tema ? L("Hoy necesito: ", "Today I need: ", "היום: ") + L(tema[0], tema[1], tema[2]).toLowerCase() : cat ? L3(cat[0]) : k === "guardadas" ? L("Las que guardaste", "Saved", "שמורים") : L("Enseñanzas", "Teachings", "דברי תורה");
    if (!tema && !cat && k !== "guardadas" && k !== "mezcladas") { location.replace("#/ensenanzas"); return; }
    barra({ titulo, atras: "#/ensenanzas" });
    // De dónde salen: primero las que todavía no leyó, mezcladas
    const cs = cat ? [k] : Object.keys(CAT), pend = mezcla(cs.flatMap((c) => Array.from({ length: ind.cats[c][1] }, (_, i) => [c, i + 1])));
    let fallo = 0, cola = [], leidas = [], puestas = new Set(), sig = 0; const ya = vistas(), gs = guard();
    const ok = (x) => (tema ? tema[3].includes(x.m) : k === "guardadas" ? gs.includes(x.i) : true);
    const traer = async () => { const lote = pend.splice(0, k === "guardadas" ? 99 : tema ? 9 : cat ? 2 : 4); if (!lote.length) return false; const l = (await Promise.all(lote.map((q) => tanda(q[0], q[1]).catch(() => { fallo = 1; return []; })))).flat().filter((x) => ok(x) && !puestas.has(x.i)); let n = l.filter((x) => !ya.has(x.i)); leidas.push(...l.filter((x) => ya.has(x.i)));
      if (k === "parasha") { const p = parAhora(); n = n.filter((x) => p && x.s.startsWith("Parashá " + p + " ")).concat(mezcla(n.filter((x) => !p || !x.s.startsWith("Parashá " + p + " ")))); } else mezcla(n); cola.push(...n); return true; };
    let prim = null;
    if (inicial && cat) for (let i = 1; i <= ind.cats[k][1] && !prim; i++) prim = (await tanda(k, i).catch(() => [])).find((x) => x.i === inicial);
    await traer(); while (!cola.length && pend.length) await traer();
    if (location.hash.split("?")[0] !== "#/ensenanzas/" + k) return;
    if (fallo && !prim && !cola.length && !leidas.length) throw 0;
    pintar(`<div class="ez-flujo" id="ez-flujo" tabindex="0"></div>`);
    const caja = document.getElementById("ez-flujo"); document.body.classList.add("en-ens");
    const poner = async (n) => { let h = ""; for (let i = 0; i < n; i++) { let x = !puestas.size && prim ? prim : null; if (!x) { while (!cola.length && pend.length) await traer(); x = cola.shift() || (leidas.length ? mezcla(leidas).shift() : null); } if (!x) { if (!sig) { sig = 1; h += fin(k); } break; } if (puestas.has(x.i)) { i--; continue; } puestas.add(x.i); h += tarjeta(x); } if (h) { const t = document.createElement("template"); t.innerHTML = h; [...t.content.children].forEach((e) => { caja.appendChild(e); ajustar(e); mira.observe(e); }); } };
    let ocupado = false;
    const mira = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const id = e.target.dataset.i; if (id) verla(id); if (e.target === caja.lastElementChild || e.target.nextElementSibling === caja.lastElementChild) { if (!ocupado) { ocupado = true; poner(4).finally(() => (ocupado = false)); } } }), { root: caja, threshold: 0.6 });
    await poner(4);
    if (!alm().get("ensPista", 0) && caja.children.length > 1) { const p = document.createElement("div"); p.className = "ez-pista"; p.innerHTML = svg('<path d="M12 19V5M6 11l6-6 6 6"/>') + `<span>${esc(L("Deslizá para la siguiente", "Swipe for the next one", "גללו לבאה"))}</span>`; caja.parentElement.appendChild(p); caja.addEventListener("scroll", () => { alm().set("ensPista", 1); p.remove(); }, { once: true, passive: true }); }
    // Con teclado: flechas
    caja.addEventListener("keydown", (e) => { const d = { ArrowDown: 1, " ": 1, ArrowUp: -1 }[e.key]; if (!d || e.target !== caja) return; e.preventDefault(); caja.scrollBy({ top: d * caja.clientHeight, behavior: "smooth" }); });
  }
  const fin = (k) => `<article class="ez-tar ez-fin" style="--c:#1F3A2E"><div class="ez-hoja"><div class="ez-cuerpo"><h2>${esc(k === "guardadas" ? L("Hasta acá las guardadas", "That's all you saved", "אלה כל השמורים") : L("¡Las leíste todas!", "You've read them all!", "קראתם הכול!"))}</h2><p>${esc(k === "guardadas" ? L("Tocá el corazón en las que te gusten y quedan acá.", "Tap the heart on the ones you like.", "נגעו בלב כדי לשמור.") : L("Seguimos sumando. Mientras tanto, probá otro apartado.", "More are on the way. Try another section meanwhile.", "עוד בדרך. בינתיים נסו מדור אחר."))}</p><a class="btn pri" href="#/ensenanzas">${esc(L("Ver los apartados", "See the sections", "לכל המדורים"))}</a></div></div></article>`;
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-gua]"); if (!b) return; const l = guard(), i = b.dataset.gua, k = l.indexOf(i);
    if (k < 0) l.unshift(i); else l.splice(k, 1); alm().set("ensGuard", l.slice(0, 1000)); b.setAttribute("aria-pressed", String(k < 0)); if (k < 0) J().aviso(L("Guardada", "Saved", "נשמר"));
  });
  window.addEventListener("hashchange", () => { if (!/^#\/ensenanzas\/./.test(location.hash)) document.body.classList.remove("en-ens"); });
  function pantalla(sub) { const h = location.hash, q = new URLSearchParams(h.split("?")[1] || ""); document.body.classList.remove("en-ens"); if (!sub) return portada(); return flujo(sub, q.get("e")).catch(falla); }
  // Una de la parashá de esa semana, distinta cada día (para «Enseñanzas diarias»)
  const pars = new Map();
  async function delDia(t) {
    const p = PAR[Math.floor((t - new Date(2026, 11, 27)) / 6048e5)]; if (!p) return null; await indice();
    if (!pars.size) for (let i = 1; i <= ind.cats.parasha[1]; i++) for (const x of await tanda("parasha", i)) { const q = (/^Parashá (.+?) ·/.exec(x.s) || [])[1]; if (q) pars.set(q, (pars.get(q) || []).concat(x)); }
    const l = (pars.get(p) || []).slice().sort((a, b) => (a.i < b.i ? -1 : 1)); return l.length ? Object.assign({ p }, l[t.getDay() % l.length]) : null;
  }
  window.Ensen = { delDia, pantalla, htmlInicio, llenarInicio, CAT };
})();
