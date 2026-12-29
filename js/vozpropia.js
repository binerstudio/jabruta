// Jabruta · voces propias: todas de hombre, gratis y sin internet. El audio se arma en el teléfono.
// Voces libres del proyecto Piper: davefx (CC0), ald (Unlicense), sharvard (CC BY 3.0, Univ. de Edimburgo), carlfm (dominio público).
(function () {
  const ID = { "^": 1, "$": 2, "_": 0, " ": 3, "!": 4, ",": 8, "-": 9, ".": 10, ":": 11, ";": 12, "?": 13, a: 14, b: 15, c: 16, d: 17, e: 18, f: 19, h: 20, i: 21, j: 22, k: 23, l: 24, m: 25, n: 26, o: 27, p: 28, r: 30, s: 31, t: 32, u: 33, v: 34, w: 35, x: 36, z: 38, "ð": 41, "ŋ": 44, "ɛ": 61, "ɡ": 66, "ɣ": 68, "ɪ": 74, "ɲ": 82, "ɾ": 92, "ʃ": 96, "ʊ": 100, "ʝ": 115, "ˈ": 120, "ˌ": 121, "β": 125, "aɪ": 161, "aʊ": 162, "ɔɪ": 163, "eɪ": 164, "oʊ": 165 };
  // Cada voz tiene su archivo; «tono» la hace más grave o más clara sin bajar nada más
  const BASES = { shimon: "Shimón", david: "David", iosef: "Iosef", reuben: "Reubén" }, TONOS = [["", 1], ["-g", .9], ["-c", 1.07], ["-m", .82]];
  const VOCES = []; TONOS.forEach(([s, tono]) => Object.keys(BASES).forEach((b) => VOCES.push({ propia: true, id: b + s, base: b, archivo: b + ".onnx", nombre: BASES[b], tono, name: "Jabruta " + b + s, voiceURI: "jabruta:" + b + s })));
  const TX = { "": { es: "", en: "", he: "" }, "-g": { es: "grave", en: "deep", he: "עמוק" }, "-c": { es: "clara", en: "bright", he: "בהיר" }, "-m": { es: "muy grave", en: "very deep", he: "עמוק מאוד" } };
  const etiqueta = (v, l) => { const s = (TX[v.id.slice(v.base.length)] || {})[l] || ""; const n = l === "he" ? { shimon: "שמעון", david: "דוד", iosef: "יוסף", reuben: "ראובן" }[v.base] : v.nombre; return n + (s ? " · " + s : ""); };
  const hay = () => typeof Worker !== "undefined" && typeof WebAssembly !== "undefined" && typeof BigInt64Array !== "undefined";
  let obrero = null, n = 0; const espera = new Map(), oyentes = new Set(), audios = new Map();
  function trabajador() {
    if (obrero) return obrero;
    obrero = new Worker("js/voz-obrero.js");
    obrero.onmessage = (e) => {
      const d = e.data;
      if (d.t === "baja") { oyentes.forEach((f) => f(d)); return; }
      const p = espera.get(d.n); if (!p) return; espera.delete(d.n);
      if (d.t === "error") p.no(new Error(d.e)); else p.si(d);
    };
    obrero.onerror = (e) => { if (e.preventDefault) e.preventDefault(); const x = new Error("obrero"); espera.forEach((p) => p.no(x)); espera.clear(); try { obrero.terminate(); } catch (er) { /* nada */ } obrero = null; };
    return obrero;
  }
  const pedir = (m) => new Promise((si, no) => { m.n = ++n; espera.set(m.n, { si, no }); try { trabajador().postMessage(m); } catch (e) { espera.delete(m.n); no(e); } });
  function wav(pcm, hz) {
    const b = new ArrayBuffer(44), v = new DataView(b), t = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    t(0, "RIFF"); v.setUint32(4, 36 + pcm.length * 2, true); t(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, hz, true); v.setUint32(28, hz * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, "data"); v.setUint32(40, pcm.length * 2, true);
    return URL.createObjectURL(new Blob([b, pcm], { type: "audio/wav" }));
  }
  // → { url, inicios: segundo en que se dice cada letra }
  function decir(txt, lang, v, ayuda) {
    const k = [v.id, lang, txt].join("|"); if (audios.has(k)) return audios.get(k);
    const pr = (async () => {
      const pals = lang === "he" ? VozFon.he(txt, ayuda) : VozFon.es(txt), ids = [1, 0], donde = [];
      if (!pals.length) return { url: null, inicios: [] };
      pals.forEach((p, i) => {
        if (i) ids.push(3, 0);
        donde.push(ids.length);
        p.f.forEach((f) => { if (ID[f] !== undefined) ids.push(ID[f], 0); });
        if (p.fin && ID[p.fin] !== undefined) ids.push(ID[p.fin], 0); else if (i === pals.length - 1) ids.push(10, 0);
      });
      ids.push(2);
      const lento = lang === "he" ? 1.18 : 1.04, hz = Math.round(22050 * v.tono);
      const r = await pedir({ t: "decir", id: v.base, archivo: v.archivo, ids, esc: [lang === "he" ? .4 : .5, lento * v.tono, .3] });
      const ac = new Float32Array(r.dur.length + 1); for (let i = 0; i < r.dur.length; i++) ac[i + 1] = ac[i] + r.dur[i] * 256 / hz;
      const inicios = new Array(txt.length);
      // cada letra lleva el segundo en que empieza su palabra
      const prim = new Map(); pals.forEach((p, i) => { if (!prim.has(p.o)) prim.set(p.o, ac[donde[i]]); });
      let t = 0; for (let o = 0; o < txt.length; o++) { if (prim.has(o)) t = prim.get(o); inicios[o] = t; }
      return { url: wav(r.pcm, hz), inicios };
    })();
    audios.set(k, pr); pr.catch(() => audios.delete(k));
    if (audios.size > 40) { const v0 = audios.keys().next().value, p0 = audios.get(v0); audios.delete(v0); p0.then((d) => { if (d.url) setTimeout(() => URL.revokeObjectURL(d.url), 60000); }).catch(() => {}); }
    return pr;
  }
  const bajar = (v) => pedir({ t: "bajar", id: v.base, archivo: v.archivo });
  const guardadas = () => pedir({ t: "probar", archivos: Object.keys(BASES).map((b) => b + ".onnx") }).then((d) => { const r = {}; Object.keys(BASES).forEach((b, i) => { r[b] = d.si[i]; }); return r; });
  window.VozPropia = { hay, VOCES, BASES, etiqueta, decir, bajar, guardadas, alBajar: (f) => { oyentes.add(f); return () => oyentes.delete(f); } };
})();
