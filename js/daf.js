// Jabruta · Daf Iomi: el daf de hoy, la semana, el avance y el ciclo completo. Todo se calcula en el teléfono, sin internet.
(function () {
  "use strict";
  const J = () => window.Jabruta, X = () => window.Jabruta.x, E = () => window.Extras;
  const lg = () => (X() && X().prefs.idiomaApp) || "es";
  const L = (es, en, he) => ({ es, en, he })[lg()] || es;
  const L3 = (o) => o[lg()] || o.es;
  const esc = (s) => J().esc(s);
  // Ciclo 14: empezó el 5 de enero de 2020 y termina el 7 de junio de 2027. Cada ciclo son 2711 dapim.
  const INICIO = Date.UTC(2020, 0, 5) / 864e5, CICLO0 = 14, TOTAL = 2711;
  // id del libro, español, inglés, hebreo, primer daf, último daf, de qué trata (es, en, he)
  const M = [
    ["bavli-berajot", "Berajot", "Berachot", "ברכות", 2, 64, "El Shemá, la tefilá y las brajot", "The Shema, prayer and blessings", "קריאת שמע, תפילה וברכות"],
    ["bavli-shabat", "Shabat", "Shabbat", "שבת", 2, 157, "Las leyes de Shabat", "The laws of Shabbat", "הלכות שבת"],
    ["bavli-eruvin", "Eruvín", "Eruvin", "עירובין", 2, 105, "Hasta dónde se camina y se lleva en Shabat", "Walking and carrying limits on Shabbat", "תחומים והוצאה בשבת"],
    ["bavli-pesajim", "Pesajim", "Pesachim", "פסחים", 2, 121, "Jametz, matzá y el korbán de Pésaj", "Chametz, matzah and the Pesach offering", "חמץ, מצה וקרבן פסח"],
    ["ierushalmi-15", "Shekalim", "Shekalim", "שקלים", 2, 22, "La moneda anual para el Beit HaMikdash. Se estudia del Ierushalmi", "The yearly coin for the Temple. Studied from the Yerushalmi", "מחצית השקל. נלמדת מן הירושלמי"],
    ["bavli-yoma", "Yomá", "Yoma", "יומא", 2, 88, "El servicio de Iom Kipur", "The Yom Kippur service", "עבודת יום הכיפורים"],
    ["bavli-suka", "Sucá", "Sukkah", "סוכה", 2, 56, "La sucá y las cuatro especies", "The sukkah and the four species", "הסוכה וארבעת המינים"],
    ["bavli-beitza", "Beitzá", "Beitzah", "ביצה", 2, 40, "Las leyes de Iom Tov", "The laws of Yom Tov", "הלכות יום טוב"],
    ["bavli-rosh-hashana", "Rosh Hashaná", "Rosh Hashanah", "ראש השנה", 2, 35, "La luna nueva y el shofar", "The new moon and the shofar", "קידוש החודש ותקיעת שופר"],
    ["bavli-taanit", "Taanit", "Ta'anit", "תענית", 2, 31, "Los ayunos y el pedido de lluvia", "Fasts and praying for rain", "תעניות ותפילה על הגשמים"],
    ["bavli-meguila", "Meguilá", "Megillah", "מגילה", 2, 32, "Purim y la lectura de la Torá", "Purim and the Torah reading", "פורים וקריאת התורה"],
    ["bavli-moed-katan", "Moed Katán", "Moed Katan", "מועד קטן", 2, 29, "Jol HaMoed y las leyes de duelo", "Chol HaMoed and mourning", "חול המועד והלכות אבלות"],
    ["bavli-jaguiga", "Jaguigá", "Chagigah", "חגיגה", 2, 27, "Subir a Ierushalaim en las tres fiestas", "Going up to Jerusalem on the festivals", "העלייה לרגל"],
    ["bavli-yevamot", "Yevamot", "Yevamot", "יבמות", 2, 122, "Ibum y jalitzá", "Levirate marriage and chalitzah", "ייבום וחליצה"],
    ["bavli-ketubot", "Ketubot", "Ketubot", "כתובות", 2, 112, "La ketubá y las obligaciones del matrimonio", "The ketubah and duties in marriage", "הכתובה וחיובי הנישואין"],
    ["bavli-nedarim", "Nedarim", "Nedarim", "נדרים", 2, 91, "Los votos y cómo se anulan", "Vows and how they are annulled", "נדרים והתרתם"],
    ["bavli-nazir", "Nazir", "Nazir", "נזיר", 2, 66, "El que tomó el voto de nazir", "One who takes a nazirite vow", "דיני הנזיר"],
    ["bavli-sota", "Sotá", "Sotah", "סוטה", 2, 49, "La sotá, y lo que se dice en la lengua sagrada", "The sotah, and what is said in Hebrew", "הסוטה, והנאמרים בלשון הקודש"],
    ["bavli-guitin", "Guitín", "Gittin", "גיטין", 2, 90, "El guet, el documento de divorcio", "The get, the bill of divorce", "דיני הגט"],
    ["bavli-kidushin", "Kidushín", "Kiddushin", "קידושין", 2, 82, "Cómo se consagra el matrimonio", "How a marriage is made", "דיני הקידושין"],
    ["bavli-bava-kama", "Bava Kama", "Bava Kamma", "בבא קמא", 2, 119, "Los daños y cómo se pagan", "Damages and how they are paid", "נזיקין ותשלומיהם"],
    ["bavli-bava-metzia", "Bava Metziá", "Bava Metzia", "בבא מציעא", 2, 119, "Objetos perdidos, préstamos y trabajo", "Lost objects, loans and hired work", "מציאות, הלוואות ושכירות"],
    ["bavli-bava-batra", "Bava Batra", "Bava Batra", "בבא בתרא", 2, 176, "Vecinos, ventas y herencias", "Neighbors, sales and inheritance", "שכנים, מכירות וירושות"],
    ["bavli-sanhedrin", "Sanhedrín", "Sanhedrin", "סנהדרין", 2, 113, "Los tribunales, y el mundo venidero", "The courts, and the World to Come", "בתי הדין, וחלק לעולם הבא"],
    ["bavli-makot", "Makot", "Makkot", "מכות", 2, 24, "Testigos falsos, ciudades de refugio y azotes", "False witnesses, cities of refuge and lashes", "עדים זוממים, ערי מקלט ומלקות"],
    ["bavli-shevuot", "Shevuot", "Shevuot", "שבועות", 2, 49, "Los juramentos", "Oaths", "דיני השבועות"],
    ["bavli-avoda-zara", "Avodá Zará", "Avodah Zarah", "עבודה זרה", 2, 76, "Alejarse de la idolatría", "Keeping away from idolatry", "ההרחקה מעבודה זרה"],
    ["bavli-horaiot", "Horaiot", "Horayot", "הוריות", 2, 14, "Cuando el tribunal se equivoca", "When the court makes a mistake", "טעות בית הדין בהוראה"],
    ["bavli-zevajim", "Zevajim", "Zevachim", "זבחים", 2, 120, "Los korbanot de animales", "Animal offerings", "קרבנות הבהמה והעוף"],
    ["bavli-menajot", "Menajot", "Menachot", "מנחות", 2, 110, "Las ofrendas de harina, tzitzit y tefilín", "Flour offerings, tzitzit and tefillin", "המנחות, ציצית ותפילין"],
    ["bavli-julin", "Julín", "Chullin", "חולין", 2, 142, "Shejitá, trefot y carne con leche", "Shechitah, treifot, meat and milk", "שחיטה, טריפות ובשר בחלב"],
    ["bavli-bejorot", "Bejorot", "Bechorot", "בכורות", 2, 61, "Los primogénitos", "The firstborn", "דיני הבכורות"],
    ["bavli-arajin", "Arajín", "Arachin", "ערכין", 2, 34, "Donar al Beit HaMikdash según el valor de una persona", "Pledging a person's value to the Temple", "נדרי ערכין להקדש"],
    ["bavli-temura", "Temurá", "Temurah", "תמורה", 2, 34, "Cambiar un korbán por otro animal", "Exchanging an offering for another animal", "המרת בהמת קדשים"],
    ["bavli-keritot", "Keritot", "Keritot", "כריתות", 2, 28, "Las prohibiciones con karet y sus korbanot", "Sins punished by karet and their offerings", "איסורי כרת וקרבנותיהם"],
    ["bavli-meila", "Meilá", "Me'ilah", "מעילה", 2, 22, "El que usó algo sagrado del Beit HaMikdash", "Misusing Temple property", "הנהנה מן ההקדש"],
    ["mishna-51", "Kinim", "Kinnim", "קינים", 23, 25, "Korbanot de aves que se mezclaron. Es solo Mishná", "Bird offerings that got mixed up. Mishnah only", "קרבנות עוף שנתערבו. משנה בלבד"],
    ["bavli-tamid", "Tamid", "Tamid", "תמיד", 26, 33, "El servicio de cada día en el Beit HaMikdash", "The daily Temple service", "עבודת היום במקדש"],
    ["mishna-50", "Midot", "Middot", "מידות", 34, 37, "Las medidas del Beit HaMikdash. Es solo Mishná", "The measurements of the Temple. Mishnah only", "מידות בית המקדש. משנה בלבד"],
    ["bavli-nida", "Nidá", "Niddah", "נדה", 2, 73, "Las leyes de pureza familiar", "The laws of family purity", "הלכות נידה וטהרה"],
  ];
  let ac = 0; const T = M.map((m) => { const o = { ob: m[0], t: { es: m[1], en: m[2], he: m[3] }, a: m[4], b: m[5], d: { es: m[6], en: m[7], he: m[8] }, i: ac, n: m[5] - m[4] + 1, k: m[1].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ /g, "-") }; ac += o.n; return o; });
  const nDia = (d) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
  const deN = (n) => { const u = new Date(n * 864e5); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), 12); };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function dafDe(n) { const x = n - INICIO, c = Math.floor(x / TOTAL), i = x - c * TOTAL, m = T.find((y) => i < y.i + y.n); return { m, f: m.a + i - m.i, i, ciclo: CICLO0 + c, n }; }
  const num = (n) => (lg() === "he" ? J().gem(n) : n);
  const nombre = (x) => (lg() === "he" ? `${x.m.t.he} דף ${J().gem(x.f)}` : `${L3(x.m.t)} ${x.f}`);
  const civil = (d, op) => { const t = d.toLocaleDateString(lg() === "he" ? "he-IL" : lg() === "en" ? "en-GB" : "es", op || { weekday: "long", day: "numeric", month: "long" }); return t.charAt(0).toUpperCase() + t.slice(1); };

  /* Lo estudiado usa los mismos tildes de los libros: se guarda en la cuenta y suma en «Mi estudio» */
  const est = () => X().datos.est, ref = (m, f, l) => `${m.ob}.daf${f}${l}`;
  const lados = (m, f) => { const o = X().obraPorId(m.ob), S = o && (o.secciones || []).map((s) => s.id); if (!/^bavli/.test(m.ob)) return []; return ["a", "b"].filter((l) => !S || !S.length || S.includes(f + l)); };
  const hecho = (m, f) => !!(est()[ref(m, f, "a")] || est()[ref(m, f, "b")]);
  function marcar(m, f, si) {
    const ls = lados(m, f); (ls.length ? ls : ["a"]).forEach((l) => { if (si) est()[ref(m, f, l)] = { obra: m.ob, seccion: ls.length ? f + l : "1", at: Date.now() }; else delete est()[ref(m, f, l)]; });
    if (!si) ["a", "b"].forEach((l) => delete est()[ref(m, f, l)]);
    X().persistir("est"); if (si && window.UI && window.UI.sonido) try { window.UI.sonido("marcar"); } catch (e) { /* sin sonido */ }
  }
  const van = (m) => { let n = 0; for (let f = m.a; f <= m.b; f++) if (hecho(m, f)) n++; return n; };
  function racha() { let n = nDia(new Date()), r = 0; if (!hecho(dafDe(n).m, dafDe(n).f)) n--; while (r < 5000) { const x = dafDe(n - r); if (!hecho(x.m, x.f)) break; r++; } return r; }
  const CH = (izq) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${izq ? "m14.500 6-6 6 6 6" : "m9.500 6 6 6-6 6"}"/></svg>`;
  const tilde = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.200 4.200L19 7" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function hoy(n) {
    const { barra, pintar } = J(), v = E().SECC.daf, H = nDia(new Date()), x = dafDe(n), m = x.m, d = deN(n), ls = lados(m, x.f), ok = hecho(m, x.f), z = window.Luach.heb(d);
    barra({ titulo: L3(v.t), atras: n === H ? "#/explorar" : "#/daf" });
    const cual = n === H ? L("El daf de hoy", "Today's daf", "הדף של היום") : n === H + 1 ? L("El daf de mañana", "Tomorrow's daf", "הדף של מחר") : n === H - 1 ? L("El daf de ayer", "Yesterday's daf", "הדף של אתמול") : civil(d);
    const leer = ls.length ? ls.map((l) => `<a class="btn pri" href="#/leer/${m.ob}/${x.f}${l}">${esc(lg() === "he" ? (l === "a" ? "עמוד א׳" : "עמוד ב׳") : L("Lado ", "Side ") + (l === "a" ? "A" : "B"))}</a>`).join("") : X().obraPorId(m.ob) ? `<a class="btn pri" href="#/obra/${m.ob}">${esc(L("Abrir el libro", "Open the book", "לפתיחת הספר"))}</a>` : "";
    // La lista de comentaristas llega un momento después que la de libros: mientras, se muestran igual (Tamid no tiene)
    const nom = m.ob.replace("bavli-", ""), com = ls.length && nom !== "tamid" ? [["rashi", { es: "Rashi", en: "Rashi", he: "רש״י" }], ["tosafot", { es: "Tosafot", en: "Tosafot", he: "תוספות" }]].flatMap(([c, t]) => { const o = X().obraPorId(c + "-" + nom); return o || !(window.COMENTARIOS || []).length ? ls.filter((l) => !o || !(o.secciones || []).length || o.secciones.some((s) => s.id === x.f + l)).map((l) => `<a href="#/leer/${c}-${nom}/${x.f}${l}">${esc(L3(t))} ${lg() === "he" ? (l === "a" ? "ע״א" : "ע״ב") : l.toUpperCase()}</a>`) : []; }).join("") : "";
    const dom = n - d.getDay(), sem = [...Array(7).keys()].map((k) => { const y = dafDe(dom + k), e = deN(dom + k), h = hecho(y.m, y.f); return `<a href="#/daf/${iso(e)}" class="${h ? "ok" : ""}${dom + k === H ? " hoy" : ""}" ${dom + k === n ? 'aria-current="date"' : ""} aria-label="${esc(civil(e) + ": " + nombre(y))}"><small>${esc(lg() === "he" ? "אבגדהוש"[k] + "׳" : civil(e, { weekday: "short" }).replace(".", "").slice(0, 3))}</small><b>${num(y.f)}</b><i>${h ? tilde : ""}</i></a>`; }).join("");
    const v1 = van(m), tot = T.reduce((a, y) => a + van(y), 0), fin = deN(n + m.b - x.f), finC = deN(n + TOTAL - 1 - x.i), falta = TOTAL - 1 - x.i;
    pintar(`<section class="df-hoy"><div class="df-nav"><a href="#/daf/${iso(deN(n - 1))}" aria-label="${esc(L("Día anterior", "Previous day", "היום הקודם"))}">${CH(1)}</a><span><small>${esc(cual)}</small><i>${esc((n === H || Math.abs(n - H) === 1 ? civil(d) + " · " : "") + (lg() === "he" ? J().gem(z.d) + " ב" : z.d + " ") + (window.Apartados._.mes ? window.Apartados._.mes(z.m) : ""))}</i></span><a href="#/daf/${iso(deN(n + 1))}" aria-label="${esc(L("Día siguiente", "Next day", "היום הבא"))}">${CH(0)}</a></div>
        <p class="df-he" lang="he" dir="rtl">${lg() === "he" ? "" : `${m.t.he} · דף ${J().gem(x.f)}`}</p><h1>${esc(nombre(x))}</h1><p class="df-de">${esc(L3(m.d))}</p>
        <div class="df-leer">${leer}</div>${com ? `<div class="df-com">${com}</div>` : ""}
        <button class="df-ok" id="df-ok" aria-pressed="${ok}">${tilde}<span>${esc(ok ? L("Estudiado", "Studied", "נלמד") : L("Marcar como estudiado", "Mark as studied", "סימון כנלמד"))}</span></button></section>
      <nav class="df-sem" aria-label="${esc(L("La semana", "This week", "השבוע"))}">${sem}</nav>
      <div class="ap-marc"><div><b>${racha()}</b><small>${esc(L("días seguidos", "days in a row", "ימים ברצף"))}</small></div><div><b>${tot}</b><small>${esc(L("dapim estudiados", "dapim studied", "דפים שנלמדו"))}</small></div><div><b>${v1}/${m.n}</b><small>${esc(L("de " + m.t.es, "of " + m.t.en, "ממסכת " + m.t.he))}</small></div></div>
      <a class="df-siyum" href="#/daf/masejet-${m.k}"><span><small>${esc(L("Siyum de " + m.t.es, "Siyum of " + m.t.en, "סיום מסכת " + m.t.he))}</small><b>${esc(civil(fin, { weekday: "long", day: "numeric", month: "long" }))}</b></span><em>${esc(m.b === x.f ? L("¡Es hoy!", "Today!", "היום!") : L(`Faltan ${m.b - x.f} ${m.b - x.f === 1 ? "daf" : "dapim"}`, `${m.b - x.f} ${m.b - x.f === 1 ? "daf" : "dapim"} to go`, m.b - x.f === 1 ? "נותר דף אחד" : `נותרו ${m.b - x.f} דפים`))}</em></a>
      <h2 class="bj-cat">${esc(L("El ciclo ", "Cycle ", "המחזור ה־") + num(x.ciclo))}</h2>
      <div class="df-ciclo"><div class="ap-prog"><i style="width:${((x.i + 1) / TOTAL) * 100}%"></i></div><p>${esc(L(`Daf ${x.i + 1} de ${TOTAL}. El siyum del Shas es el ${civil(finC, { day: "numeric", month: "long", year: "numeric" }).toLowerCase()}${falta ? `, en ${falta} días` : ""}, y al día siguiente se vuelve a empezar por Berajot.`, `Daf ${x.i + 1} of ${TOTAL}. The Siyum HaShas is on ${civil(finC, { day: "numeric", month: "long", year: "numeric" })}${falta ? `, in ${falta} days` : ""}, and the next day Berachot begins again.`, `דף ${x.i + 1} מתוך ${TOTAL}. סיום הש״ס יחול ב־${civil(finC, { day: "numeric", month: "long", year: "numeric" })}${falta ? `, בעוד ${falta} ימים` : ""}, ולמחרת מתחילים שוב ממסכת ברכות.`))}</p><a class="btn" href="#/daf/masejtot">${esc(L("Ver todas las masejtot", "See all tractates", "לכל המסכתות"))}</a></div>
      <details class="df-que"><summary>${esc(L("¿Qué es el Daf Iomi?", "What is Daf Yomi?", "מהו הדף היומי?"))}</summary><p>${esc(L("Es estudiar una hoja de Guemará por día, los dos lados. Lo propuso Rab Meir Shapiro de Lublin en 1923, y desde entonces gente de todo el mundo estudia el mismo daf el mismo día. Así se termina todo el Shas en unos siete años y medio. No hace falta esperar a que empiece un ciclo: te sumás hoy.", "It means learning one folio of Gemara a day, both sides. Rabbi Meir Shapiro of Lublin proposed it in 1923, and since then people all over the world learn the same daf on the same day. That way the whole Shas is finished in about seven and a half years. You don't have to wait for a new cycle: join today.", "לימוד דף גמרא אחד בכל יום, משני צדדיו. את הרעיון הציע רבי מאיר שפירא מלובלין בשנת תרפ״ג, ומאז לומדים בכל העולם אותו דף באותו יום, ומסיימים את הש״ס בכשבע שנים וחצי. אין צורך לחכות למחזור חדש: אפשר להצטרף היום."))}</p></details>
      ${n === H ? "" : `<a class="btn sm-ex" href="#/daf">${esc(L("Volver al daf de hoy", "Back to today's daf", "חזרה לדף של היום"))}</a>`}`);
    document.getElementById("df-ok").onclick = () => { marcar(m, x.f, !ok); const y = scrollY; hoy(n); scrollTo(0, y); };
    afinar(n, 0);
  }

  // Cuando llega la lista de comentaristas, se saca lo que no existe en ese daf
  let espera = 0; const afinar = (n, k) => { clearTimeout(espera); if ((window.COMENTARIOS || []).length || k > 12) return; espera = setTimeout(() => { if (!document.querySelector(".df-hoy")) return; if ((window.COMENTARIOS || []).length) { const y = scrollY; hoy(n); scrollTo(0, y); } else afinar(n, k + 1); }, 700); };
  function lista() {
    const { barra, pintar } = J(), x = dafDe(nDia(new Date())), tot = T.reduce((a, y) => a + van(y), 0);
    barra({ titulo: L("Las masejtot", "The tractates", "המסכתות"), atras: "#/daf" });
    pintar(`<header class="sm-cab"><h1>${esc(L("Todo el Shas", "The whole Shas", "כל הש״ס"))}</h1><p>${esc(L(`Estudiaste ${tot} de ${TOTAL} dapim. Tocá una masejet para ver sus dapim.`, `You studied ${tot} of ${TOTAL} dapim. Tap a tractate to see its dapim.`, `למדתם ${tot} מתוך ${TOTAL} דפים. לחצו על מסכת כדי לראות את דפיה.`))}</p></header>
      <ul class="lista ms-lista">${T.map((m) => { const p = Math.round((van(m) / m.n) * 100); return `<li><a class="fila ms-fila sm-fila" href="#/daf/masejet-${m.k}"><span class="sm-aro${p === 100 ? " ok" : ""}" style="--p:${p}"><i>${num(m.n)}</i></span><span class="fila-txt"><b>${esc(L3(m.t))}</b><small>${esc(L3(m.d))}</small></span>${m === x.m ? `<em class="df-ya">${esc(L("Ahora", "Now", "עכשיו"))}</em>` : ""}</a></li>`; }).join("")}</ul>`);
  }
  function masejet(k) {
    const { barra, pintar } = J(), m = T.find((y) => y.k === k); if (!m) return lista();
    const H = nDia(new Date()), x = dafDe(H), b0 = H - x.i + m.i, v = van(m);
    barra({ titulo: L3(m.t), atras: "#/daf/masejtot" });
    pintar(`<header class="sm-cab"><h1>${esc(L3(m.t))}</h1>${lg() === "he" ? "" : `<p class="sm-he" lang="he" dir="rtl">מסכת ${m.t.he}</p>`}<p>${esc(L3(m.d))}</p><p>${esc(L(`Del ${civil(deN(b0), { day: "numeric", month: "long", year: "numeric" }).toLowerCase()} al ${civil(deN(b0 + m.n - 1), { day: "numeric", month: "long", year: "numeric" }).toLowerCase()}`, `${civil(deN(b0), { day: "numeric", month: "long", year: "numeric" })} to ${civil(deN(b0 + m.n - 1), { day: "numeric", month: "long", year: "numeric" })}`, `מ־${civil(deN(b0), { day: "numeric", month: "long", year: "numeric" })} עד ${civil(deN(b0 + m.n - 1), { day: "numeric", month: "long", year: "numeric" })}`))}</p></header>
      <div class="df-ciclo"><div class="ap-prog"><i style="width:${(v / m.n) * 100}%"></i></div><p id="df-v">${esc(L(`${v} de ${m.n} dapim`, `${v} of ${m.n} dapim`, `${v} מתוך ${m.n} דפים`))}</p></div>
      <div class="sm-ver" role="group"><button data-dm="abrir" aria-pressed="true">${esc(L("Abrir", "Open", "פתיחה"))}</button><button data-dm="marcar" aria-pressed="false">${esc(L("Marcar estudiados", "Mark studied", "סימון נלמדים"))}</button></div>
      <div class="df-grid">${[...Array(m.n).keys()].map((i) => { const f = m.a + i; return `<button data-f="${f}" class="${hecho(m, f) ? "ok" : ""}${m === x.m && f === x.f ? " hoy" : ""}" aria-label="${esc(nombre({ m, f }))}">${num(f)}</button>`; }).join("")}</div>`);
    let modo = "abrir";
    document.querySelectorAll("[data-dm]").forEach((b) => (b.onclick = () => { modo = b.dataset.dm; document.querySelectorAll("[data-dm]").forEach((y) => y.setAttribute("aria-pressed", String(y === b))); document.querySelector(".df-grid").classList.toggle("marca", modo === "marcar"); }));
    document.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => {
      const f = +b.dataset.f; if (modo === "abrir") { location.hash = "#/daf/" + iso(deN(b0 + f - m.a)); return; }
      marcar(m, f, !hecho(m, f)); b.classList.toggle("ok", hecho(m, f)); const y = van(m); document.querySelector(".df-ciclo i").style.width = (y / m.n) * 100 + "%"; document.getElementById("df-v").textContent = L(`${y} de ${m.n} dapim`, `${y} of ${m.n} dapim`, `${y} מתוך ${m.n} דפים`);
    }));
  }
  function daf(sub) {
    const f = /^(\d{4})-(\d{2})-(\d{2})$/.exec(sub || "");
    if (f) { const n = Date.UTC(+f[1], +f[2] - 1, +f[3]) / 864e5; return hoy(n >= INICIO && n < INICIO + TOTAL * 3 ? n : nDia(new Date())); }
    if (sub === "masejtot") return lista();
    if (/^masejet-/.test(sub || "")) return masejet(sub.slice(8));
    hoy(nDia(new Date()));
  }
  const reg = () => { if (window.Apartados) window.Apartados.daf = daf; };
  reg(); document.addEventListener("DOMContentLoaded", reg);
  window.Daf = { dafDe, nDia, T, _: { racha, van, hecho } };
})();
