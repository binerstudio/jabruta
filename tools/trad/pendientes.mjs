#!/usr/bin/env node
// Baja los textos que todavía no tienen traducción al español, sección por sección.
// Uso:  node tools/trad/pendientes.mjs <obra> [--desde N] [--hasta N]
// Deja un archivo por sección en trad/pend/<obra>/<seccion>.json (esa carpeta no se sube al repo).
// Saltea lo que ya está traducido en la base o ya está escrito en trad/listo/.
import fs from "node:fs";
import path from "node:path";
import { rest, sinNikud } from "./comun.mjs";

const args = process.argv.slice(2);
const obra = args[0];
if (!obra || obra.startsWith("--")) { console.error("Uso: node tools/trad/pendientes.mjs <obra> [--desde N] [--hasta N]"); process.exit(1); }
const opt = (n) => { const i = args.indexOf(n); return i > 0 ? args[i + 1] : null; };
const desde = opt("--desde"), hasta = opt("--hasta");

const [ob] = await rest(`obras?id=eq.${encodeURIComponent(obra)}&select=id,titulo,categoria,comenta`);
if (!ob) { console.error("No existe la obra " + obra); process.exit(1); }
const todas = [];
for (let off = 0; ; off += 1000) { // la base devuelve de a 1000: hay obras con más secciones
  const lote = await rest(`secciones?obra_id=eq.${encodeURIComponent(obra)}&estado=eq.publicado&select=id,titulo,orden&order=orden&offset=${off}&limit=1000`);
  todas.push(...lote);
  if (lote.length < 1000) break;
}
const secs = todas.filter((s) => s.id !== "hakdama"); // las introducciones quedan sin traducir
const enRango = secs.filter((s, i) => {
  const n = i + 1; // posición (1, 2, 3…) dentro de la obra
  return (!desde || n >= +desde) && (!hasta || n <= +hasta);
});

// Lo que ya está escrito localmente (por si la importación todavía no corrió)
const listo = new Set();
const dirListo = path.join("trad/listo", obra);
if (fs.existsSync(dirListo)) for (const f of fs.readdirSync(dirListo)) {
  try { Object.keys(JSON.parse(fs.readFileSync(path.join(dirListo, f), "utf8")).es || {}).forEach((r) => listo.add(r)); } catch { /* archivo roto: se vuelve a pedir */ }
}

const dirPend = path.join("trad/pend", obra);
fs.mkdirSync(dirPend, { recursive: true });
let totSeg = 0, totCar = 0, nSec = 0;
for (const s of enRango) {
  const filas = [];
  for (let off = 0; ; off += 1000) {
    const lote = await rest(`segmentos?obra_id=eq.${encodeURIComponent(obra)}&seccion_id=eq.${encodeURIComponent(s.id)}&select=ref,num,original,nikud,traduccion&order=orden&offset=${off}&limit=1000`);
    filas.push(...lote);
    if (lote.length < 1000) break;
  }
  const items = filas.filter((f) => !((f.traduccion && f.traduccion.es || "").trim()) && !listo.has(f.ref) && (f.original || f.nikud || "").trim())
    .map((f) => {
      const it = { ref: f.ref, he: f.nikud || f.original };
      if (f.num) it.num = f.num;
      if (f.traduccion && f.traduccion.en) it.en = f.traduccion.en; // ayuda: traducción inglesa existente
      return it;
    });
  const archivo = path.join(dirPend, `${s.id}.json`);
  if (!items.length) { if (fs.existsSync(archivo)) fs.unlinkSync(archivo); continue; }
  fs.writeFileSync(archivo, JSON.stringify({ obra, obra_titulo: ob.titulo, seccion: s.id, seccion_titulo: s.titulo, items }, null, 1));
  nSec++; totSeg += items.length; totCar += items.reduce((n, it) => n + sinNikud(it.he).length, 0);
}
console.log(`${ob.titulo && (ob.titulo.es || ob.titulo.he)} (${obra}): ${nSec} secciones pendientes, ${totSeg} textos, ${Math.round(totCar / 1000)} mil letras.`);
console.log(`Archivos en ${dirPend}/ — escribí cada traducción en trad/listo/${obra}/<seccion>.json`);
