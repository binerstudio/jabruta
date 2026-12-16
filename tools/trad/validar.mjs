#!/usr/bin/env node
// Revisa las traducciones escritas antes de subirlas.
// Uso:  node tools/trad/validar.mjs <obra>        (revisa todo trad/listo/<obra>/)
//       node tools/trad/validar.mjs <archivo.json>
import fs from "node:fs";
import path from "node:path";
import { sinNikud } from "./comun.mjs";

const arg = process.argv[2];
if (!arg) { console.error("Uso: node tools/trad/validar.mjs <obra | archivo.json>"); process.exit(1); }
const archivos = arg.endsWith(".json") ? [arg] : fs.readdirSync(path.join("trad/listo", arg)).filter((f) => f.endsWith(".json")).map((f) => path.join("trad/listo", arg, f));
let errores = 0, avisos = 0, total = 0;
const mal = (a, m) => { errores++; console.log(`ERROR ${a}: ${m}`); };
const ojo = (a, m) => { avisos++; console.log(`aviso ${a}: ${m}`); };
for (const a of archivos) {
  let d;
  try { d = JSON.parse(fs.readFileSync(a, "utf8")); } catch (e) { mal(a, "no es JSON válido: " + e.message); continue; }
  if (!d.obra || !d.seccion || !d.es || typeof d.es !== "object") { mal(a, 'faltan "obra", "seccion" o "es"'); continue; }
  if (path.basename(a) !== d.seccion + ".json" || path.basename(path.dirname(a)) !== d.obra) mal(a, "el nombre del archivo o la carpeta no coincide con obra/seccion");
  const pend = path.join("trad/pend", d.obra, d.seccion + ".json");
  const orig = fs.existsSync(pend) ? JSON.parse(fs.readFileSync(pend, "utf8")).items : null;
  const porRef = orig ? Object.fromEntries(orig.map((i) => [i.ref, i])) : {};
  if (orig) for (const i of orig) if (!(i.ref in d.es)) mal(a, `falta la traducción de ${i.ref}`);
  for (const [ref, t] of Object.entries(d.es)) {
    total++;
    if (!ref.startsWith(d.obra + ".")) mal(a, `la referencia ${ref} no es de esta obra`);
    if (orig && !porRef[ref]) mal(a, `${ref} no está en los pendientes`);
    if (typeof t !== "string" || !t.trim()) { mal(a, `${ref} está vacía`); continue; }
    if (t.length > 20000) mal(a, `${ref} es demasiado larga`);
    const heb = (t.match(/[א-ת]/g) || []).length;
    if (heb > t.length * 0.15) mal(a, `${ref} tiene demasiadas letras hebreas: ¿quedó sin traducir?`);
    if (/^(here|this|the |sorry|lo siento|no puedo|como modelo)/i.test(t.trim())) mal(a, `${ref} parece un comentario y no una traducción`);
    if (porRef[ref]) {
      const n = sinNikud(porRef[ref].he).length;
      if (n > 40 && t.length < n * 0.5) ojo(a, `${ref} parece muy corta comparada con el original`);
      if (n > 0 && t.length > n * 6 + 200) ojo(a, `${ref} parece muy larga: ¿se agregó explicación?`);
    }
  }
}
console.log(`${archivos.length} archivos, ${total} traducciones, ${errores} errores, ${avisos} avisos.`);
process.exit(errores ? 1 : 0);
