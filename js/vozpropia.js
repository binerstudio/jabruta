// Jabruta · voces propias: todas de hombre, gratis y sin internet. El audio se arma en el teléfono.
// BlueTTS de Maxim Melichov (MIT; el decodificador, OpenRAIL-M: ver assets/voz/LICENCIAS.txt), voces de LibriTTS-R (CC BY 4.0).
// Voces libres del proyecto Piper: davefx (CC0), carlfm (dominio público).
(function () {
  const ID = { "^": 1, "$": 2, "_": 0, " ": 3, "!": 4, ",": 8, "-": 9, ".": 10, ":": 11, ";": 12, "?": 13, a: 14, b: 15, c: 16, d: 17, e: 18, f: 19, h: 20, i: 21, j: 22, k: 23, l: 24, m: 25, n: 26, o: 27, p: 28, r: 30, s: 31, t: 32, u: 33, v: 34, w: 35, x: 36, z: 38, "ð": 41, "ŋ": 44, "ɛ": 61, "ɡ": 66, "ɣ": 68, "ɪ": 74, "ɲ": 82, "ɾ": 92, "ʃ": 96, "ʊ": 100, "ʝ": 115, "ˈ": 120, "ˌ": 121, "β": 125, "aɪ": 161, "aʊ": 162, "ɔɪ": 163, "eɪ": 164, "oʊ": 165 };
  // Voces «b3»: siete hombres y mezclas de a dos (cada mezcla suena como otra persona). Hablan hebreo y español con una sola bajada.
  // Orden en b3-voces.bin: adam, daniel, david, jonathan, ethan, michael, ariel
  const RITMO = { he: [1.063, 1.109, 1.075, 1.073, 1.078, 1.085, 1.093], es: [1.052, 1.092, 1.069, 1.061, 1.064, 1.073, 1.079] };
  const GENTE = [["david", "David", "דוד", [2]], ["jonathan", "Iehonatán", "יהונתן", [3]], ["daniel", "Daniel", "דניאל", [1]], ["michael", "Mijael", "מיכאל", [5]], ["ariel", "Ariel", "אריאל", [6]], ["ethan", "Eitán", "איתן", [4]], ["adam", "Eliahu", "אליהו", [0]],
    ["m01", "Abraham", "אברהם", [0, 1]], ["m03", "Itzjak", "יצחק", [0, 3]], ["m04", "Iaakov", "יעקב", [0, 4]], ["m06", "Iosef", "יוסף", [0, 6]], ["m14", "Moshé", "משה", [1, 4]], ["m16", "Aharón", "אהרן", [1, 6]], ["m25", "Shmuel", "שמואל", [2, 5]],
    ["m24", "Natán", "נתן", [2, 4]], ["m34", "Asher", "אשר", [3, 4]], ["m36", "Gad", "גד", [3, 6]], ["m45", "Levi", "לוי", [4, 5]], ["m46", "Iehudá", "יהודה", [4, 6]], ["m56", "Naftalí", "נפתלי", [5, 6]]];
  const VOCES = GENTE.map(([id, es, he, q]) => ({ propia: true, b3: true, id: "b3-" + id, base: "b3", tono: 1, nombre: es, he, mezcla: q.map((k) => [k, 1 / q.length]), lenguas: ["he", "es"], name: "Jabruta b3-" + id, voiceURI: "jabruta:b3-" + id }));
  // Voces de Piper: sólo español, más livianas. «g» es la misma voz más grave.
  const PIPER = { david: ["Zevulún", "זבולון", "zevulun.onnx"], reuben: ["Reubén", "ראובן", "reuben2.onnx"] };
  [["", 1], ["-g", .9]].forEach(([s, tono]) => Object.keys(PIPER).forEach((b) => VOCES.push({ propia: true, id: b + s, base: b, archivo: PIPER[b][2], nombre: PIPER[b][0], he: PIPER[b][1], grave: !!s, tono, lenguas: ["es"], name: "Jabruta " + b + s, voiceURI: "jabruta:" + b + s })));
  const etiqueta = (v, l) => (l === "he" ? v.he : v.nombre) + (v.grave ? { es: " · grave", en: " · deep", he: " · עמוק" }[l] || " · grave" : "");
  const hay = () => typeof Worker !== "undefined" && typeof WebAssembly !== "undefined" && typeof BigInt64Array !== "undefined";
  let obrero = null, n = 0; const espera = new Map(), oyentes = new Set(), audios = new Map(), armando = new Set();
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
      if (v.b3) return decirB3(txt, lang, v, ayuda);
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
    audios.set(k, pr); armando.add(k); pr.then(() => armando.delete(k), () => { if (audios.get(k) === pr) { audios.delete(k); armando.delete(k); } });
    if (audios.size > 40) { const v0 = audios.keys().next().value, p0 = audios.get(v0); audios.delete(v0); p0.then((d) => { if (d.url) setTimeout(() => URL.revokeObjectURL(d.url), 60000); }).catch(() => {}); }
    return pr;
  }
  // Este motor no dice cuánto dura cada palabra: se calcula por los sonidos y se corrige con los silencios que hay de verdad en el audio
  async function decirB3(txt, lang, v, ayuda) {
    const pals = lang === "he" ? VozFon.he(txt, ayuda) : VozFon.es(txt); if (!pals.length) return { url: null, inicios: [] };
    const son = (p) => { const f = p.f.join("").replace(/tʃ/g, "ʧ").replace(/ː|ʲ/g, ""); return lang === "he" ? f : f.replace(/ts$/, "ʦ"); };
    let t = ""; const peso = []; pals.forEach((p, i) => { const f = son(p); if (!f) { peso.push(0); return; } t += (t ? " " : "") + f + (p.fin || ""); peso.push(.6 + f.replace(/[ˈˌ]/g, "").length + (/ˈ/.test(f) ? .8 : 0)); });
    if (!/[.!?]$/.test(t)) t = t.replace(/[,;:]$/, "") + ".";
    const R = RITMO[lang] || RITMO.es, ritmo = v.mezcla.reduce((n, [k, p]) => n + R[k] * p, 0);
    const r = await pedir({ t: "decir", id: "b3", b3: true, txt: `<${lang}>${t}</${lang}>`, mezcla: v.mezcla, ritmo, pasos: 5 });
    // Silencios del audio
    const hz = 44100, paso = 441, n = Math.floor(r.pcm.length / paso), en = new Float32Array(n); for (let i = 0; i < n; i++) { let m = 0; for (let j = i * paso; j < (i + 1) * paso; j += 3) m = Math.max(m, Math.abs(r.pcm[j])); en[i] = m; }
    const cal = []; for (let i = 0, a = -1; i <= n; i++) { if (i < n && en[i] < 700) { if (a < 0) a = i; } else if (a >= 0) { if (i - a >= 9) cal.push([a / 100, i / 100]); a = -1; } }
    let ini = 0, fin = n / 100; if (cal.length && cal[0][0] < .02) ini = cal.shift()[1]; if (cal.length && cal[cal.length - 1][1] > fin - .02) fin = cal.pop()[0];
    // Se reparte sólo el tiempo hablado (sin silencios); cada coma o punto se ancla al silencio que tenga cerca
    const cort = []; let q0 = ini, hab = 0; cal.forEach(([a, b]) => { hab += a - q0; q0 = b; cort.push([hab, b - a]); }); hab += fin - q0;
    const tot = peso.reduce((x, y) => x + y, 0) || 1, anc = [[0, 0]]; let ac = 0, k = 0;
    pals.forEach((p, i) => {
      ac += peso[i]; if (!p.fin || i === pals.length - 1) return;
      const u = anc[anc.length - 1], esp = u[1] + (hab - u[1]) * (ac - u[0]) / (tot - u[0]); let mj = -1, dm = Math.min(.6, .12 + .15 * (esp - u[1]));
      for (let q = k; q < cort.length; q++) { const d = Math.abs(cort[q][0] - esp); if (cort[q][0] > u[1] + .1 && d < dm) { dm = d; mj = q; } }
      if (mj >= 0) { anc.push([ac, cort[mj][0]]); k = mj + 1; }
    });
    anc.push([tot, hab]);
    const inic = []; ac = 0; let z = 0;
    pals.forEach((p, i) => {
      while (z < anc.length - 2 && ac >= anc[z + 1][0] - .001) z++;
      const [a, ta] = anc[z], [b, tb] = anc[z + 1], th = ta + (tb - ta) * (ac - a) / Math.max(.01, b - a);
      inic.push(ini + th + cort.reduce((n, c) => n + (c[0] <= th + .06 ? c[1] : 0), 0)); ac += peso[i];
    });
    const prim = new Map(); pals.forEach((p, i) => { if (!prim.has(p.o)) prim.set(p.o, inic[i]); });
    const inicios = new Array(txt.length); let u = 0; for (let o = 0; o < txt.length; o++) { if (prim.has(o)) u = prim.get(o); inicios[o] = u; }
    return { url: wav(r.pcm, hz), inicios };
  }
  const bajar = (v) => pedir({ t: "bajar", id: v.base, b3: v.b3, archivo: v.archivo });
  const olvidar = () => { if (obrero && espera.size) { obrero.postMessage({ t: "olvidar", hasta: n }); armando.forEach((k) => audios.delete(k)); armando.clear(); } };
  const preparar = (v) => pedir({ t: "preparar", id: v.base, b3: v.b3, archivo: v.archivo });
  const PACKS = VOCES.filter((v, i) => VOCES.findIndex((x) => x.base === v.base) === i), pct = (d) => Math.min(99, Math.floor(100 * d.van / (d.total || 1)));
  const guardadas = () => pedir({ t: "probar", que: PACKS.map((v) => ({ b3: v.b3, archivo: v.archivo })) }).then((d) => { const r = {}; PACKS.forEach((v, i) => { r[v.base] = d.si[i]; }); return r; });
  // El oído: compara lo grabado (16 kHz) con frases que ya se conocen
  const oidoListo = () => pedir({ t: "probar", que: [{ oido: true }] }).then((d) => d.si[0]);
  const prepararOido = () => pedir({ t: "preparar", id: "oido", oido: true });
  const oir = (pcm, ini, frases) => pedir({ t: "oir", id: "oido", oido: true, pcm, ini, frases }).then((d) => d.r);
  window.VozPropia = { oidoListo, prepararOido, oir, hay, VOCES, PACKS, pct, etiqueta, decir, olvidar, bajar, preparar, guardadas, alBajar: (f) => { oyentes.add(f); return () => oyentes.delete(f); } };
})();
