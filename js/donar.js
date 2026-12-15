// Jabruta · pantalla de donación (#/donar)
// Todo lo de acá es público a propósito: sólo sirve para RECIBIR. Nunca poner contraseñas ni el "Secret" de PayPal.
window.Donar = (() => {
  "use strict";
  const CONFIG = {
    nombre: "Jabruta",
    paypalClientId: "BAAuuX7IaKBylvB41EtiV-79ua4DUepmUqzJeSxllyRNC68zQdgH379A-qmK2FVAh5wMRjiHSuxDXm_3ts", // Client ID público (sólo sirve para recibir)
    usd: null,                     // { titular, banco, cuenta, routing, tipo }
    ars: null,                     // { titular, cvu, alias, banco }
    cripto: [{ moneda: "USDC", red: "Solana", dir: "12AZRe79UkZPZFst7JJz3DeRs9HMX9UceB46TEE4vdW3", min: 5 },
             { moneda: "USDC", red: "Polygon", dir: "0x1b1a468f297032b7affd0abc80fb6ed6aaf3f0a5", min: 5 },
             { moneda: "USDT", red: "Tron (TRC20)", dir: "TAg3S5xauEj5UCy8Pdf15qz5VxABk4JTXE", min: 25 }],
    wallbitTag: "",
  };
  const MONTOS = { ILS: [18, 36, 54, 100, 180, 360], USD: [5, 10, 18, 36, 54, 100], ARS: [10000, 18000, 36000, 54000, 100000, 180000] };
  const SIMB = { ILS: "₪", USD: "US$", ARS: "$" };
  const TX = {
    es: { tit: "Sostené Jabruta", sub: "Jabruta es gratis y sin publicidad, para que cualquiera pueda estudiar. Con tu donación sumamos libros, traducciones y audio.",
      mes: (n) => n === 1 ? "Este mes donó 1 persona" : `Este mes donaron ${n} personas`, mesCero: "Sé el primero en donar este mes", meta: (p) => `${p}% de la meta del mes`,
      una: "Una vez", mensual: "Todos los meses", socio: "Socio de Jabruta", socioSub: "Tu aporte se repite cada mes. Lo cancelás cuando quieras.", porMes: "/mes",
      monto: "Elegí un monto", otro: "Otro", dedicar: "Dedicar la donación", opcional: "opcional",
      dd: { nishmat: "Leilui nishmat", refua: "Refuá shlemá", hatzlaja: "Hatzlajá", honor: "En honor de" },
      ddPh: { nishmat: "Nombre (ej.: Moshe ben Sara)", refua: "Nombre (ej.: Rajel bat Lea)", hatzlaja: "Para quién", honor: "En honor de quién" },
      ddNota: "La dedicación aparece en el estudio diario de Jabruta.",
      como: "¿Cómo querés donar?", tarjeta: "Tarjeta", transf: "Transferencia", cripto: "Cripto",
      tarjetaSub: "Pago seguro procesado por PayPal. No necesitás cuenta.", mp: "Pagar con Mercado Pago", mpSub: "Tarjeta, débito, saldo de Mercado Pago o efectivo.", mpSubM: "Mercado Pago te cobra el monto cada mes. Lo cancelás cuando quieras desde tu cuenta de Mercado Pago.",
      email: "Tu email (lo pide Mercado Pago)", mpYendo: "Abriendo Mercado Pago…", minMP: "El mínimo es $1.000.", emailMal: "Revisá el email.",
      mpPend: "Tu pago quedó pendiente. Cuando se acredite, ¡gracias!", criptoNoM: "La donación mensual es con tarjeta o Mercado Pago.", mensualPronto: "La donación mensual con tarjeta se habilita muy pronto. Mientras tanto podés donar una vez o con Mercado Pago.",
      usd: "Desde EE.UU. (dólares · ACH)", ars: "Desde Argentina (pesos)", tag: "Desde Wallbit", titular: "Titular", banco: "Banco", cuenta: "Cuenta", routing: "Routing", tipo: "Tipo", cvu: "CVU", alias: "Alias",
      red: "Red", dir: "Dirección", aviso: "Mandá sólo {m} por la red {r}. Otra moneda o red se pierde.", minimo: "Mínimo {n} dólares.", copiar: "Copiar", copiado: "Copiado",
      sinDatos: "Pronto vas a poder donar por este medio.", gracias: "¡Gracias de corazón!", graciasSub: "Tu donación ayuda a que miles de personas sigan estudiando Torá.", graciasM: "Ya sos Socio de Jabruta. ¡Gracias por sostener el estudio todos los meses!",
      tuDed: (t, n) => `Tu donación, ${t} ${n}.`, volver: "Volver a estudiar", error: "No se pudo completar el pago. No se te cobró nada.", seguro: "Jabruta nunca te va a pedir contraseñas ni códigos." },
    en: { tit: "Support Jabruta", sub: "Jabruta is free and ad-free so anyone can learn. Your donation adds books, translations and audio.",
      mes: (n) => n === 1 ? "1 person donated this month" : `${n} people donated this month`, mesCero: "Be the first to donate this month", meta: (p) => `${p}% of this month's goal`,
      una: "One time", mensual: "Monthly", socio: "Jabruta Partner", socioSub: "Your gift repeats every month. Cancel anytime.", porMes: "/mo",
      monto: "Choose an amount", otro: "Other", dedicar: "Dedicate your gift", opcional: "optional",
      dd: { nishmat: "In memory of", refua: "For the healing of", hatzlaja: "For the success of", honor: "In honor of" },
      ddPh: { nishmat: "Name (e.g. Moshe ben Sarah)", refua: "Name (e.g. Rachel bat Leah)", hatzlaja: "Name", honor: "Name" },
      ddNota: "The dedication is shown in Jabruta's daily study.",
      como: "How would you like to give?", tarjeta: "Card", transf: "Bank transfer", cripto: "Crypto",
      tarjetaSub: "Secure payment processed by PayPal. No account needed.", mp: "Pay with Mercado Pago", mpSub: "Card, debit, Mercado Pago balance or cash.", mpSubM: "Mercado Pago charges the amount every month. Cancel anytime from your Mercado Pago account.",
      email: "Your email (required by Mercado Pago)", mpYendo: "Opening Mercado Pago…", minMP: "The minimum is ARS 1,000.", emailMal: "Check the email.",
      mpPend: "Your payment is pending. Thank you once it clears!", criptoNoM: "Monthly giving works with card or Mercado Pago.", mensualPronto: "Monthly card donations are coming very soon. Meanwhile you can give once or use Mercado Pago.",
      usd: "From the US (dollars · ACH)", ars: "From Argentina (pesos)", tag: "From Wallbit", titular: "Account holder", banco: "Bank", cuenta: "Account", routing: "Routing", tipo: "Type", cvu: "CVU", alias: "Alias",
      red: "Network", dir: "Address", aviso: "Send only {m} on the {r} network. Other coins or networks will be lost.", minimo: "Minimum {n} dollars.", copiar: "Copy", copiado: "Copied",
      sinDatos: "This option will be available soon.", gracias: "Thank you so much!", graciasSub: "Your donation helps thousands keep learning Torah.", graciasM: "You're now a Jabruta Partner. Thank you for sustaining Torah study every month!",
      tuDed: (t, n) => `Your gift, ${t.toLowerCase()} ${n}.`, volver: "Back to learning", error: "The payment could not be completed. You were not charged.", seguro: "Jabruta will never ask for passwords or codes." },
    he: { tit: "תמכו בחברותא", sub: "חברותא חינמית וללא פרסומות, כדי שכל אחד יוכל ללמוד. התרומה שלכם מוסיפה ספרים, תרגומים ושמע.",
      mes: (n) => `החודש תרמו ${n} אנשים`, mesCero: "היו הראשונים לתרום החודש", meta: (p) => `${p}% מהיעד החודשי`,
      una: "חד פעמי", mensual: "כל חודש", socio: "שותף בחברותא", socioSub: "התרומה מתחדשת כל חודש. אפשר לבטל בכל עת.", porMes: "/חודש",
      monto: "בחרו סכום", otro: "אחר", dedicar: "הקדשת התרומה", opcional: "לא חובה",
      dd: { nishmat: "לעילוי נשמת", refua: "לרפואת", hatzlaja: "להצלחת", honor: "לכבוד" },
      ddPh: { nishmat: "שם (למשל: משה בן שרה)", refua: "שם (למשל: רחל בת לאה)", hatzlaja: "שם", honor: "שם" },
      ddNota: "ההקדשה מופיעה בלימוד היומי של חברותא.",
      como: "איך תרצו לתרום?", tarjeta: "כרטיס אשראי", transf: "העברה בנקאית", cripto: "קריפטו",
      tarjetaSub: "תשלום מאובטח באמצעות PayPal. אין צורך בחשבון.", mp: "תשלום ב-Mercado Pago", mpSub: "כרטיס, יתרה ב-Mercado Pago או מזומן.", mpSubM: "Mercado Pago יחייב כל חודש. אפשר לבטל בכל עת.",
      email: "אימייל (נדרש ע״י Mercado Pago)", mpYendo: "פותח את Mercado Pago…", minMP: "המינימום הוא 1,000 פסו.", emailMal: "בדקו את האימייל.",
      mpPend: "התשלום ממתין. תודה!", criptoNoM: "תרומה חודשית אפשרית בכרטיס או ב-Mercado Pago.", mensualPronto: "תרומה חודשית בכרטיס תופעל בקרוב.",
      usd: "מארה״ב (דולר · ACH)", ars: "מארגנטינה (פסו)", tag: "מ-Wallbit", titular: "בעל החשבון", banco: "בנק", cuenta: "חשבון", routing: "Routing", tipo: "סוג", cvu: "CVU", alias: "Alias",
      red: "רשת", dir: "כתובת", aviso: "שלחו רק {m} ברשת {r}. מטבע או רשת אחרים יאבדו.", minimo: "מינימום {n} דולר.", copiar: "העתקה", copiado: "הועתק",
      sinDatos: "אפשרות זו תהיה זמינה בקרוב.", gracias: "תודה מכל הלב!", graciasSub: "התרומה שלכם עוזרת לאלפים להמשיך ללמוד תורה.", graciasM: "אתם שותפים בחברותא. תודה שאתם מחזיקים את הלימוד כל חודש!",
      tuDed: (t, n) => `התרומה שלכם, ${t} ${n}.`, volver: "חזרה ללימוד", error: "לא ניתן היה להשלים את התשלום. לא חויבתם.", seguro: "חברותא לעולם לא תבקש סיסמאות או קודים." },
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lang = () => (["es", "en", "he"].includes(document.documentElement.lang) ? document.documentElement.lang : "es");
  const corazon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/></svg>';
  const copiarIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>';
  const est = { moneda: "ILS", monto: 36, metodo: "tarjeta", mensual: false, ddTipo: "", ddNombre: "", email: "" };
  try { Object.assign(est, JSON.parse(localStorage.getItem("jabruta.donar") || "{}")); } catch (e) {}
  if (!MONTOS[est.moneda]) est.moneda = "ILS";
  if (!MONTOS[est.moneda].includes(+est.monto)) est.monto = MONTOS[est.moneda][est.moneda === "ARS" ? 0 : 1];
  const guardar = () => { try { localStorage.setItem("jabruta.donar", JSON.stringify({ moneda: est.moneda, metodo: est.metodo, mensual: est.mensual, email: est.email })); } catch (e) {} };
  const sb = () => window.Jabruta && window.Jabruta.sb;
  const avisar = (m) => (window.Jabruta && window.Jabruta.aviso ? window.Jabruta.aviso(m) : alert(m));
  const llamar = async (body) => {
    const r = await sb().functions.invoke("donar", { body });
    if (r.error) { let d = null; try { d = await r.error.context.json(); } catch (e) {} throw new Error((d && d.error) || "error"); }
    return r.data;
  };
  const ded = () => (est.ddTipo && est.ddNombre.trim() ? { dedic_tipo: est.ddTipo, dedic_nombre: est.ddNombre.trim().slice(0, 80) } : {});
  const metodos = () => ["tarjeta", !est.mensual && (CONFIG.usd || CONFIG.ars || CONFIG.wallbitTag) && "transf", !est.mensual && CONFIG.cripto.length && "cripto"].filter(Boolean);
  const fmt = (v) => Number(v).toLocaleString(est.moneda === "ARS" ? "es-AR" : "en-US");

  /* ---------- Contador del mes (también lo usa Inicio) ---------- */
  let mesCache = null;
  async function datosMes() {
    if (mesCache && Date.now() - mesCache.t < 60000) return mesCache.d;
    try { const { data } = await sb().rpc("donaciones_mes"); mesCache = { t: Date.now(), d: data }; return data; } catch (e) { return null; }
  }
  function htmlContador(d, chico) {
    const t = TX[lang()]; if (!d) return "";
    const p = Math.min(100, Math.round((d.personas / Math.max(1, d.meta)) * 100));
    return `<div class="dn-cont ${chico ? "chico" : ""}"><div class="dn-pushke" style="--p:${p}"><img src="assets/ui/pushke.webp" alt="" width="420" height="412"><i></i></div>
      <div class="dn-cont-txt"><b>${esc(d.personas ? t.mes(d.personas) : t.mesCero)}</b><div class="dn-cont-barra"><i style="width:${Math.max(p, 3)}%"></i></div><small>${esc(t.meta(p))}</small></div></div>`;
  }
  async function pintarContador(el, chico) { const d = await datosMes(); if (el && d) el.innerHTML = htmlContador(d, chico); }

  let raiz = null;
  function render(el) {
    raiz = el;
    const T = TX[lang()];
    // Vuelta desde Mercado Pago
    let vuelta = null; try { vuelta = JSON.parse(sessionStorage.getItem("jabruta.mpvuelta") || "null"); sessionStorage.removeItem("jabruta.mpvuelta"); } catch (e) {}
    if (vuelta) {
      if (vuelta.mp === "ok") { gracias(!!vuelta.mensual); llamar({ accion: "mp_confirmar", payment_id: vuelta.payment_id, preapproval_id: vuelta.preapproval_id }).catch(() => {}); return; }
      setTimeout(() => avisar(vuelta.mp === "pendiente" ? T.mpPend : T.error), 300);
    }
    if (!metodos().includes(est.metodo)) est.metodo = metodos()[0];
    const montos = MONTOS[est.moneda], esOtro = !montos.includes(+est.monto);
    el.innerHTML = `
      <section class="dn-hero2"><div class="dn-hero2-txt"><h1>${esc(T.tit)}</h1><p>${esc(T.sub)}</p></div></section>
      <div id="dn-contador"></div>
      <section class="dn-caja">
        <div class="dn-frec" role="radiogroup"><button role="radio" data-frec="0" aria-checked="${!est.mensual}">${esc(T.una)}</button><button role="radio" data-frec="1" aria-checked="${est.mensual}">${esc(T.mensual)}</button></div>
        ${est.mensual ? `<div class="dn-socio"><img src="assets/ui/dd-socio.webp" alt="" width="300" height="300"><div><b>${esc(T.socio)}</b><small>${esc(T.socioSub)}</small></div></div>` : ""}
        <div class="dn-fila-tit"><h2>${esc(T.monto)}</h2>
          <div class="dn-monedas" role="radiogroup">${Object.keys(MONTOS).map((m) => `<button role="radio" data-mon="${m}" aria-checked="${m === est.moneda}">${m === "ARS" ? "$ ARS" : SIMB[m] + " " + m}</button>`).join("")}</div></div>
        <div class="dn-montos">${montos.map((v) => `<button data-monto="${v}" aria-pressed="${v === +est.monto}"><b>${SIMB[est.moneda]}${fmt(v)}</b>${est.mensual ? `<small>${esc(T.porMes)}</small>` : ""}</button>`).join("")}
          <label class="dn-otro ${esOtro ? "activo" : ""}"><span>${SIMB[est.moneda]}</span><input type="number" inputmode="decimal" min="1" step="1" placeholder="${esc(T.otro)}" value="${esOtro ? esc(est.monto) : ""}"></label>
        </div>
      </section>
      <section class="dn-caja">
        <h2>${esc(T.dedicar)} <small class="dn-opc">${esc(T.opcional)}</small></h2>
        <div class="dn-dd">${Object.keys(T.dd).map((k) => `<button data-dd="${k}" aria-pressed="${est.ddTipo === k}"><img src="assets/ui/dd-${k}.webp" alt="" width="300" height="300"><span>${esc(T.dd[k])}</span></button>`).join("")}</div>
        <div class="dn-dd-campo" ${est.ddTipo ? "" : "hidden"}><input id="dn-dd-nom" maxlength="80" autocomplete="off" placeholder="${esc(T.ddPh[est.ddTipo] || "")}" value="${esc(est.ddNombre)}"><small>${esc(T.ddNota)}</small></div>
      </section>
      <section class="dn-caja">
        <h2>${esc(T.como)}</h2>
        <div class="dn-metodos" role="tablist" style="grid-template-columns:repeat(${metodos().length},1fr)">${[["tarjeta", est.moneda === "ARS" ? "Mercado Pago" : T.tarjeta], ["transf", T.transf], ["cripto", T.cripto]].filter(([k]) => metodos().includes(k)).map(([k, n]) => `<button role="tab" data-met="${k}" aria-selected="${k === est.metodo}">${esc(n)}</button>`).join("")}</div>
        <div class="dn-panel" id="dn-panel"></div>
      </section>
      <p class="dn-seguro">🔒 ${esc(T.seguro)}</p>`;
    pintarContador(el.querySelector("#dn-contador"));
    el.querySelectorAll("[data-frec]").forEach((b) => (b.onclick = () => { est.mensual = b.dataset.frec === "1"; guardar(); render(el); }));
    el.querySelectorAll("[data-mon]").forEach((b) => (b.onclick = () => { est.moneda = b.dataset.mon; est.monto = MONTOS[est.moneda][est.moneda === "ARS" ? 0 : 1]; guardar(); render(el); }));
    el.querySelectorAll("[data-monto]").forEach((b) => (b.onclick = () => {
      est.monto = +b.dataset.monto; avisarMonto();
      el.querySelectorAll("[data-monto]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      const o = el.querySelector(".dn-otro"); o.classList.remove("activo"); o.querySelector("input").value = "";
    }));
    const inp = el.querySelector(".dn-otro input");
    inp.oninput = () => {
      const v = parseFloat(inp.value);
      el.querySelector(".dn-otro").classList.toggle("activo", v > 0);
      if (v > 0) { est.monto = Math.round(v * 100) / 100; avisarMonto(); el.querySelectorAll("[data-monto]").forEach((x) => x.setAttribute("aria-pressed", "false")); }
    };
    el.querySelectorAll("[data-dd]").forEach((b) => (b.onclick = () => {
      est.ddTipo = est.ddTipo === b.dataset.dd ? "" : b.dataset.dd;
      el.querySelectorAll("[data-dd]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.dd === est.ddTipo));
      const c = el.querySelector(".dn-dd-campo"); c.hidden = !est.ddTipo;
      const n = el.querySelector("#dn-dd-nom"); n.placeholder = T.ddPh[est.ddTipo] || ""; if (est.ddTipo) n.focus({ preventScroll: true });
      avisarMonto();
    }));
    el.querySelector("#dn-dd-nom").oninput = (e) => { est.ddNombre = e.target.value; avisarMonto(); };
    el.querySelectorAll("[data-met]").forEach((b) => (b.onclick = () => {
      est.metodo = b.dataset.met; guardar();
      el.querySelectorAll("[data-met]").forEach((x) => x.setAttribute("aria-selected", x === b));
      panel();
    }));
    panel();
  }

  function filaDato(etq, valor, mono) {
    const T = TX[lang()];
    return `<div class="dn-dato"><small>${esc(etq)}</small><span class="${mono ? "mono" : ""}">${esc(valor)}</span><button class="dn-copiar" data-copia="${esc(valor)}" aria-label="${esc(T.copiar)} ${esc(etq)}">${copiarIc}<i>${esc(T.copiar)}</i></button></div>`;
  }
  function panel() {
    const T = TX[lang()], p = raiz.querySelector("#dn-panel");
    if (est.metodo === "tarjeta" && est.moneda === "ARS") {
      p.innerHTML = `<p class="dn-nota">${esc(est.mensual ? T.mpSubM : T.mpSub)}</p>
        ${est.mensual ? `<input class="dn-email" id="dn-email" type="email" inputmode="email" autocomplete="email" placeholder="${esc(T.email)}" value="${esc(est.email)}">` : ""}
        <button class="dn-mp" id="dn-mp"><span class="dn-mp-logo">mp</span><span>${esc(T.mp)}</span></button>`;
      const em = p.querySelector("#dn-email"); if (em) em.oninput = () => { est.email = em.value.trim(); guardar(); };
      p.querySelector("#dn-mp").onclick = async (e) => {
        const b = e.currentTarget, monto = +est.monto;
        if (!(monto >= 1000)) { avisar(T.minMP); return; }
        if (est.mensual && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(est.email)) { avisar(T.emailMal); em && em.focus(); return; }
        b.disabled = true; b.lastChild.textContent = T.mpYendo;
        try {
          const d = await llamar(Object.assign({ accion: "mp_crear", monto, mensual: est.mensual, email: est.email }, ded()));
          if (!d || !d.url) throw 0;
          location.href = d.url;
        } catch (er) { avisar(er && er.message === "email" ? T.emailMal : T.error); b.disabled = false; b.lastChild.textContent = T.mp; }
      };
      return;
    }
    if (est.metodo === "tarjeta") {
      if (!CONFIG.paypalClientId) { p.innerHTML = `<div class="dn-vacio">${esc(T.sinDatos)}</div>`; return; }
      p.innerHTML = `<p class="dn-nota">${esc(T.tarjetaSub)}</p><div id="dn-paypal" class="dn-paypal"><div class="dn-cargando"></div></div>`;
      montarPayPal();
    } else if (est.metodo === "transf") {
      const bloques = [];
      if (CONFIG.usd) bloques.push(`<div class="dn-bloque"><h3>${esc(T.usd)}</h3>${filaDato(T.titular, CONFIG.usd.titular)}${CONFIG.usd.banco ? filaDato(T.banco, CONFIG.usd.banco) : ""}${filaDato(T.cuenta, CONFIG.usd.cuenta, true)}${filaDato(T.routing, CONFIG.usd.routing, true)}</div>`);
      if (CONFIG.ars) bloques.push(`<div class="dn-bloque"><h3>${esc(T.ars)}</h3>${filaDato(T.titular, CONFIG.ars.titular)}${CONFIG.ars.alias ? filaDato(T.alias, CONFIG.ars.alias, true) : ""}${filaDato(T.cvu, CONFIG.ars.cvu, true)}</div>`);
      if (CONFIG.wallbitTag) bloques.push(`<div class="dn-bloque"><h3>${esc(T.tag)}</h3>${filaDato("$Tag", CONFIG.wallbitTag, true)}</div>`);
      p.innerHTML = bloques.join("") || `<div class="dn-vacio">${esc(T.sinDatos)}</div>`;
    } else {
      p.innerHTML = CONFIG.cripto.map((c, i) => `<div class="dn-bloque dn-cripto"><h3>${esc(c.moneda)} · ${esc(c.red)}</h3>
          <div class="dn-qr" data-qr="${i}"></div>${filaDato(T.dir, c.dir, true)}<p class="dn-aviso">⚠️ ${esc(T.aviso.replace("{m}", c.moneda).replace("{r}", c.red))}${c.min ? " " + esc(T.minimo.replace("{n}", c.min)) : ""}</p></div>`).join("");
      qrs();
    }
    p.querySelectorAll("[data-copia]").forEach((b) => (b.onclick = async () => {
      try { await navigator.clipboard.writeText(b.dataset.copia); } catch (e) {
        const ta = document.createElement("textarea"); ta.value = b.dataset.copia; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
      }
      b.classList.add("ok"); b.querySelector("i").textContent = T.copiado;
      setTimeout(() => { b.classList.remove("ok"); b.querySelector("i").textContent = T.copiar; }, 1600);
    }));
  }

  // ---------- Códigos QR ----------
  let qrLib = null;
  function qrs() {
    qrLib = qrLib || new Promise((ok, mal) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js"; s.onload = ok; s.onerror = mal; document.head.appendChild(s); });
    qrLib.then(() => raiz.querySelectorAll("[data-qr]").forEach((d) => {
      const q = window.qrcode(0, "M"); q.addData(CONFIG.cripto[+d.dataset.qr].dir); q.make();
      d.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    })).catch(() => raiz.querySelectorAll("[data-qr]").forEach((d) => d.remove()));
  }

  // ---------- PayPal en un marco propio (se recarga al cambiar de moneda o de frecuencia) ----------
  let oyendo = false;
  const estadoPP = () => ({ monto: String(est.monto), custom: ded().dedic_tipo ? ded().dedic_tipo + "|" + ded().dedic_nombre : "" });
  function montarPayPal() {
    const caja = raiz && raiz.querySelector("#dn-paypal"); if (!caja) return;
    const loc = { es: "es_ES", en: "en_US", he: "he_IL" }[lang()];
    caja.innerHTML = `<iframe id="dn-pp" title="PayPal" src="pp.html?c=${est.moneda}&l=${loc}&s=${est.mensual ? 1 : 0}&id=${encodeURIComponent(CONFIG.paypalClientId)}" style="width:100%;height:120px;border:0;display:block;background:transparent" allow="payment"></iframe>`;
    if (oyendo) return; oyendo = true;
    addEventListener("message", async (e) => {
      if (e.origin !== location.origin || !e.data || !e.data.jabrutaPP) return;
      const f = document.getElementById("dn-pp"), d = e.data, T = TX[lang()];
      const resp = (n, x) => f && f.contentWindow.postMessage(Object.assign({ resp: n }, x), location.origin);
      if (d.alto && f) f.style.height = Math.max(60, d.alto + 4) + "px";
      if (d.listo) avisarMonto();
      if (d.pide === "plan") {
        try { const r = await llamar(Object.assign({ accion: "pp_plan", monto: +est.monto, moneda: est.moneda }, ded())); resp(d.n, { plan: r.plan, custom: r.custom }); }
        catch (er) { resp(d.n, { error: 1 }); avisar(er.message === "falta_clave" ? T.mensualPronto : T.error); }
      }
      if (d.ok) {
        gracias(!!d.subscription_id);
        llamar({ accion: "pp_confirmar", order_id: d.order_id, subscription_id: d.subscription_id }).then(() => { mesCache = null; }).catch(() => {});
      }
      if (d.error) avisar(T.error);
    });
  }
  function avisarMonto() { const f = document.getElementById("dn-pp"); if (f && f.contentWindow) f.contentWindow.postMessage(estadoPP(), location.origin); }

  function gracias(mensual) {
    const T = TX[lang()], d = ded();
    raiz.innerHTML = `<section class="dn-gracias"><img src="assets/ui/donar-gracias.webp" alt="" width="515" height="520"><h1>${esc(T.gracias)}</h1>
      ${d.dedic_tipo ? `<p class="dn-g-ded"><img src="assets/ui/dd-${d.dedic_tipo}.webp" alt="" width="300" height="300">${esc(T.tuDed(T.dd[d.dedic_tipo], d.dedic_nombre))}</p>` : ""}
      <p>${esc(mensual ? T.graciasM : T.graciasSub)}</p><a class="btn pri" href="#/">${esc(T.volver)}</a></section>`;
    est.ddTipo = ""; est.ddNombre = ""; mesCache = null;
    // Quien donó deja de ver los avisos para donar
    try { const ant = JSON.parse(localStorage.getItem("jabruta.donante") || "null") || {}; localStorage.setItem("jabruta.donante", JSON.stringify({ t: Date.now(), mensual: !!(mensual || ant.mensual) })); } catch (e) {}
    if (window.UI) window.UI.sonar("hoja", 0);
    if (navigator.vibrate) navigator.vibrate([20, 60, 30]);
  }

  // Dedicación de hoy (para el estudio diario)
  async function dedicacionHoy() { try { const { data } = await sb().rpc("dedicacion_hoy"); return data && data.tipo ? data : null; } catch (e) { return null; } }
  const textoDedicacion = (d) => { const T = TX[lang()]; return d ? (T.dd[d.tipo] || "") + " " + d.nombre : ""; };

  return { render, CONFIG, pintarContador, dedicacionHoy, textoDedicacion };
})();
