// Jabruta · trabajador de la voz propia: arma el audio en el mismo teléfono, sin internet y sin frenar la pantalla.
importScripts("../assets/voz/ort.wasm.min.js");
const BASE = new URL("../assets/voz/", self.location).href, CAJA = "jabruta-voz-1";
ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = BASE;
// Cuánto pesa cada archivo (el servidor los manda comprimidos y no lo dice)
const PESO = {"shimon.onnx": 18652687, "david.onnx": 18652683, "reuben.onnx": 18652684, "ort-wasm-simd-threaded.wasm": 14848852, "iosef.onnx": 22063711};
let sesion = null, cual = "", cargando = null;
// Baja el archivo una sola vez y lo guarda; avisa cuánto falta
// Si la red falla, prueba dos veces más antes de darse por vencida
async function traer(nombre, aviso) { for (let i = 0; ; i++) { try { return await traerUna(nombre, aviso); } catch (e) { if (i > 1 || navigator.onLine === false) throw e; await new Promise((r) => setTimeout(r, 900 * (i + 1))); } } }
async function traerUna(nombre, aviso) {
  const url = BASE + nombre; let c = null;
  try { c = await caches.open(CAJA); const g = await c.match(url); if (g) return await g.arrayBuffer(); } catch (e) { /* sin guardado (modo privado) */ }
  const r = await fetch(url); if (!r.ok) throw new Error("voz " + r.status);
  const total = PESO[nombre] || 0, partes = []; let van = 0;
  if (r.body && r.body.getReader) { const l = r.body.getReader(); for (;;) { const { done, value } = await l.read(); if (done) break; partes.push(value); van += value.length; if (aviso) aviso(van, total); } }
  else partes.push(new Uint8Array(await r.arrayBuffer()));
  const b = new Blob(partes);
  // Si llegó una página de error en vez de la voz, no se guarda
  if (b.size < 10000 || (total && b.size !== total)) throw new Error("voz incompleta");
  if (c) try { await c.put(url, new Response(b, { headers: { "content-type": /\.mjs$/.test(nombre) ? "text/javascript" : /\.wasm$/.test(nombre) ? "application/wasm" : "application/octet-stream" } })); } catch (e) { /* sin lugar: se usa igual */ }
  return b.arrayBuffer();
}
async function preparar(id, archivo) {
  if (sesion && cual === id) return sesion;
  if (cargando && cargando.id === id) return cargando.p;
  const p = (async () => {
    const av = (parte) => (van, total) => postMessage({ t: "baja", id, parte, van, total });
    if (!ort.env.wasm.wasmBinary) { await traer("ort-wasm-simd-threaded.mjs"); ort.env.wasm.wasmBinary = await traer("ort-wasm-simd-threaded.wasm", av(0)); }
    const m = await traer(archivo, av(1));
    if (sesion) { try { await sesion.release(); } catch (e) { /* nada */ } sesion = null; }
    sesion = await ort.InferenceSession.create(m, { executionProviders: ["wasm"], graphOptimizationLevel: "all" }); cual = id;
    return sesion;
  })();
  cargando = { id, p }; try { return await p; } finally { cargando = null; }
}
let cola = Promise.resolve();
self.onmessage = (e) => {
  const d = e.data;
  if (d.t === "probar") { caches.open(CAJA).then(async (c) => postMessage({ t: "hay", n: d.n, si: await Promise.all(d.archivos.map(async (a) => !!(await c.match(BASE + a)))) })).catch(() => postMessage({ t: "hay", n: d.n, si: d.archivos.map(() => false) })); return; }
  // Bajar para después no frena lo que se está escuchando
  if (d.t === "bajar") {
    (async () => { await traer("ort-wasm-simd-threaded.mjs"); await traer("ort-wasm-simd-threaded.wasm"); await traer(d.archivo, (van, total) => postMessage({ t: "baja", id: d.id, parte: 1, van, total })); postMessage({ t: "listo", n: d.n }); })().catch((err) => postMessage({ t: "error", n: d.n, e: String(err) }));
    return;
  }
  cola = cola.then(async () => {
    try {
      const s = await preparar(d.id, d.archivo);
      const N = d.ids.length, x = { input: new ort.Tensor("int64", BigInt64Array.from(d.ids, BigInt), [1, N]), input_lengths: new ort.Tensor("int64", BigInt64Array.of(BigInt(N)), [1]), scales: new ort.Tensor("float32", Float32Array.from(d.esc), [3]) };
      if (s.inputNames.includes("sid")) x.sid = new ort.Tensor("int64", BigInt64Array.of(0n), [1]);
      const r = await s.run(x), a = r.output.data, dur = r[s.outputNames.find((k) => k !== "output")].data;
      const pcm = new Int16Array(a.length); let mx = .05; for (let i = 0; i < a.length; i++) { const v = Math.abs(a[i]); if (v > mx) mx = v; }
      const g = 30000 / mx; for (let i = 0; i < a.length; i++) pcm[i] = a[i] * g;
      const du = Float32Array.from(dur); postMessage({ t: "audio", n: d.n, pcm, dur: du }, [pcm.buffer, du.buffer]);
    } catch (err) { postMessage({ t: "error", n: d.n, e: String(err && err.message || err) }); }
  });
};
