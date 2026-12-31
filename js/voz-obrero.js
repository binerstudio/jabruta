// Jabruta · trabajador de la voz propia: arma el audio en el mismo teléfono, sin internet y sin frenar la pantalla.
// Dos motores libres: «b3» (BlueTTS, hebreo y español) y Piper (español).
importScripts("../assets/voz/ort.wasm.min.js");
const BASE = new URL("../assets/voz/", self.location).href, CAJA = "jabruta-voz-1";
ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = BASE;
// Cuánto pesa cada archivo (el servidor los manda comprimidos y no lo dice)
const PESO = {"b3-dur-0.bin": 1524267, "b3-forma-0.bin": 16520018, "b3-forma-1.bin": 16520018, "b3-forma-2.bin": 16520018, "b3-forma-3.bin": 16520018, "b3-son-0.bin": 16975652, "b3-son-1.bin": 16975652, "b3-son-2.bin": 16975652, "b3-texto-0.bin": 7390906, "b3-voces.bin": 361984, "oido-d-0.bin": 15230536, "oido-d-1.bin": 15230535, "oido-e-0.bin": 16529900, "ort-wasm-simd-threaded.wasm": 14848852, "reuben2.onnx": 16647888, "zevulun.onnx": 16647888};
const MOTOR = ["ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm"];
const B3 = {"dur": ["b3-dur-0.bin"], "texto": ["b3-texto-0.bin"], "forma": ["b3-forma-0.bin", "b3-forma-1.bin", "b3-forma-2.bin", "b3-forma-3.bin"], "onda": ["b3-son-0.bin", "b3-son-1.bin", "b3-son-2.bin"]}, B3V = "b3-voces.bin";
const B3ID = {"_": 0, "^": 1, "$": 2, " ": 3, "!": 4, "'": 5, "(": 6, ")": 7, ",": 8, "-": 9, ".": 10, ":": 11, ";": 12, "?": 13, "a": 14, "b": 15, "c": 16, "d": 17, "e": 18, "f": 19, "h": 20, "i": 21, "j": 22, "k": 23, "l": 24, "m": 25, "n": 26, "o": 27, "p": 28, "q": 29, "r": 30, "s": 31, "t": 32, "u": 33, "v": 34, "w": 35, "x": 36, "y": 37, "z": 38, "æ": 39, "ç": 40, "ð": 41, "ø": 42, "ħ": 43, "ŋ": 44, "œ": 45, "ǀ": 46, "ǁ": 47, "ǃ": 49, "ɐ": 50, "ɑ": 51, "ɒ": 52, "ɓ": 53, "ɔ": 54, "ɕ": 55, "ɖ": 56, "ɗ": 57, "ɘ": 58, "ə": 59, "ɚ": 60, "ɛ": 61, "ɜ": 62, "ɞ": 63, "ɟ": 64, "ɠ": 65, "ɡ": 66, "ɢ": 67, "ɣ": 68, "ɤ": 69, "ɥ": 70, "ɦ": 71, "ɧ": 72, "ɨ": 73, "ɪ": 74, "ɫ": 75, "ɬ": 76, "ɭ": 77, "ɮ": 78, "ɯ": 79, "ɰ": 80, "ɱ": 81, "ɲ": 82, "ɳ": 83, "ɴ": 84, "ɵ": 85, "ɶ": 86, "ɸ": 87, "ɹ": 88, "ɺ": 89, "ɻ": 90, "ɽ": 91, "ɾ": 92, "ʀ": 93, "ʁ": 94, "ʂ": 95, "ʃ": 96, "ʄ": 97, "ʈ": 98, "ʉ": 99, "ʊ": 100, "ʋ": 101, "ʌ": 102, "ʍ": 103, "ʎ": 104, "ʏ": 105, "ʐ": 106, "ʑ": 107, "ʒ": 108, "ʔ": 109, "ʕ": 110, "ʘ": 111, "ʙ": 112, "ʛ": 113, "ʜ": 114, "ʝ": 115, "ʟ": 116, "ʡ": 117, "ʢ": 118, "ʲ": 119, "ˈ": 120, "ˌ": 121, "ː": 122, "ˑ": 123, "˞": 124, "β": 125, "θ": 126, "χ": 127, "ᵻ": 128, "ⱱ": 129, "0": 130, "1": 131, "2": 132, "3": 133, "4": 134, "5": 135, "6": 136, "7": 137, "8": 138, "9": 139, "̧": 140, "̃": 141, "̪": 142, "̯": 143, "̩": 144, "ʰ": 145, "ˤ": 146, "ε": 147, "↓": 148, "#": 149, "\"": 150, "↑": 151, "̺": 152, "̻": 153, "g": 154, "ʦ": 155, "X": 156, "A": 157, "B": 158, "C": 159, "D": 160, "E": 161, "F": 162, "G": 163, "H": 164, "I": 165, "J": 166, "K": 167, "L": 168, "M": 169, "N": 170, "O": 171, "P": 172, "Q": 173, "R": 174, "S": 175, "T": 176, "U": 177, "V": 178, "W": 179, "Y": 180, "Z": 181, "ʤ": 182, "ɝ": 183, "ʧ": 184, "ʼ": 185, "ʴ": 186, "ʱ": 187, "ʷ": 188, "ˠ": 189, "→": 190, "↗": 191, "↘": 192, "¡": 193, "¿": 194, "…": 195, "«": 196, "»": 197, "*": 198, "~": 199, "/": 200, "\\": 201, "&": 202, "͡": 203, "͜": 204, "̥": 205, "̬": 206, "̹": 207, "̜": 208, "̝": 209, "̞": 210, "̟": 211, "̠": 212, "̰": 213, "̴": 214, "̚": 215, "̘": 216, "̙": 217, "͈": 218, "̆": 219, "̈": 220, "̛": 221, "̤": 222, "̼": 223, "ˀ": 224, "ˁ": 225, "ʾ": 226, "ʿ": 227, "ʻ": 228, "ˉ": 229, "ˊ": 230, "ˋ": 231, "ˆ": 232, "˥": 233, "˦": 234, "˧": 235, "˨": 236, "˩": 237, "̀": 238, "́": 239, "̂": 240, "̄": 241, "̌": 242, "̇": 243, "ʣ": 244, "": 245, "": 246, "": 247, "": 248, "": 249, "": 250, "": 251, "": 252, "": 253, "": 254, "<": 255, ">": 48};
// El oído: reconoce si dijiste bien una frase que la app ya conoce (Whisper tiny, licencia MIT). La voz no sale del teléfono
const OIDO = { e: ["oido-e-0.bin"], d: ["oido-d-0.bin", "oido-d-1.bin"] };
const archivosDe = (d) => MOTOR.concat(d.oido ? Object.values(OIDO).flat() : d.b3 ? Object.values(B3).flat().concat(B3V) : [d.archivo]);
async function guardado(nombre) { try { const g = await (await caches.open(CAJA)).match(BASE + nombre); return g || null; } catch (e) { return null; } }
// Si la red falla, prueba dos veces más antes de darse por vencida
async function traer(nombre, aviso) { for (let i = 0; ; i++) { try { return await traerUna(nombre, aviso); } catch (e) { if (i > 1 || navigator.onLine === false) throw e; await new Promise((r) => setTimeout(r, 900 * (i + 1))); } } }
async function traerUna(nombre, aviso) {
  const ya = await guardado(nombre); if (ya) return ya.arrayBuffer();
  const url = BASE + nombre, r = await fetch(url); if (!r.ok) throw new Error("voz " + r.status);
  const total = PESO[nombre] || 0, partes = []; let van = 0;
  if (r.body && r.body.getReader) { const l = r.body.getReader(); for (;;) { const { done, value } = await l.read(); if (done) break; partes.push(value); van += value.length; if (aviso) aviso(van); } }
  else partes.push(new Uint8Array(await r.arrayBuffer()));
  const b = new Blob(partes);
  // Si llegó cortado, o una página de error en vez de la voz, no se guarda
  if (b.size < 10000 || (total && b.size !== total)) throw new Error("voz incompleta");
  try { await (await caches.open(CAJA)).put(url, new Response(b, { headers: { "content-type": /\.mjs$/.test(nombre) ? "text/javascript" : /\.wasm$/.test(nombre) ? "application/wasm" : "application/octet-stream" } })); } catch (e) { /* sin lugar o modo privado: se usa igual */ }
  return b.arrayBuffer();
}
// Baja lo que falte (de a tres) y avisa el avance del total. Si otro pedido ya está bajando un archivo, se espera ese
const bajando = new Map();
function traerUnico(a, aviso) { let p = bajando.get(a); if (!p) { const oy = new Set(); p = { oy, pr: traer(a, (v) => oy.forEach((f) => f(v))).finally(() => bajando.delete(a)) }; bajando.set(a, p); } p.oy.add(aviso); return p.pr; }
async function juntar(d) {
  const lista = archivosDe(d), faltan = []; for (const a of lista) if (!(await guardado(a))) faltan.push(a);
  const total = faltan.reduce((n, a) => n + (PESO[a] || 0), 0), sueltos = {}, van = {}, cola = faltan.slice();
  const avisar = () => postMessage({ t: "baja", id: d.id, van: Object.values(van).reduce((x, y) => x + y, 0), total });
  const uno = async () => { for (let a; (a = cola.shift());) { const b = await traerUnico(a, (v) => { van[a] = v; avisar(); }); if (!(await guardado(a))) sueltos[a] = b; } };
  await Promise.all([uno(), uno(), uno()]);
  return (a) => (sueltos[a] ? Promise.resolve(sueltos[a]) : traer(a));
}
const OP = { executionProviders: ["wasm"], graphOptimizationLevel: "all" };
let piper = null, piperId = "", b3 = null, oido = null;
async function base(leer) { if (!ort.env.wasm.wasmBinary) ort.env.wasm.wasmBinary = await leer(MOTOR[1]); }
async function pegar(leer, l) { if (l.length === 1) return leer(l[0]); const t = new Uint8Array(l.reduce((n, a) => n + PESO[a], 0)); let o = 0; for (const a of l) { const b = new Uint8Array(await leer(a)); t.set(b, o); o += b.length; } return t; }
async function preparar(d) {
  if (d.oido ? oido : d.b3 ? b3 : piper && piperId === d.id) return;
  const leer = await juntar(d); await base(leer);
  if (d.oido) { const m = {}; for (const k of ["e", "d"]) m[k] = await ort.InferenceSession.create(await pegar(leer, OIDO[k]), OP); oido = m; return; }
  if (d.b3) {
    const m = {}; for (const k of Object.keys(B3)) m[k] = await ort.InferenceSession.create(await pegar(leer, B3[k]), OP);
    m.voces = new Float32Array(await leer(B3V)); b3 = m; return;
  }
  if (piper) { try { await piper.release(); } catch (e) { /* nada */ } piper = null; }
  piper = await ort.InferenceSession.create(await leer(d.archivo), OP); piperId = d.id;
}
const F = (a, dims) => new ort.Tensor("float32", a, dims), L = (a, dims) => new ort.Tensor("int64", BigInt64Array.from(a, BigInt), dims);
async function decirPiper(d) {
  const N = d.ids.length, x = { input: L(d.ids, [1, N]), input_lengths: L([N], [1]), scales: F(Float32Array.from(d.esc), [3]) };
  if (piper.inputNames.includes("sid")) x.sid = L([0], [1]);
  const r = await piper.run(x); return { a: r.output.data, dur: Float32Array.from(r[piper.outputNames.find((k) => k !== "output")].data) };
}
// Azar siempre igual para el mismo texto: así la misma frase suena siempre igual
function ruido(n, s) { const r = new Float32Array(n), al = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; for (let i = 0; i < n; i += 2) { const m = Math.sqrt(-2 * Math.log(1 - al())), g = 2 * Math.PI * al(); r[i] = m * Math.cos(g); if (i + 1 < n) r[i + 1] = m * Math.sin(g); } return r; }
async function decirB3(d) {
  const V = 50 * 256 + 8 * 16, mez = new Float32Array(V); // cada voz es una persona o una mezcla de dos
  d.mezcla.forEach(([k, p]) => { const o = k * V; for (let i = 0; i < V; i++) mez[i] += b3.voces[o + i] * p; });
  const ttl = F(mez.slice(0, 12800), [1, 50, 256]), dp = F(mez.slice(12800), [1, 8, 16]);
  const ids = [...d.txt].map((c) => B3ID[c] || 0), N = ids.length, id = L(ids, [1, N]), tm = F(new Float32Array(N).fill(1), [1, 1, N]);
  const seg = (await b3.dur.run({ text_ids: id, style_dp: dp, text_mask: tm })).duration.data[0] / d.ritmo;
  const T = Math.max(2, Math.ceil(seg * 44100 / 3072)), lm = F(new Float32Array(T).fill(1), [1, 1, T]);
  const te = (await b3.texto.run({ text_ids: id, style_ttl: ttl, text_mask: tm })).text_emb;
  let x = F(ruido(144 * T, N * 7919 + 1), [1, 144, T]);
  for (let i = 0; i < d.pasos; i++) { await vigente(d); x = (await b3.forma.run({ noisy_latent: x, text_emb: te, style_ttl: ttl, latent_mask: lm, text_mask: tm, current_step: F(Float32Array.of(i), [1]), total_step: F(Float32Array.of(d.pasos), [1]), cfg_scale: F(Float32Array.of(4), [1]) })).denoised_latent; }
  return { a: (await b3.onda.run({ latent: x })).waveform.data, dur: new Float32Array(0) };
}
// Baja el soplido de la grabación en las pausas entre palabras, sin tocar la voz
function limpiar(a, hz) {
  const m = Math.round(hz * .01), n = Math.floor(a.length / m); if (n < 10) return;
  const e = new Float32Array(n); for (let i = 0; i < n; i++) { let q = 0; for (let j = i * m; j < (i + 1) * m; j++) q += a[j] * a[j]; e[i] = Math.sqrt(q / m); }
  const o = Float32Array.from(e).sort(), corte = o[Math.floor(n * .8)] * .022, g = new Float32Array(n);
  // Se abre un poquito antes de cada palabra y se cierra despacio después
  for (let i = 0; i < n; i++) { const v = Math.max(e[i], i ? e[i - 1] : 0, i > 1 ? e[i - 2] : 0, i > 2 ? e[i - 3] * .8 : 0, i + 1 < n ? e[i + 1] : 0, i + 2 < n ? e[i + 2] : 0); g[i] = v >= corte ? 1 : Math.pow(v / corte, 2); }
  for (let i = 0; i < a.length; i++) { const x = i / m - .5, k = Math.max(0, Math.min(n - 1, Math.floor(x))), k2 = Math.min(n - 1, k + 1), f = Math.max(0, Math.min(1, x - k)); a[i] *= g[k] * (1 - f) + g[k2] * f; }
}
// Archivos viejos que ya no se usan
const VIEJOS = ["b3-onda-0.bin", "b3-onda-1.bin", "shimon.onnx", "iosef.onnx", "david.onnx", "reuben.onnx"];
caches.open(CAJA).then((c) => VIEJOS.forEach((v) => c.delete(BASE + v))).catch(() => {});
// Espectro del audio (80 bandas, 100 cuadros por segundo), como lo espera el reconocedor
let MF = null, COS = null, SEN = null, VEN = null;
function bandas(y, seg) {
  const N = 400, K = 201, B = 80;
  if (!MF) {
    const hz = (m) => (m < 15 ? 200 / 3 * m : 1000 * Math.exp(Math.log(6.4) / 27 * (m - 15))), top = 15 + Math.log(8) * 27 / Math.log(6.4), P = Array.from({ length: B + 2 }, (_, i) => hz(top * i / (B + 1)));
    MF = []; for (let b = 0; b < B; b++) { const r = []; for (let k = 0; k < K; k++) { const f = k * 40, v = Math.max(0, Math.min((f - P[b]) / (P[b + 1] - P[b]), (P[b + 2] - f) / (P[b + 2] - P[b + 1]))) * 2 / (P[b + 2] - P[b]); if (v > 0) r.push([k, v]); } MF.push(r); }
    COS = new Float32Array(N); SEN = new Float32Array(N); VEN = new Float32Array(N); for (let i = 0; i < N; i++) { COS[i] = Math.cos(2 * Math.PI * i / N); SEN[i] = Math.sin(2 * Math.PI * i / N); VEN[i] = .5 - .5 * COS[i]; }
  }
  const T = Math.round(seg * 100), n = T * 160, x = new Float32Array(n + N); x.set(y.subarray(0, n), 200); for (let i = 1; i <= 200; i++) x[200 - i] = y[i] || 0;
  const o = new Float32Array(B * T), pw = new Float32Array(K), v = new Float32Array(N); let mx = -99;
  for (let t = 0; t < T; t++) {
    let hay = 0; for (let i = 0; i < N; i++) { v[i] = x[t * 160 + i] * VEN[i]; hay += v[i] * v[i]; }
    if (hay < 1e-12) pw.fill(0); else for (let k = 0; k < K; k++) { let a = 0, b = 0, j = 0; for (let i = 0; i < N; i++) { a += v[i] * COS[j]; b += v[i] * SEN[j]; j += k; if (j >= N) j -= N; } pw[k] = a * a + b * b; }
    for (let b = 0; b < B; b++) { let q = 0; for (const [k, w] of MF[b]) q += pw[k] * w; const l = Math.log10(Math.max(q, 1e-10)); o[b * T + t] = l; if (l > mx) mx = l; }
  }
  for (let i = 0; i < o.length; i++) o[i] = (Math.max(o[i], mx - 8) + 4) / 4; return { o, T };
}
// Para cada frase candidata, cuánto se parece lo que se oyó, palabra por palabra (0 es perfecto; más negativo, peor)
async function escuchar(d) {
  const seg = Math.min(28, Math.ceil((d.pcm.length / 16000 + 1.2) * 50) / 50), { o, T } = bandas(d.pcm, seg);
  const h = (await oido.e.run({ [oido.e.inputNames[0]]: F(o, [1, 80, T]) }))[oido.e.outputNames[0]], r = [];
  for (const c of d.frases) {
    const pl = c.flat(), ids = d.ini.concat(pl), g = (await oido.d.run({ input_ids: L(ids, [1, ids.length]), encoder_hidden_states: h })).logits, V = g.dims[2], z = g.data, lp = [];
    pl.forEach((id, k) => { const a = (d.ini.length - 1 + k) * V; let m = -1e9; for (let i = 0; i < V; i++) if (z[a + i] > m) m = z[a + i]; let q = 0; for (let i = 0; i < V; i++) q += Math.exp(z[a + i] - m); lp.push(z[a + id] - m - Math.log(q)); });
    let k = 0; r.push({ m: lp.reduce((a, b) => a + b, 0) / Math.max(1, lp.length), w: c.map((w) => { let q = 0; w.forEach(() => { q += lp[k++]; }); return q / Math.max(1, w.length); }) });
  }
  return r;
}
let cola = Promise.resolve(), viejos = 0;
// Lo que quedó pedido de un audio que ya se cortó no se arma: así no demora al nuevo
const respiro = () => new Promise((r) => setTimeout(r)), vigente = async (d) => { await respiro(); if (d.t === "decir" && d.n <= viejos) throw new Error("viejo"); };
self.onmessage = (e) => {
  const d = e.data, mal = (err) => postMessage({ t: "error", n: d.n, e: String((err && err.message) || err) });
  if (d.t === "probar") { Promise.all(d.que.map(async (q) => (await Promise.all(archivosDe(q).map(guardado))).every(Boolean))).then((si) => postMessage({ t: "hay", n: d.n, si })).catch(mal); return; }
  if (d.t === "olvidar") { viejos = d.hasta; return; }
  // Bajar para después no frena lo que se está escuchando
  if (d.t === "bajar") { juntar(d).then(() => postMessage({ t: "listo", n: d.n })).catch(mal); return; }
  cola = cola.then(async () => {
    try {
      await vigente(d); await preparar(d); if (d.t === "preparar") return postMessage({ t: "listo", n: d.n }); if (d.oido) return postMessage({ t: "oido", n: d.n, r: await escuchar(d) });
      const { a, dur } = await (d.b3 ? decirB3(d) : decirPiper(d));
      limpiar(a, d.b3 ? 44100 : 22050);
      // Volumen parejo y con aire: ninguna frase llega al tope, así el parlante del teléfono no satura
      const pcm = new Int16Array(a.length); let mx = .02, sq = 0, nq = 0; for (let i = 0; i < a.length; i++) { const v = Math.abs(a[i]); if (v > mx) mx = v; if (v > .01) { sq += v * v; nq++; } }
      const g = Math.min(.1 / Math.max(.005, Math.sqrt(sq / Math.max(1, nq))), .6 / mx) * 32767; for (let i = 0; i < a.length; i++) pcm[i] = a[i] * g;
      postMessage({ t: "audio", n: d.n, pcm, dur }, [pcm.buffer, dur.buffer]);
    } catch (err) { mal(err); }
  });
};
