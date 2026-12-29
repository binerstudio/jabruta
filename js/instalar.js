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

  /* ---------- Voz de hombre: cómo escuchar cualquier texto con la voz del teléfono ----------
     Ojo: en iPhone, Apple no les presta a las páginas las voces que uno baja (bugs.webkit.org/show_bug.cgi?id=290497).
     Por eso la guía usa el lector del propio teléfono, que sí las usa y lee lo que hay en pantalla. */
  const TV = {
    es: { tit: "Escuchá con voz de hombre", intro: "Este teléfono no le da a Jabruta una voz de hombre. Se arregla una sola vez:", introOk: "Para sumar una voz de hombre mejor, o para que el teléfono te lea cualquier pantalla:", noSale: "¿No te sale?",
      acc: "Accesibilidad", voces: "Voces", leer: "Leer pantalla", ios: ["VoiceOver", "Zoom", "Texto flotante", "Lectura y voz"], esp: "Español", and: "Salida de texto a voz", sel: "Seleccionar para pronunciar",
      i: [["Entrá a Accesibilidad", "Salí de Jabruta y abrí la app Configuración del iPhone (en algunos dice «Ajustes»). Bajá un poco y tocá «Accesibilidad»."], ["Tocá «Lectura y voz»", "Está en la parte de «Visión». En iPhones con una versión anterior se llama «Contenido leído»."], ["Bajá una voz de hombre", "Tocá «Voces», después «Español», y elegí Juan, Jorge, Diego o Carlos. Tocá la nubecita para bajarla y dejala marcada."], ["Prendé «Leer pantalla»", "Volvé una pantalla atrás y activá el botón de «Leer pantalla» (o «Leer pantalla en voz alta»)."], ["Deslizá con dos dedos", "Abrí el texto en Jabruta y bajá dos dedos juntos desde el borde de arriba de la pantalla. El iPhone te lo lee con esa voz."]],
      a: [["Buscá la voz del teléfono", "Abrí los Ajustes del teléfono y, en el buscador de arriba, escribí «texto a voz». Tocá «Salida de texto a voz»."], ["Elegí una voz de hombre", "Tocá la ruedita, después «Instalar datos de voz» y «Español». Probá las voces y quedate con una de hombre."], ["Prendé el lector", "Volvé a Ajustes → Accesibilidad y activá «Seleccionar para pronunciar». Aparece un botoncito en la pantalla."], ["Tocá y escuchá", "Abrí el texto en Jabruta, tocá ese botoncito y después el párrafo que querés escuchar."]],
      c: [["Abrí Jabruta en Edge", "El navegador Microsoft Edge trae voces de hombre gratis, incluso una argentina. Entrá ahí a jabruta.com y tocá Escuchar."]],
      ay: (n) => `Los nombres pueden cambiar un poco según tu teléfono. ${n.length ? "Voces de hombre que ya encuentra Jabruta acá: " + n.join(", ") + "." : "Voces de hombre que encuentra Jabruta acá: ninguna."} Si no te sale, escribinos y te ayudamos.` },
    en: { tit: "Listen with a male voice", intro: "This phone doesn't give Jabruta a male voice. You only fix it once:", introOk: "To add a better male voice, or have the phone read any screen to you:", noSale: "Not working?",
      acc: "Accessibility", voces: "Voices", leer: "Speak Screen", ios: ["VoiceOver", "Zoom", "Hover Text", "Read & Speak"], esp: "English", and: "Text-to-speech", sel: "Select to Speak",
      i: [["Open Accessibility", "Leave Jabruta and open the iPhone's Settings app. Scroll down a little and tap “Accessibility”."], ["Tap “Read & Speak”", "It's under “Vision”. On older versions it's called “Spoken Content”."], ["Download a male voice", "Tap “Voices”, then “English”, and pick Aaron, Daniel, Evan or Tom. Tap the cloud to download it and leave it selected."], ["Turn on “Speak Screen”", "Go back one screen and switch on “Speak Screen”."], ["Swipe with two fingers", "Open the text in Jabruta and swipe down with two fingers from the top edge. The iPhone reads it with that voice."]],
      a: [["Find the phone's voice", "Open the phone's Settings and search for “text-to-speech”. Tap “Text-to-speech output”."], ["Pick a male voice", "Tap the gear, then “Install voice data” and your language. Try the voices and keep a male one."], ["Turn on the reader", "Go to Settings → Accessibility and switch on “Select to Speak”. A small button appears on screen."], ["Tap and listen", "Open the text in Jabruta, tap that small button and then the paragraph you want to hear."]],
      c: [["Open Jabruta in Edge", "Microsoft Edge comes with free male voices. Open jabruta.com there and tap Listen."]],
      ay: (n) => `Names may vary a little on your phone. ${n.length ? "Male voices Jabruta already finds here: " + n.join(", ") + "." : "Male voices Jabruta finds here: none."} If it doesn't work, write to us and we'll help.` },
    he: { tit: "להאזין בקול גברי", intro: "הטלפון הזה לא נותן לחברותא קול גברי. מסדרים את זה פעם אחת:", introOk: "כדי להוסיף קול גברי טוב יותר, או שהטלפון יקריא כל מסך:", noSale: "לא מצליחים?",
      acc: "נגישות", voces: "קולות", leer: "הקראת המסך", ios: ["VoiceOver", "זום", "···", "הקראה"], esp: "English", and: "המרת טקסט לדיבור", sel: "הקראת טקסט נבחר",
      i: [["נכנסים לנגישות", "יוצאים מחברותא ופותחים את «הגדרות» של האייפון. גוללים מעט ונוגעים ב«נגישות»."], ["נוגעים בשורת ההקראה", "היא באזור «ראייה», עם סמל של בועת דיבור. השם משתנה לפי גרסת האייפון."], ["מורידים קול גברי", "נוגעים ב«קולות» ובוחרים שפה. שימו לב: בעברית אין באייפון קול גברי, אבל בספרדית (Juan) ובאנגלית (Daniel) יש. נוגעים בענן כדי להוריד."], ["מדליקים את הקראת המסך", "חוזרים מסך אחד אחורה ומפעילים את האפשרות להקריא את המסך."], ["מחליקים בשתי אצבעות", "פותחים את הטקסט בחברותא ומחליקים שתי אצבעות יחד מהקצה העליון כלפי מטה."]],
      a: [["מחפשים את קול הטלפון", "פותחים את הגדרות הטלפון ומחפשים «טקסט לדיבור»."], ["בוחרים קול גברי", "נוגעים בגלגל השיניים, ואז בהתקנת נתוני קול ובשפה. מנסים את הקולות ובוחרים קול גברי."], ["מדליקים את ההקראה", "בהגדרות ← נגישות מפעילים את הקראת הטקסט הנבחר. מופיע כפתור קטן על המסך."], ["נוגעים ומאזינים", "פותחים את הטקסט בחברותא, נוגעים בכפתור הקטן ואז בפסקה."]],
      c: [["פותחים את חברותא ב־Edge", "בדפדפן Microsoft Edge יש קולות גבריים בחינם. נכנסים שם ל־jabruta.com ונוגעים בהאזנה."]],
      ay: (n) => `השמות עשויים להשתנות מעט בין טלפונים. ${n.length ? "קולות גבריים שחברותא מוצאת כאן: " + n.join(", ") + "." : "קולות גבריים שחברותא מוצאת כאן: אין."} אם זה לא מצליח, כתבו לנו ונעזור.` },
  };
  // Pantallas de la configuración del teléfono, con el renglón que hay que tocar marcado
  const lista = (titulo, filas, sel, der) => celu(`${txt(80, 30, titulo, 'class="ins-op" text-anchor="middle"')}<rect class="ins-menu" x="29" y="42" width="102" height="${filas.length * 32 + 4}" rx="12"/>` + filas.map((f, i) => { const y = 44 + i * 32; return `${i === sel ? `<rect class="ins-sel" x="32" y="${y + 1}" width="96" height="30" rx="8"/>` : ""}<circle class="ins-lin" cx="42" cy="${y + 16}" r="5"/>${f ? txt(51, y + 19, f, 'class="ins-op ins-chi"') : `<rect class="ins-lin" x="51" y="${y + 13.5}" width="${44 - (i % 2) * 10}" height="5" rx="2.5"/>`}`; }).join("") + (der ? der(44 + sel * 32 + 16) : pulso(122, 44 + sel * 32 + 16, 9)));
  const nube = (y) => `<g transform="translate(118 ${y})" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M-4 3a3.6 3.6 0 0 1-.4-7A4.800 4.800 0 0 1 5-3.200 3 3 0 0 1 5 3M.3-1V6M-2 3.800.3 6 2.600 3.800"/></g>${pulso(118, y, 11)}`.replace(/(\.\d)00/g, "$1");
  const llave = (y) => `<rect x="104" y="${y - 7}" width="24" height="14" rx="7" fill="#2F8A5B"/><circle cx="121" cy="${y}" r="5.500" fill="#fff"/>${pulso(116, y, 14)}`.replace(".500", ".5");
  const renglones = [60, 74, 88, 102, 124, 138, 152].map((y, i) => `<rect class="${i > 3 ? "ins-lin" : "ins-sel"}" x="38" y="${y}" width="${84 - (i % 3) * 12}" height="6" rx="3"/>`).join("");
  const dedos = celu(renglones + `<g class="ins-baja"><circle class="ins-aro" cx="70" cy="22" r="9"/><circle class="ins-aro" cx="92" cy="22" r="9"/><path d="M81 36v26M74 55l7 8 7-8" fill="none" stroke="#C9902B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`);
  const toca = celu(renglones + `<circle cx="116" cy="178" r="12" fill="#1F3B2D"/><path d="M110 174h12M110 178h12M110 182h7" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>${pulso(116, 178, 17)}`);
  function guiaVoz(nombres) {
    const V = TV[idi()], eq = equipo(), n = nombres || [], N = idi() === "he" ? ["Juan", "Jorge", "Diego", "Carlos"] : idi() === "en" ? ["Aaron", "Daniel", "Evan", "Tom"] : ["Juan", "Jorge", "Diego", "Carlos"];
    const P = /ios/.test(eq) ? [[V.i[0], lista(idi() === "he" ? "הגדרות" : idi() === "en" ? "Settings" : "Configuración", ["", "", V.acc, ""], 2)], [V.i[1], lista(V.acc, V.ios, 3)], [V.i[2], lista(V.voces, N, 0, nube)], [V.i[3], lista(V.ios[3], ["", V.leer, V.voces, ""], 1, llave)], [V.i[4], dedos]]
      : /and|samsung/.test(eq) ? [[V.a[0], lista(idi() === "he" ? "הגדרות" : idi() === "en" ? "Settings" : "Ajustes", ["", idi() === "es" ? "Texto a voz" : V.and, ""], 1)], [V.a[1], lista(V.voces, idi() === "es" ? ["Voz 1", "Voz 2", "Voz 3", "Voz 4"] : ["1", "2", "3", "4"], 2)], [V.a[2], lista(V.acc, ["", "", ""], 1, llave)], [V.a[3], toca]]
      : [[V.c[0], null]];
    guia({ T: Object.assign({}, TX[idi()], { tit: V.tit, intro: n.length ? V.introOk : V.intro, noSale: V.noSale }), P, ayuda: V.ay(n), todos: true, ico: "assets/rab/escucha.webp" });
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
  // op: otra guía con el mismo formato (la de la voz). Sin op, la de instalar.
  function guia(op) {
    const l = idi(), eq = equipo(), T = op ? op.T : TX[l], P = op ? op.P : pasos(eq, T), n = P.length > 1 ? P.length - 1 : 0, tot = op ? P.length : n;
    const esIOS = /ios/.test(eq), ayuda = op ? op.ayuda : T.ayuda[esIOS ? "ios" : /and|samsung/.test(eq) ? "and" : "compu"];
    cerrar(); foco = document.activeElement;
    $c = document.createElement("div"); $c.className = "ins-capa"; $c.dir = l === "he" ? "rtl" : "ltr";
    $c.innerHTML = `<div class="ins-caja" role="dialog" aria-modal="true" aria-labelledby="ins-t"><button type="button" class="ins-x" data-x aria-label="${T.cerrar}">×</button>
      <h2 id="ins-t">${T.tit}</h2><p class="ins-intro">${T.intro}</p>
      <div class="ins-tira" tabindex="-1">${P.map(([x, dib, cop], i) => `<section class="ins-paso">${dib || (op ? `<img class="ins-rab" src="${op.ico}" alt="" width="140" height="210">` : `<img class="ins-ico" src="assets/icon-192.png" alt="" width="84" height="84">`)}
        ${n && i < tot ? `<small>${T.paso(i + 1, tot)}</small>` : ""}<h3>${x[0]}</h3><p>${x[1]}</p>${cop ? `<button type="button" class="btn" data-copiar>${T.copiar}</button>` : ""}</section>`).join("")}</div>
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
  window.Instalar = { htmlAjustes, instalar, guia: () => guia(), guiaVoz };
})();
