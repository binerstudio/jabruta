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
    if (window.Red.sin()) { window.Red.cartel("donar"); throw new Error("sin_red"); }
    const r = await sb().functions.invoke("donar", { body });
    if (r.error) { let d = null; try { d = await r.error.context.json(); } catch (e) { window.Red.fallo("donar"); } throw new Error((d && d.error) || "error"); }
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
    // La meta es en dólares (todas las monedas se pasan a USD con la cotización del día)
    const p = d.pct != null ? Math.min(100, Math.round(+d.pct)) : d.meta_usd ? Math.min(100, Math.round((+d.usd / Math.max(1, +d.meta_usd)) * 100)) : 0;
    const L = { es: [`Vamos por el ${p}% del objetivo del mes`, "Ayudanos a llegar al 100%"], en: [`We're at ${p}% of this month's goal`, "Help us reach 100%"], he: [`הגענו ל־${p}% מיעד החודש`, "עזרו לנו להגיע ל־100%"] }[lang()] || [];
    return `<div class="dn-cont ${chico ? "chico" : ""}"><div class="dn-pushke" style="--p:${p}"><img src="assets/ui/pushke.webp" alt="" width="420" height="412"><i></i></div>
      <div class="dn-cont-txt"><b>${esc(p > 0 ? L[0] : t.mesCero)}</b><div class="dn-cont-barra"><i style="width:${Math.max(p, 3)}%"></i></div><small>${esc(L[1])}</small></div></div>`;
  }
  async function pintarContador(el, chico) { const d = await datosMes(); if (el && d) el.innerHTML = htmlContador(d, chico); }

  let raiz = null;
  function render(el) {
    est.ddTipo = ""; est.ddNombre = ""; // las dedicaciones ahora se compran aparte (#/dedicar)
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
        <div class="dn-dd">${Object.keys(T.dd).map((k) => `<a href="#/dedicar?t=${k}"><img src="assets/ui/dd-${k}.webp" alt="" width="300" height="300"><span>${esc(T.dd[k])}</span></a>`).join("")}</div>
      </section>
      <section class="dn-caja">
        <h2>${esc(T.como)}</h2>
        <div class="dn-metodos" role="tablist" ${metodos().length < 2 ? "hidden" : ""} style="grid-template-columns:repeat(${metodos().length},1fr)">${[["tarjeta", est.moneda === "ARS" ? "Mercado Pago" : T.tarjeta], ["transf", T.transf], ["cripto", T.cripto]].filter(([k]) => metodos().includes(k)).map(([k, n]) => `<button role="tab" data-met="${k}" aria-selected="${k === est.metodo}">${esc(n)}</button>`).join("")}</div>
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
      const c = el.querySelector(".dn-dd-campo"); if (c) c.hidden = !est.ddTipo;
      const n = el.querySelector("#dn-dd-nom"); if (n) { n.placeholder = T.ddPh[est.ddTipo] || ""; if (est.ddTipo) n.focus({ preventScroll: true }); }
      avisarMonto();
    }));
    const ddNom = el.querySelector("#dn-dd-nom"); if (ddNom) ddNom.oninput = (e) => { est.ddNombre = e.target.value; avisarMonto(); };
    el.querySelectorAll("[data-met]").forEach((b) => (b.onclick = () => {
      est.metodo = b.dataset.met; guardar();
      el.querySelectorAll("[data-met]").forEach((x) => x.setAttribute("aria-selected", x === b));
      panel();
    }));
    panel();
  }

  // Logo de Mercado Pago (Simple Icons, CC0; la marca es de MercadoLibre) y un candado
  const MP_LOGO = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M11.115 16.479a.93.927 0 0 1-.939-.886c-.002-.042-.006-.155-.103-.155-.04 0-.074.023-.113.059-.112.103-.254.206-.46.206a.816.814 0 0 1-.305-.066c-.535-.214-.542-.578-.521-.725.006-.038.007-.08-.02-.11l-.032-.03h-.034c-.027 0-.055.012-.093.039a.788.786 0 0 1-.454.16.7.699 0 0 1-.253-.05c-.708-.27-.65-.928-.617-1.126.005-.041-.005-.072-.03-.092l-.05-.04-.047.043a.728.726 0 0 1-.505.203.73.728 0 0 1-.732-.725c0-.4.328-.722.732-.722.364 0 .675.27.721.63l.026.195.11-.165c.01-.018.307-.46.852-.46.102 0 .21.016.316.05.434.13.508.52.519.68.008.094.075.1.09.1.037 0 .064-.024.083-.045a.746.744 0 0 1 .54-.225c.128 0 .263.03.402.09.69.293.379 1.158.374 1.167-.058.144-.061.207-.005.244l.027.013h.02c.03 0 .07-.014.134-.035.093-.032.235-.08.367-.08a.944.942 0 0 1 .94.93.936.934 0 0 1-.94.928zm7.302-4.171c-1.138-.98-3.768-3.24-4.481-3.77-.406-.302-.685-.462-.928-.533a1.559 1.554 0 0 0-.456-.07c-.182 0-.376.032-.58.095-.46.145-.918.505-1.362.854l-.023.018c-.414.324-.84.66-1.164.73a1.986 1.98 0 0 1-.43.049c-.362 0-.687-.104-.81-.258-.02-.025-.007-.066.04-.125l.008-.008 1-1.067c.783-.774 1.525-1.506 3.23-1.545h.085c1.062 0 2.12.469 2.24.524a7.03 7.03 0 0 0 3.056.724c1.076 0 2.188-.263 3.354-.795a9.135 9.11 0 0 0-.405-.317c-1.025.44-2.003.66-2.946.66-.962 0-1.925-.229-2.858-.68-.05-.022-1.22-.567-2.44-.57-.032 0-.065 0-.096.002-1.434.033-2.24.536-2.782.976-.528.013-.982.138-1.388.25-.361.1-.673.186-.979.185-.125 0-.35-.01-.37-.012-.35-.01-2.115-.437-3.518-.962-.143.1-.28.203-.415.31 1.466.593 3.25 1.053 3.812 1.089.157.01.323.027.491.027.372 0 .744-.103 1.104-.203.213-.059.446-.123.692-.17l-.196.194-1.017 1.087c-.08.08-.254.294-.14.557a.705.703 0 0 0 .268.292c.243.162.677.27 1.08.271.152 0 .297-.015.43-.044.427-.095.874-.448 1.349-.82.377-.296.913-.672 1.323-.782a1.494 1.49 0 0 1 .37-.05.611.61 0 0 1 .095.005c.27.034.533.125 1.003.472.835.62 4.531 3.815 4.566 3.846.002.002.238.203.22.537-.007.186-.11.352-.294.466a.902.9 0 0 1-.484.15.804.802 0 0 1-.428-.124c-.014-.01-1.28-1.157-1.746-1.543-.074-.06-.146-.115-.22-.115a.122.122 0 0 0-.096.045c-.073.09.01.212.105.294l1.48 1.47c.002 0 .184.17.204.395.012.244-.106.447-.35.606a.957.955 0 0 1-.526.171.766.764 0 0 1-.42-.127l-.214-.206a21.035 20.978 0 0 0-1.08-1.009c-.072-.058-.148-.112-.221-.112a.127.127 0 0 0-.094.038c-.033.037-.056.103.028.212a.698.696 0 0 0 .075.083l1.078 1.198c.01.01.222.26.024.511l-.038.048a1.18 1.178 0 0 1-.1.096c-.184.15-.43.164-.527.164a.8.798 0 0 1-.147-.012c-.106-.018-.178-.048-.212-.089l-.013-.013c-.06-.06-.602-.609-1.054-.98-.059-.05-.133-.11-.21-.11a.128.128 0 0 0-.096.042c-.09.096.044.24.1.293l.92 1.003a.204.204 0 0 1-.033.062c-.033.044-.144.155-.479.196a.91.907 0 0 1-.122.007c-.345 0-.712-.164-.902-.264a1.343 1.34 0 0 0 .13-.576 1.368 1.365 0 0 0-1.42-1.357c.024-.342-.025-.99-.697-1.274a1.455 1.452 0 0 0-.575-.125c-.146 0-.287.025-.42.075a1.153 1.15 0 0 0-.671-.564 1.52 1.515 0 0 0-.494-.085c-.28 0-.537.08-.767.242a1.168 1.165 0 0 0-.903-.43 1.173 1.17 0 0 0-.82.335c-.287-.217-1.425-.93-4.467-1.613a17.39 17.344 0 0 1-.692-.189 4.822 4.82 0 0 0-.077.494l.67.157c3.108.682 4.136 1.391 4.309 1.525a1.145 1.142 0 0 0-.09.442 1.16 1.158 0 0 0 1.378 1.132c.096.467.406.821.879 1.003a1.165 1.162 0 0 0 .415.08c.09 0 .179-.012.266-.034.086.22.282.493.722.668a1.233 1.23 0 0 0 .457.094c.122 0 .241-.022.355-.063a1.373 1.37 0 0 0 1.269.841c.37.002.726-.147.985-.41.221.121.688.341 1.163.341.06 0 .118-.002.175-.01.47-.059.689-.24.789-.382a.571.57 0 0 0 .048-.078c.11.032.234.058.373.058.255 0 .501-.086.75-.265.244-.174.418-.424.444-.637v-.01c.083.017.167.026.251.026.265 0 .527-.082.773-.242.48-.31.562-.715.554-.98a1.28 1.279 0 0 0 .978-.194 1.04 1.04 0 0 0 .502-.808 1.088 1.085 0 0 0-.16-.653c.804-.342 2.636-1.003 4.795-1.483a4.734 4.721 0 0 0-.067-.492 27.742 27.667 0 0 0-5.049 1.62zm5.123-.763c0 4.027-5.166 7.293-11.537 7.293-6.372 0-11.538-3.266-11.538-7.293 0-4.028 5.165-7.293 11.539-7.293 6.371 0 11.537 3.265 11.537 7.293zm.46.004c0-4.272-5.374-7.755-12-7.755S.002 7.277.002 11.55L0 12.004c0 4.533 4.695 8.203 11.999 8.203 7.347 0 12-3.67 12-8.204z"/></svg>`;
  const CANDADO = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z"/></svg>`;
  function filaDato(etq, valor, mono) {
    const T = TX[lang()];
    return `<div class="dn-dato"><small>${esc(etq)}</small><span class="${mono ? "mono" : ""}">${esc(valor)}</span><button class="dn-copiar" data-copia="${esc(valor)}" aria-label="${esc(T.copiar)} ${esc(etq)}">${copiarIc}<i>${esc(T.copiar)}</i></button></div>`;
  }
  function panel() {
    const T = TX[lang()], p = raiz.querySelector("#dn-panel");
    if (est.metodo === "tarjeta" && est.moneda === "ARS") {
      const L = lang(), monto = +est.monto, montoTxt = monto >= 1000 ? "$ " + monto.toLocaleString("es-AR") : "";
      const MED = { es: [["tarjeta", "Crédito"], ["debito", "Débito"], ["saldo", "Saldo MP"], ["efectivo", "Efectivo"]], en: [["tarjeta", "Credit"], ["debito", "Debit"], ["saldo", "MP balance"], ["efectivo", "Cash"]], he: [["tarjeta", "אשראי"], ["debito", "דביט"], ["saldo", "יתרה"], ["efectivo", "מזומן"]] }[L] || [];
      const medios = est.mensual ? [["mensual", { es: "Cobro automático cada mes", en: "Automatic monthly charge", he: "חיוב חודשי אוטומטי" }[L]]] : MED;
      const btn = montoTxt ? { es: `Donar ${montoTxt}`, en: `Donate ${montoTxt}`, he: `לתרום ${montoTxt}` }[L] : T.mp;
      p.innerHTML = `<div class="mp-card">
          <div class="mp-cab"><span class="mp-sello">${MP_LOGO}</span><div class="mp-tit"><b>Mercado Pago</b><small>${esc(est.mensual ? { es: "Donación mensual en pesos", en: "Monthly donation in pesos", he: "תרומה חודשית בפסוס" }[L] : { es: "Donación en pesos argentinos", en: "Donation in Argentine pesos", he: "תרומה בפסו ארגנטינאי" }[L])}</small></div>${montoTxt ? `<span class="mp-monto">${esc(montoTxt)}</span>` : ""}</div>
          <div class="mp-medios">${medios.map(([k, n]) => `<span class="mp-medio mp-${k}"><i aria-hidden="true"></i>${esc(n)}</span>`).join("")}</div>
          <p class="mp-nota">${esc(est.mensual ? T.mpSubM : T.mpSub)}</p>
          ${est.mensual ? `<label class="mp-email"><span>${esc({ es: "Tu email de Mercado Pago", en: "Your Mercado Pago email", he: "האימייל שלך ב-Mercado Pago" }[L])}</span><input class="dn-email" id="dn-email" type="email" inputmode="email" autocomplete="email" placeholder="${esc(T.email)}" value="${esc(est.email)}"></label>` : ""}
          <button class="dn-mp" id="dn-mp"><span class="dn-mp-logo">${MP_LOGO}</span><span>${esc(btn)}</span></button>
          <p class="mp-seg">${CANDADO}<span>${esc({ es: "Pago seguro dentro de Mercado Pago", en: "Secure payment on Mercado Pago", he: "תשלום מאובטח ב-Mercado Pago" }[L])}</span></p>
        </div>`;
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
        } catch (er) { avisar(er && er.message === "email" ? T.emailMal : T.error); b.disabled = false; b.lastChild.textContent = btn; }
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
      if ("grande" in d && f) { f.classList.toggle("dn-pp-grande", !!d.grande); document.body.classList.toggle("pp-abierto", !!d.grande); }
      if (d.listo) avisarMonto();
      if (d.pide === "plan") {
        try { const r = await llamar(Object.assign({ accion: "pp_plan", monto: +est.monto, moneda: est.moneda }, ded())); resp(d.n, { plan: r.plan, custom: r.custom }); }
        catch (er) { resp(d.n, { error: 1 }); avisar(er.message === "falta_clave" ? T.mensualPronto : T.error); }
      }
      if (d.ok) {
        document.body.classList.remove("pp-abierto");
        gracias(!!d.subscription_id);
        llamar({ accion: "pp_confirmar", order_id: d.order_id, subscription_id: d.subscription_id }).then(() => { mesCache = null; }).catch(() => {});
      }
      if (d.error) avisar(T.error);
    });
  }
  function avisarMonto() { if (raiz && raiz.querySelector(".mp-card")) panel(); const f = document.getElementById("dn-pp"); if (f && f.contentWindow) f.contentWindow.postMessage(estadoPP(), location.origin); }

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

  /* ================= Dedicaciones pagas (#/dedicar) y comprobante (#/recibo/<id>) ================= */
  const TD = {
    es: { tit: "Dedicá el estudio", sub: "Tu dedicación acompaña a cada persona que estudia. Elegí dónde aparece y por cuánto tiempo.",
      p1: "¿Qué dedicación?", p2: "Nombre", p3: "¿Dónde aparece?", p4: "¿Por cuánto tiempo?", p5: "Moneda",
      ph: { nishmat: "Ej.: Batía bat Rajel", refua: "Ej.: Moshé ben Sará", hatzlaja: "Ej.: familia Cohen", honor: "Ej.: mis padres" },
      general: "Solo en la página de Dedicaciones", generalSub: "Aparece en la lista de dedicaciones de Jabruta.",
      libro: "En un libro", libroSub: "Aparece al final de cada capítulo del libro que elijas, además de la página de Dedicaciones.",
      buscar: "Buscar libro…", masLeidos: "Los más leídos", todos: "Todos los libros", porMes: "/ mes", elegido: "Elegido",
      dur: { 1: "1 mes", 3: "3 meses", 6: "6 meses", 12: "1 año", 36: "3 años", inf: "Para siempre" }, ahorras: (p) => `ahorrás ${p}%`,
      resumen: "Resumen", dedicacion: "Dedicación", donde: "Dónde", tiempo: "Duración", hasta: "hasta el", siempre: "sin vencimiento", total: "Total",
      equiv: "Equivale a", cotiz: "Cotización del día: el mismo valor en todas las monedas.", continuar: "Continuar al pago", pagar: "Pagá de forma segura",
      faltaNombre: "Escribí el nombre para la dedicación.", faltaLibro: "Elegí un libro.", procesando: "Confirmando el pago…", error: "No se pudo completar. No se te cobró.",
      vence: "Este precio se mantiene por 45 minutos.", cambiar: "Cambiar", pend: "El pago quedó pendiente. Cuando se acredite, la dedicación aparece sola.",
      comp: "Comprobante", num: "N.º", fecha: "Fecha", medio: "Medio de pago", ref: "Referencia", vigencia: "Vigencia", desde: "desde",
      gracias: "¡Gracias! Tu dedicación ya está en Jabruta.", imprimir: "Imprimir o guardar PDF", compartir: "Compartir", ver: "Ver dedicaciones", inicio: "Volver al inicio",
      noFiscal: "Comprobante de pago de una dedicación en Jabruta. No es una factura fiscal.", noEncontrado: "No encontramos este comprobante." },
    en: { tit: "Dedicate the learning", sub: "Your dedication accompanies everyone who learns. Choose where it appears and for how long.",
      p1: "Which dedication?", p2: "Name", p3: "Where does it appear?", p4: "For how long?", p5: "Currency",
      ph: { nishmat: "e.g. Batya bat Rachel", refua: "e.g. Moshe ben Sarah", hatzlaja: "e.g. the Cohen family", honor: "e.g. my parents" },
      general: "Only on the Dedications page", generalSub: "Appears in Jabruta's list of dedications.",
      libro: "In a book", libroSub: "Appears at the end of every chapter of the book you choose, plus the Dedications page.",
      buscar: "Search a book…", masLeidos: "Most read", todos: "All books", porMes: "/ month", elegido: "Selected",
      dur: { 1: "1 month", 3: "3 months", 6: "6 months", 12: "1 year", 36: "3 years", inf: "Forever" }, ahorras: (p) => `save ${p}%`,
      resumen: "Summary", dedicacion: "Dedication", donde: "Where", tiempo: "Duration", hasta: "until", siempre: "no expiry", total: "Total",
      equiv: "Equals", cotiz: "Today's rate: the same value in every currency.", continuar: "Continue to payment", pagar: "Pay securely",
      faltaNombre: "Write the name for the dedication.", faltaLibro: "Choose a book.", procesando: "Confirming payment…", error: "Couldn't complete. You weren't charged.",
      vence: "This price is held for 45 minutes.", cambiar: "Change", pend: "Payment is pending. The dedication will appear once it clears.",
      comp: "Receipt", num: "No.", fecha: "Date", medio: "Payment method", ref: "Reference", vigencia: "Valid", desde: "from",
      gracias: "Thank you! Your dedication is now on Jabruta.", imprimir: "Print or save PDF", compartir: "Share", ver: "See dedications", inicio: "Back home",
      noFiscal: "Payment receipt for a dedication on Jabruta. Not a tax invoice.", noEncontrado: "Receipt not found." },
    he: { tit: "הקדשת הלימוד", sub: "ההקדשה שלכם מלווה כל מי שלומד. בחרו היכן תופיע ולכמה זמן.",
      p1: "איזו הקדשה?", p2: "שם", p3: "היכן תופיע?", p4: "לכמה זמן?", p5: "מטבע",
      ph: { nishmat: "לדוגמה: בתיה בת רחל", refua: "לדוגמה: משה בן שרה", hatzlaja: "לדוגמה: משפחת כהן", honor: "לדוגמה: הוריי" },
      general: "רק בעמוד ההקדשות", generalSub: "מופיעה ברשימת ההקדשות של חברותא.",
      libro: "בספר", libroSub: "מופיעה בסוף כל פרק בספר שתבחרו, וגם בעמוד ההקדשות.",
      buscar: "חיפוש ספר…", masLeidos: "הנלמדים ביותר", todos: "כל הספרים", porMes: "/ חודש", elegido: "נבחר",
      dur: { 1: "חודש", 3: "3 חודשים", 6: "6 חודשים", 12: "שנה", 36: "3 שנים", inf: "לתמיד" }, ahorras: (p) => `חיסכון ${p}%`,
      resumen: "סיכום", dedicacion: "הקדשה", donde: "היכן", tiempo: "משך", hasta: "עד", siempre: "ללא הגבלה", total: "סה״כ",
      equiv: "שווה ל", cotiz: "שער היום: אותו ערך בכל מטבע.", continuar: "המשך לתשלום", pagar: "תשלום מאובטח",
      faltaNombre: "כתבו את השם להקדשה.", faltaLibro: "בחרו ספר.", procesando: "מאשרים את התשלום…", error: "לא ניתן היה להשלים. לא חויבתם.",
      vence: "המחיר שמור ל־45 דקות.", cambiar: "שינוי", pend: "התשלום ממתין. ההקדשה תופיע כשיאושר.",
      comp: "אישור תשלום", num: "מס׳", fecha: "תאריך", medio: "אמצעי תשלום", ref: "אסמכתא", vigencia: "תוקף", desde: "מ־",
      gracias: "תודה! ההקדשה שלכם כבר בחברותא.", imprimir: "הדפסה או שמירה כ־PDF", compartir: "שיתוף", ver: "לראות הקדשות", inicio: "חזרה לדף הבית",
      noFiscal: "אישור תשלום על הקדשה בחברותא. אינו חשבונית מס.", noEncontrado: "האישור לא נמצא." }
  };
  const td = () => TD[lang()] || TD.es;
  const ded2 = { tipo: "nishmat", nombre: "", lugar: "general", meses: 12, moneda: "ILS", q: "", modo: "general" };
  try { Object.assign(ded2, JSON.parse(sessionStorage.getItem("jabruta.dedicar") || "{}")); } catch (e) {}
  const guardarDed = () => { try { sessionStorage.setItem("jabruta.dedicar", JSON.stringify(ded2)); } catch (e) {} };
  let tarif = null;
  const redondearC = (v, m) => (m === "ARS" ? Math.max(1000, Math.round(v / 100) * 100) : Math.max(1, Math.round(v)));
  const fmtM = (v, m) => (m === "ARS" ? "$ " + Number(v).toLocaleString("es-AR") + " ARS" : (m === "ILS" ? "₪" : "US$ ") + Number(v).toLocaleString("en-US"));
  const obrasCat = () => (window.Jabruta && window.Jabruta.x && window.Jabruta.x.obras ? window.Jabruta.x.obras() : []);
  function nivelC(lugar) {
    if (!tarif) return "general";
    if (lugar === "general") return "general";
    if (lugar === "jitas" || lugar === "tefila" || tarif.nivel_a.includes(lugar)) return "a";
    const o = obrasCat().find((x) => x.id === lugar);
    return o && tarif.nivel_b_cat.includes(o.categoria) ? "b" : "c";
  }
  function precioC(nivel, meses, moneda) {
    const d = tarif.duraciones.find((x) => x.meses === meses); if (!d) return null;
    const usd = Math.round(tarif.por_mes[nivel] * d.x);
    return moneda === "USD" ? usd : redondearC(usd * tarif.fx[moneda], moneda);
  }
  const tituloLugar = (l) => (l === "general" ? td().general : l === "jitas" ? "Jitas diario" : l === "tefila" ? "Tefilot" : ((obrasCat().find((x) => x.id === l) || {}).titulo || {})[lang()] || ((obrasCat().find((x) => x.id === l) || {}).titulo || {}).es || l);
  const fechaFin = (meses) => { if (!meses) return null; const d = new Date(); d.setMonth(d.getMonth() + meses); return d; };
  const fechaTxt = (d) => new Date(d).toLocaleDateString({ es: "es-AR", en: "en-US", he: "he-IL" }[lang()], { day: "numeric", month: "long", year: "numeric" });

  async function renderDedicar(el) {
    raiz = el;
    const T = td(), TT = TX[lang()];
    const qs = new URLSearchParams(location.hash.split("?")[1] || "");
    if (qs.get("t") && TT.dd[qs.get("t")]) ded2.tipo = qs.get("t");
    if (qs.get("lugar")) ded2.lugar = qs.get("lugar");
    // Vuelta desde Mercado Pago
    let vuelta = null; try { vuelta = JSON.parse(sessionStorage.getItem("jabruta.mpvuelta") || "null"); sessionStorage.removeItem("jabruta.mpvuelta"); } catch (e) {}
    const pedido = qs.get("pedido");
    if (pedido) {
      el.innerHTML = `<div class="dc-espera"><div class="dn-cargando"></div><p>${esc(T.procesando)}</p></div>`;
      if (vuelta && vuelta.mp && vuelta.mp !== "ok") { el.innerHTML = `<div class="dc-espera"><p>${esc(vuelta.mp === "pendiente" ? T.pend : T.error)}</p><a class="btn" href="#/dedicar">${esc(T.cambiar)}</a></div>`; return; }
      try {
        const r = await llamar({ accion: "ded_confirmar", id: pedido, payment_id: vuelta && vuelta.payment_id });
        if (r && r.recibo) { window.Jabruta.reenviar(`#/recibo/${pedido}`); return; }
      } catch (e) { /* abajo */ }
      el.innerHTML = `<div class="dc-espera"><p>${esc(T.pend)}</p><a class="btn" href="#/recibo/${esc(pedido)}">${esc(T.comp)}</a></div>`;
      return;
    }
    if (!tarif) {
      el.innerHTML = `<div class="dn-cargando"></div>`;
      try { tarif = await llamar({ accion: "ded_tarifas" }); } catch (e) { el.innerHTML = `<div class="dn-vacio">${esc(T.error)}</div>`; return; }
      if (raiz !== el || !document.body.contains(el)) return;
    }
    pintarDedicar();
  }
  function pintarDedicar() {
    const el = raiz, T = td(), TT = TX[lang()];
    const nivel = nivelC(ded2.lugar), m = ded2.moneda;
    const obras = obrasCat().filter((o) => !o.comenta || true);
    const top = ["jitas", ...tarif.nivel_a.filter((id) => id !== "jitas" && id !== "tefila" && obras.some((o) => o.id === id))];
    const q = ded2.q.trim().toLowerCase();
    const lista = q ? obras.filter((o) => [o.id, o.titulo.es, o.titulo.en, o.titulo.he].some((x) => String(x || "").toLowerCase().includes(q))).slice(0, 25) : [];
    const filaLibro = (id) => { const n = nivelC(id); return `<button class="dc-libro" data-lugar="${esc(id)}" aria-pressed="${ded2.lugar === id}"><span>${esc(tituloLugar(id))}</span><small>${esc(fmtM(precioC(n, 1, m), m))} ${esc(T.porMes)}</small></button>`; };
    const durs = tarif.duraciones.map((d) => {
      const p = precioC(nivel, d.meses, m), base = d.meses ? precioC(nivel, 1, m) * d.meses : null, ah = base ? Math.round((1 - p / base) * 100) : 0;
      const k = d.meses || "inf";
      return `<button class="dc-dur" data-meses="${k}" aria-pressed="${ded2.meses === d.meses}"><b>${d.meses ? esc(T.dur[k]) : "♾️ " + esc(T.dur.inf)}</b><span>${esc(fmtM(p, m))}</span>${ah > 0 ? `<small>${esc(T.ahorras(ah))}</small>` : "<small>&nbsp;</small>"}</button>`;
    }).join("");
    const total = precioC(nivel, ded2.meses, m), fin = fechaFin(ded2.meses);
    const eq = ["USD", "ILS", "ARS"].filter((x) => x !== m).map((x) => fmtM(precioC(nivel, ded2.meses, x), x)).join(" · ");
    el.innerHTML = `
      <section class="dn-hero2"><div class="dn-hero2-txt"><h1>${esc(T.tit)}</h1><p>${esc(T.sub)}</p></div></section>
      <section class="dn-caja"><h2><i class="dc-n">1</i>${esc(T.p1)}</h2>
        <div class="dn-dd">${Object.keys(TT.dd).map((k) => `<button data-tipo="${k}" aria-pressed="${ded2.tipo === k}"><img src="assets/ui/dd-${k}.webp" alt="" width="300" height="300"><span>${esc(TT.dd[k])}</span></button>`).join("")}</div></section>
      <section class="dn-caja"><h2><i class="dc-n">2</i>${esc(T.p2)}</h2>
        <label class="dc-nombre"><span>${esc(TT.dd[ded2.tipo])}</span><input id="dc-nom" maxlength="80" autocomplete="off" placeholder="${esc(T.ph[ded2.tipo])}" value="${esc(ded2.nombre)}"></label></section>
      <section class="dn-caja"><h2><i class="dc-n">3</i>${esc(T.p3)}</h2>
        <div class="dc-lugares">
          <button class="dc-lugar" data-modo="general" aria-pressed="${ded2.modo === "general"}"><b>${esc(T.general)}</b><small>${esc(T.generalSub)}</small><span>${esc(fmtM(precioC("general", 1, m), m))} ${esc(T.porMes)}</span></button>
          <button class="dc-lugar" data-modo="libro" aria-pressed="${ded2.modo === "libro"}"><b>${esc(T.libro)}</b><small>${esc(T.libroSub)}</small><span>${esc(fmtM(precioC("c", 1, m), m))}–${esc(fmtM(precioC("a", 1, m), m))} ${esc(T.porMes)}</span></button>
        </div>
        ${ded2.modo === "libro" ? `<div class="dc-libros">
          <label class="pn-busca dc-busca"><input class="entrada" id="dc-q" placeholder="${esc(T.buscar)}" value="${esc(ded2.q)}" autocomplete="off"></label>
          ${q ? `<div class="dc-grupo">${lista.map((o) => filaLibro(o.id)).join("") || `<p class="contador">—</p>`}</div>` : `<small class="dc-etq">${esc(T.masLeidos)}</small><div class="dc-grupo">${top.map(filaLibro).join("")}</div>`}
        </div>` : ""}</section>
      <section class="dn-caja"><h2><i class="dc-n">4</i>${esc(T.p4)}</h2><div class="dc-durs">${durs}</div></section>
      <section class="dn-caja"><h2><i class="dc-n">5</i>${esc(T.p5)}</h2>
        <div class="dn-monedas dc-monedas" role="radiogroup">${[["ILS", "₪ ILS"], ["USD", "$ USD"], ["ARS", "$ ARS"]].map(([k, n]) => `<button role="radio" data-mon2="${k}" aria-checked="${k === m}">${n}</button>`).join("")}</div></section>
      <section class="dc-resumen">
        <h2>${esc(T.resumen)}</h2>
        <dl>
          <div><dt>${esc(T.dedicacion)}</dt><dd>${esc(TT.dd[ded2.tipo])} <b>${esc(ded2.nombre || "—")}</b></dd></div>
          <div><dt>${esc(T.donde)}</dt><dd>${esc(ded2.modo === "general" ? T.general : ded2.lugar === "general" ? "—" : tituloLugar(ded2.lugar))}</dd></div>
          <div><dt>${esc(T.tiempo)}</dt><dd>${esc(ded2.meses ? T.dur[ded2.meses] : T.dur.inf)} · ${esc(fin ? `${T.hasta} ${fechaTxt(fin)}` : T.siempre)}</dd></div>
        </dl>
        <div class="dc-total"><span>${esc(T.total)}</span><b>${esc(fmtM(total, m))}</b></div>
        <p class="dc-eq">${esc(T.equiv)} ${esc(eq)}<br><small>${esc(T.cotiz)}</small></p>
        <div id="dc-pago"><button class="btn-donar dc-seguir" id="dc-seguir">${corazon}<span>${esc(T.continuar)}</span></button></div>
      </section>`;
    const re = () => { guardarDed(); pintarDedicar(); };
    el.querySelectorAll("[data-tipo]").forEach((b) => (b.onclick = () => { ded2.tipo = b.dataset.tipo; re(); }));
    el.querySelector("#dc-nom").oninput = (e) => { ded2.nombre = e.target.value; guardarDed(); const dd = el.querySelector(".dc-resumen dd b"); if (dd) dd.textContent = ded2.nombre || "—"; };
    el.querySelectorAll("[data-modo]").forEach((b) => (b.onclick = () => { ded2.modo = b.dataset.modo; ded2.lugar = ded2.modo === "general" ? "general" : ded2.lugar === "general" ? "jitas" : ded2.lugar; re(); }));
    el.querySelectorAll("[data-lugar]").forEach((b) => (b.onclick = () => { ded2.lugar = b.dataset.lugar; re(); }));
    const iq = el.querySelector("#dc-q"); if (iq) iq.oninput = (e) => { ded2.q = e.target.value; const pos = e.target.selectionStart; re(); const n = raiz.querySelector("#dc-q"); if (n) { n.focus(); n.setSelectionRange(pos, pos); } };
    el.querySelectorAll("[data-meses]").forEach((b) => (b.onclick = () => { ded2.meses = b.dataset.meses === "inf" ? null : +b.dataset.meses; re(); }));
    el.querySelectorAll("[data-mon2]").forEach((b) => (b.onclick = () => { ded2.moneda = b.dataset.mon2; re(); }));
    el.querySelector("#dc-seguir").onclick = cotizarYPagar;
  }
  async function cotizarYPagar() {
    const T = td(), b = raiz.querySelector("#dc-seguir");
    if (!ded2.nombre.trim()) { avisar(T.faltaNombre); raiz.querySelector("#dc-nom").focus(); return; }
    if (ded2.modo === "libro" && ded2.lugar === "general") { avisar(T.faltaLibro); return; }
    b.disabled = true;
    let c;
    try { c = await llamar({ accion: "ded_cotizar", tipo: ded2.tipo, nombre: ded2.nombre.trim(), lugar: ded2.lugar, meses: ded2.meses === null ? "inf" : ded2.meses, moneda: ded2.moneda }); }
    catch (e) { b.disabled = false; avisar(T.error); return; }
    // el resumen muestra exactamente lo que se va a cobrar
    raiz.querySelector(".dc-total b").textContent = fmtM(c.monto, c.moneda);
    raiz.querySelectorAll(".dn-caja").forEach((x) => x.classList.add("dc-bloq"));
    const caja = raiz.querySelector("#dc-pago");
    caja.innerHTML = `<p class="dc-vence">${esc(T.vence)} <button class="dc-cambiar" id="dc-cambiar">${esc(T.cambiar)}</button></p><h3 class="dc-pagar">${CANDADO}${esc(T.pagar)}</h3><div id="dc-medio"></div>`;
    caja.querySelector("#dc-cambiar").onclick = () => pintarDedicar();
    const medio = caja.querySelector("#dc-medio");
    if (c.moneda === "ARS") {
      medio.innerHTML = `<button class="dn-mp" id="dc-mp"><span class="dn-mp-logo">${MP_LOGO}</span><span>Mercado Pago · ${esc(fmtM(c.monto, "ARS"))}</span></button>`;
      medio.querySelector("#dc-mp").onclick = async (e) => {
        e.currentTarget.disabled = true;
        try { const r = await llamar({ accion: "ded_mp", id: c.id }); location.href = r.url; } catch (er) { e.currentTarget.disabled = false; avisar(T.error); }
      };
    } else {
      const loc = { es: "es_ES", en: "en_US", he: "he_IL" }[lang()];
      medio.innerHTML = `<iframe id="dc-pp" title="PayPal" src="pp.html?c=${c.moneda}&l=${loc}&s=0&o=1&id=${encodeURIComponent(CONFIG.paypalClientId)}" style="width:100%;height:120px;border:0;display:block;background:transparent" allow="payment"></iframe>`;
      ppDed = c.id;
      if (!oyendoDed) {
        oyendoDed = true;
        addEventListener("message", async (e) => {
          const f = document.getElementById("dc-pp"); if (!f || e.origin !== location.origin || !e.data || !e.data.jabrutaPP) return;
          const d = e.data, resp = (n, x) => f.contentWindow.postMessage(Object.assign({ resp: n }, x), location.origin);
          if (d.alto) f.style.height = Math.max(60, d.alto + 4) + "px";
          if ("grande" in d) { f.classList.toggle("dn-pp-grande", !!d.grande); document.body.classList.toggle("pp-abierto", !!d.grande); }
          if (d.pide === "orden") { try { const r = await llamar({ accion: "ded_pp_orden", id: ppDed }); resp(d.n, { order: r.order }); } catch (er) { resp(d.n, { error: 1 }); avisar(td().error); } }
          if (d.ok && d.order_id) {
            document.body.classList.remove("pp-abierto");
            raiz.innerHTML = `<div class="dc-espera"><div class="dn-cargando"></div><p>${esc(td().procesando)}</p></div>`;
            try { const r = await llamar({ accion: "ded_confirmar", id: ppDed, order_id: d.order_id }); if (r && r.recibo) { location.hash = `#/recibo/${ppDed}`; return; } } catch (er) { /* abajo */ }
            raiz.innerHTML = `<div class="dc-espera"><p>${esc(td().pend)}</p><a class="btn" href="#/recibo/${esc(ppDed)}">${esc(td().comp)}</a></div>`;
          }
          if (d.error) avisar(td().error);
        });
      }
    }
    caja.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  let ppDed = null, oyendoDed = false;

  async function renderRecibo(el, id) {
    const T = td(), TT = TX[lang()];
    el.innerHTML = `<div class="dn-cargando"></div>`;
    let r = null; try { const { data } = await sb().rpc("ded_recibo", { p_id: id }); r = data; } catch (e) {}
    if (!r) { el.innerHTML = `<div class="dc-espera"><p>${esc(T.noEncontrado)}</p><a class="btn" href="#/">${esc(T.inicio)}</a></div>`; return; }
    try { const g = JSON.parse(localStorage.getItem("jabruta.recibos") || "[]"); if (!g.includes(id)) { g.unshift(id); localStorage.setItem("jabruta.recibos", JSON.stringify(g.slice(0, 50))); } } catch (e) {}
    const fila = (k, v) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`;
    el.innerHTML = `<section class="dn-gracias dc-ok"><img src="assets/ui/dd-${esc(r.tipo)}.webp" alt="" width="300" height="300"><h1>${esc(T.gracias)}</h1></section>
      <article class="recibo" id="recibo">
        <header><img src="assets/logo.png" alt="Jabruta" width="160"><div><b>${esc(T.comp)}</b><span>${esc(T.num)} ${String(r.recibo).padStart(6, "0")}</span></div></header>
        <dl>
          ${fila(T.fecha, esc(fechaTxt(r.pagado)))}
          ${fila(T.dedicacion, `${esc(TT.dd[r.tipo])} <b>${esc(r.nombre)}</b>`)}
          ${fila(T.donde, esc(r.lugar === "general" ? T.general : r.lugar_titulo || r.lugar))}
          ${fila(T.vigencia, esc(`${T.desde} ${fechaTxt(r.pagado)} · ${r.hasta ? `${T.hasta} ${fechaTxt(r.hasta)}` : T.siempre}`))}
          ${fila(T.medio, esc(r.proveedor === "mp" ? "Mercado Pago" : "PayPal"))}
          ${fila(T.ref, `<span class="mono">${esc(r.ref || "")}</span>`)}
        </dl>
        <div class="recibo-total"><span>${esc(T.total)}</span><b>${esc(fmtM(r.monto, r.moneda))}</b></div>
        <footer>${esc(T.noFiscal)}<br>© ${new Date().getFullYear()} Jabruta · jabruta.com</footer>
      </article>
      <div class="recibo-acc">
        <button class="btn pri" id="rc-print">${esc(T.imprimir)}</button>
        <button class="btn" id="rc-share">${esc(T.compartir)}</button>
        <a class="btn" href="#/dedicaciones?t=${esc(r.tipo)}">${esc(T.ver)}</a>
      </div>`;
    el.querySelector("#rc-print").onclick = () => window.print();
    el.querySelector("#rc-share").onclick = async () => {
      const url = `${location.origin}/#/recibo/${id}`, txt = `${TT.dd[r.tipo]} ${r.nombre} · Jabruta`;
      try { if (navigator.share) await navigator.share({ title: "Jabruta", text: txt, url }); else { await navigator.clipboard.writeText(url); avisar(TX[lang()].copiado); } } catch (e) {}
    };
    if (window.UI) window.UI.sonar("logro", 0);
  }

  return { render, renderDedicar, renderRecibo, CONFIG, pintarContador, dedicacionHoy, textoDedicacion };
})();
