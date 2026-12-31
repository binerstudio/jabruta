// Jabruta · piezas del inicio y la guía:
// horarios de las tefilot según dónde está la persona, la racha, Enseñanzas / Maasiot / Brajot y los tutoriales con el rabino.
(function () {
  const J = () => window.Jabruta, X = () => window.Jabruta.x;

  /* =========================================================
     Fondo quieto: mientras hay algo en primer plano (hoja, tutorial, elegir sidur, menú),
     la pantalla de atrás no se mueve. Funciona también en iPhone.
     ========================================================= */
  const bloqueos = new Set(); let yGuardada = 0;
  function bloquear(quien, si) {
    const antes = bloqueos.size;
    if (si) bloqueos.add(quien); else bloqueos.delete(quien);
    const b = document.body;
    if (!antes && bloqueos.size) {
      yGuardada = scrollY; const alto = document.documentElement.scrollHeight;
      b.classList.add("fondo-quieto");
      // La página conserva su alto: si se achica de golpe, en el iPhone queda una franja sin tapar abajo
      document.documentElement.style.minHeight = alto + "px";
      b.style.top = -yGuardada + "px";
    } else if (antes && !bloqueos.size) {
      b.classList.remove("fondo-quieto"); b.style.top = ""; document.documentElement.style.minHeight = "";
      // vuelve al mismo lugar sin animación
      const html = document.documentElement, sb = html.style.scrollBehavior; html.style.scrollBehavior = "auto";
      scrollTo(0, yGuardada); html.style.scrollBehavior = sb;
    }
  }
  const lg = () => (X() && X().prefs.idiomaApp) || "es";
  const L3 = (o) => o[lg()] || o.es;
  const numero = (n) => (lg() === "he" ? J().gem(n) : n);

  /* =========================================================
     Lugar: para calcular los horarios de las tefilot
     ========================================================= */
  const CIUDADES = [
    ["jerusalen", { es: "Jerusalén", en: "Jerusalem", he: "ירושלים" }, 31.778, 35.235, "Asia/Jerusalem"],
    ["telaviv", { es: "Tel Aviv", en: "Tel Aviv", he: "תל אביב" }, 32.085, 34.781, "Asia/Jerusalem"],
    ["haifa", { es: "Haifa", en: "Haifa", he: "חיפה" }, 32.794, 34.989, "Asia/Jerusalem"],
    ["kfarjabad", { es: "Kfar Jabad", en: "Kfar Chabad", he: "כפר חב״ד" }, 31.990, 34.851, "Asia/Jerusalem"],
    ["buenosaires", { es: "Buenos Aires", en: "Buenos Aires", he: "בואנוס איירס" }, -34.604, -58.382, "America/Argentina/Buenos_Aires"],
    ["cordoba", { es: "Córdoba", en: "Córdoba", he: "קורדובה" }, -31.420, -64.188, "America/Argentina/Cordoba"],
    ["rosario", { es: "Rosario", en: "Rosario", he: "רוסריו" }, -32.946, -60.639, "America/Argentina/Buenos_Aires"],
    ["montevideo", { es: "Montevideo", en: "Montevideo", he: "מונטווידאו" }, -34.901, -56.164, "America/Montevideo"],
    ["santiago", { es: "Santiago de Chile", en: "Santiago", he: "סנטיאגו" }, -33.449, -70.669, "America/Santiago"],
    ["lima", { es: "Lima", en: "Lima", he: "לימה" }, -12.046, -77.043, "America/Lima"],
    ["bogota", { es: "Bogotá", en: "Bogotá", he: "בוגוטה" }, 4.711, -74.072, "America/Bogota"],
    ["caracas", { es: "Caracas", en: "Caracas", he: "קרקס" }, 10.480, -66.904, "America/Caracas"],
    ["panama", { es: "Panamá", en: "Panama City", he: "פנמה" }, 8.983, -79.517, "America/Panama"],
    ["cdmx", { es: "Ciudad de México", en: "Mexico City", he: "מקסיקו סיטי" }, 19.433, -99.133, "America/Mexico_City"],
    ["saopaulo", { es: "San Pablo", en: "São Paulo", he: "סאו פאולו" }, -23.550, -46.633, "America/Sao_Paulo"],
    ["miami", { es: "Miami", en: "Miami", he: "מיאמי" }, 25.762, -80.192, "America/New_York"],
    ["nuevayork", { es: "Nueva York", en: "New York", he: "ניו יורק" }, 40.713, -74.006, "America/New_York"],
    ["losangeles", { es: "Los Ángeles", en: "Los Angeles", he: "לוס אנג׳לס" }, 34.052, -118.244, "America/Los_Angeles"],
    ["madrid", { es: "Madrid", en: "Madrid", he: "מדריד" }, 40.417, -3.704, "Europe/Madrid"],
    ["barcelona", { es: "Barcelona", en: "Barcelona", he: "ברצלונה" }, 41.385, 2.173, "Europe/Madrid"],
    ["londres", { es: "Londres", en: "London", he: "לונדון" }, 51.507, -0.128, "Europe/London"],
    ["paris", { es: "París", en: "Paris", he: "פריז" }, 48.857, 2.352, "Europe/Paris"],
  ];
  // País (según la conexión) → ciudad principal
  const POR_PAIS = { IL: "jerusalen", AR: "buenosaires", UY: "montevideo", CL: "santiago", PE: "lima", CO: "bogota", VE: "caracas", PA: "panama", MX: "cdmx", BR: "saopaulo", ES: "madrid", GB: "londres", FR: "paris" };
  const ciudad = (id) => { const c = CIUDADES.find((x) => x[0] === id); return c && { id: c[0], n: c[1], lat: c[2], lon: c[3], tz: c[4] }; };

  let paisTrace = null;
  async function pais() {
    if (paisTrace !== null) return paisTrace;
    const a = X().alm.get("paisCod", null); if (a !== null) return (paisTrace = a);
    let cod = "";
    try { const r = await fetch("/cdn-cgi/trace", { cache: "no-store" }); const m = /loc=([A-Z]{2})/.exec(await r.text()); if (m) cod = m[1]; } catch (e) { /* sin Cloudflare */ }
    X().alm.set("paisCod", cod); return (paisTrace = cod);
  }
  // El lugar elegido; si no, la ubicación del celular; si no, la ciudad principal de su país; si no, nada (se muestra el botón)
  function lugar() {
    const p = X().prefs.lugar;
    if (p && p.lat != null) return p;
    const u = X().alm.get("ubicacion", null);
    if (u && u.lat != null) return { id: "gps", n: { es: "Tu ubicación", en: "Your location", he: "המיקום שלך" }, lat: u.lat, lon: u.lon, tz: Intl.DateTimeFormat().resolvedOptions().timeZone };
    const cod = X().alm.get("paisCod", null);
    if (cod && POR_PAIS[cod]) return ciudad(POR_PAIS[cod]);
    return null;
  }

  function elegirLugar(listo) {
    const { esc, abrirHoja, cerrarHoja, I } = J();
    const T = { tit: { es: "¿Dónde estás?", en: "Where are you?", he: "איפה אתם?" }, sub: { es: "Para mostrarte de qué hora a qué hora rezar cada tefilá.", en: "To show you the times for each prayer.", he: "כדי להראות את זמני התפילות." },
      gps: { es: "Usar mi ubicación", en: "Use my location", he: "לפי המיקום שלי" }, o: { es: "O elegí tu ciudad", en: "Or choose your city", he: "או בחירת עיר" }, no: { es: "No se pudo obtener la ubicación. Elegí tu ciudad.", en: "Couldn't get your location. Choose your city.", he: "לא הצלחנו לקבל מיקום. בחרו עיר." } };
    const actual = (X().prefs.lugar || {}).id;
    abrirHoja(`<div class="aj-cab"><span class="aj-cab-ic">${I.reloj || "🕰"}</span><h2>${esc(L3(T.tit))}</h2></div>
      <p class="lug-sub">${esc(L3(T.sub))}</p>
      <button class="btn pri lug-gps" id="lug-gps">${esc(L3(T.gps))}</button>
      <h3 class="aj-grupo">${esc(L3(T.o))}</h3>
      <div class="lug-lista">${CIUDADES.map((c) => `<button data-ciudad="${c[0]}" aria-pressed="${c[0] === actual}">${esc(L3(c[1]))}</button>`).join("")}</div>`, () => {
      const fin = () => { X().guardarPrefs(); cerrarHoja(); if (listo) listo(); };
      document.querySelectorAll("[data-ciudad]").forEach((b) => (b.onclick = () => { X().prefs.lugar = ciudad(b.dataset.ciudad); fin(); }));
      document.getElementById("lug-gps").onclick = () => {
        if (!navigator.geolocation) return J().aviso(L3(T.no));
        navigator.geolocation.getCurrentPosition((pos) => {
          const u = { lat: pos.coords.latitude, lon: pos.coords.longitude }; X().alm.set("ubicacion", u);
          X().prefs.lugar = { id: "gps", n: { es: "Tu ubicación", en: "Your location", he: "המיקום שלך" }, lat: u.lat, lon: u.lon, tz: Intl.DateTimeFormat().resolvedOptions().timeZone };
          fin();
        }, () => J().aviso(L3(T.no)), { timeout: 10000, maximumAge: 3600000 });
      };
    });
  }

  // Horarios de hoy (aproximados) para cada tefilá
  function horas(zmanim) {
    const l = lugar(); if (!l) return null;
    const z = zmanim(new Date(), l.lat, l.lon);
    const hm = (d) => d.toLocaleTimeString(lg() === "he" ? "he-IL" : lg(), { hour: "2-digit", minute: "2-digit", timeZone: l.tz });
    return { l, z, hm };
  }
  function htmlHorarios(zmanim) {
    const { esc } = J(), h = horas(zmanim);
    if (!h) return `<button class="tile b-ancho tef-horas tef-horas-vacio" id="tef-lugar">${esc(L3({ es: "Ver horarios de tefilá", en: "Tap here to see the times for each prayer", he: "הצגת זמני התפילות" }))}</button>`;
    const { l, z, hm } = h;
    const fila = (he, nm, de, a) => `<div class="th-fila"><b lang="he">${he}</b><small>${esc(L3(nm))}</small><span>${esc(de)}${a ? " – " + esc(a) : ""}</span></div>`;
    return `<section class="tile b-ancho tef-horas">
      <div class="th-cab"><span>${esc(L3({ es: "Horarios de hoy", en: "Today's times", he: "זמני היום" }))}</span><button id="tef-lugar">${esc(L3(l.n))} ›</button></div>
      <div class="th-filas">
        ${fila("שחרית", { es: "Shajarit", en: "Shacharit", he: "שחרית" }, hm(z.netz), hm(z.szt))}
        ${fila("מנחה", { es: "Minjá", en: "Mincha", he: "מנחה" }, hm(z.minjaG), hm(z.shkia))}
        ${fila("ערבית", { es: "Maariv", en: "Maariv", he: "ערבית" }, L3({ es: "desde ", en: "from ", he: "מ־" }) + hm(z.tzeit), "")}
      </div>
      <p class="th-nota">${esc(L3({ es: "Shajarit: de la salida del sol al fin del horario de la tefilá. Horarios aproximados: verificá con el luaj de tu comunidad.", en: "Approximate times: check your community's calendar.", he: "זמנים משוערים: בדקו בלוח הקהילה." }))}</p>
    </section>`;
  }
  function atarHorarios(repintar) {
    const b = document.getElementById("tef-lugar"); if (b) b.onclick = () => elegirLugar(repintar);
    // Primera vez: se averigua el país (sin pedir permisos) y se vuelve a dibujar
    if (!lugar() && X().alm.get("paisCod", null) === null) pais().then((c) => { if (c && POR_PAIS[c] && location.hash.replace(/^#\/?/, "") === "") repintar(); });
  }

  /* =========================================================
     Racha: días seguidos estudiando
     ========================================================= */
  function racha() {
    const dias = new Set(X().datos.dias || []), d = new Date();
    const iso = X().iso;
    if (!dias.has(iso(d))) d.setDate(d.getDate() - 1); // si hoy todavía no estudió, cuenta hasta ayer
    let n = 0; while (dias.has(iso(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const FUEGO = `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="fg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#C2410C"/><stop offset=".55" stop-color="#F97316"/><stop offset="1" stop-color="#FCD34D"/></linearGradient></defs><path fill="url(#fg)" d="M12.6 2.2c.4 2.6-.6 4.3-2 5.9-1.6 1.8-3.6 3.6-3.6 6.9A5 5 0 0 0 12 20a5 5 0 0 0 5-5c0-2.1-1-3.6-1.9-4.6-.2 1.3-.8 2.2-1.7 2.7.4-3.1-.1-6.4-.8-10.9z"/><path fill="#FDE68A" d="M12.2 12.4c-.9 1-1.9 1.9-1.9 3.4A1.8 1.8 0 0 0 12 17.6a1.8 1.8 0 0 0 1.8-1.8c0-1.3-.7-2.3-1.6-3.4z"/></svg>`;
  function htmlRacha() {
    const n = racha();
    return `<button class="racha-fuego ${n ? "" : "apagado"}" id="racha-fuego" aria-label="${J().esc(textoRacha(n))}">${FUEGO}<b>${n}</b></button>`;
  }
  function textoRacha(n) {
    return n === 0 ? L3({ es: "Todavía no tenés racha. ¡Estudiá hoy y prendé el fueguito!", en: "No streak yet. Study today to light it up!", he: "עדיין אין רצף. לומדים היום ומתחילים!" })
      : n === 1 ? L3({ es: "🔥 1 día de racha. ¡Seguí mañana!", en: "🔥 1-day streak. Keep going tomorrow!", he: "🔥 יום אחד ברצף" })
      : L3({ es: `🔥 ${n} días seguidos estudiando. ¡No cortes la racha!`, en: `🔥 ${n}-day streak. Don't break it!`, he: `🔥 ${n} ימים ברצף!` });
  }
  function atarRacha() {
    const b = document.getElementById("racha-fuego"); if (!b) return;
    b.onclick = (e) => {
      e.stopPropagation();
      let g = document.getElementById("racha-globo");
      if (g) { g.remove(); return; }
      g = document.createElement("div"); g.id = "racha-globo"; g.className = "racha-globo"; g.setAttribute("role", "status");
      g.textContent = textoRacha(racha());
      b.parentElement.appendChild(g);
      const cerrar = () => { g.remove(); document.removeEventListener("click", cerrar); };
      setTimeout(() => document.addEventListener("click", cerrar), 0); setTimeout(cerrar, 4500);
    };
  }

  /* =========================================================
     Enseñanzas diarias · Maasiot · Brajot (por ahora, sin contenido)
     ========================================================= */
  const SECC = {
    diarias: { img: "med-ensenanzas", t: { es: "Enseñanzas diarias", en: "Daily teachings", he: "דבר תורה יומי" }, s: { es: "Un vort de la parashá, cada día", en: "A vort on the parashah, every day", he: "רעיון קצר על הפרשה, בכל יום" } },
    ensenanzas: { img: "medallon-ensenanzas", t: { es: "Enseñanzas", en: "Teachings", he: "דברי תורה" }, s: { es: "Una idea en un minuto", en: "One idea in a minute", he: "רעיון אחד בדקה" } },
    tzadikim: { img: "medallon-tzadikim", t: { es: "Tzadikim", en: "Tzaddikim", he: "צדיקים" }, s: { es: "La vida de los grandes", en: "The lives of the greats", he: "חייהם של גדולי ישראל" } },
    maasiot: { img: "med-maasiot", t: { es: "Maasiot", en: "Stories", he: "סיפורי צדיקים" }, s: { es: "Historias de tzadikim", en: "Stories of tzaddikim", he: "מחז״ל ועד ימינו" } },
    hebreo: { img: "medallon-hebreo", t: { es: "Aprender hebreo", en: "Learn Hebrew", he: "לימוד ספרדית" }, s: { es: "De cero a la Guemará", en: "From zero to Gemara", he: "מאפס, צעד אחר צעד" } },
    brajot: { img: "med-brajot", t: { es: "Brajot", en: "Blessings", he: "ברכות" }, s: { es: "Qué brajá se dice y cuándo", en: "Which blessing and when", he: "איזו ברכה ומתי" } },
    daf: { nuevo: 1, img: "medallon-daf", t: { es: "Daf Iomi", en: "Daf Yomi", he: "הדף היומי" }, s: { es: "Un daf de Guemará por día", en: "A daf of Gemara every day", he: "דף גמרא בכל יום" } },
    smija: { nuevo: 1, img: "medallon-smija", t: { es: "Smijá", en: "Semichah", he: "סמיכה" }, s: { es: "Melijá, carne con leche y taarovot", en: "Salting, meat and milk, mixtures", he: "מליחה, בשר בחלב ותערובות" } },
    fiestas: { nuevo: 1, img: "medallon-fiestas", t: { es: "Fiestas", en: "Festivals", he: "חגים ומועדים" }, s: { es: "Qué es cada una y cuánto falta", en: "What each one is, and how long to go", he: "מה עושים, ומתי זה חל" } },
    trivia: { nuevo: 1, img: "medallon-trivia", t: { es: "Trivia", en: "Trivia", he: "טריוויה" }, s: { es: "¿Cuánto sabés de Torá?", en: "How much Torah do you know?", he: "כמה תורה אתם יודעים?" } },
    fechas: { nuevo: 1, img: "medallon-fechas", t: { es: "Tus fechas", en: "Your dates", he: "התאריכים שלכם" }, s: { es: "Cumpleaños hebreo y iortzait", en: "Hebrew birthdays and yahrzeits", he: "יום הולדת עברי ויארצייט" } },
    tiempo: { nuevo: 1, img: "medallon-tiempo", t: { es: "Línea del tiempo", en: "Timeline", he: "ציר הזמן" }, s: { es: "De la Creación a hoy", en: "From Creation to today", he: "מבריאת העולם עד היום" } },
  };
  const htmlMedallas = () => `<div class="b-ancho cinta-cab"><h2>${L3({ es: "Explorar", en: "Explore", he: "גילוי" })}</h2><a href="#/explorar">${L3({ es: "Ver todo", en: "See all", he: "הכול" })} ›</a></div><div class="b-ancho cinta"><div class="medallas">` + Object.entries(SECC).filter(([, v]) => !v.nuevo).map(([k, v]) => `<a class="tile medalla" href="#/${k}"><img src="assets/ui/${k === "hebreo" ? window.Extras.imgHebreo() : v.img}.webp" alt="" width="353" height="360" loading="lazy"><b>${J().esc(L3(v.t))}</b><small>${J().esc(L3(v.s))}</small></a>`).join("") + `</div></div>`;
  // Maasiot: lista de títulos con buscador; al tocar, la historia completa
  // Botón "Escuchar" (voz del dispositivo)
  const textosOir = {};
  let nOir = 0;
  function btnOir(partes, extra) {
    if (!X() || !X().hayVozDisp || (!X().hayVozDisp() && !extra)) return "";
    const id = "o" + (++nOir); textosOir[id] = { partes, extra };
    return `<button class="sx-oir" type="button" data-oir="${id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path class="o1" d="M15.5 9a4 4 0 0 1 0 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="o2" d="M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span>${L3({ es: "Escuchar", en: "Listen", he: "האזנה" })}</span></button>`;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-oir]"); if (!b) return;
    e.preventDefault(); const p = textosOir[b.dataset.oir]; if (p && X()) X().leerEnVoz(p.partes, b, p.extra);
  });
  // Botón "Compartir": abre el menú de compartir del teléfono (o copia el texto si no hay)
  const textosComp = {};
  function btnCompartir(titulo, texto, ruta, op = {}) {
    const id = "c" + (++nOir); textosComp[id] = { titulo, texto, pie: op.pie, url: "https://jabruta.com/" + ruta };
    return `<button class="${op.clase || "sx-oir sx-comp"}" type="button" data-comp="${id}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg><span>${L3({ es: "Compartir", en: "Share", he: "שיתוף" })}</span></button>`;
  }
  const acciones = (oir, comp) => `<div class="sx-acc">${oir}${comp}</div>`;
  document.addEventListener("click", async (e) => {
    const b = e.target.closest && e.target.closest("[data-comp]"); if (!b) return;
    e.preventDefault(); const c = textosComp[b.dataset.comp]; if (!c) return;
    const txt = `${c.titulo}\n${c.texto ? (c.pie ? "" : "\n") + c.texto + "\n" : ""}\n${c.pie || L3({ es: "Más en Jabruta", en: "More on Jabruta", he: "עוד בחברותא" })}: ${c.url}`;
    try { if (navigator.share) { await navigator.share({ title: c.titulo, text: txt }); return; } } catch (er) { if (er && er.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(txt); const sp = b.querySelector("span"), antes = sp.textContent; sp.textContent = L3({ es: "¡Copiado!", en: "Copied!", he: "הועתק!" }); setTimeout(() => (sp.textContent = antes), 1800); } catch (er) { /* nada */ }
  });
  // Lo que todavía no está en el idioma de la persona se avisa
  const notaEs = () => (lg() === "es" ? "" : `<p class="ms-enes">${L3({ es: "", en: "For now, this text is only in Spanish and Hebrew.", he: "הסיפור עצמו מופיע בינתיים בספרדית." })}</p>`);
  let maasiot = null, catsMs = [], catMs = "";
  let lgMs = "";
  // En hebreo, los títulos salen de data/maasiot-he.json (y el texto de las que ya están traducidas)
  const cargarMaasiot = () => maasiot && lgMs === lg() ? Promise.resolve(maasiot) : Promise.all([fetch("data/maasiot.json").then((r) => r.json()), lg() === "he" ? fetch("data/maasiot-he.json").then((r) => r.json()).catch(() => null) : null]).then(([d, h]) => {
    lgMs = lg(); catMs = ""; catsMs = (d.cats || []).map((c) => (h && h.cats[c.id] ? { id: c.id, t: h.cats[c.id] } : c));
    return (maasiot = (d.maasiot || []).map((m) => { const k = h && h.m[m.id]; return k ? Object.assign({}, m, { t: k[0], quien: k[1], fuente: k[2], txt: (h.txt || {})[m.id] || m.txt, enEs: !(h.txt || {})[m.id] }) : lg() === "en" ? Object.assign({}, m, { enEs: true }) : m; }));
  });
  // Minutos de lectura (unas 180 palabras por minuto)
  const minMs = (x) => Math.max(1, Math.round(x.txt.join(" ").split(/\s+/).length / 180));
  function pantallaMaasiot(id) {
    const { esc, barra, pintar } = J(), v = SECC.maasiot;
    cargarMaasiot().then((lista) => {
      const m = id && lista.find((x) => x.id === id);
      if (m) {
        barra({ titulo: m.t, atras: "#/maasiot" });
        const i = lista.indexOf(m), sig = lista[i + 1];
        pintar(`<article class="ms-hist"><img class="ms-med" src="assets/ui/${v.img}.webp" alt="" width="353" height="360">
          <h1>${esc(m.t)}</h1><p class="ms-quien">${esc(m.quien)}</p>${acciones(btnOir([{ txt: m.t + ".", lang: lg() === "en" ? "es" : lg() }].concat(m.txt.map((p) => ({ txt: p, lang: m.enEs ? "es" : lg() }))), { tipo: "maasiot", id: m.id, lang: "es" }), btnCompartir(m.t, m.txt.join("\n\n") + "\n\n— " + m.quien + " (" + m.fuente + ")", "#/maasiot/" + m.id))}<div class="ms-orn"><i></i></div>
          ${m.enEs ? notaEs() : ""}${m.txt.map((p) => `<p${m.enEs ? ' lang="es" dir="ltr"' : ""}>${esc(p)}</p>`).join("")}
          <p class="ms-fuente">${esc(L3({ es: "Fuente", en: "Source", he: "מקור" }))}: ${esc(m.fuente)}</p>
          ${sig ? `<a class="btn pri ms-sig" href="#/maasiot/${esc(sig.id)}">${esc(L3({ es: "Siguiente historia", en: "Next story", he: "הסיפור הבא" }))}: ${esc(sig.t)} ›</a>` : ""}
        </article>`);
        return;
      }
      barra({ titulo: L3(v.t), atras: "#/explorar" });
      const norm = (z) => z.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const fila = (x) => `<li><a class="fila ms-fila" href="#/maasiot/${esc(x.id)}"><span class="ms-n">${numero(lista.indexOf(x) + 1)}</span><span class="fila-txt"><b>${esc(x.t)}</b><small>${esc(x.quien)} · ${minMs(x)} ${lg() === "he" ? "דק׳" : "min"}${minMs(x) >= 3 ? " · " + esc(L3({ es: "larga", en: "long", he: "סיפור ארוך" })) : ""}</small></span></a></li>`;
      const filas = (q) => {
        const ok = (x) => (!q || norm(x.t + " " + x.quien).includes(q)) && (!catMs || (catMs === "largas" ? minMs(x) >= 3 : x.cat === catMs));
        if (q || catMs) { const r = lista.filter(ok); return r.length ? r.map(fila).join("") : `<li class="ms-nada">${esc(L3({ es: "No hay historias con eso.", en: "No stories found.", he: "לא נמצאו סיפורים." }))}</li>`; }
        return catsMs.map((c) => { const r = lista.filter((x) => x.cat === c.id); return r.length ? `<li class="ms-cat-tit">${esc(c.t)}</li>` + r.map(fila).join("") : ""; }).join("") + lista.filter((x) => !catsMs.some((c) => c.id === x.cat)).map(fila).join("");
      };
      const chips = [["", L3({ es: "Todas", en: "All", he: "הכול" })]].concat(catsMs.map((c) => [c.id, c.t]), [["largas", L3({ es: "Largas", en: "Long", he: "ארוכים" })]]);
      pintar(`<section class="sx-cab"><img src="assets/ui/${v.img}.webp" alt="" width="353" height="360"><h1>${esc(L3(v.t))}</h1><p>${esc(L3(v.s))} · ${lista.length}</p>
        <label class="sx-buscar"><input type="search" id="ms-q" placeholder="${esc(L3({ es: "Buscar una historia…", en: "Search a story…", he: "חיפוש סיפור…" }))}"></label></section>
        <div class="ms-cats" role="group">${chips.map(([k, t]) => `<button data-mscat="${k}" aria-pressed="${catMs === k}">${esc(t)}</button>`).join("")}</div>
        <ul class="lista ms-lista" id="ms-lista">${filas("")}</ul>`);
      const q = document.getElementById("ms-q");
      const re = () => { document.getElementById("ms-lista").innerHTML = filas(norm(q.value.trim())); };
      q.oninput = re;
      document.querySelectorAll("[data-mscat]").forEach((b) => (b.onclick = () => { catMs = b.dataset.mscat; document.querySelectorAll("[data-mscat]").forEach((y) => y.setAttribute("aria-pressed", String(y === b))); re(); }));
    }).catch(() => pantalla("maasiot-vacio"));
  }
  // Brajot: lista por categoría con buscador; al tocar, la brajá completa en hebreo, fonética y traducción
  let brajot = null;
  const cargarBrajot = () => brajot ? Promise.resolve(brajot) : fetch("data/brajot.json").then((r) => r.json()).then((d) => (brajot = d));
  const sinAcento = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u0591-\u05C7]/g, "");
  function pantallaBrajot(id, cat) {
    const { esc, barra, pintar } = J(), v = SECC.brajot, l = lg();
    cargarBrajot().then((d) => {
      const b = id && d.brajot.find((x) => x.id === id);
      if (b) {
        barra({ titulo: L3(b.t), atras: "#/brajot" });
        const info = b.tipo === "info", txt = b.tipo === "texto";
        const he = info ? "" : txt ? b.he : [d.inicio + ",", b.tipo === "mitzva" ? d.mitzva : "", b.fin].filter(Boolean).join(" ");
        const tr = info || l === "he" ? "" : txt ? (b.tr[l] || b.tr.es) : [d.tr_inicio[l] || d.tr_inicio.es, b.tipo === "mitzva" ? (d.tr_mitzva[l] || d.tr_mitzva.es) : "", b.tr[l] || b.tr.es].filter(Boolean).join(" ");
        const ashk = !!(X() && X().prefs.pron === "ashk");
        const fon = !info && !txt && l !== "he" && window.Fonetica ? window.Fonetica.texto(he, ashk) : "";
        pintar(`<article class="ms-hist bj-hist"><img class="ms-med" src="assets/ui/${v.img}.webp" alt="" width="353" height="360">
          <h1>${esc(L3(b.t))}</h1><p class="ms-quien">${esc(L3(b.cuando))}</p>${acciones(btnOir(info ? [{ txt: L3(b.t) + ". " + L3(b.cuando), lang: l }] : [{ txt: he, lang: "he" }, { txt: tr, lang: l }].filter((x) => x.txt), { tipo: "brajot", id: b.id, lang: l }), btnCompartir(L3(b.t), [L3(b.cuando), he, fon, tr].filter(Boolean).join("\n\n"), "#/brajot/" + b.id))}<div class="ms-orn"><i></i></div>
          ${he ? `<p class="bj-he${txt ? " bj-carta" : ""}" lang="he" dir="rtl">${esc(he)}</p>` : ""}
          ${fon ? `<p class="bj-fon"><small>${esc(L3({ es: "Cómo se lee", en: "Transliteration", he: "תעתיק" }))}</small>${esc(fon)}</p>` : ""}
          ${tr ? `<p class="bj-tr${txt ? " bj-carta" : ""}"><small>${esc(L3({ es: "Traducción", en: "Translation", he: "תרגום" }))}</small>${esc(tr)}</p>` : ""}
          <p class="ms-fuente">${esc(txt ? L3({ es: "Carta general del Rebe de Lubavitch para las bodas.", en: "The Lubavitcher Rebbe's general letter for weddings.", he: "מכתב כללי של הרבי מליובאוויטש לחתונות." }) : L3(b.nota || d.nota))}</p>
        </article>`);
        return;
      }
      barra({ titulo: L3(v.t), atras: "#/explorar" });
      let filtro = cat || "", q = "";
      const nombre = (x) => L3(x.t) + " " + x.t.he + " " + L3(x.cuando) + " " + d.cats.filter((c) => x.cats.includes(c.id)).map((c) => L3(c.t)).join(" ");
      const lista = () => d.cats.filter((c) => !filtro || c.id === filtro).map((c) => {
        const xs = d.brajot.filter((x) => x.cats.includes(c.id) && (!q || sinAcento(nombre(x)).includes(q)));
        if (!xs.length) return "";
        return `<h2 class="bj-cat">${esc(L3(c.t))}</h2><ul class="lista ms-lista">${xs.map((x) => `<li><a class="fila ms-fila" href="#/brajot/${esc(x.id)}">${l === "he" ? "" : `<span class="bj-heb" lang="he" dir="rtl">${esc(x.t.he)}</span>`}<span class="fila-txt"><b>${esc(l === "he" ? x.t.he : L3(x.t))}</b><small>${esc(L3(x.cuando))}</small></span></a></li>`).join("")}</ul>`;
      }).join("") || `<p class="bj-nada">${esc(L3({ es: "No hay brajot con ese nombre.", en: "No blessings match.", he: "לא נמצאו ברכות." }))}</p>`;
      pintar(`<section class="sx-cab"><img src="assets/ui/${v.img}.webp" alt="" width="353" height="360"><h1>${esc(L3(v.t))}</h1><p>${esc(L3(v.s))} · ${d.brajot.length}</p>
        <label class="sx-buscar"><input type="search" id="bj-q" placeholder="${esc(L3({ es: "Buscar una brajá…", en: "Search a blessing…", he: "חיפוש ברכה…" }))}"></label>
        <div class="sx-chips bj-chips">${[{ id: "", t: { es: "Todas", en: "All", he: "הכול" } }, ...d.cats].map((c) => `<button type="button" data-bjc="${esc(c.id)}" aria-pressed="${c.id === filtro}">${esc(L3(c.t))}</button>`).join("")}</div></section>
        <div id="bj-lista">${lista()}</div>`);
      const repintar = () => { document.getElementById("bj-lista").innerHTML = lista(); document.querySelectorAll("[data-bjc]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.bjc === filtro))); };
      document.getElementById("bj-q").oninput = (e) => { q = sinAcento(e.target.value.trim()); repintar(); };
      document.querySelectorAll("[data-bjc]").forEach((x) => (x.onclick = () => { filtro = x.dataset.bjc; repintar(); }));
    }).catch(() => pantalla("brajot-vacio"));
  }
  // Enseñanzas diarias: la del día, y las de días anteriores (las futuras no se muestran)
  let ensen = null;
  const cargarEnsen = () => ensen ? Promise.resolve(ensen) : fetch("data/ensenanzas.json").then((r) => r.json()).then(async (d) => {
    const l = d.items || [], ult = l.reduce((m, x) => (x.f > m ? x.f : m), "");
    // Cuando se terminan las escritas para cada fecha, sigue con las de la parashá de esa semana
    if (ult && claveDia(new Date()) > ult && window.Ensen) for (let k = 0; k < 14; k++) { const t = new Date(); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() - k); const f = claveDia(t); if (f <= ult) break; const x = await window.Ensen.delDia(t).catch(() => null); if (x) l.push({ f, p: { es: x.p }, t: { es: x.x }, s: { es: x.s } }); }
    return (ensen = l);
  });
  const claveDia = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  function pantallaEnsen() {
    const { esc, barra, pintar } = J(), v = SECC.diarias, l = lg();
    const fecha = (f) => { const t = new Date(f + "T12:00:00").toLocaleDateString(l === "he" ? "he-IL" : l, { weekday: "long", day: "numeric", month: "long" }); return t.charAt(0).toUpperCase() + t.slice(1); };
    const vacia = () => { barra({ titulo: L3(v.t), atras: "#/explorar" }); pintar(`<div class="sx-vacio"><b>${esc(L3({ es: "No se pudieron cargar", en: "Couldn't load", he: "הטעינה נכשלה" }))}</b><p>${esc(L3({ es: "Fijate la conexión y probá de nuevo.", en: "Check your connection and try again.", he: "בדקו את החיבור ונסו שוב." }))}</p></div>`); };
    cargarEnsen().then((items) => {
      const hoy = claveDia(new Date()), pasadas = items.filter((x) => x.f <= hoy).sort((a, b) => (a.f < b.f ? 1 : -1));
      const x = pasadas[0];
      if (!x) return vacia();
      barra({ titulo: L3(v.t), atras: "#/explorar" });
      const tarjeta = (y, grande) => `<article class="en-card${grande ? " en-hoy" : ""}"><div class="en-cab"><span class="en-par">${esc(L3(y.p))}</span><span class="en-fecha">${esc(fecha(y.f))}</span></div>
        ${acciones(btnOir([{ txt: L3(y.t), lang: l }], { tipo: "ensenanzas", id: y.f, lang: l }), btnCompartir(L3(y.p) + " · " + fecha(y.f), L3(y.t) + "\n\n" + L3(y.s), "#/diarias"))}<p class="en-txt"${l === "he" ? ' dir="rtl" lang="he"' : ""}>${esc(L3(y.t))}</p><div class="en-pie"><p class="en-fuente">${esc(L3(y.s))}</p></div></article>`;
      const anteriores = pasadas.slice(1);
      pintar(`<section class="sx-cab"><img src="assets/ui/${v.img}.webp" alt="" width="353" height="360"><h1>${esc(L3(v.t))}</h1><p>${esc(L3(v.s))}</p></section>
        ${tarjeta(x, true)}
        ${anteriores.length ? `<button class="btn sx-ant" id="en-ant" type="button">${esc(L3({ es: "Ver días anteriores", en: "See previous days", he: "ימים קודמים" }))}</button><div id="en-lista" hidden>${anteriores.map((y) => tarjeta(y)).join("")}</div>` : ""}`);
      const bt = document.getElementById("en-ant");
      if (bt) bt.onclick = () => { const li = document.getElementById("en-lista"); li.hidden = !li.hidden; bt.textContent = li.hidden ? L3({ es: "Ver días anteriores", en: "See previous days", he: "ימים קודמים" }) : L3({ es: "Ocultar días anteriores", en: "Hide previous days", he: "הסתרת ימים קודמים" }); };
    }).catch(vacia);
  }
  function pantalla(k, sub) {
    if (k === "explorar") return window.Mundo.pantallaExplorar();
    if (k === "tzadikim") return window.Mundo.pantallaTz(sub);
    if (SECC[k] && SECC[k].nuevo) return window.Apartados[k](sub);
    if (k === "hebreo") return window.Mundo.pantallaHebreo(sub);
    if (k === "maasiot") return pantallaMaasiot(sub);
    if (k === "diarias") return pantallaEnsen();
    if (k === "ensenanzas") return window.Ensen.pantalla(sub);
    if (k === "brajot") return pantallaBrajot(sub);
    if (k === "brajot-vacio") k = "brajot";
    if (k === "maasiot-vacio") k = "maasiot";
    const { esc, barra, pintar } = J(), v = SECC[k];
    barra({ titulo: L3(v.t), atras: "#/explorar" });
    const extra = k === "maasiot" ? `<label class="sx-buscar"><input type="search" placeholder="${esc(L3({ es: "Buscar una historia…", en: "Search a story…", he: "חיפוש סיפור…" }))}" disabled></label>`
      : `<div class="sx-chips">${[{ es: "Comidas", en: "Food", he: "מאכלים" }, { es: "Bebidas", en: "Drinks", he: "משקאות" }, { es: "Mitzvot", en: "Mitzvot", he: "מצוות" }, { es: "Ocasiones", en: "Occasions", he: "אירועים" }].map((c) => `<span>${esc(L3(c))}</span>`).join("")}</div>`;
    pintar(`<section class="sx-cab"><img src="assets/ui/${v.img}.webp" alt="" width="353" height="360"><h1>${esc(L3(v.t))}</h1><p>${esc(L3(v.s))}</p>${extra}</section>
      <div class="sx-vacio"><img src="assets/rab/escribe.webp" alt="" width="320" height="480"><b>${esc(L3({ es: "Muy pronto", en: "Coming soon", he: "בקרוב" }))}</b><p>${esc(L3({ es: "Estamos preparando este apartado. ¡Volvé en unos días!", en: "We're preparing this section. Come back soon!", he: "אנחנו מכינים את המדור הזה. חזרו בקרוב!" }))}</p></div>`);
  }

  /* =========================================================
     Tutoriales: el rabino explica cada pantalla
     ========================================================= */
  // Cada paso: rabino (pose), texto y, si hay, el elemento que se ilumina
  const TUT = {
    inicio: {
      t: { es: "El inicio", en: "Home", he: "דף הבית" },
      pasos: [
        ["saluda", { es: "¡Shalom! Soy tu jabruta. Te muestro en un minuto cómo funciona la app. Podés saltearlo cuando quieras.", en: "Shalom! I'm your study partner. Let me show you around in a minute.", he: "שלום! אני החברותא שלכם. בואו נראה איך האפליקציה עובדת." }],
        ["arriba", { es: "Arriba elegís el idioma de la app y abrís los ajustes: tamaño de letra, colores, sonidos y más.", en: "Up here you choose the app language and open settings.", he: "למעלה בוחרים שפה ופותחים הגדרות." }, "#b-ajustes"],
        ["pulgar", { es: "Este fueguito es tu racha: los días seguidos que estudiaste. ¡Tocalo para ver cuántos llevás!", en: "This little flame is your streak of days in a row.", he: "האש הזאת היא הרצף שלכם." }, "#racha-fuego"],
        ["lee", { es: "Acá seguís leyendo justo donde quedaste la última vez.", en: "Here you continue exactly where you left off.", he: "כאן ממשיכים מהמקום שבו עצרתם." }, ".mesa"],
        ["reloj", { es: "El Jitas y el Rambam de hoy, y la tefilá que corresponde ahora con sus horarios.", en: "Today's Chitas and Rambam, and the prayer for now with its times.", he: "החת״ת והרמב״ם של היום, והתפילה של עכשיו." }, ".jitas-hoy"],
        ["abajo", { es: "Abajo está el menú: Inicio, Biblioteca, Buscar, Mi estudio y más.", en: "Down here is the menu: Home, Library, Search, My study.", he: "למטה התפריט." }, "#nav"],
        ["gracias", { es: "Jabruta es gratis y sin publicidad. ¡Que te sea de mucho provecho! Podés volver a ver esto en Ajustes → Ayuda.", en: "Jabruta is free and ad-free. You can see this again in Settings → Help.", he: "חברותא חינמית וללא פרסומות. אפשר לראות שוב בהגדרות." }],
      ] },
    lector: {
      t: { es: "Leer un libro", en: "Reading", he: "קריאה" },
      pasos: [
        ["lee", { es: "Así se lee: el texto original y, debajo, la traducción.", en: "The original text with the translation below.", he: "הטקסט המקורי ומתחתיו התרגום." }],
        ["abajo", { es: "Con esta barra prendés y apagás el nikud, la traducción y la explicación. En «Idiomas» elegís hebreo, español, inglés o fonética, y las combinás como quieras.", en: "Turn nikud, translation and explanation on and off. In «Languages» combine Hebrew, Spanish, English or phonetics.", he: "כאן מדליקים ומכבים ניקוד, תרגום וביאור." }, ".capas-flotante"],
        ["escribe", { es: "Los tres puntitos de cada párrafo abren más opciones: guardar, anotar, copiar o compartir. Y con la casilla lo marcás como estudiado.", en: "The three dots open more options; the box marks it as studied.", he: "שלוש הנקודות פותחות אפשרויות; התיבה מסמנת כנלמד." }, ".seif-cab"],
        ["arriba", { es: "Arriba: las tres rayitas abren el índice del libro, y «Aa» cambia la letra y los colores.", en: "Up top: the three lines open the index; «Aa» changes font and colors.", he: "למעלה: האינדקס והגדרות הקריאה." }, "#barra"],
      ] },
    biblioteca: {
      foto: "libros", t: { es: "La biblioteca", en: "The library", he: "הספרייה" },
      pasos: [
        ["libros", { es: "Todos los libros, ordenados por estante: Tanaj, Guemará, halajá, Jasidut y más.", en: "All the books, by shelf.", he: "כל הספרים, לפי מדפים." }],
        ["celular", { es: "Cada libro se puede descargar para leer sin internet, y bajar en PDF para imprimir.", en: "Every book can be downloaded for offline use or as a PDF.", he: "אפשר להוריד כל ספר לשימוש ללא אינטרנט או כ-PDF." }],
      ] },
    buscar: {
      t: { es: "Buscar", en: "Search", he: "חיפוש" },
      pasos: [["lupa", { es: "Buscá una palabra en hebreo o en español, o un lugar exacto: «Brajot 2a», «Bereshit 1:1».", en: "Search a word, or an exact place like «Berakhot 2a».", he: "חפשו מילה או מקום מדויק." }, ".buscador, input[type=search]"]] },
    estudio: {
      foto: "escribe", t: { es: "Mi estudio", en: "My study", he: "הלימוד שלי" },
      pasos: [
        ["escribe", { es: "Acá está todo lo tuyo: lo que guardaste, tus notas, tus colecciones y el historial.", en: "Everything of yours: saved, notes, collections and history.", he: "כאן נמצא כל מה ששמרתם." }, ".numeros"],
        ["pulgar", { es: "Y los libros que fuiste marcando como estudiados, con su progreso.", en: "And the books you marked as studied.", he: "וגם הספרים שסימנתם שנלמדו." }],
      ] },
    tefila: {
      t: { es: "El sidur", en: "The siddur", he: "הסידור" },
      pasos: [
        ["reza", { es: "Se abre la tefilá que corresponde, con tu nusaj. Lo de hoy (Rosh Jodesh, Tajanún…) ya viene puesto.", en: "The right prayer opens in your nusach, adjusted for today.", he: "התפילה המתאימה נפתחת בנוסח שלכם." }],
        ["arriba", { es: "El botón verde de arriba abre todas las partes para saltar directo, y la pronunciación de la fonética.", en: "The green button lists every part to jump to.", he: "הכפתור הירוק פותח את כל חלקי התפילה." }, "#tef-sigue"],
        ["reloj", { es: "Las etiquetas del día te llevan a lo que cambia hoy, por ejemplo la lectura de la Torá.", en: "Today's tags take you to what changes today.", he: "התגיות של היום מובילות למה שמשתנה היום." }, ".tef-dia"],
      ] },
    comentarios: {
      foto: "piensa", t: { es: "Rashi y los comentarios", en: "Rashi and commentaries", he: "רש״י ומפרשים" }, ruta: "#/leer/tanaj-01/1", listo: ".coment-btns",
      pasos: [
        ["piensa", { es: "Muchos párrafos tienen comentarios: Rashi, Tosafot, el Shaj, el Taz y otros. El número dice cuántos hay.", en: "Many paragraphs have commentaries: Rashi, Tosafot, Shach, Taz and more. The number tells you how many.", he: "להרבה קטעים יש מפרשים: רש״י, תוספות, ש״ך, ט״ז ועוד. המספר אומר כמה יש." }, ".coment-btns"],
        ["pulgar", { es: "Tocás el nombre y se abre ahí mismo, con su traducción. Cerrás y seguís leyendo donde estabas.", en: "Tap a name and it opens right there, with its translation. Close it and keep reading.", he: "נוגעים בשם והמפרש נפתח במקום. סוגרים וממשיכים לקרוא." }, ".coment-btns"],
        ["arriba", { es: "Si te molestan tantas etiquetas, en Ajustes → Lectura las podés juntar en un solo botón.", en: "Too many tags? In Settings → Reading you can join them into one button.", he: "יותר מדי תגיות? בהגדרות אפשר לאחד אותן לכפתור אחד." }, "#b-ajustes"],
      ] },
    escuchar: { foto: "escucha", t: { es: "Escuchar con voz de hombre", en: "Listen with a male voice", he: "האזנה בקול גברי" }, abre: () => (window.VozPropia && window.VozPropia.hay() ? X().abrirAjustesVoz() : window.Instalar.guiaVoz(X().nombresHombre())) },
    descargar: {
      t: { es: "Descargar y PDF", en: "Download and PDF", he: "הורדה ו-PDF" }, ruta: "#/obra/tanaj-01", listo: ".portada-iconos",
      pasos: [
        ["celular", { es: "Esta es la portada de un libro. Desde acá lo bajás al teléfono y lo leés sin internet: en el avión, en el campo o donde sea.", en: "This is a book's cover page. Download it here and read it with no internet.", he: "זה שער הספר. מכאן מורידים אותו לטלפון וקוראים בלי אינטרנט." }, ".portada-iconos"],
        ["escribe", { es: "«Descargar PDF» arma un archivo para imprimir o mandar. Vos elegís si va con traducción y con comentarios.", en: "«Download PDF» makes a file to print or send. You choose what goes in it.", he: "«הורדת PDF» מכינה קובץ להדפסה או לשליחה. אתם בוחרים מה ייכנס." }, ".portada-iconos"],
        ["abajo", { es: "Más abajo está el contenido: tocás un capítulo y empezás a leer.", en: "Below are the contents: tap a chapter to start reading.", he: "למטה תוכן העניינים: נוגעים בפרק ומתחילים לקרוא." }, ".ind"],
      ] },
    jitas: {
      foto: "calendario", t: { es: "Jitas y Rambam", en: "Chitas and Rambam", he: "חת״ת ורמב״ם" }, ruta: "#/", listo: ".jitas-est",
      pasos: [
        ["calendario", { es: "El estudio de cada día: Jumash con Rashi, Tehilim, Tania, Rambam y Sefer HaMitzvot. Cambia solo, no tenés que buscar nada.", en: "Each day's study: Chumash with Rashi, Tehillim, Tanya, Rambam and Sefer HaMitzvot. It changes by itself.", he: "הלימוד היומי: חומש עם רש״י, תהילים, תניא, רמב״ם וספר המצוות. הוא מתחלף לבד." }, ".jitas-est"],
        ["pulgar", { es: "Tocás un libro y se abre justo en la parte de hoy. Al terminar lo marcás, y arriba ves cuántos llevás.", en: "Tap a book and it opens at today's portion. Mark it when you finish.", he: "נוגעים בספר והוא נפתח בחלק של היום. בסוף מסמנים, ולמעלה רואים כמה סיימתם." }, ".jitas-est"],
      ] },
    explorar: {
      foto: "cuenta", t: { es: "Explorar", en: "Explore", he: "גילוי" }, ruta: "#/explorar", listo: ".exp-grilla",
      pasos: [
        ["cuenta", { es: "Acá está todo lo que hay además de los libros: historias, brajot, fiestas, hebreo, Daf Iomi, trivia y más.", en: "Everything besides the books: stories, blessings, festivals, Hebrew, Daf Yomi, trivia and more.", he: "כאן כל מה שיש מלבד הספרים: סיפורים, ברכות, חגים, הדף היומי, טריוויה ועוד." }],
        ["pulgar", { es: "Entrá al que quieras. Cada uno tiene su propia guía en Ajustes → Ayuda.", en: "Open any of them. Each has its own guide in Settings → Help.", he: "היכנסו לכל מדור. לכל אחד יש מדריך משלו בהגדרות." }, ".exp-grilla"],
      ] },
    daf: {
      foto: "reloj", t: { es: "Daf Iomi", en: "Daf Yomi", he: "הדף היומי" }, ruta: "#/daf", listo: ".df-hoy",
      pasos: [
        ["lee", { es: "Una hoja de Guemará por día, la misma que estudian en todo el mundo. «Lado A» y «Lado B» son las dos caras de la hoja.", en: "One page of Gemara a day, the same one studied all over the world. «Side A» and «Side B» are the two sides of the page.", he: "דף גמרא אחד ביום, אותו דף שלומדים בכל העולם." }, ".df-leer"],
        ["escribe", { es: "Cuando lo terminás, lo marcás acá. Así se va armando tu racha y tu avance en la masejet.", en: "Mark it here when you finish, to build your streak and progress.", he: "כשסיימתם, מסמנים כאן, וכך נבנים הרצף וההתקדמות במסכת." }, ".df-ok"],
        ["reloj", { es: "¿Te atrasaste un día? No pasa nada: tocalo en la semana y lo estudiás igual.", en: "Missed a day? Tap it in the week and catch up.", he: "פספסתם יום? נוגעים בו בשבוע ומשלימים." }, ".df-sem"],
      ] },
    smija: {
      foto: "examen", t: { es: "Smijá", en: "Semichah", he: "סמיכה" }, ruta: "#/smija", listo: ".sm-plan",
      pasos: [
        ["libros", { es: "Para prepararte en melijá, carne con leche y taarovot. Cada siman trae el Shulján Aruj, el Shaj y el Taz con traducción y explicación.", en: "To prepare in melichah, meat and milk, and mixtures. Each siman has the Shulchan Aruch, Shach and Taz.", he: "הכנה בהלכות מליחה, בשר בחלב ותערובות. בכל סימן יש שולחן ערוך, ש״ך וט״ז עם ביאור." }],
        ["calendario", { es: "En «Mi plan» elegís para cuándo querés terminar, y te dice cuántos párrafos son por día.", en: "In «My plan» pick a finish date and it tells you how much to study a day.", he: "ב«התוכנית שלי» בוחרים תאריך סיום ומקבלים כמה קטעים ללמוד בכל יום." }, ".sm-plan"],
        ["examen", { es: "Cada siman tiene preguntas: de elegir una, de marcar varias y de escribir con tus palabras. Lo que errás vuelve a salir.", en: "Every siman has questions: pick one, mark several, or write in your own words. What you miss comes back.", he: "בכל סימן יש שאלות: לבחור תשובה, לסמן כמה תשובות או לכתוב במילים שלכם. מה שטעיתם חוזר." }, ".sm-lista, .ms-lista"],
        ["pulgar", { es: "Y cuando estés listo, tomate un examen del tema o de todo junto.", en: "When you're ready, take an exam on one topic or on everything.", he: "וכשאתם מוכנים, נבחנים על נושא אחד או על הכול." }, ".sm-ex"],
      ] },
    hebreo: {
      foto: "pizarron", t: { es: "Aprender hebreo", en: "Learn Hebrew", he: "לימוד ספרדית" }, ruta: "#/hebreo", listo: ".vista > *",
      pasos: [
        ["pizarron", { es: "Lecciones cortas, de unos minutos. Elegís tu nivel y arrancás desde ahí: de cero, para hablar mejor o para entender los textos de Torá.", en: "Short lessons of a few minutes. Pick your level and start from there.", he: "שיעורים קצרים של כמה דקות. בוחרים רמה ומתחילים משם." }],
        ["escucha", { es: "Hay ejercicios de escuchar, elegir, unir y escribir. Lo que te cuesta vuelve a aparecer hasta que te sale.", en: "You listen, choose, match and write. What's hard comes back until you get it.", he: "מקשיבים, בוחרים, מחברים וכותבים. מה שקשה חוזר עד שמצליחים." }],
      ] },
    historias: {
      foto: "escucha", t: { es: "Maasiot", en: "Stories", he: "סיפורי צדיקים" }, ruta: "#/maasiot", listo: ".lista",
      pasos: [
        ["cuenta", { es: "150 historias de tzadikim, del Talmud hasta nuestros días. Son cortas: ideales para la mesa de Shabat.", en: "150 stories of tzaddikim, from the Talmud to today. Short ones, great for the Shabbat table.", he: "150 סיפורי צדיקים, מחז״ל ועד ימינו. קצרים, ומתאימים לשולחן שבת." }],
        ["lupa", { es: "Buscá por nombre o por tema, o filtrá con las etiquetas de abajo.", en: "Search by name or topic, or filter with the tags below.", he: "חפשו לפי שם או נושא, או סננו עם התגיות." }, ".sx-buscar"],
        ["escucha", { es: "Dentro de cada una la podés escuchar, o mandársela a alguien por WhatsApp.", en: "Inside each story you can listen to it or send it to someone.", he: "בתוך כל סיפור אפשר להאזין או לשלוח למישהו." }],
      ] },
    tzadikim: {
      foto: "lee", t: { es: "Tzadikim", en: "Tzaddikim", he: "צדיקים" }, ruta: "#/tzadikim", listo: ".lista",
      pasos: [
        ["libros", { es: "La vida de los grandes de Israel, ordenados por época. Tocás un nombre y leés su historia.", en: "The lives of the great sages, by era. Tap a name to read.", he: "חייהם של גדולי ישראל, לפי תקופות. נוגעים בשם וקוראים." }],
        ["reloj", { es: "Arriba te avisa de quién es el iortzait más cercano.", en: "At the top you see whose yahrzeit is next.", he: "למעלה מופיע היארצייט הקרוב." }, ".tz-prox"],
      ] },
    brajot: {
      foto: "kidush", t: { es: "Brajot", en: "Blessings", he: "ברכות" }, ruta: "#/brajot", listo: ".lista",
      pasos: [
        ["kidush", { es: "¿No sabés qué brajá se dice? Buscala acá: comidas, bebidas, mitzvot, truenos, un arcoíris y más.", en: "Not sure which blessing to say? Find it here: food, drinks, mitzvot, thunder, a rainbow and more.", he: "לא בטוחים איזו ברכה אומרים? חפשו כאן." }, ".sx-buscar"],
        ["lee", { es: "Tocás una y tenés el texto en hebreo, cómo se pronuncia, qué quiere decir y cuándo se dice.", en: "Tap one for the Hebrew text, how to say it, what it means and when.", he: "נוגעים בברכה ומקבלים את הנוסח ומתי אומרים אותה." }, ".lista"],
      ] },
    diarias: {
      foto: "cuenta", t: { es: "Enseñanzas diarias", en: "Daily teachings", he: "דבר תורה יומי" }, ruta: "#/diarias", listo: ".en-card",
      pasos: [
        ["cuenta", { es: "Cada día, una idea corta sobre la parashá de la semana. Se lee en un minuto.", en: "A short idea on the weekly parashah, every day. One minute to read.", he: "בכל יום רעיון קצר על פרשת השבוע. דקה אחת של קריאה." }, ".en-card"],
        ["celular", { es: "Con «Compartir» la mandás a tu familia o a un grupo.", en: "Use «Share» to send it to your family or a group.", he: "עם «שיתוף» שולחים למשפחה או לקבוצה." }, ".sx-acc"],
      ] },
    ensenanzas: {
      foto: "saluda", t: { es: "Enseñanzas", en: "Teachings", he: "דברי תורה" }, ruta: "#/ensenanzas", listo: ".ez-lista",
      pasos: [
        ["cuenta", { es: "Ideas cortas de la Torá, para leer en un minuto. No hace falta saber nada antes.", en: "Short Torah ideas, one minute each. No background needed.", he: "רעיונות קצרים מהתורה, דקה לכל אחד." }],
        ["escribe", { es: "¿Cómo estás hoy? Tocá lo que necesitás y te doy una para eso.", en: "How are you today? Tap what you need.", he: "מה צריך היום? נוגעים ומקבלים." }, ".ez-chips"],
        ["libros", { es: "O elegí un apartado. Adentro, deslizás para arriba y pasás a la siguiente.", en: "Or pick a section, and swipe up for the next one.", he: "או בוחרים מדור וגוללים לבאה." }, ".ez-lista"],
      ] },
    fiestas: {
      foto: "gracias", t: { es: "Fiestas", en: "Festivals", he: "חגים ומועדים" }, ruta: "#/fiestas", listo: ".ap-prox",
      pasos: [
        ["calendario", { es: "Acá ves qué fecha viene y cuántos días faltan.", en: "See which date is next and how many days are left.", he: "כאן רואים מה המועד הבא וכמה ימים נשארו." }, ".ap-prox"],
        ["kidush", { es: "Tocás una y te cuenta qué pasó, qué se hace y qué costumbres hay.", en: "Tap one to read what happened, what we do and its customs.", he: "נוגעים במועד וקוראים מה קרה, מה עושים ומהם המנהגים." }, ".lista"],
      ] },
    trivia: {
      foto: "piensa", t: { es: "Trivia", en: "Trivia", he: "טריוויה" }, ruta: "#/trivia", listo: ".ap-jugar",
      pasos: [
        ["piensa", { es: "Un juego de 10 preguntas de Torá. Lindo para jugar con los chicos o para ver cuánto sabés.", en: "A game of 10 Torah questions. Fun with the kids, or to test yourself.", he: "משחק של 10 שאלות בתורה. כיף לשחק עם הילדים." }, ".ap-jugar"],
        ["examen", { es: "También podés elegir un solo tema. Después de cada respuesta te explica por qué.", en: "You can also pick one topic. After each answer it explains why.", he: "אפשר גם לבחור נושא אחד. אחרי כל תשובה יש הסבר." }, ".ap-temas"],
      ] },
    fechas: {
      foto: "calendario", t: { es: "Tus fechas", en: "Your dates", he: "התאריכים שלכם" }, ruta: "#/fechas", listo: ".ap-hoy",
      pasos: [
        ["escribe", { es: "Anotá el cumpleaños hebreo de tu familia o un iortzait. Ponés la fecha común y la app la pasa a la hebrea.", en: "Save Hebrew birthdays or a yahrzeit. Enter the regular date and the app converts it.", he: "שמרו ימי הולדת עבריים או יארצייט. כותבים תאריך לועזי והאפליקציה ממירה." }],
        ["calendario", { es: "Después te dice qué día cae este año y cuánto falta. Las fechas quedan solo en tu teléfono.", en: "Then it tells you when it falls this year. Dates stay only on your phone.", he: "ואז רואים מתי זה חל השנה. התאריכים נשארים רק בטלפון שלכם." }],
      ] },
    tiempo: {
      t: { es: "Línea del tiempo", en: "Timeline", he: "ציר הזמן" }, ruta: "#/tiempo", listo: ".aptl",
      pasos: [
        ["reloj", { es: "Toda la historia en orden, desde la Creación hasta hoy. A la izquierda va el año hebreo.", en: "All of history in order, from Creation to today, with the Hebrew year.", he: "כל ההיסטוריה לפי הסדר, מבריאת העולם ועד היום." }],
        ["pulgar", { es: "Con estas etiquetas saltás de una época a otra, y con la flecha leés más.", en: "Jump between eras with these tags, and use the arrow to read more.", he: "עם התגיות קופצים בין תקופות, ועם החץ קוראים עוד." }, ".ms-cats"],
      ] },
    dedicar: {
      foto: "tzedaka", t: { es: "Dedicar el estudio", en: "Dedicate the study", he: "הקדשת הלימוד" }, ruta: "#/dedicaciones", listo: ".dd-pag",
      pasos: [
        ["tzedaka", { es: "El estudio de Jabruta se puede dedicar: leilui nishmat, por una refuá shlemá, para hatzlajá o en honor de alguien.", en: "Study on Jabruta can be dedicated: in memory of someone, for a recovery, for success or in someone's honor.", he: "אפשר להקדיש את הלימוד: לעילוי נשמה, לרפואה שלמה, להצלחה או לכבוד מישהו." }, ".dn-dd"],
        ["gracias", { es: "Con una donación, el nombre que elijas aparece acá y también mientras la gente estudia.", en: "With a donation, the name you choose appears here and while people study.", he: "עם תרומה, השם שתבחרו מופיע כאן וגם בזמן שאנשים לומדים." }, ".btn-donar"],
      ] },
    ajustes: {
      t: { es: "Letra y colores", en: "Font and colors", he: "גופן וצבעים" }, ruta: "#/", listo: "#b-ajustes",
      pasos: [
        ["arriba", { es: "Este botón abre los Ajustes. En «Lectura» agrandás la letra, cambiás el color de la hoja y elegís la tipografía.", en: "This button opens Settings. In «Reading» you change letter size, page color and font.", he: "הכפתור הזה פותח את ההגדרות. שם משנים גודל אות, צבע דף וגופן." }, "#b-ajustes"],
        ["celular", { es: "Ahí mismo podés poner la pantalla oscura para la noche, y guardar libros para leer sin internet.", en: "There you can also turn on the dark screen and save books for offline.", he: "שם גם מדליקים מסך כהה לערב ושומרים ספרים לקריאה בלי אינטרנט." }, "#b-ajustes"],
      ] },
  };
  const TUT_GRUPOS = [
    [{ es: "Lo principal", en: "The basics", he: "העיקר" }, ["inicio", "explorar", "biblioteca", "buscar", "estudio", "ajustes"]],
    [{ es: "Leer y rezar", en: "Reading and praying", he: "לקרוא ולהתפלל" }, ["lector", "comentarios", "escuchar", "descargar", "tefila", "jitas", "daf"]],
    [{ es: "Aprender más", en: "Learn more", he: "ללמוד עוד" }, ["smija", "hebreo", "historias", "tzadikim", "brajot", "ensenanzas", "diarias", "fiestas", "trivia", "fechas", "tiempo", "dedicar"]],
  ];
  const visto = (k) => !!(X().alm.get("tutVistos", {})[k]);
  const marcarVisto = (k) => { const v = X().alm.get("tutVistos", {}); v[k] = Date.now(); X().alm.set("tutVistos", v); };

  // Las fotos del rabino se tienen listas de antes (bajadas y decodificadas), y se usa siempre la misma imagen
  const RAB = new Map(), espera = (ms) => new Promise((r) => setTimeout(r, ms));
  function rabino(pose) {
    if (!RAB.has(pose)) {
      const im = new Image(320, 480); im.className = "tut-rabino"; im.alt = ""; im.decoding = "sync"; im.src = `assets/rab/${pose}.webp`;
      im.lista = im.decode().catch(() => { RAB.delete(pose); }); RAB.set(pose, im);
    }
    return RAB.get(pose);
  }
  function mostrar(k, desde) {
    const tut = TUT[k]; if (!tut) return;
    const { esc } = J();
    document.querySelectorAll(".tut-capa").forEach((x) => x.remove());
    let i = desde || 0;
    const capa = document.createElement("div");
    capa.className = "tut-capa"; capa.setAttribute("role", "dialog"); capa.setAttribute("aria-modal", "true");
    document.body.appendChild(capa); bloquear("tutorial", true);
    capa.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
    const T = { sig: { es: "Siguiente", en: "Next", he: "הבא" }, fin: { es: "¡Listo!", en: "Done!", he: "סיימנו!" }, saltar: { es: "Saltar", en: "Skip", he: "דלג" } };
    const cerrar = () => { marcarVisto(k); bloquear("tutorial", false); capa.classList.add("sale"); setTimeout(() => capa.remove(), 250); document.removeEventListener("keydown", tecla); };
    const tecla = (e) => { if (e.key === "Escape") cerrar(); };
    document.addEventListener("keydown", tecla);
    const pintarPaso = () => {
      const [pose, txt, sel] = tut.pasos[i], ult = i === tut.pasos.length - 1;
      const el = sel ? [...document.querySelectorAll(sel)].find((x) => { const r = x.getBoundingClientRect(); return r.width && r.height; }) : null;
      let foco = "";
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight - 190 && sel !== "#nav" && sel !== ".capas-flotante") { bloquear("tutorial", false); el.scrollIntoView({ block: r.height > innerHeight * 0.6 ? "start" : "center" }); if (r.height > innerHeight * 0.6) scrollBy(0, -(innerHeight * 0.45)); bloquear("tutorial", true); }
        const q = el.getBoundingClientRect(), m = 6;
        foco = `<div class="tut-foco" style="top:${q.top - m}px;left:${q.left - m}px;width:${q.width + m * 2}px;height:${q.height + m * 2}px"></div>`;
      }
      // El globo va abajo, salvo que lo iluminado esté abajo de todo
      const abajoEl = el && el.getBoundingClientRect().top > innerHeight * 0.55;
      capa.className = `tut-capa ${el ? "con-foco" : ""} ${abajoEl ? "globo-arriba" : ""}`;
      capa.innerHTML = `${foco || '<div class="tut-velo"></div>'}
        <div class="tut-caja">
          <div class="tut-globo">
            <small>${esc(L3(tut.t))} · ${i + 1}/${tut.pasos.length}</small>
            <p>${esc(L3(txt))}</p>
            <div class="tut-botones"><button class="tut-saltar">${esc(L3(T.saltar))}</button><button class="btn pri tut-sig">${esc(L3(ult ? T.fin : T.sig))}</button></div>
          </div>
        </div>`;
      capa.querySelector(".tut-caja").prepend(rabino(pose));
      capa.querySelector(".tut-saltar").onclick = cerrar;
      capa.querySelector(".tut-sig").onclick = async (e) => { if (ult) return cerrar(); e.currentTarget.disabled = true; await Promise.race([rabino(tut.pasos[i + 1][0]).lista, espera(1500)]); if (!capa.isConnected || capa.classList.contains("sale")) return; i++; pintarPaso(); };
      capa.querySelector(".tut-sig").focus({ preventScroll: true });
    };
    tut.pasos.forEach(([p]) => rabino(p));
    pintarPaso();
  }
  // Primera vez en cada pantalla: aparece solo (si no hay otra ventana abierta)
  function alEntrar(k) {
    if (!TUT[k] || visto(k) || X().alm.get("tutApagado", false) || window.vieneDeBaja) return;
    const foto = rabino(TUT[k].pasos[0][0]).lista, ruta = location.hash;
    setTimeout(async () => {
      await Promise.race([foto, espera(4000)]);
      if (location.hash !== ruta || visto(k)) return;
      if (document.querySelector(".tut-capa, #tef-modal, .hoja-fondo.abierta, .intro")) return;
      mostrar(k);
    }, k === "inicio" ? 1600 : 900);
  }
  function htmlAjustes() {
    const { esc } = J();
    const boton = (k) => { const v = TUT[k]; return `<button class="btn" data-tut="${k}"><img src="assets/rab/${v.foto || v.pasos[0][0]}.webp" alt="" width="320" height="480" loading="lazy">${esc(L3(v.t))}</button>`; };
    return TUT_GRUPOS.map(([t, ks]) => `<h3 class="tut-gr">${esc(L3(t))}</h3><div class="tut-lista">${ks.map(boton).join("")}</div>`).join("");
  }
  function atarAjustes() {
    document.querySelectorAll("[data-tut]").forEach((b) => (b.onclick = () => {
      const k = b.dataset.tut; J().cerrarHoja(); if (TUT[k].abre) return TUT[k].abre();
      // Cada tutorial lleva a su pantalla y arranca cuando la pantalla ya está dibujada
      const ultimo = (X().datos.hist || []).find((h) => h.obra && h.seccion && !/^sidur-|^jitas/.test(h.obra) && X().obraPorId(h.obra));
      const hr = new Date().getHours(), tef = hr >= 4 && hr < 12 ? "shajarit" : hr >= 12 && hr < 17 ? "minja" : "maariv";
      const ruta = { inicio: "#/", biblioteca: "#/biblioteca", buscar: "#/buscar", estudio: "#/mi-estudio",
        lector: ultimo && ultimo.obra && ultimo.seccion ? `#/leer/${ultimo.obra}/${ultimo.seccion}` : "#/leer/tanaj-01/1",
        tefila: `#/tefila/${tef}` }[k] || TUT[k].ruta;
      const listo = { inicio: ".saludo", biblioteca: ".vista", buscar: "input[type=search]", estudio: ".numeros", lector: "article.seif", tefila: "article.seif" }[k] || TUT[k].listo;
      const esperar = (n) => { if ((document.querySelector(listo) && !document.querySelector(".abre-libro")) || n > 40) mostrar(k); else setTimeout(() => esperar(n + 1), 150); };
      const aca = location.hash === ruta || (ruta === "#/" && (location.hash === "" || location.hash === "#/"));
      if (!aca) { if (k === "tefila") X().prefs.nusajElegido = X().prefs.nusajElegido || !!X().prefs.nusaj; location.hash = ruta; setTimeout(() => esperar(0), 500); }
      else setTimeout(() => esperar(0), 300);
    }));
  }

  // Cada pantalla, la primera vez que se entra
  const TUT_RUTA = { leer: "lector", tefila: "tefila", biblioteca: "biblioteca", buscar: "buscar", "mi-estudio": "estudio", explorar: "explorar", daf: "daf", smija: "smija" };
  function revisarRuta() {
    const r = location.hash.replace(/^#\/?/, "").split(/[/?]/)[0], k = TUT_RUTA[r];
    if (k && X()) setTimeout(() => { if (!document.querySelector(".tut-capa")) alEntrar(k); }, k === "lector" || k === "tefila" ? 1400 : 300);
  }
  addEventListener("hashchange", revisarRuta);
  addEventListener("load", () => setTimeout(revisarRuta, 800));
  window.Extras = { notaEs, imgHebreo: () => (J().x.prefs.idiomaApp === "he" ? "medallon-espanol" : "medallon-hebreo"), cargarMaasiot, btnCompartir, btnOir, acciones, bloquear,  lugar, elegirLugar, htmlHorarios, atarHorarios, htmlRacha, atarRacha, racha, htmlMedallas, pantalla, tutorial: mostrar, alEntrar, htmlAjustesTut: htmlAjustes, atarAjustesTut: atarAjustes, SECC };
})();
