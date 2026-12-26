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

  /* ---------- Lista para elegir (reemplaza al selector del teléfono, con el mismo estilo que el menú de idiomas) ---------- */
  const escH = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function menuLista(btn, sel) {
    if (abierto) { const era = abierto._btn === btn; cerrarMenu(); if (era) return; }
    const r = btn.getBoundingClientRect(), abajo = innerHeight - r.bottom, arriba = abajo < 260 && r.top > abajo;
    const m = document.createElement("div"); m.className = "menu-idioma menu-lista " + (arriba ? "arriba" : "abajo"); m.setAttribute("role", "listbox"); m._btn = btn;
    m.innerHTML = [...sel.options].map((o, i) => `<button type="button" role="option" aria-checked="${i === sel.selectedIndex}" aria-selected="${i === sel.selectedIndex}" data-i="${i}"><span class="mi-nom">${escH(o.textContent)}</span><span class="mi-ok" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>`).join("");
    m.style.width = Math.min(innerWidth - 16, Math.max(r.width, 220)) + "px"; m.style.maxHeight = Math.min(360, (arriba ? r.top : abajo) - 20) + "px";
    document.body.appendChild(m);
    m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, r.left)) + "px";
    m.style.top = (arriba ? r.top - m.offsetHeight - 8 : r.bottom + 8) + "px"; m.style.transformOrigin = arriba ? "50% 100%" : "50% 0";
    m.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (!b) return; cerrarMenu(); btn.focus({ preventScroll: true }); if (+b.dataset.i !== sel.selectedIndex) { sel.selectedIndex = +b.dataset.i; sel.dispatchEvent(new Event("change", { bubbles: true })); } });
    abierto = m; btn.setAttribute("aria-expanded", "true");
    const el = m.querySelector('[aria-checked="true"]'); if (el) { m.scrollTop = el.offsetTop - m.clientHeight / 2 + 22; el.focus({ preventScroll: true }); }
    setTimeout(() => { document.addEventListener("pointerdown", fuera, true); document.addEventListener("keydown", tecla, true); }, 0);
  }
  function vestirSelect(sel) {
    if (sel._btn || sel.multiple) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "entrada sel-btn"; b.setAttribute("aria-haspopup", "listbox"); b.setAttribute("aria-expanded", "false");
    const pintar = () => { const o = sel.options[sel.selectedIndex]; b.textContent = o ? o.textContent : ""; };
    sel._btn = b; sel.classList.add("sel-real"); sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true"); sel.after(b); pintar();
    sel.addEventListener("change", pintar); b.onclick = (e) => { e.preventDefault(); menuLista(b, sel); };
  }

  /* ---------- Botones para elegir uno: lo dorado se desliza de uno a otro ---------- */
  function ubicar(sg) {
    const b = sg.querySelector(':scope > button[aria-pressed="true"]'); if (!b || !b.offsetWidth) return;
    [["--sx", b.offsetLeft], ["--sy", b.offsetTop], ["--sw", b.offsetWidth], ["--sh", b.offsetHeight]].forEach(([k, v]) => sg.style.setProperty(k, v + "px"));
    if (!sg.classList.contains("vivo")) { sg.classList.add("vivo"); void sg.offsetWidth; requestAnimationFrame(() => sg.classList.add("anda")); }
  }
  function mejorar(raiz) {
    if (!raiz) return;
    raiz.querySelectorAll(".seg").forEach(ubicar);
    raiz.querySelectorAll("select.entrada").forEach(vestirSelect);
  }
  const hojaEl = document.getElementById("hoja");
  if (hojaEl) new MutationObserver((l) => {
    const sg = new Set(); let nuevos = false;
    l.forEach((x) => { if (x.type === "childList") nuevos = nuevos || [...x.addedNodes].some((n) => n.nodeType === 1 && !n.classList.contains("sel-btn")); else if (x.target.parentElement && x.target.parentElement.classList.contains("seg")) sg.add(x.target.parentElement); });
    if (nuevos) mejorar(hojaEl); else sg.forEach(ubicar);
  }).observe(hojaEl, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-pressed"] });
  addEventListener("resize", () => mejorar(hojaEl));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => mejorar(hojaEl));

  /* ---------- Desplegables (<details>): se abren y se cierran deslizando, en toda la app ---------- */
  document.addEventListener("click", (e) => {
    const s = e.target.closest && e.target.closest("summary"); if (!s || e.defaultPrevented) return;
    if (e.target.closest("button, a, input, select, textarea")) return;
    const d = s.parentElement; if (!d || d.tagName !== "DETAILS" || !d.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    const abrir = !d.open || d.classList.contains("cerrando"), de = d.offsetHeight;
    if (d._an) { d._an.onfinish = null; d._an.cancel(); }
    let a;
    if (abrir) { d.classList.remove("cerrando"); d.open = true; a = d.offsetHeight; }
    else { d.classList.add("cerrando"); const c = getComputedStyle(d); a = s.offsetHeight + parseFloat(c.paddingTop) + parseFloat(c.paddingBottom) + parseFloat(c.borderTopWidth) + parseFloat(c.borderBottomWidth); }
    d.style.overflow = "hidden";
    d._an = d.animate([{ height: de + "px" }, { height: a + "px" }], { duration: Math.min(420, 240 + Math.abs(a - de) * 0.12), easing: "cubic-bezier(.32,.72,0,1)" });
    d._an.onfinish = () => { d._an = null; d.style.overflow = ""; if (!abrir) { d.open = false; d.classList.remove("cerrando"); } };
  });

  const sonido = (k) => sonar(k, 0);
  return { sonar, sonido, menuIdioma, cerrarMenu, conSonido, mejorar };
})();
