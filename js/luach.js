// Jabruta · Luaj: qué se dice cada día en el sidur (minhag Jabad). Sin internet: usa el calendario hebreo del navegador.
(function () {
  "use strict";
  const fmt = new Intl.DateTimeFormat("en-u-ca-hebrew", { day: "numeric", month: "long", year: "numeric" });
  function heb(d) {
    const p = fmt.formatToParts(d), v = (t) => (p.find((x) => x.type === t) || {}).value;
    return { d: +v("day"), m: v("month"), y: +v("year") };
  }
  const dia = (d, n) => { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() + n); return x; };
  const enIsrael = (() => { try { return /^Asia\/(Jerusalem|Tel_Aviv|Hebron|Gaza)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) { return true; } })();
  const esAdar = (m) => m === "Adar" || m === "Adar II";

  // Días desde el 25 de Kislev (0 = primer día de Janucá). null si no es Janucá ni la víspera
  function diaJanuca(d) {
    for (let k = 0; k <= 9; k++) { const h = heb(dia(d, -k)); if (h.m === "Kislev" && h.d === 25) return k; }
    const h = heb(d); if (h.m === "Kislev" && h.d === 24) return -1;
    return null;
  }

  // Información litúrgica de un día civil (de día; para Maariv se usa el día siguiente)
  function info(d) {
    d = dia(d, 0);
    const h = heb(d), dow = d.getDay(), m = h.m, n = h.d;
    const r = { h, dow, israel: enIsrael, etiquetas: [] };
    const jan = diaJanuca(d);
    r.januca = jan !== null && jan >= 0 && jan <= 7;
    r.janucaNoche = jan !== null && jan >= -1 && jan <= 6 ? jan + 2 : null; // velas de esta noche
    r.rj = (n === 30) || (n === 1 && m !== "Tishri");
    r.ayt = m === "Tishri" && n >= 1 && n <= 10;
    r.purim = esAdar(m) && n === 14;
    r.shushanPurim = esAdar(m) && n === 15;
    r.purimKatan = m === "Adar I" && (n === 14 || n === 15);
    // Ayunos (si caen en Shabat se pasan)
    const ayuno = (mm, dd, siSabado) => m === mm && ((n === dd && dow !== 6) || (n === siSabado && dow === 0 && siSabado > dd));
    r.ayuno = ayuno("Tishri", 3, 4) || ayuno("Tevet", 10, 0) || ayuno("Tamuz", 17, 18) || ayuno("Av", 9, 10) ||
      (esAdar(m) && ((n === 13 && dow !== 6) || (n === 11 && dow === 4)));
    r.tishaBeav = m === "Av" && ((n === 9 && dow !== 6) || (n === 10 && dow === 0));
    // Shabat y Iom Tov (el sidur de entre semana no aplica)
    const yt = (mm, dias) => m === mm && dias.includes(n);
    r.iomTov = yt("Tishri", [1, 2, 10, 15, 22].concat(enIsrael ? [] : [16, 23])) || yt("Nisan", [15, 21].concat(enIsrael ? [] : [16, 22])) || yt("Sivan", [6].concat(enIsrael ? [] : [7]));
    r.shabat = dow === 6;
    r.jolHamoed = (m === "Tishri" && n >= (enIsrael ? 16 : 17) && n <= 21) || (m === "Nisan" && n >= (enIsrael ? 16 : 17) && n <= 20);
    // Invierno: משיב הרוח desde Sheminí Atzeret hasta Pésaj
    r.gueshem = (m === "Tishri" && n >= 22) || ["Heshvan", "Kislev", "Tevet", "Shevat", "Adar", "Adar I", "Adar II"].includes(m) || (m === "Nisan" && n < 15);
    // טל ומטר: en Israel desde el 7 de Jeshván; fuera de Israel desde el 5 de diciembre (4 si…) hasta Pésaj
    r.talUmatar = (() => {
      if (["Tevet", "Shevat", "Adar", "Adar I", "Adar II"].includes(m) || (m === "Nisan" && n < 15)) return true;
      if (enIsrael) return m === "Kislev" || (m === "Heshvan" && n >= 7);
      if (m === "Kislev" || m === "Heshvan") { const y = d.getFullYear(); return d >= new Date(y, 11, (y + 1) % 4 === 0 ? 6 : 5); }
      return false;
    })();
    // Sin Tajanún (minhag Jabad)
    r.sinTajanun = r.shabat || r.iomTov || r.rj || r.januca || r.purim || r.shushanPurim || r.purimKatan || r.tishaBeav || r.jolHamoed ||
      m === "Nisan" || (m === "Iyar" && (n === 14 || n === 18)) || (m === "Sivan" && n <= 12) || (m === "Av" && n === 15) ||
      (m === "Elul" && (n === 18 || n === 29)) || (m === "Tishri" && n >= 9) || (m === "Kislev" && (n === 19 || n === 20)) ||
      (m === "Tamuz" && (n === 12 || n === 13)) || (m === "Shevat" && n === 15);
    r.halel = r.januca ? "entero" : (m === "Tishri" && r.jolHamoed) ? "entero" : (r.rj || (m === "Nisan" && r.jolHamoed)) ? "medio" : null;
    r.iaale = r.rj ? "rj" : r.jolHamoed ? (m === "Nisan" ? "pesaj" : "sucot") : null;
    r.alHanisim = r.januca ? "januca" : r.purim ? "purim" : null;
    r.toira = !r.shabat && !r.iomTov && (dow === 1 || dow === 4 || r.rj || r.januca || r.purim || r.ayuno || r.jolHamoed);
    r.avinuMalkenu = m === "Tishri" && n >= 3 && n <= 8 && !r.shabat;
    r.ledavid = m === "Elul" || (m === "Tishri" && n <= 21);
    r.lunesJueves = (dow === 1 || dow === 4) && !r.sinTajanun;
    return r;
  }

  // Día que corresponde a cada tefilá (Maariv después del mediodía = día siguiente)
  function paraTefila(cual, ahora) {
    ahora = ahora || new Date();
    const base = cual === "maariv" && ahora.getHours() >= 12 ? dia(ahora, 1) : dia(ahora, 0);
    const r = info(base);
    if (cual === "minja") { const man = info(dia(ahora, 1)); r.sinTajanunMinja = r.sinTajanun || man.sinTajanun || man.shabat || man.iomTov || r.dow === 5; }
    r.motzaeiShabat = cual === "maariv" && base.getDay() === 0 && !r.iomTov;
    return r;
  }

  // Qué segmentos del sidur se muestran: devuelve false para ocultar, o el texto ya corregido
  const SIN = (s) => String(s || "").replace(/[֑-ׇ]/g, "");
  const empieza = (g, txt) => SIN(g.original || g.nikud).trim().startsWith(txt);
  function filtrar(secId, g, L, cual) {
    const ord = g.orden;
    // Secciones enteras
    if (secId.endsWith("-tajanun")) {
      if (cual === "minja" ? L.sinTajanunMinja : L.sinTajanun) return false;
      if (cual === "minja" && ord >= 9) return L.avinuMalkenu;
      return true;
    }
    if (secId === "shajarit-tajanun-lunes-jueves") return L.lunesJueves;
    if (secId === "shajarit-avinu-malkenu") { if (ord <= 2) return L.avinuMalkenu; if (ord === 6) return L.lunesJueves; return true; }
    if (secId === "shajarit-kriat-hatora") return L.toira;
    if (secId === "maariv-motzaei-shabat") return L.motzaeiShabat;
    if (secId === "shajarit-shir-shel-iom") {
      if (ord <= 12) return Math.ceil(ord / 2) === L.dow + 1;
      if (ord === 14) return L.rj;
      if (ord === 15) return L.ledavid;
      return true;
    }
    if (secId === "minja-aleinu" && empieza(g, "לדוד, יי אורי")) return L.ledavid;
    if (secId === "shajarit-ashrei-uva-letzion" && empieza(g, "למנצח מזמור לדוד")) return !L.sinTajanun;
    if (secId.endsWith("-amida")) {
      const t = SIN(g.original || g.nikud).trim();
      if (/^(זכרנו לחיים|מי כמוך אב הרחמן|וכתוב לחיים|ובספר חיים)/.test(t)) return L.ayt;
      if (t === "מוריד הטל:") return !L.gueshem;
      if (t === "משיב הרוח ומוריד הגשם:") return L.gueshem;
      if (t === "ברכה:") return !L.talUmatar;
      if (t === "טל ומטר לברכה:") return L.talUmatar;
      if (t.startsWith("עננו יי עננו")) return L.ayuno;
      if (t.startsWith("נחם יי אלהינו") || t === "ברוך אתה יי, בונה ירושלים:") return L.tishaBeav && cual === "minja";
      if (t.startsWith("אלהינו ואלהי אבותינו, יעלה ויבא") || t.startsWith("הזה. זכרנו יי אלהינו בו")) return !!L.iaale;
      if (t === "ראש החדש") return L.iaale === "rj";
      if (t === "חג המצות") return L.iaale === "pesaj";
      if (t === "חג הסכות") return L.iaale === "sucot";
      if (t.startsWith("ועל הנסים")) return !!L.alHanisim;
      if (t.startsWith("בימי מתתיהו")) return L.alHanisim === "januca";
      if (t.startsWith("בימי מרדכי")) return L.alHanisim === "purim";
      if (cual === "minja" && (t.startsWith("אלהינו ואלהי אבותינו, ברכנו") || t.startsWith("יברכך") || t.startsWith("ישא יי"))) return L.ayuno;
    }
    return true;
  }
  // Fuera de los Diez Días de Teshuvá se sacan las aclaraciones "(בעשי״ת: …)"
  function texto(s, L) {
    if (!s || L.ayt) return s;
    return s.replace(/\s*\((?:[֑-ׇ]|[^)])*?ב[֑-ׇ]*ע[֑-ׇ]*ש[֑-ׇ]*י[֑-ׇ]*[״"][֑-ׇ]*ת[^)]*\)/g, "")
      .replace(/\s*\(בעשרת ימי תשובה[^)]*\)/g, "");
  }

  // Etiquetas del día (para mostrar arriba de la tefilá)
  function etiquetas(L) {
    const e = [];
    if (L.shabat) e.push({ he: "שבת", es: "Shabat", en: "Shabbat" });
    if (L.iomTov) e.push({ he: "יום טוב", es: "Iom Tov", en: "Yom Tov" });
    if (L.rj) e.push({ he: "ראש חודש", es: "Rosh Jodesh", en: "Rosh Chodesh" });
    if (L.januca) e.push({ he: "חנוכה", es: "Janucá", en: "Chanukah" });
    if (L.purim) e.push({ he: "פורים", es: "Purim", en: "Purim" });
    if (L.jolHamoed) e.push({ he: "חול המועד", es: "Jol HaMoed", en: "Chol HaMoed" });
    if (L.ayt) e.push({ he: "עשרת ימי תשובה", es: "Diez Días de Teshuvá", en: "Ten Days of Repentance" });
    if (L.ayuno) e.push({ he: "תענית", es: "Ayuno", en: "Fast day" });
    if (L.halel) e.push({ he: L.halel === "entero" ? "הלל שלם" : "חצי הלל", es: L.halel === "entero" ? "Halel entero" : "Medio Halel", en: L.halel === "entero" ? "Full Hallel" : "Half Hallel" });
    if (L.toira) e.push({ he: "קריאת התורה", es: "Lectura de la Torá", en: "Torah reading" });
    return e;
  }

  window.Luach = { heb, info, paraTefila, filtrar, texto, etiquetas, diaJanuca, enIsrael };
})();
