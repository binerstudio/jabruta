#!/usr/bin/env node
// Explicaciones: baja los textos que todavía no tienen explicación en español, sección por sección,
// y valida lo escrito en trad/expl/.
// Uso:  node tools/trad/explicar.mjs <obra> [--desde N] [--hasta N]      → trad/pend-expl/<obra>/<seccion>.json
//       node tools/trad/explicar.mjs <obra> --validar                     → revisa trad/expl/<obra>/*.json
import fs from "node:fs";
import path from "node:path";
import { rest, sinNikud } from "./comun.mjs";

const args = process.argv.slice(2), obra = args[0];
if (!obra || obra.startsWith("--")) { console.error("Uso: node tools/trad/explicar.mjs <obra> [--desde N] [--hasta N] | --validar"); process.exit(1); }
const opt = (n) => { const i = args.indexOf(n); return i > 0 ? args[i + 1] : null; };

if (args.includes("--validar")) {
  const dir = path.join("trad/expl", obra); let err = 0, n = 0;
  if (!fs.existsSync(dir)) { console.log("No hay archivos en " + dir); process.exit(0); }
  for (const f of fs.readdirSync(dir)) {
    let d; try { d = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); } catch { console.log(`✗ ${f}: JSON roto`); err++; continue; }
    const sec = f.replace(/\.json$/, "");
    if (d.obra !== obra || d.seccion !== sec || !d.es || typeof d.es !== "object") { console.log(`✗ ${f}: tiene que ser {"obra":"${obra}","seccion":"${sec}","es":{ref: texto}}`); err++; continue; }
    for (const [ref, t] of Object.entries(d.es)) {
      n++;
      if (!ref.startsWith(obra + "." + sec + ".") && !ref.startsWith(obra + ".")) { console.log(`✗ ${f}: ref rara ${ref}`); err++; }
      if (typeof t !== "string" || t.trim().length < 15) { console.log(`✗ ${ref}: explicación vacía o muy corta`); err++; }
      else if (t.length > 900) console.log(`ojo ${ref}: muy larga (${t.length} letras), la idea es 1 a 3 oraciones`);
      if (/[\u0590-\u05FF]{25,}/.test(t)) console.log(`ojo ${ref}: tiene mucho hebreo seguido`);
    }
  }
  console.log(`${n} explicaciones revisadas, ${err} errores.`); process.exit(err ? 1 : 0);
}

const desde = opt("--desde"), hasta = opt("--hasta");
const [ob] = await rest(`obras?id=eq.${encodeURIComponent(obra)}&select=id,titulo`);
if (!ob) { console.error("No existe la obra " + obra); process.exit(1); }
const secs = (await rest(`secciones?obra_id=eq.${encodeURIComponent(obra)}&estado=eq.publicado&select=id,titulo,orden&order=orden`)).filter((s) => s.id !== "hakdama");
const enRango = secs.filter((s, i) => (!desde || i + 1 >= +desde) && (!hasta || i + 1 <= +hasta));
const hechos = new Set(), dirE = path.join("trad/expl", obra);
if (fs.existsSync(dirE)) for (const f of fs.readdirSync(dirE)) { try { Object.keys(JSON.parse(fs.readFileSync(path.join(dirE, f), "utf8")).es || {}).forEach((r) => hechos.add(r)); } catch { /* se vuelve a pedir */ } }
const dirP = path.join("trad/pend-expl", obra); fs.mkdirSync(dirP, { recursive: true });
let nSec = 0, nTot = 0;
for (const s of enRango) {
  const filas = await rest(`segmentos?obra_id=eq.${encodeURIComponent(obra)}&seccion_id=eq.${encodeURIComponent(s.id)}&select=ref,num,original,nikud,traduccion,explicacion&order=orden&limit=1000`);
  const items = filas.filter((f) => !((f.explicacion && f.explicacion.es) || "").trim() && !hechos.has(f.ref) && (f.original || "").trim())
    .map((f) => ({ ref: f.ref, num: f.num || undefined, he: sinNikud(f.nikud || f.original), es: (f.traduccion && f.traduccion.es) || "" }));
  const arch = path.join(dirP, `${s.id}.json`);
  if (!items.length) { if (fs.existsSync(arch)) fs.unlinkSync(arch); continue; }
  fs.writeFileSync(arch, JSON.stringify({ obra, seccion: s.id, seccion_titulo: s.titulo, items }, null, 1));
  nSec++; nTot += items.length;
}
console.log(`${(ob.titulo && (ob.titulo.es || ob.titulo.he)) || obra}: ${nSec} secciones, ${nTot} textos sin explicación. Archivos en ${dirP}/ — escribí cada una en trad/expl/${obra}/<seccion>.json`);
