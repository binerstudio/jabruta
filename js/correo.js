// Jabruta · «Torá en tu mail» (martes: estudio; viernes: la parashá): un cartel que aparece de vez en cuando (nunca mientras se lee) y un botón en Ajustes.
(function () {
  const J = () => window.Jabruta;
  const leer = (k, d) => { try { const v = localStorage.getItem("jabruta.correo." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const poner = (k, v) => { try { v == null ? localStorage.removeItem("jabruta.correo." + k) : localStorage.setItem("jabruta.correo." + k, JSON.stringify(v)); } catch (e) { /* sin guardado */ } };
  const idi = () => { const l = J() && J().x && J().x.prefs && J().x.prefs.idiomaApp; return l === "en" || l === "he" ? l : "es"; };
  const DIA = 864e5, CADA = 14 * DIA; // si lo cierran, no vuelve a salir hasta dentro de dos semanas
  const TX = {
    es: { tit: "Torá en tu mail", sub: "Dos por semana, para leer en pocos minutos: el martes una idea de estudio y el viernes la parashá, para llevar a la mesa de Shabat.", ph: "Tu mail", ok: "Quiero recibirlos",
      acepto: "Acepto recibir dos mails por semana de Jabruta (estudio y parashá), con novedades y publicidad. Me puedo dar de baja cuando quiera.", no: "No volver a mostrar",
      eMail: "Fijate el mail, parece que le falta algo.", eAcepto: "Marcá el casillero para que te podamos escribir.", eRed: "No se pudo guardar. Fijate la conexión y probá de nuevo.",
      listoT: "¡Listo!", listo: "Quedaste anotado con", cerrar: "Cerrar", fila: "Torá en tu mail", filaSub: "Martes, estudio. Viernes, parashá.", anot: "Estás anotado con", baja: "Darme de baja", bajaOk: "Listo, no te escribimos más.", bTit: "Darte de baja", bSub: "Poné el mail donde te llegan y no te escribimos más." },
    en: { tit: "Torah in your inbox", sub: "Two a week, a few minutes each: a study idea on Tuesday and the parashah on Friday, ready for the Shabbat table.", ph: "Your email", ok: "Sign me up",
      acepto: "I agree to receive two emails a week from Jabruta (study and parashah), including news and advertising. I can unsubscribe at any time.", no: "Don't show again",
      eMail: "Check the email address, something is missing.", eAcepto: "Tick the box so we can write to you.", eRed: "Couldn't save. Check your connection and try again.",
      listoT: "Done!", listo: "You're signed up with", cerrar: "Close", fila: "Torah in your inbox", filaSub: "Tuesday, study. Friday, parashah.", anot: "You're signed up with", baja: "Unsubscribe", bajaOk: "Done, we won't write to you anymore.", bTit: "Unsubscribe", bSub: "Enter the address where you get our emails and we'll stop writing." },
    he: { tit: "תורה למייל שלך", sub: "פעמיים בשבוע, כמה דקות קריאה: ביום שלישי רעיון ללימוד, וביום שישי פרשת השבוע לשולחן השבת.", ph: "המייל שלך", ok: "אני רוצה לקבל",
      acepto: "אני מסכים/ה לקבל מחברותא שני מיילים בשבוע (לימוד ופרשה), כולל עדכונים ופרסומות. אפשר להסיר את עצמי בכל עת.", no: "לא להציג שוב",
      eMail: "כדאי לבדוק את המייל, משהו חסר.", eAcepto: "סמנו את התיבה כדי שנוכל לכתוב לכם.", eRed: "השמירה לא הצליחה. בדקו את החיבור ונסו שוב.",
      listoT: "זהו!", listo: "נרשמת עם", cerrar: "סגירה", fila: "תורה למייל שלך", filaSub: "שלישי: לימוד. שישי: פרשה.", anot: "רשום עם", baja: "הסרה מהרשימה", bajaOk: "בוצע, לא נכתוב לך יותר.", bTit: "הסרה מהרשימה", bSub: "כתבו את המייל שבו אתם מקבלים מאיתנו, ולא נכתוב יותר." },
  };
  const IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M5.5 5h13A2.5 2.5 0 0 1 21 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5v-9A2.5 2.5 0 0 1 5.5 5z M3.5 7.5 12 13.5l8.5-6"/></svg>';
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16)));

  const zona = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch (e) { return null; } }; // para que llegue a la hora de su país

  function abrir(origen) {
    const T = TX[idi()], { esc, abrirHoja, cerrarHoja, sb } = J(), $h = document.getElementById("hoja");
    abrirHoja(`<form class="correo" novalidate><span class="aviso-tr-ic">${IC}</span><h2>${esc(T.tit)}</h2><p>${esc(T.sub)}</p>
      <input class="entrada" type="email" name="mail" dir="ltr" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" maxlength="200" placeholder="${esc(T.ph)}" aria-label="${esc(T.ph)}">
      <label class="correo-ok"><input type="checkbox" name="acepto"><span>${esc(T.acepto)}</span></label>
      <p class="correo-error" role="alert" hidden></p>
      <button class="btn pri" type="submit">${esc(T.ok)}</button>
      ${origen === "cartel" ? `<button class="correo-no" type="button">${esc(T.no)}</button>` : ""}</form>`, () => {
      const f = $h.querySelector(".correo"), er = f.querySelector(".correo-error"), b = f.querySelector("[type=submit]");
      const error = (x, c) => { er.textContent = x; er.hidden = false; if (c) c.focus(); };
      const no = f.querySelector(".correo-no"); if (no) no.onclick = () => { poner("no", true); cerrarHoja(); };
      f.onsubmit = async (e) => {
        e.preventDefault(); er.hidden = true;
        const mail = f.mail.value.trim(), clave = uuid();
        if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(mail)) return error(T.eMail, f.mail);
        if (!f.acepto.checked) return error(T.eAcepto, f.acepto);
        b.disabled = true;
        let r = null; try { const q = await sb.rpc("correo_alta", { p_email: mail, p_clave: clave, p_idioma: idi(), p_origen: origen, p_acepto: true, p_texto: T.acepto, p_zona: zona() }); if (!q.error) r = q.data; } catch (x) { /* sin red */ }
        b.disabled = false;
        if (r !== "ok") return error(r === "mail" ? T.eMail : T.eRed);
        poner("alta", { mail, clave });
        f.outerHTML = `<div class="correo"><span class="aviso-tr-ic">${IC}</span><h2>${esc(T.listoT)}</h2><p>${esc(T.listo)} <b dir="ltr">${esc(mail)}</b></p><button class="btn pri" type="button">${esc(T.cerrar)}</button></div>`;
        $h.querySelector(".correo .btn").onclick = cerrarHoja;
      };
    });
  }

  /* ---------- Baja desde el link que va al pie de cada mail (#/baja-mail) ---------- */
  function abrirBaja() {
    const T = TX[idi()], { esc, abrirHoja, cerrarHoja, sb } = J(), $h = document.getElementById("hoja"), a = leer("alta", null);
    abrirHoja(`<form class="correo" novalidate><span class="aviso-tr-ic">${IC}</span><h2>${esc(T.bTit)}</h2><p>${esc(T.bSub)}</p>
      <input class="entrada" type="email" name="mail" dir="ltr" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" maxlength="200" placeholder="${esc(T.ph)}" aria-label="${esc(T.ph)}" value="${esc(a ? a.mail : "")}">
      <p class="correo-error" role="alert" hidden></p><button class="btn pri" type="submit">${esc(T.baja)}</button></form>`, () => {
      const f = $h.querySelector(".correo"), er = f.querySelector(".correo-error"), b = f.querySelector("[type=submit]");
      f.onsubmit = async (e) => {
        e.preventDefault(); er.hidden = true; const mail = f.mail.value.trim();
        if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(mail)) { er.textContent = T.eMail; er.hidden = false; return; }
        b.disabled = true; let bien = false;
        try { bien = !(await sb.rpc("correo_baja_mail", { p_email: mail })).error; } catch (x) { /* sin red */ }
        b.disabled = false; if (!bien) { er.textContent = T.eRed; er.hidden = false; return; }
        poner("alta", null); poner("no", true);
        f.outerHTML = `<div class="correo"><span class="aviso-tr-ic">${IC}</span><h2>${esc(T.bajaOk)}</h2><button class="btn pri" type="button">${esc(T.cerrar)}</button></div>`;
        $h.querySelector(".correo .btn").onclick = cerrarHoja;
      };
    });
  }
  // Al terminar de cargar, la app vuelve a pintar el inicio y cierra las ventanas: si no la cerró la persona, se abre otra vez
  function sostener() {
    let toco = false; const h = document.getElementById("hoja"), marca = () => { toco = true; };
    addEventListener("pointerdown", marca, true); addEventListener("keydown", marca, true);
    const t = setInterval(() => { if (!toco && (h.hidden || h.classList.contains("fuera")) && location.hash === "#/") abrirBaja(); }, 300);
    setTimeout(() => { clearInterval(t); removeEventListener("pointerdown", marca, true); removeEventListener("keydown", marca, true); }, 15000);
  }
  function mirarBaja() {
    if (location.hash !== "#/baja-mail") return;
    window.vieneDeBaja = true; // que el tutorial no tape la baja
    const ir = (n) => { if (J() && J().abrirHoja && document.querySelector("#app > *")) { history.replaceState(null, "", "#/"); abrirBaja(); sostener(); } else if (n) setTimeout(() => ir(n - 1), 250); };
    setTimeout(() => ir(60), 400);
  }
  addEventListener("hashchange", mirarBaja); mirarBaja();

  /* ---------- Ajustes ---------- */
  function dentro() {
    const T = TX[idi()], a = leer("alta", null), { esc } = J();
    return `<span class="correo-ic">${IC}</span><span class="correo-txt"><b>${esc(T.fila)}</b><small>${a ? `${esc(T.anot)} <bdi>${esc(a.mail)}</bdi>` : esc(T.filaSub)}</small></span>${a ? `<button class="btn" type="button" data-correo-baja>${esc(T.baja)}</button>` : `<button class="btn" type="button" data-correo>${esc({ es: "Anotarme", en: "Sign up", he: "הרשמה" }[idi()])}</button>`}`;
  }
  document.addEventListener("click", async (e) => {
    if (e.target.closest("[data-correo]")) return abrir("ajustes");
    const b = e.target.closest("[data-correo-baja]"); if (!b) return;
    const a = leer("alta", null), T = TX[idi()]; b.disabled = true;
    let bien = false; try { bien = !(await J().sb.rpc("correo_baja", { p_clave: a.clave })).error; } catch (x) { /* sin red */ }
    b.disabled = false; if (!bien) return J().aviso(T.eRed);
    poner("alta", null); poner("no", true); J().aviso(T.bajaOk);
    const f = document.querySelector(".correo-fila"); if (f) f.innerHTML = dentro();
  });

  /* ---------- Cartel: apenas sale de un libro, ya desde el primer día ---------- */
  let antes = location.hash, visto = false, reloj = null;
  const leyendo = (h) => /^#\/(leer|tefila)/.test(h);
  const pendiente = () => !leer("no", false) && !leer("alta", null) && Date.now() - leer("cuando", 0) > CADA;
  const toca = () => !visto && navigator.onLine !== false && pendiente();
  const ocupado = () => {
    const h = document.getElementById("hoja"), x = J() && J().x;
    return document.hidden || (x && x.voz && x.voz.activa) || !!document.querySelector(".tut-capa, .intro, #tef-modal, .donar-banner, .abre-libro") || (h && !h.hidden && !h.classList.contains("fuera")) || /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || "");
  };
  addEventListener("hashchange", () => {
    const vengo = antes; antes = location.hash;
    if (leyendo(location.hash)) { clearInterval(reloj); return; }
    if (!leyendo(vengo)) return;
    try { if (!localStorage.getItem("jabruta.salioDeLibro")) localStorage.setItem("jabruta.salioDeLibro", Date.now()); } catch (e) { /* sin guardado */ }
    clearInterval(reloj); if (!toca()) return;
    // Si justo hay un tutorial u otra ventana, espera a que la cierren (hasta 3 minutos) en vez de perderse
    let libre = 0, n = 0;
    reloj = setInterval(() => {
      if (++n > 360 || !toca()) return clearInterval(reloj);
      libre = ocupado() || /^#\/(donar|cuenta|panel)/.test(location.hash) ? 0 : libre + 1;
      if (libre < 3) return;
      clearInterval(reloj); visto = true; poner("cuando", Date.now()); abrir("cartel");
    }, 500);
  });
  // Los carteles de donar van después: nunca antes que este ni pegados a él
  const dejaDonar = () => !pendiente() && Date.now() - leer("cuando", 0) > 20 * 6e4;
  window.Correo = { abrir, dejaDonar, htmlAjustes: () => `<div class="correo-fila">${dentro()}</div>` };
})();
