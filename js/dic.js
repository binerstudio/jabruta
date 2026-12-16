// Jabruta · Diccionario sin internet (BETA): tocás una palabra en hebreo o arameo y aparece qué puede significar.
// Fuentes: Klein (hebreo, CC BY-NC, vía Sefaria) y Jastrow (arameo y hebreo rabínico, dominio público).
// Los significados en español se generaron una sola vez; el archivo se descarga y queda en el teléfono.
(function () {
  const J = window.Jabruta, X = J.x, esc = J.esc;
  const ARCHIVO = "data/dic-es.json", CLAVE_IDB = "dic:es";
  const L = () => X.prefs.idiomaApp;
  const TX = {
    beta: { es: "Diccionario · beta", en: "Dictionary · beta", he: "מילון · בטא" },
    bajar: { es: "Descargar el diccionario", en: "Download the dictionary", he: "להוריד את המילון" },
    bajarSub: { es: "Se guarda en el teléfono y funciona sin internet (unos 2 MB).", en: "It's saved on your phone and works offline (about 2 MB).", he: "נשמר בטלפון ועובד בלי אינטרנט (כ־2 MB)." },
    bajando: { es: "Descargando…", en: "Downloading…", he: "מוריד…" },
    error: { es: "No se pudo descargar. Probá de nuevo con internet.", en: "Couldn't download. Try again online.", he: "ההורדה נכשלה. נסה שוב עם אינטרנט." },
    nada: { es: "No encontré esta palabra en el diccionario.", en: "This word isn't in the dictionary.", he: "המילה לא נמצאה במילון." },
    ver: { es: "ver", en: "see", he: "ראה" },
    nota: { es: "Significados posibles: el sentido exacto depende del contexto.", en: "Possible meanings: the exact sense depends on context.", he: "פירושים אפשריים: המשמעות המדויקת תלויה בהקשר." }
  };
  const tx = (k) => TX[k][L()] || TX[k].es;
  const FUENTE = { K: "Klein", J: "Jastrow" };

  // ---------- Normalización y búsqueda ----------
  const FINALES = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
  const norm = (s) => X.sinNikud(String(s || "")).replace(/[־]/g, " ").replace(/[^א-ת ]/g, "").replace(/[ךםןףץ]/g, (c) => FINALES[c]).trim();
  const defectiva = (s) => s.length > 2 ? s[0] + s.slice(1).replace(/[וי]/g, "") : s;
  let dic = null, idx = null, idxDef = null, cargando = null;
  function indexar(d) {
    idx = new Map(); idxDef = new Map();
    const poner = (m, k, i) => { if (!k) return; const l = m.get(k); if (l) { if (!l.includes(i)) l.push(i); } else m.set(k, [i]); };
    d.e.forEach((e, i) => String(e[1]).split("|").forEach((k) => { const n = norm(k).replace(/ /g, ""); poner(idx, n, i); poner(idxDef, defectiva(n), i); }));
  }
  async function cargar() {
    if (dic) return dic;
    if (cargando) return cargando;
    cargando = (async () => {
      let d = await X.idb.get(CLAVE_IDB);
      if (!d) return null;
      dic = d; indexar(d); return d;
    })();
    const r = await cargando; cargando = null; return r;
  }
  async function descargar() {
    const r = await fetch(ARCHIVO, { cache: "no-cache" });
    if (!r.ok) throw new Error("http " + r.status);
    const d = await r.json();
    await X.idb.set(CLAVE_IDB, d);
    dic = d; indexar(d); return d;
  }
  const PREF = ["וכש", "ושה", "וה", "וב", "ול", "ומ", "וש", "וכ", "וד", "שה", "שב", "של", "שמ", "כש", "מה", "לה", "בה", "דב", "דל", "ו", "ה", "ב", "כ", "ל", "מ", "ש", "ד"];
  const SUF = ["יהם", "יהן", "יכם", "יות", "הם", "הן", "נו", "כם", "כן", "תי", "תם", "יו", "יה", "יך", "ני", "ית", "ים", "ות", "ין", "יא", "תא", "הו", "יי", "א", "ה", "ת", "ו", "י", "כ", "מ", "נ"];
  const fin = (x) => x.replace(/[ךםןףץ]/g, (c) => FINALES[c]);
  const SUFN = SUF.map(fin);
  const COSTO_SUF = { "ימ": 1, "ות": 1, "ינ": 1.1, "תא": 1.2, "יא": 1.2, "א": 1.4, "ה": 1.5, "ת": 1.7, "ו": 1.8, "י": 1.8, "כ": 2.2, "מ": 2.2, "נ": 2.2 };
  // vocales (sin teamim ni dagesh) para preferir la entrada que coincide exactamente con lo que está escrito
  const vocales = (s) => String(s || "").replace(/[\u0591-\u05AF\u05BC\u05BD\u05BF\u05C0\u05C3-\u05C7]/g, "").replace(/[^\u05B0-\u05BB\u05C1\u05C2א-ת]/g, "");
  function candidatos(w) {
    const base = norm(w).replace(/ /g, ""); if (!base) return [];
    const out = new Map(), add = (k, costo) => { if (k.length >= 2 && (!out.has(k) || out.get(k) > costo)) out.set(k, costo); };
    add(base, 0);
    const sinPref = [[base, 0]];
    PREF.forEach((p) => { if (base.startsWith(p) && base.length - p.length >= 2) sinPref.push([base.slice(p.length), p.length]); });
    sinPref.forEach(([b, c]) => {
      add(b, c);
      SUFN.forEach((s) => { if (b.endsWith(s) && b.length - s.length >= 2) add(b.slice(0, -s.length), c + (COSTO_SUF[s] || s.length + 0.5)); });
    });
    return [...out.entries()].sort((a, b) => a[1] - b[1]);
  }
  function buscar(w) {
    const vistos = new Set(), res = [];
    for (const [k, costo] of candidatos(w)) {
      for (const [m, extra, kk] of [[idx, 0, k], [idxDef, 0.7, defectiva(k)]]) {
        (m.get(kk) || []).forEach((i) => { if (!vistos.has(i)) { vistos.add(i); res.push({ i, costo: costo + extra }); } });
      }
      if (res.length >= 8) break;
    }
    // En Guemará, Zohar y Midrash conviene Jastrow primero; en lo demás, Klein
    const o = X.lec.obra, aram = o && /guemara|zohar|midrash|ein-iaakov/.test((o.categoria || "") + " " + o.id + " " + (o.comenta || ""));
    const vq = /[\u05B0-\u05BB]/.test(w) ? vocales(w) : "";
    if (vq) res.forEach((r) => { const ve = vocales(dic.e[r.i][0]); if (ve === vq) r.costo -= 0.6; else if (ve.length > 2 && vq.endsWith(ve)) r.costo -= 0.4; });
    res.sort((a, b) => a.costo - b.costo || ((dic.e[a.i][3] === "J") !== (dic.e[b.i][3] === "J") ? ((dic.e[a.i][3] === "J") === aram ? -1 : 1) : 0));
    return res.slice(0, 4).map((r) => dic.e[r.i]);
  }
  // "ver X": muestra también el significado de la palabra a la que remite
  function significado(e, prof) {
    let s = e[2] || "";
    const m = /^→\s*(.+)$/.exec(s);
    if (m && (prof || 0) < 2) {
      const dest = (idx.get(norm(m[1]).replace(/ /g, "")) || []).map((i) => dic.e[i]).find((x) => x[3] === e[3] && x[2] && !/^→/.test(x[2]));
      return { ver: m[1], s: dest ? dest[2] : "" };
    }
    return { s };
  }

  // ---------- Ventanita ----------
  let $pop = null;
  function cerrar() { if ($pop) { const p = $pop; $pop = null; p.classList.add("sale"); setTimeout(() => p.remove(), 160); } document.querySelectorAll(".w.dic-sel").forEach((x) => x.classList.remove("dic-sel")); }
  function ubicar(w) {
    const r = w.getBoundingClientRect(), alto = $pop.offsetHeight, ancho = $pop.offsetWidth;
    const abajo = r.bottom + alto + 16 < innerHeight - 80;
    $pop.style.top = (abajo ? r.bottom + 8 : Math.max(10, r.top - alto - 8)) + "px";
    $pop.style.left = Math.max(10, Math.min(innerWidth - ancho - 10, r.left + r.width / 2 - ancho / 2)) + "px";
  }
  async function abrir(w) {
    cerrar();
    const palabra = w.textContent.trim(); if (!/[א-ת]/.test(palabra)) return;
    w.classList.add("dic-sel");
    $pop = document.createElement("div"); $pop.className = "dic-pop"; $pop.setAttribute("role", "dialog");
    const cab = `<div class="dic-cab"><b lang="he" dir="rtl">${esc(palabra.replace(/[.,:;!?״"׳'()[\]]+$/g, ""))}</b><span class="dic-beta">${esc(tx("beta"))}</span></div>`;
    document.body.appendChild($pop);
    const d = await cargar();
    if (!$pop) return;
    if (!d) {
      $pop.innerHTML = cab + `<p class="dic-sub">${esc(tx("bajarSub"))}</p><button class="btn pri dic-bajar">${esc(tx("bajar"))}</button>`;
      ubicar(w);
      $pop.querySelector(".dic-bajar").onclick = async (e) => {
        const b = e.currentTarget; b.disabled = true; b.textContent = tx("bajando");
        try { await descargar(); if ($pop) abrir(w); }
        catch (er) { b.disabled = false; b.textContent = tx("bajar"); J.aviso(tx("error")); }
      };
      return;
    }
    const res = buscar(palabra);
    $pop.innerHTML = cab + (res.length ? `<ol class="dic-lista">${res.map((e) => {
      const s = significado(e);
      return `<li><div class="dic-h"><b lang="he" dir="rtl">${esc(e[0])}</b><small>${FUENTE[e[3]] || ""}</small></div>
        <p>${s.ver ? `<span class="dic-ver">${esc(tx("ver"))} <b lang="he">${esc(s.ver)}</b></span>${s.s ? " · " : ""}` : ""}${esc(s.s)}</p></li>`;
    }).join("")}</ol><p class="dic-nota">${esc(tx("nota"))}</p>` : `<p class="dic-sub">${esc(tx("nada"))}</p>`);
    ubicar(w);
  }
  // Activo sólo para la cuenta del dueño mientras está en prueba
  const habilitado = () => !!(window.Premium && window.Premium.puedeIA());
  document.addEventListener("click", (e) => {
    if ($pop && !e.target.closest(".dic-pop")) { const w0 = e.target.closest && e.target.closest(".original .w"); cerrar(); if (!w0) return; }
    if (!habilitado() || !location.hash.startsWith("#/leer/")) return;
    const w = e.target.closest && e.target.closest(".original .w");
    if (!w || e.target.closest("a, button") || String(getSelection()).trim()) return;
    if (document.body.classList.contains("sin-sel")) return; // venía de mantener apretado
    abrir(w);
  });
  addEventListener("scroll", () => { if ($pop) cerrar(); }, { passive: true, capture: true });
  addEventListener("hashchange", cerrar);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });
  window.Dic = { abrir, cargar, descargar, buscar: (w) => (dic ? buscar(w) : []), habilitado };
})();
