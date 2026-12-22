// Jabruta · cartel de «no tenés internet» para todo lo que no se puede hacer sin conexión.
// Red.cartel(que)       muestra el cartel
// Red.fallo(que)        después de un error: si de verdad no hay conexión muestra el cartel y devuelve true
(function () {
  const Q = {
    descargar: ["descargar libros", "download books", "להוריד ספרים"],
    pdf: ["crear este PDF (hay partes que no están descargadas en el teléfono)", "create this PDF (some parts aren't downloaded on your phone)", "ליצור את ה־PDF הזה (חלקים ממנו עדיין לא הורדו למכשיר)"],
    leer: ["abrir esta parte (todavía no está guardada en el teléfono)", "open this part (it isn't saved on your phone yet)", "לפתוח את החלק הזה (עדיין לא נשמר במכשיר)"],
    donar: ["donar o dedicar", "donate or dedicate", "לתרום או להקדיש"],
    cuenta: ["entrar a tu cuenta", "sign in to your account", "להיכנס לחשבון"],
    ia: ["usar Jabruta IA", "use Jabruta AI", "להשתמש בחברותא AI"],
    nikud: ["generar las nekudot", "generate the nikud", "ליצור ניקוד"],
    traducir: ["generar la traducción", "generate the translation", "ליצור תרגום"],
    voz: ["escuchar esto", "listen to this", "להאזין לזה"],
    dic: ["bajar el diccionario la primera vez", "download the dictionary the first time", "להוריד את המילון בפעם הראשונה"],
    refs: ["buscar en el diccionario y las referencias", "look up the dictionary and references", "לחפש במילון ובמראי המקומות"],
    enlace: ["abrir este enlace", "open this link", "לפתוח את הקישור"],
    panel: ["usar el panel", "use the panel", "להשתמש בלוח הניהול"],
  };
  const T = [
    { tit: "No tenés internet", para: (q) => `Para ${q} necesitás estar conectado.`, nota: "Los libros que ya descargaste los podés seguir leyendo igual.", ok: "Entendido" },
    { tit: "You're offline", para: (q) => `You need an internet connection to ${q}.`, nota: "You can keep reading the books you already downloaded.", ok: "Got it" },
    { tit: "אין חיבור לאינטרנט", para: (q) => `כדי ${q} צריך חיבור לאינטרנט.`, nota: "את הספרים שכבר הורדתם אפשר להמשיך ללמוד כרגיל.", ok: "הבנתי" },
  ];
  const idi = () => { const x = window.Jabruta && window.Jabruta.x, l = x && x.prefs && x.prefs.idiomaApp; return l === "en" ? 1 : l === "he" ? 2 : 0; };
  let $c = null, foco = null;
  function cerrar() { if (!$c) return; $c.remove(); $c = null; if (foco && foco.isConnected) try { foco.focus({ preventScroll: true }); } catch (e) { /* nada */ } }
  function cartel(que) {
    if ($c) $c.remove(); else foco = document.activeElement;
    const i = idi(), t = T[i], q = (Q[que] || Q.enlace)[i];
    $c = document.createElement("div"); $c.className = "red-capa"; $c.dir = i === 2 ? "rtl" : "ltr";
    $c.innerHTML = `<div class="red-caja" role="alertdialog" aria-modal="true" aria-labelledby="red-t" aria-describedby="red-p">
      <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 19c10.5-9.5 25.5-9.5 36 0M12.5 26.5c6.5-6 16.5-6 23 0M19 33.5c3-2.5 7-2.5 10 0"/><circle cx="24" cy="39" r="1.6" fill="currentColor"/><path d="M8 6l32 36"/></svg>
      <h2 id="red-t">${t.tit}</h2><p id="red-p">${t.para(q)}</p><p class="red-nota">${t.nota}</p><button type="button" class="btn pri">${t.ok}</button></div>`;
    document.body.appendChild($c);
    $c.addEventListener("click", (e) => { e.stopPropagation(); if (e.target === $c || e.target.closest("button")) cerrar(); });
    $c.querySelector("button").focus({ preventScroll: true });
  }
  addEventListener("keydown", (e) => { if ($c && e.key === "Escape") { e.stopPropagation(); cerrar(); } }, true);
  addEventListener("online", cerrar);
  const sin = () => navigator.onLine === false;
  // El teléfono puede decir que hay conexión y no haberla (wifi sin internet): se prueba de verdad
  async function hay() {
    if (sin()) return false;
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 5000);
    try { await fetch("/favicon.ico", { method: "HEAD", cache: "no-store", signal: ac.signal }); return true; } catch (e) { return false; } finally { clearTimeout(t); }
  }
  async function fallo(que) { if (await hay()) return false; cartel(que); return true; }

  // Botones y enlaces que no sirven sin internet: se frenan acá, antes de que cada pantalla los atienda
  const REGLAS = [
    ["[data-desc]:not(.ok), #desc-todo", "descargar"],
    ['a[href^="#/donar"], a[href^="#/dedicar?"], a[href="#/dedicar"], [data-donar], #dn-mp, #dc-mp, #dc-seguir', "donar"],
    ["#b-entrar", "cuenta"],
    ['[data-iachip], [data-pr]:not([data-pr="imprimir"])', "ia"],
    ["#hi-genik", "nikud"],
    ["[data-gen], #gn-ir", "traducir"],
    ["#probar-ia", "voz"],
    ['a[href^="#/panel"]', "panel"],
  ];
  addEventListener("click", (e) => {
    if (!sin() || !e.target.closest || e.target.closest(".red-capa")) return;
    let que = null;
    for (const [s, q] of REGLAS) if (e.target.closest(s)) { que = q; break; }
    if (!que) { const a = e.target.closest('a[href^="http"]'); if (a && a.origin !== location.origin) que = "enlace"; }
    if (!que) return;
    e.preventDefault(); e.stopImmediatePropagation(); cartel(que);
  }, true);
  addEventListener("submit", (e) => {
    if (!sin()) return;
    const que = { "f-login": "cuenta", "ia-form": "ia" }[e.target.id]; if (!que) return;
    e.preventDefault(); e.stopImmediatePropagation(); cartel(que);
  }, true);
  window.Red = { cartel, fallo, sin, hay };
})();
