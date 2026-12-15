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
      monto: "Elegí un monto", otro: "Otro", como: "¿Cómo querés donar?", tarjeta: "Tarjeta", transf: "Transferencia", cripto: "Cripto",
      tarjetaSub: "Pago seguro procesado por PayPal. No necesitás cuenta.", mp: "Pagar con Mercado Pago", mpSub: "Tarjeta, débito, saldo de Mercado Pago o efectivo. Te lleva al pago seguro de Mercado Pago.", mpYendo: "Abriendo Mercado Pago…", minMP: "El mínimo es $1.000.", mpPend: "Tu pago quedó pendiente. Cuando se acredite, ¡gracias!", pronto: "El pago con tarjeta se habilita muy pronto. Mientras tanto podés donar por transferencia.",
      usd: "Desde EE.UU. (dólares · ACH)", ars: "Desde Argentina (pesos)", tag: "Desde Wallbit", titular: "Titular", banco: "Banco", cuenta: "Cuenta", routing: "Routing", tipo: "Tipo", cvu: "CVU", alias: "Alias",
      red: "Red", dir: "Dirección", aviso: "Mandá sólo {m} por la red {r}. Otra moneda o red se pierde.", minimo: "Mínimo {n} dólares.", copiar: "Copiar", copiado: "Copiado",
      sinDatos: "Pronto vas a poder donar por este medio.", gracias: "¡Gracias de corazón!", graciasSub: "Tu donación ayuda a que miles de personas sigan estudiando Torá.", error: "No se pudo completar el pago. No se te cobró nada.", seguro: "Jabruta nunca te va a pedir contraseñas ni códigos." },
    en: { tit: "Support Jabruta", sub: "Jabruta is free and ad-free so anyone can learn. Your donation adds books, translations and audio.",
      monto: "Choose an amount", otro: "Other", como: "How would you like to give?", tarjeta: "Card", transf: "Bank transfer", cripto: "Crypto",
      tarjetaSub: "Secure payment processed by PayPal. No account needed.", mp: "Pay with Mercado Pago", mpSub: "Card, debit, Mercado Pago balance or cash. Takes you to Mercado Pago secure checkout.", mpYendo: "Opening Mercado Pago…", minMP: "The minimum is ARS 1,000.", mpPend: "Your payment is pending. Thank you once it clears!", pronto: "Card payments are coming very soon. Meanwhile you can give by bank transfer.",
      usd: "From the US (dollars · ACH)", ars: "From Argentina (pesos)", tag: "From Wallbit", titular: "Account holder", banco: "Bank", cuenta: "Account", routing: "Routing", tipo: "Type", cvu: "CVU", alias: "Alias",
      red: "Network", dir: "Address", aviso: "Send only {m} on the {r} network. Other coins or networks will be lost.", minimo: "Minimum {n} dollars.", copiar: "Copy", copiado: "Copied",
      sinDatos: "This option will be available soon.", gracias: "Thank you so much!", graciasSub: "Your donation helps thousands keep learning Torah.", error: "The payment could not be completed. You were not charged.", seguro: "Jabruta will never ask for passwords or codes." },
    he: { tit: "תמכו בחברותא", sub: "חברותא חינמית וללא פרסומות, כדי שכל אחד יוכל ללמוד. התרומה שלכם מוסיפה ספרים, תרגומים ושמע.",
      monto: "בחרו סכום", otro: "אחר", como: "איך תרצו לתרום?", tarjeta: "כרטיס אשראי", transf: "העברה בנקאית", cripto: "קריפטו",
      tarjetaSub: "תשלום מאובטח באמצעות PayPal. אין צורך בחשבון.", mp: "תשלום ב-Mercado Pago", mpSub: "כרטיס, יתרה ב-Mercado Pago או מזומן.", mpYendo: "פותח את Mercado Pago…", minMP: "המינימום הוא 1,000 פסו.", mpPend: "התשלום ממתין. תודה!", pronto: "תשלום בכרטיס יופעל בקרוב. בינתיים אפשר לתרום בהעברה.",
      usd: "מארה״ב (דולר · ACH)", ars: "מארגנטינה (פסו)", tag: "מ-Wallbit", titular: "בעל החשבון", banco: "בנק", cuenta: "חשבון", routing: "Routing", tipo: "סוג", cvu: "CVU", alias: "Alias",
      red: "רשת", dir: "כתובת", aviso: "שלחו רק {m} ברשת {r}. מטבע או רשת אחרים יאבדו.", minimo: "מינימום {n} דולר.", copiar: "העתקה", copiado: "הועתק",
      sinDatos: "אפשרות זו תהיה זמינה בקרוב.", gracias: "תודה מכל הלב!", graciasSub: "התרומה שלכם עוזרת לאלפים להמשיך ללמוד תורה.", error: "לא ניתן היה להשלים את התשלום. לא חויבתם.", seguro: "חברותא לעולם לא תבקש סיסמאות או קודים." },
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lang = () => (["es", "en", "he"].includes(document.documentElement.lang) ? document.documentElement.lang : "es");
  const corazon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/></svg>';
  const copiarIc = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>';
  const est = { moneda: "ILS", monto: 36, metodo: "tarjeta" };
  try { Object.assign(est, JSON.parse(localStorage.getItem("jabruta.donar") || "{}")); } catch (e) {}
  if (!MONTOS[est.moneda]) est.moneda = "ILS";
  const guardar = () => { try { localStorage.setItem("jabruta.donar", JSON.stringify({ moneda: est.moneda, metodo: est.metodo })); } catch (e) {} };

  // Sólo se muestran las formas de donar que tienen datos cargados
  const metodos = () => ["tarjeta", (CONFIG.usd || CONFIG.ars || CONFIG.wallbitTag) && "transf", CONFIG.cripto.length && "cripto"].filter(Boolean);
  let raiz = null;
  function render(el) {
    raiz = el;
    const vuelta = (location.hash.match(/[?&]mp=(\w+)/) || [])[1];
    if (vuelta === "ok") { history.replaceState(null, "", "#/donar"); gracias(); return; }
    if (vuelta === "pendiente") { history.replaceState(null, "", "#/donar"); setTimeout(() => avisar(TX[lang()].mpPend), 300); }
    if (vuelta === "error") { history.replaceState(null, "", "#/donar"); setTimeout(() => avisar(TX[lang()].error), 300); }
    const T = TX[lang()];
    if (!metodos().includes(est.metodo)) est.metodo = metodos()[0];
    el.innerHTML = `
      <section class="dn-hero">
        <span class="dn-corazon">${corazon}</span>
        <h1>${esc(T.tit)}</h1>
        <p>${esc(T.sub)}</p>
      </section>
      <section class="dn-caja">
        <div class="dn-fila-tit"><h2>${esc(T.monto)}</h2>
          <div class="dn-monedas" role="radiogroup">${Object.keys(MONTOS).map((m) => `<button role="radio" data-mon="${m}" aria-checked="${m === est.moneda}">${m === "ARS" ? "🇦🇷 ARS" : SIMB[m] + " " + m}</button>`).join("")}</div></div>
        <div class="dn-montos">${MONTOS[est.moneda].map((v) => `<button data-monto="${v}" aria-pressed="${v === +est.monto}"><b>${SIMB[est.moneda]}${v.toLocaleString("es-AR")}</b>${est.moneda !== "ARS" && (v === 18 || v === 36 || v === 54 || v === 180 || v === 360) ? `<small lang="he">${{ 18: "חי", 36: "ב״פ חי", 54: "ג״פ חי", 180: "י״פ חי", 360: "כ״פ חי" }[v]}</small>` : ""}</button>`).join("")}
          <label class="dn-otro ${MONTOS[est.moneda].includes(+est.monto) ? "" : "activo"}"><span>${SIMB[est.moneda]}</span><input type="number" inputmode="decimal" min="1" step="1" placeholder="${esc(T.otro)}" value="${MONTOS[est.moneda].includes(+est.monto) ? "" : esc(est.monto)}"></label>
        </div>
      </section>
      <section class="dn-caja">
        <h2>${esc(T.como)}</h2>
        <div class="dn-metodos" role="tablist" style="grid-template-columns:repeat(${metodos().length},1fr)">${[["tarjeta", T.tarjeta], ["transf", T.transf], ["cripto", T.cripto]].filter(([k]) => metodos().includes(k)).map(([k, n]) => `<button role="tab" data-met="${k}" aria-selected="${k === est.metodo}">${esc(n)}</button>`).join("")}</div>
        <div class="dn-panel" id="dn-panel"></div>
      </section>
      <p class="dn-seguro">🔒 ${esc(T.seguro)}</p>`;
    el.querySelectorAll("[data-mon]").forEach((b) => b.onclick = () => { est.moneda = b.dataset.mon; est.monto = MONTOS[est.moneda][est.moneda === "ARS" ? 0 : 1]; guardar(); render(el); });
    el.querySelectorAll("[data-monto]").forEach((b) => b.onclick = () => {
      est.monto = +b.dataset.monto;
      el.querySelectorAll("[data-monto]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      const o = el.querySelector(".dn-otro"); o.classList.remove("activo"); o.querySelector("input").value = "";
    });
    const inp = el.querySelector(".dn-otro input");
    inp.oninput = () => {
      const v = parseFloat(inp.value);
      el.querySelector(".dn-otro").classList.toggle("activo", v > 0);
      if (v > 0) { est.monto = Math.round(v * 100) / 100; el.querySelectorAll("[data-monto]").forEach((x) => x.setAttribute("aria-pressed", "false")); }
    };
    el.querySelectorAll("[data-met]").forEach((b) => b.onclick = () => {
      est.metodo = b.dataset.met; guardar();
      el.querySelectorAll("[data-met]").forEach((x) => x.setAttribute("aria-selected", x === b));
      panel();
    });
    panel();
  }

  function filaDato(etq, valor, mono) {
    const T = TX[lang()];
    return `<div class="dn-dato"><small>${esc(etq)}</small><span class="${mono ? "mono" : ""}">${esc(valor)}</span><button class="dn-copiar" data-copia="${esc(valor)}" aria-label="${esc(T.copiar)} ${esc(etq)}">${copiarIc}<i>${esc(T.copiar)}</i></button></div>`;
  }
  function panel() {
    const T = TX[lang()], p = raiz.querySelector("#dn-panel");
    if (est.metodo === "tarjeta" && est.moneda === "ARS") {
      p.innerHTML = `<p class="dn-nota">${esc(T.mpSub)}</p><button class="dn-mp" id="dn-mp"><span class="dn-mp-logo">mp</span>${esc(T.mp)}</button>`;
      p.querySelector("#dn-mp").onclick = async (e) => {
        const b = e.currentTarget, monto = +est.monto;
        if (!(monto >= 1000)) { avisar(T.minMP); return; }
        b.disabled = true; b.lastChild.textContent = T.mpYendo;
        try {
          const r = await window.Jabruta.sb.functions.invoke("donar-mp", { body: { monto } });
          if (r.error || !r.data || !r.data.url) throw 0;
          location.href = r.data.url;
        } catch (er) { avisar(T.error); b.disabled = false; b.lastChild.textContent = T.mp; }
      };
      return;
    }
    if (est.metodo === "tarjeta") {
      if (!CONFIG.paypalClientId) { p.innerHTML = `<div class="dn-vacio">${esc(T.pronto)}</div>`; return; }
      p.innerHTML = `<p class="dn-nota">${esc(T.tarjetaSub)}</p><div id="dn-paypal" class="dn-paypal"><div class="dn-cargando"></div></div>`;
      montarPayPal();
    } else if (est.metodo === "transf") {
      const bloques = [];
      if (CONFIG.usd) bloques.push(`<div class="dn-bloque"><h3>🇺🇸 ${esc(T.usd)}</h3>${filaDato(T.titular, CONFIG.usd.titular)}${CONFIG.usd.banco ? filaDato(T.banco, CONFIG.usd.banco) : ""}${filaDato(T.cuenta, CONFIG.usd.cuenta, true)}${filaDato(T.routing, CONFIG.usd.routing, true)}${CONFIG.usd.tipo ? filaDato(T.tipo, CONFIG.usd.tipo) : ""}</div>`);
      if (CONFIG.ars) bloques.push(`<div class="dn-bloque"><h3>🇦🇷 ${esc(T.ars)}</h3>${filaDato(T.titular, CONFIG.ars.titular)}${CONFIG.ars.alias ? filaDato(T.alias, CONFIG.ars.alias, true) : ""}${filaDato(T.cvu, CONFIG.ars.cvu, true)}${CONFIG.ars.banco ? filaDato(T.banco, CONFIG.ars.banco) : ""}</div>`);
      if (CONFIG.wallbitTag) bloques.push(`<div class="dn-bloque"><h3>${esc(T.tag)}</h3>${filaDato("$Tag", CONFIG.wallbitTag, true)}</div>`);
      p.innerHTML = bloques.join("") || `<div class="dn-vacio">${esc(T.sinDatos)}</div>`;
    } else {
      p.innerHTML = CONFIG.cripto.length ? CONFIG.cripto.map((c, i) => `<div class="dn-bloque dn-cripto"><h3>${esc(c.moneda)} · ${esc(c.red)}</h3>
          <div class="dn-qr" data-qr="${i}"></div>${filaDato(T.dir, c.dir, true)}<p class="dn-aviso">⚠️ ${esc(T.aviso.replace("{m}", c.moneda).replace("{r}", c.red))}${c.min ? " " + esc(T.minimo.replace("{n}", c.min)) : ""}</p></div>`).join("")
        : `<div class="dn-vacio">${esc(T.sinDatos)}</div>`;
      if (CONFIG.cripto.length) qrs();
    }
    p.querySelectorAll("[data-copia]").forEach((b) => b.onclick = async () => {
      try { await navigator.clipboard.writeText(b.dataset.copia); } catch (e) {
        const ta = document.createElement("textarea"); ta.value = b.dataset.copia; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
      }
      b.classList.add("ok"); b.querySelector("i").textContent = T.copiado;
      setTimeout(() => { b.classList.remove("ok"); b.querySelector("i").textContent = T.copiar; }, 1600);
    });
  }

  // ---------- Códigos QR (se cargan sólo si hace falta) ----------
  let qrLib = null;
  function qrs() {
    qrLib = qrLib || new Promise((ok, mal) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js"; s.onload = ok; s.onerror = mal; document.head.appendChild(s); });
    qrLib.then(() => raiz.querySelectorAll("[data-qr]").forEach((d) => {
      const q = window.qrcode(0, "M"); q.addData(CONFIG.cripto[+d.dataset.qr].dir); q.make();
      d.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    })).catch(() => raiz.querySelectorAll("[data-qr]").forEach((d) => d.remove()));
  }

  // ---------- Tarjeta con PayPal, dentro de la página ----------
  let sdk = null, sdkMoneda = null;
  function cargarSdk() {
    if (sdk && sdkMoneda === est.moneda) return sdk;
    document.querySelectorAll("script[data-dn-pp]").forEach((s) => s.remove()); delete window.paypal;
    sdkMoneda = est.moneda;
    const loc = { es: "es_ES", en: "en_US", he: "he_IL" }[lang()];
    return (sdk = new Promise((ok, mal) => {
      const s = document.createElement("script"); s.dataset.dnPp = "1";
      s.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(CONFIG.paypalClientId)}&currency=${est.moneda}&intent=capture&components=buttons&enable-funding=card&disable-funding=paylater,venmo,credit&locale=${loc}`;
      s.onload = ok; s.onerror = () => { sdk = null; mal(); }; document.head.appendChild(s);
    }));
  }
  function montarPayPal() {
    const T = TX[lang()];
    cargarSdk().then(() => {
      const caja = raiz && raiz.querySelector("#dn-paypal"); if (!caja || !window.paypal) return;
      caja.innerHTML = "";
      const opts = (fuente) => ({
        fundingSource: fuente,
        style: { layout: "vertical", shape: "pill", color: fuente === window.paypal.FUNDING.CARD ? "black" : "gold", label: "donate", height: 48 },
        createOrder: (d, a) => a.order.create({
          intent: "CAPTURE",
          purchase_units: [{ amount: { value: String(est.monto), currency_code: est.moneda }, description: "Donación a Jabruta" }],
          application_context: { brand_name: CONFIG.nombre, shipping_preference: "NO_SHIPPING", user_action: "PAY_NOW" },
        }),
        onApprove: (d, a) => a.order.capture().then(gracias),
        onError: () => { if (window.Jabruta && window.Jabruta.aviso) window.Jabruta.aviso(T.error); else alert(T.error); },
      });
      [window.paypal.FUNDING.CARD, window.paypal.FUNDING.PAYPAL].forEach((f) => {
        const b = window.paypal.Buttons(opts(f));
        if (b.isEligible()) { const d = document.createElement("div"); d.className = "dn-pp-btn"; caja.appendChild(d); b.render(d); }
      });
    }).catch(() => { const c = raiz && raiz.querySelector("#dn-paypal"); if (c) c.innerHTML = `<div class="dn-vacio">${esc(T.error)}</div>`; });
  }
  const avisar = (m) => (window.Jabruta && window.Jabruta.aviso ? window.Jabruta.aviso(m) : alert(m));
  function gracias() {
    const T = TX[lang()];
    raiz.innerHTML = `<section class="dn-gracias"><span class="dn-corazon grande">${corazon}</span><h1>${esc(T.gracias)}</h1><p>${esc(T.graciasSub)}</p><a class="btn pri" href="#/">Jabruta</a></section>`;
    if (window.UI) window.UI.sonar("hoja", 0);
    if (navigator.vibrate) navigator.vibrate([20, 60, 30]);
  }

  return { render, CONFIG };
})();
