// Jabruta · fonética: pasa el hebreo con nikud a letras latinas para leerlo en voz alta.
// Dos pronunciaciones: sefaradí (la moderna de Israel) y ashkenazí (la de Jabad).
window.Fonetica = (() => {
  const SHVA = "\u05B0", HAT_E = "\u05B1", HAT_A = "\u05B2", HAT_O = "\u05B3", HIRIQ = "\u05B4", TSERE = "\u05B5", SEGOL = "\u05B6",
    PATAJ = "\u05B7", KAMATZ = "\u05B8", HOLAM = "\u05B9", HOLAM_V = "\u05BA", KUBUTZ = "\u05BB", DAGESH = "\u05BC", SHIN = "\u05C1", SIN = "\u05C2", KAMATZ_K = "\u05C7";
  const ES_LETRA = (c) => c >= "\u05D0" && c <= "\u05EA";
  const NOMBRE = /^(יְהוָה|יְהֹוָה|יְיָ|יהוה|ה')$/;

  // Separa una palabra en letras con sus signos
  function letras(p) {
    const out = [];
    for (const ch of p) {
      if (ES_LETRA(ch)) out.push({ l: ch, m: "" });
      else if (out.length && ch >= "\u0591" && ch <= "\u05C7") out[out.length - 1].m += ch;
    }
    return out;
  }
  const tiene = (x, s) => x && x.m.includes(s);
  const vocal = (x) => x && /[\u05B1-\u05BB\u05C7]/.test(x.m);

  function palabra(p, ashk) {
    const base = p.replace(/[\u0591-\u05AF\u05BD\u05BF\u05C0\u05C3-\u05C6]/g, ""); // fuera teamim, meteg, etc.
    const limpia = base.replace(/[^\u05B0-\u05C7\u05D0-\u05EA']/g, "");
    if (NOMBRE.test(limpia) || /^(יי|יהוה)$/.test(limpia.replace(/[\u05B0-\u05C7]/g, ""))) return ashk ? "Adoinoi" : "Adonai";
    const nombre = ashk ? "Adoinoi" : "Adonai";
    // El Nombre con letras delante (לַיְיָ, וַײָ, בַּיהוָה): se lee la letra y después «Adonai»
    const ps = limpia.replace(/ײ/g, "יי").match(/[\u05D0-\u05EA][\u05B0-\u05C7]*/g) || [];
    for (let k = 1; k <= 3 && k < ps.length; k++) {
      const resto = ps.slice(k).join("").replace(/[\u05B0-\u05C7]/g, "");
      if ((resto === "יי" || resto === "יהוה") && ps.slice(0, k).every((x) => /^[ובלכמשה]/.test(x))) {
        const pre = palabra(ps.slice(0, k).join(""), ashk);
        return /[aeiou]$/.test(pre) ? pre + nombre.slice(1) : pre + nombre;
      }
    }
    const L = letras(base); if (!L.length) return "";
    // En algunos sidurim el punto de la שׂ está escrito como jolam (שִֹיחַ, מַעֲשֵֹר): si la ש ya tiene otra vocal, es שׂ
    L.forEach((x, k) => {
      if (x.l !== "ש" || !x.m.includes(HOLAM) || !/[\u05B0-\u05B8\u05BB]/.test(x.m)) return;
      const a = L[k - 1];
      if (a && !/[\u05B0-\u05BB]/.test(a.m) && a.l !== "ו") { a.m += HOLAM; x.m = x.m.replace(HOLAM, ""); } // עשֶֹׂה: el jolam es de la letra de antes
      else { x.m = x.m.replace(HOLAM, ""); if (!x.m.includes(SHIN)) x.m = x.m.replace(SIN, "") + SIN; }
    });
    // כָּל (y con prefijos: בְּכָל, וְכָל, לְכָל…) se lee «kol»: el kamatz es katán
    const soloL = L.map((x) => x.l).join("");
    if (/^[ובלהמש]{0,2}כל$/.test(soloL)) { const k = L[L.length - 2]; k.m = k.m.replace(KAMATZ, KAMATZ_K); }
    let s = "";
    for (let i = 0; i < L.length; i++) {
      const x = L[i], sig = L[i + 1], ant = L[i - 1], fin = i === L.length - 1, l = x.l, m = x.m;
      // vav como vocal (וֹ, וּ) cuando no lleva otra vocal propia
      if (l === "ו" && ant && !vocal(ant) && !tiene(ant, SHVA) && (m === HOLAM || m === HOLAM_V)) { s += ashk ? "oi" : "o"; continue; }
      if (l === "ו" && m === DAGESH && (!ant || !vocal(ant))) { s += "u"; continue; }
      if (l === "ו" && ant && (tiene(ant, HOLAM) || tiene(ant, KUBUTZ)) && !m) continue;
      if (l === "ו" && !m && ant && !vocal(ant) && !tiene(ant, SHVA) && i > 0) { s += ashk ? "oi" : "o"; continue; }
      // ָיו al final de palabra se lee «av» (ashkenazí «oy»… se simplifica a «ov»)
      if (l === "י" && !m && sig && sig.l === "ו" && !sig.m && i === L.length - 2 && ant && tiene(ant, KAMATZ)) { i++; s += ashk ? "" : ""; s = s.replace(/a$|o$/, ashk ? "ov" : "av"); continue; }
      // ָים / ַים al final sin jirik escrito (יָדָים, שָׁמַים, מַים): «yim»
      if (l === "י" && !m && sig && sig.l === "ם" && i === L.length - 2 && ant && (tiene(ant, KAMATZ) || tiene(ant, PATAJ))) { s += "yi"; continue; }
      // consonante
      let c = "";
      switch (l) {
        case "א": case "ע": c = ""; break;
        case "ב": c = m.includes(DAGESH) ? "b" : "v"; break;
        case "ג": c = "g"; break;
        case "ד": c = "d"; break;
        case "ה": c = fin && !m.includes(DAGESH) ? "" : "h"; break;
        case "ו": c = "v"; break;
        case "ז": c = "z"; break;
        case "ח": c = "j"; break;
        case "ט": c = "t"; break;
        case "י": c = !m.includes(DAGESH) && (ant && (tiene(ant, HIRIQ) || tiene(ant, TSERE) || tiene(ant, SEGOL)) && !vocal(x) && !m.includes(DAGESH)) ? "" : "i"; break;
        case "כ": case "ך": c = m.includes(DAGESH) ? "k" : "j"; break;
        case "ל": c = "l"; break;
        case "מ": case "ם": c = "m"; break;
        case "נ": case "ן": c = "n"; break;
        case "ס": c = "s"; break;
        case "פ": case "ף": c = m.includes(DAGESH) ? "p" : "f"; break;
        case "צ": case "ץ": c = "tz"; break;
        case "ק": c = "k"; break;
        case "ר": c = "r"; break;
        case "ש": c = m.includes(SIN) ? "s" : "sh"; break;
        case "ת": c = m.includes(DAGESH) || !ashk ? "t" : "s"; break;
      }
      // yod consonante antes de vocal: «y»
      if (l === "י" && i === 0 && !vocal(x) && sig && sig.l === "א" && !vocal(sig)) { s += ashk ? "yoi" : "yo"; i++; continue; } // יאמַר sin el jolam escrito
      if (l === "י" && c === "i" && (vocal(x) || i === 0 || (m.includes(SHVA) && i > 0) || m.includes(DAGESH) || (sig && sig.l === "ו" && /[\u05B9\u05BC]/.test(sig.m)))) c = "y";
      // pataj gnuvá: la vocal va antes de la letra final (רוּחַ → ruaj)
      if (fin && (l === "ח" || l === "ע" || (l === "ה" && m.includes(DAGESH))) && m.includes(PATAJ)) { s += "a" + c; continue; }
      s += c;
      // vocal
      let v = "";
      if (m.includes(KAMATZ_K)) v = "o";
      else if (m.includes(KAMATZ)) v = ashk ? "o" : "a";
      else if (m.includes(PATAJ) || m.includes(HAT_A)) v = "a";
      else if (m.includes(SEGOL) || m.includes(HAT_E)) v = "e";
      else if (m.includes(TSERE)) v = ashk ? "ei" : "e";
      else if (m.includes(HIRIQ)) v = "i";
      else if (m.includes(HOLAM) || m.includes(HOLAM_V)) v = ashk ? "oi" : "o";
      else if (m.includes(KUBUTZ)) v = "u";
      else if (m.includes(HAT_O)) v = "o";
      else if (m.includes(SHVA)) {
        // shvá que se pronuncia: al principio de la palabra, bajo letra con dagesh, o el segundo de dos seguidos
        const na = i === 0 || (m.includes(DAGESH) && i > 0 && l !== "ו") || (ant && tiene(ant, SHVA) && i > 1) || (sig && sig.l === l);
        v = na && !fin ? "e" : "";
      }
      if (l === "י" && c === "" && !v) continue;
      s += v;
    }
    return s.replace(/^'+|'+$/g, "");
  }

  // Texto entero: respeta makaf, puntuación y saltos
  function texto(t, ashk) {
    t = String(t || "").replace(/ײ/g, "יי").replace(/\(?\s*פב[״"]פ\s*\)?/g, "(N)").replace(/\[[\u05D0-\u05EA]{1,3}\]\s*/g, "").replace(/\s*[|\u05C0]\s*/g, " ");
    const partes = String(t || "").split(/(\s+|[־\-–—,.;:!?׃״׳"'()[\]{}]+)/);
    let out = "", primera = true;
    for (const p of partes) {
      if (!p) continue;
      if (/[\u05D0-\u05EA]/.test(p)) {
        // Palabra sin ninguna vocal (abreviatura, error del texto): no se inventa cómo se lee
        if (!/[\u05B0-\u05BC\u05C7]/.test(p) && !/^(יי|יהוה)$/.test(p.replace(/[^\u05D0-\u05EA]/g, ""))) continue;
        let w = palabra(p, ashk);
        if (w && primera) { w = w[0].toUpperCase() + w.slice(1); primera = false; }
        out += w;
      } else {
        out += p.replace(/[־]/g, "-").replace(/׃/g, ".").replace(/[״׳]/g, "");
        if (/[.:׃!?]/.test(p)) primera = true;
      }
    }
    return out.replace(/\s+/g, " ").replace(/\s([,.;:!?])/g, "$1").trim();
  }
  const conNikud = (t) => /[\u05B0-\u05BB]/.test(t || "");
  return { texto, palabra, conNikud };
})();
