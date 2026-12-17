// Jabruta · detalles de interfaz: sonidos, menú de idiomas que se despliega desde su botón.
window.UI = (() => {
  "use strict";
  const leerPrefs = () => { try { return JSON.parse(localStorage.getItem("jabruta.prefs") || "{}"); } catch (e) { return {}; } };
  const conSonido = () => leerPrefs().sonidos !== false;

  /* ---------- Sonidos (Web Audio: sin demora y sin cortar la música del teléfono) ---------- */
  const SRC = {}, VOL = { clic: 0.17, papel: 0.08, hoja: 0.28, toque: 0.2, abrir: 0.22, logro: 0.28, desliz: 0.14, cerrar: 0.16, marcar: 0.2, cambio: 0.18, latido: 0.55 };
  Object.keys(VOL).forEach((k) => (SRC[k] = `assets/sonidos/${k}.mp3`));
  let ctx = null; const buf = {}, ult = {};
  function preparar() {
    if (ctx || !conSonido()) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    Object.entries(SRC).forEach(([k, u]) => fetch(u).then((r) => r.arrayBuffer()).then((b) => new Promise((ok, mal) => ctx.decodeAudioData(b, ok, mal))).then((d) => { buf[k] = d; }).catch(() => {}));
  }
  // El navegador sólo deja sonar después de que la persona toca algo
  const despertar = () => { preparar(); if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {}); };
  addEventListener("pointerdown", despertar, { capture: true, passive: true });
  addEventListener("keydown", despertar, { capture: true });
  function sonar(k, espera = 60) {
    if (!conSonido() || !ctx || !buf[k] || document.hidden) return;
    const ahora = performance.now(); if (ahora - (ult[k] || 0) < espera) return; ult[k] = ahora;
    try {
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf[k]; s.playbackRate.value = k === "logro" || k === "abrir" || k === "latido" ? 1 : 0.96 + Math.random() * 0.08; g.gain.value = VOL[k];
      s.connect(g); g.connect(ctx.destination); s.start();
    } catch (e) { /* nada */ }
  }
  // Clic suave al tocar botones y enlaces: solo con un toque de verdad (no al apoyar el dedo para bajar)
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("button, a[href], summary, label, [role=button], input[type=checkbox], input[type=range]");
    if (b && b.matches("input[type=checkbox], .aj-switch, .aj-switch *")) { sonar("cambio", 50); return; }
    if (b && !b.disabled && !b.closest(".ml-hojas") && !b.matches("[data-fa], [data-capa], #d-hecho, #jitas-hecho, .d-check")) sonar("clic", 50);
  }, { passive: true });
  // Al ir bajando mientras se estudia, el roce del papel (suave y no muy seguido)
  let acum = 0, ultY = scrollY;
  addEventListener("scroll", () => {
    const y = scrollY, d = Math.abs(y - ultY); ultY = y;
    if (!location.hash.startsWith("#/leer/") && !location.hash.startsWith("#/tefila/")) { acum = 0; return; }
    acum += d;
    if (acum > 650) { acum = 0; sonar("papel", 1100); }
  }, { passive: true });

  /* ---------- Menú de idiomas ---------- */
  const IDIOMAS = [["es", "Español", "ES"], ["en", "English", "EN"], ["he", "עברית", "עב"]];
  let abierto = null;
  function cerrarMenu() {
    if (!abierto) return;
    const m = abierto; abierto = null;
    if (m._btn) m._btn.setAttribute("aria-expanded", "false");
    m.classList.add("sale");
    setTimeout(() => m.remove(), 180);
    document.removeEventListener("pointerdown", fuera, true);
    document.removeEventListener("keydown", tecla, true);
  }
  const fuera = (e) => { if (abierto && !abierto.contains(e.target) && !(abierto._btn && abierto._btn.contains(e.target))) cerrarMenu(); };
  const tecla = (e) => { if (e.key === "Escape") { e.stopPropagation(); cerrarMenu(); } };
  // btn: botón de donde sale · actual: idioma elegido · arriba: se despliega hacia arriba
  function menuIdioma(btn, actual, alElegir, op = {}) {
    if (abierto) { const era = abierto._btn === btn; cerrarMenu(); if (era) return; }
    const r = btn.getBoundingClientRect(), arriba = !!op.arriba;
    const m = document.createElement("div");
    m.className = "menu-idioma " + (arriba ? "arriba" : "abajo"); m.setAttribute("role", "menu"); m._btn = btn;
    m.innerHTML = (op.titulo ? `<small>${op.titulo}</small>` : "") + IDIOMAS.map(([k, nombre, corto]) =>
      `<button role="menuitemradio" aria-checked="${k === actual}" data-l="${k}"><span class="mi-badge" ${k === "he" ? 'lang="he"' : ""}>${corto}</span><span class="mi-nom" ${k === "he" ? 'lang="he"' : ""}>${nombre}</span><span class="mi-ok" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span></button>`).join("");
    document.body.appendChild(m);
    const w = m.offsetWidth, h = m.offsetHeight;
    const cx = r.left + r.width / 2, izq = Math.max(8, Math.min(innerWidth - w - 8, cx - w / 2));
    m.style.left = izq + "px";
    m.style.top = (arriba ? Math.max(8, r.top - h - 10) : Math.min(innerHeight - h - 8, r.bottom + 10)) + "px";
    m.style.transformOrigin = `${cx - izq}px ${arriba ? "100%" : "0"}`;
    m.addEventListener("click", (e) => {
      const b = e.target.closest("[data-l]"); if (!b) return;
      const l = b.dataset.l; cerrarMenu(); if (l !== actual) alElegir(l);
    });
    abierto = m; btn.setAttribute("aria-expanded", "true");
    const elegido = m.querySelector('[aria-checked="true"]') || m.querySelector("button");
    if (elegido) elegido.focus({ preventScroll: true });
    setTimeout(() => { document.addEventListener("pointerdown", fuera, true); document.addEventListener("keydown", tecla, true); }, 0);
  }
  addEventListener("hashchange", cerrarMenu);
  addEventListener("resize", cerrarMenu);

  const sonido = (k) => sonar(k, 0);
  return { sonar, sonido, menuIdioma, cerrarMenu, conSonido };
})();
