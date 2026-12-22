// Jabruta · «Instalar la app»: en Android y computadora abre la instalación del navegador;
// en iPhone (y donde el navegador no la ofrece) explica los pasos uno por uno, con un dibujo de dónde tocar.
(function () {
  let aviso = null, $c = null;
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); aviso = e; pintarBoton(); });
  addEventListener("appinstalled", () => { aviso = null; cerrar(); pintarBoton(true); });
  const instalada = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const idi = () => { const x = window.Jabruta && window.Jabruta.x, l = x && x.prefs && x.prefs.idiomaApp; return l === "en" || l === "he" ? l : "es"; };
  const U = navigator.userAgent;
  function equipo() {
    const ios = /iPhone|iPad|iPod/.test(U) || (/Macintosh/.test(U) && navigator.maxTouchPoints > 1);
    if (/FBAN|FBAV|Instagram|WhatsApp|Line\/|TikTok|musical_ly|Snapchat|GSA\//.test(U) || (/Android/.test(U) && /; wv\)/.test(U))) return ios ? "dentro-ios" : "dentro-and";
    if (ios) return /CriOS/.test(U) ? "chrome-ios" : /FxiOS|EdgiOS|OPT\/|OPiOS|DuckDuckGo|Brave/.test(U) ? "otro-ios" : "safari-ios";
    if (/Android/.test(U)) return /SamsungBrowser/.test(U) ? "samsung" : "android";
    if (/Macintosh/.test(U) && /Safari\//.test(U) && !/Chrome|Chromium|Edg|Firefox/.test(U)) return "mac-safari";
    return "compu";
  }

  /* ---------- Dibujos: un celu con el lugar exacto marcado ---------- */
  const IC = {
    comp: (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M0-9V4M-4-5.500 0-9.500l4 4M-4-1h-3V9H7V-1H4"/></g>`.replace(/\.500/g, ".5"),
    mas: (x, y) => `<g transform="translate(${x} ${y})" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="-7" y="-7" width="14" height="14" rx="3"/><path d="M-3.500 0h7M0-3.500v7"/></g>`.replace(/\.500/g, ".5"),
    pts: (x, y, v) => [-5, 0, 5].map((d) => `<circle cx="${v ? x : x + d}" cy="${v ? y + d : y}" r="1.7" fill="currentColor"/>`).join(""),
  };
  const pulso = (x, y, r = 15) => `<circle class="ins-pulso" cx="${x}" cy="${y}" r="${r}"/><circle class="ins-aro" cx="${x}" cy="${y}" r="${r}"/>`;
  const txt = (x, y, s, o = "") => `<text x="${x}" y="${y}" ${o}>${s}</text>`;
  const celu = (d) => `<svg class="ins-dib" viewBox="0 0 160 210" role="img" aria-hidden="true" direction="ltr"><rect class="ins-marco" x="22" y="3" width="116" height="204" rx="20"/><g class="ins-pant">${d}</g></svg>`;
  const pag = `<image href="assets/icon-192.png" x="62" y="62" width="36" height="36" clip-path="inset(0 round 9px)"/><rect class="ins-lin" x="50" y="108" width="60" height="5" rx="2.5"/><rect class="ins-lin" x="58" y="119" width="44" height="5" rx="2.5"/>`;
  const barraAb = (d) => `<rect class="ins-barra" x="29" y="176" width="102" height="24" rx="12"/>${d}`;
  const barraAr = (d) => `<rect class="ins-barra" x="29" y="16" width="102" height="22" rx="11"/>${txt(42, 30.5, "jabruta.com", 'class="ins-url"')}${d}`;
  const menu = (T) => `<rect class="ins-menu" x="29" y="84" width="102" height="112" rx="12"/><rect class="ins-lin" x="39" y="96" width="50" height="5" rx="2.5"/><rect class="ins-lin" x="39" y="112" width="62" height="5" rx="2.5"/>
    <rect class="ins-sel" x="33" y="126" width="94" height="24" rx="7"/>${txt(39, 141, T, 'class="ins-op"')}<g transform="translate(23.6 27.6) scale(.8)">${IC.mas(118, 138)}</g><rect class="ins-lin" x="39" y="162" width="56" height="5" rx="2.5"/><rect class="ins-lin" x="39" y="178" width="46" height="5" rx="2.5"/>`;
  const confirmar = (T) => `<rect class="ins-menu" x="29" y="62" width="102" height="134" rx="12"/><image href="assets/icon-192.png" x="38" y="98" width="28" height="28" clip-path="inset(0 round 7px)"/>${txt(73, 115, "Jabruta", 'class="ins-op"')}
    <rect class="ins-sel" x="86" y="69" width="40" height="17" rx="8.5"/>${txt(106, 81, T, 'class="ins-op" text-anchor="middle"')}<rect class="ins-lin" x="38" y="140" width="80" height="5" rx="2.5"/>${pulso(106, 77.5, 19)}`;
  const inicio = [0, 1, 2].map((f) => [0, 1, 2].map((c) => f === 1 && c === 1 ? `<image class="ins-app" href="assets/icon-192.png" x="66" y="78" width="28" height="28" clip-path="inset(0 round 7px)"/>${txt(80, 117, "Jabruta", 'class="ins-op" text-anchor="middle"')}` : `<rect class="ins-lin" x="${34 + c * 32}" y="${34 + f * 44}" width="28" height="28" rx="7"/>`).join("")).join("");

  const TX = {
    es: { boton: "Instalar app", sub: "Se abre directo desde tu pantalla de inicio, como cualquier app.", tit: "Instalá Jabruta", intro: "Así se abre directo y a pantalla completa. Son unos pocos toques:",
      paso: (a, b) => `Paso ${a} de ${b}`, sig: "Siguiente", otra: "Ver los pasos otra vez", noSale: "¿No te sale la opción?", cerrar: "Cerrar", copiar: "Copiar enlace", copiado: "¡Copiado!", ya: "Ya la tenés instalada", yaSub: "Estás usando Jabruta como app.",
      agregarIOS: "Agregar a inicio", agregarAnd: "Instalar app", agregar: "Agregar", instalar: "Instalar",
      listo: ["¡Listo!", "Abrí Jabruta desde el ícono nuevo. Si habías descargado libros acá, en iPhone hay que bajarlos de nuevo desde la app."], listoAnd: ["¡Listo!", "Ahora abrí Jabruta desde el ícono nuevo de tu pantalla."],
      safari: ["Tocá Compartir", "Es el cuadrado con la flecha, abajo. Si no lo ves, tocá primero los tres puntitos ••• y después «Compartir»."], chromeIOS: ["Tocá Compartir", "Es el cuadrado con la flecha, arriba a la derecha, al lado de la dirección."], otroIOS: ["Tocá Compartir", "Es el cuadrado con la flecha. En algunos navegadores está adentro del menú."],
      agr: ["«Agregar a inicio»", "Bajá un poco en la lista y tocá la opción del cuadradito con un +. También puede decir «Añadir a pantalla de inicio». Si no está, tocá «Ver más»."], conf: ["Tocá «Agregar»", "Está arriba a la derecha. Si aparece «Abrir como app web», dejalo prendido."],
      menuAnd: ["Abrí el menú", "Son los tres puntitos, arriba a la derecha."], menuSam: ["Abrí el menú", "Son las tres rayitas, abajo a la derecha."], instAnd: ["«Instalar app»", "También puede decir «Agregar a la pantalla principal»."], confAnd: ["Tocá «Instalar»", "Confirmá en el cartel que aparece."],
      dentroIOS: ["Primero abrila en Safari", "Estás adentro de otra app y desde acá no se puede. Copiá el enlace, abrí Safari y pegalo ahí."], dentroAnd: ["Primero abrila en Chrome", "Estás adentro de otra app y desde acá no se puede. Copiá el enlace, abrí Chrome y pegalo ahí."],
      compu: ["Buscá el ícono de instalar", "En Chrome o Edge está a la derecha de la dirección: una pantallita con una flecha. También en el menú, como «Instalar Jabruta»."], mac: ["Archivo → Agregar al Dock", "En Safari, tocá «Archivo» en el menú de arriba y elegí «Agregar al Dock»."],
      ayuda: { ios: "Abrí jabruta.com en Safari: ahí siempre aparece. Si estás en modo privado, abrila en una pestaña normal. Y si ya la tenés en la pantalla de inicio, no hace falta instalarla de nuevo.", and: "Abrí jabruta.com en Chrome, fuera del modo incógnito. Si ya la tenés instalada, la opción no aparece.", compu: "Probá con Chrome o Edge: Firefox no permite instalar páginas en la computadora. Si ya la tenés instalada, la opción no aparece." } },
    en: { boton: "Install app", sub: "Opens straight from your home screen, like any app.", tit: "Install Jabruta", intro: "It opens directly and full screen. Just a few taps:",
      paso: (a, b) => `Step ${a} of ${b}`, sig: "Next", otra: "See the steps again", noSale: "Can't find the option?", cerrar: "Close", copiar: "Copy link", copiado: "Copied!", ya: "Already installed", yaSub: "You're using Jabruta as an app.",
      agregarIOS: "Add to Home", agregarAnd: "Install app", agregar: "Add", instalar: "Install",
      listo: ["Done!", "Open Jabruta from the new icon. If you had downloaded books here, on iPhone you need to download them again in the app."], listoAnd: ["Done!", "Now open Jabruta from the new icon on your screen."],
      safari: ["Tap Share", "It's the square with an arrow, at the bottom. If you don't see it, tap the three dots ••• first, then “Share”."], chromeIOS: ["Tap Share", "It's the square with an arrow, top right, next to the address."], otroIOS: ["Tap Share", "It's the square with an arrow. In some browsers it's inside the menu."],
      agr: ["“Add to Home Screen”", "Scroll down a little and tap the option with the + square. If it isn't there, tap “View more”."], conf: ["Tap “Add”", "It's at the top right. If you see “Open as Web App”, leave it on."],
      menuAnd: ["Open the menu", "The three dots at the top right."], menuSam: ["Open the menu", "The three lines at the bottom right."], instAnd: ["“Install app”", "It may also say “Add to Home screen”."], confAnd: ["Tap “Install”", "Confirm in the box that appears."],
      dentroIOS: ["Open it in Safari first", "You're inside another app, and it can't be done from here. Copy the link, open Safari and paste it there."], dentroAnd: ["Open it in Chrome first", "You're inside another app, and it can't be done from here. Copy the link, open Chrome and paste it there."],
      compu: ["Find the install icon", "In Chrome or Edge it's to the right of the address: a small screen with an arrow. It's also in the menu, as “Install Jabruta”."], mac: ["File → Add to Dock", "In Safari, open “File” in the top menu and choose “Add to Dock”."],
      ayuda: { ios: "Open jabruta.com in Safari: it's always there. If you're in private mode, use a normal tab. If it's already on your home screen, there's no need to install it again.", and: "Open jabruta.com in Chrome, not in incognito. If it's already installed, the option doesn't appear.", compu: "Try Chrome or Edge: Firefox can't install websites on a computer. If it's already installed, the option doesn't appear." } },
    he: { boton: "התקנת האפליקציה", sub: "נפתחת ישר ממסך הבית, כמו כל אפליקציה.", tit: "התקנת חברותא", intro: "כך היא נפתחת ישר ובמסך מלא. רק כמה לחיצות:",
      paso: (a, b) => `שלב ${a} מתוך ${b}`, sig: "הבא", otra: "לראות שוב את השלבים", noSale: "לא מוצאים את האפשרות?", cerrar: "סגירה", copiar: "העתקת הקישור", copiado: "הועתק!", ya: "האפליקציה כבר מותקנת", yaSub: "אתם משתמשים בחברותא כאפליקציה.",
      agregarIOS: "הוספה למסך הבית", agregarAnd: "התקנת אפליקציה", agregar: "הוספה", instalar: "התקנה",
      listo: ["זהו!", "פתחו את חברותא מהסמל החדש. אם הורדתם כאן ספרים, באייפון צריך להוריד אותם שוב מתוך האפליקציה."], listoAnd: ["זהו!", "עכשיו פתחו את חברותא מהסמל החדש במסך."],
      safari: ["לחצו על שיתוף", "הריבוע עם החץ, למטה. אם לא רואים אותו, לחצו קודם על שלוש הנקודות ••• ואז «שיתוף»."], chromeIOS: ["לחצו על שיתוף", "הריבוע עם החץ, למעלה, ליד הכתובת."], otroIOS: ["לחצו על שיתוף", "הריבוע עם החץ. בחלק מהדפדפנים הוא בתוך התפריט."],
      agr: ["«הוספה למסך הבית»", "גללו מעט ולחצו על האפשרות עם הריבוע והסימן +."], conf: ["לחצו על «הוספה»", "בחלק העליון של המסך. אם מופיע «פתיחה כיישום אינטרנט», השאירו דלוק."],
      menuAnd: ["פתחו את התפריט", "שלוש הנקודות למעלה."], menuSam: ["פתחו את התפריט", "שלושת הקווים למטה."], instAnd: ["«התקנת אפליקציה»", "ייתכן שיהיה כתוב «הוספה למסך הבית»."], confAnd: ["לחצו על «התקנה»", "אשרו בחלון שמופיע."],
      dentroIOS: ["קודם פתחו ב־Safari", "אתם בתוך אפליקציה אחרת, ומכאן אי אפשר. העתיקו את הקישור, פתחו את Safari והדביקו שם."], dentroAnd: ["קודם פתחו ב־Chrome", "אתם בתוך אפליקציה אחרת, ומכאן אי אפשר. העתיקו את הקישור, פתחו את Chrome והדביקו שם."],
      compu: ["חפשו את סמל ההתקנה", "ב־Chrome או Edge הוא ליד הכתובת: מסך קטן עם חץ. וגם בתפריט."], mac: ["קובץ ← הוספה ל־Dock", "ב־Safari, פתחו «קובץ» בתפריט העליון ובחרו «הוספה ל־Dock»."],
      ayuda: { ios: "פתחו את jabruta.com ב־Safari: שם זה תמיד מופיע. אם אתם בגלישה פרטית, עברו ללשונית רגילה.", and: "פתחו את jabruta.com ב־Chrome, לא במצב גלישה בסתר. אם כבר מותקנת, האפשרות לא מופיעה.", compu: "נסו ב־Chrome או Edge. אם כבר מותקנת, האפשרות לא מופיעה." } },
  };

  function pasos(e, T) {
    const compu = `<svg class="ins-dib ins-ancho" viewBox="0 0 220 150" aria-hidden="true"><rect class="ins-marco" x="6" y="6" width="208" height="138" rx="12"/><rect class="ins-barra" x="18" y="18" width="184" height="22" rx="11"/>${txt(32, 32.5, "jabruta.com", 'class="ins-url"')}
      <g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M186 23h-9v10h15v-4M184.500 36h-4M188.500 21v7M185.500 25.500l3 3 3-3"/></g>${pulso(185, 29, 14)}<image href="assets/icon-192.png" x="91" y="66" width="38" height="38" clip-path="inset(0 round 9px)"/></svg>`.replace(/(\d)\.500/g, "$1.5");
    const ini = celu(inicio);
    const ios = (a, donde) => [[a, donde], [T.agr, celu(menu(T.agregarIOS) + pulso(118, 138, 11))], [T.conf, celu(confirmar(T.agregar))], [T.listo, ini]];
    const and = (a, donde) => [[a, donde], [T.instAnd, celu(menu(T.agregarAnd) + pulso(118, 138, 11))], [T.confAnd, celu(confirmar(T.instalar))], [T.listoAnd, ini]];
    switch (e) {
      case "safari-ios": return ios(T.safari, celu(pag + barraAb(IC.comp(80, 188) + txt(38, 191, "‹", 'class="ins-op"') + IC.pts(118, 188)) + pulso(80, 188)));
      case "chrome-ios": return ios(T.chromeIOS, celu(pag + barraAr(IC.comp(118, 27, .8)) + pulso(118, 27, 13)));
      case "otro-ios": return ios(T.otroIOS, celu(pag + barraAb(IC.comp(80, 188)) + pulso(80, 188)));
      case "samsung": return and(T.menuSam, celu(pag + barraAb(`<path d="M112 183h12M112 188h12M112 193h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`) + pulso(118, 188)));
      case "android": return and(T.menuAnd, celu(pag + barraAr(IC.pts(121, 27, true)) + pulso(121, 27, 13)));
      case "dentro-ios": return [[T.dentroIOS, null, true]];
      case "dentro-and": return [[T.dentroAnd, null, true]];
      case "mac-safari": return [[T.mac, compu]];
      default: return [[T.compu, compu]];
    }
  }

  let foco = null;
  function cerrar() { if (!$c) return; $c.remove(); $c = null; if (foco && foco.isConnected) try { foco.focus({ preventScroll: true }); } catch (e) { /* nada */ } }
  async function instalar() {
    if (aviso) { // el navegador lo puede hacer solo, con un toque
      const a = aviso; aviso = null;
      try { await a.prompt(); await a.userChoice; } catch (e) { guia(); }
      pintarBoton(); return;
    }
    guia();
  }
  function guia() {
    const l = idi(), T = TX[l], eq = equipo(), P = pasos(eq, T), n = P.length > 1 ? P.length - 1 : 0;
    const esIOS = /ios/.test(eq), ayuda = T.ayuda[esIOS ? "ios" : /and|samsung/.test(eq) ? "and" : "compu"];
    cerrar(); foco = document.activeElement;
    $c = document.createElement("div"); $c.className = "ins-capa"; $c.dir = l === "he" ? "rtl" : "ltr";
    $c.innerHTML = `<div class="ins-caja" role="dialog" aria-modal="true" aria-labelledby="ins-t"><button type="button" class="ins-x" data-x aria-label="${T.cerrar}">×</button>
      <h2 id="ins-t">${T.tit}</h2><p class="ins-intro">${T.intro}</p>
      <div class="ins-tira" tabindex="-1">${P.map(([x, dib, cop], i) => `<section class="ins-paso">${dib || `<img class="ins-ico" src="assets/icon-192.png" alt="" width="84" height="84">`}
        ${n && i < n ? `<small>${T.paso(i + 1, n)}</small>` : ""}<h3>${x[0]}</h3><p>${x[1]}</p>${cop ? `<button type="button" class="btn" data-copiar>${T.copiar}</button>` : ""}</section>`).join("")}</div>
      ${n ? `<div class="ins-ptos" aria-hidden="true">${P.map((x, i) => `<i class="${i ? "" : "act"}"></i>`).join("")}</div>` : ""}
      <button type="button" class="btn pri ins-sig">${n ? T.sig : T.cerrar}</button>
      <button type="button" class="ins-no" aria-expanded="false">${T.noSale}</button><p class="ins-ayuda" hidden>${ayuda}</p></div>`;
    document.body.appendChild($c);
    const $ = (s) => $c.querySelector(s), tira = $(".ins-tira"), secs = [...$c.querySelectorAll(".ins-paso")], pts = [...$c.querySelectorAll(".ins-ptos i")];
    let act = 0;
    const marcar = (i) => { act = i; pts.forEach((p, k) => p.classList.toggle("act", k === i)); if (n) $(".ins-sig").textContent = i === n ? T.otra : T.sig; };
    const ir = (i) => { tira.scrollTo({ left: (l === "he" ? -1 : 1) * i * tira.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
    tira.addEventListener("scroll", () => { const i = Math.max(0, Math.min(secs.length - 1, Math.round(Math.abs(tira.scrollLeft) / Math.max(1, tira.clientWidth)))); if (i !== act) marcar(i); }, { passive: true });
    $(".ins-sig").onclick = () => (n ? ir(act === n ? 0 : act + 1) : cerrar());
    $(".ins-no").onclick = (e) => { const a = $(".ins-ayuda"); a.hidden = !a.hidden; e.currentTarget.setAttribute("aria-expanded", String(!a.hidden)); if (!a.hidden) a.scrollIntoView({ block: "nearest" }); };
    const cp = $("[data-copiar]"); if (cp) cp.onclick = async () => {
      try { await navigator.clipboard.writeText("https://jabruta.com"); } catch (e) { const ta = document.createElement("textarea"); ta.value = "https://jabruta.com"; $c.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
      cp.textContent = T.copiado;
    };
    $c.addEventListener("click", (e) => { e.stopPropagation(); if (e.target === $c || e.target.closest("[data-x]")) cerrar(); });
    $(".ins-sig").focus({ preventScroll: true });
  }
  addEventListener("keydown", (e) => { if ($c && e.key === "Escape") { e.stopPropagation(); cerrar(); } }, true);

  /* ---------- Fila en Ajustes ---------- */
  const ICONO = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M12 7v7M9 11.500l3 3 3-3M10.500 18.500h3"/></svg>'.replace(/\.500/g, ".5");
  const dentro = (ya) => { const T = TX[idi()], si = ya || instalada();
    return `<span class="ins-fila-ic">${ICONO}</span><span class="ins-fila-tx"><b>${si ? T.ya : T.tit}</b><small>${si ? T.yaSub : T.sub}</small></span>${si ? '<span class="ins-ok" aria-hidden="true">✓</span>' : `<button type="button" class="btn pri" data-instalar>${T.boton}</button>`}`; };
  const htmlAjustes = () => `<div class="ins-fila">${dentro()}</div>`;
  function pintarBoton(ya) { document.querySelectorAll(".ins-fila").forEach((f) => (f.innerHTML = dentro(ya))); }
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest("[data-instalar]")) { e.preventDefault(); instalar(); } });
  window.Instalar = { htmlAjustes, instalar, guia };
})();
