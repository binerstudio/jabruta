#!/usr/bin/env node
// Baja un siman (Shulján Aruj, Shaj y Taz) para escribir la explicación:  node tools/smija/bajar.mjs 91
import fs from "node:fs";
import { rest } from "../trad/comun.mjs";
const n = process.argv[2]; if (!/^\d+$/.test(n || "")) { console.log("Uso: node tools/smija/bajar.mjs <siman>"); process.exit(1); }
const S = [];
for (const o of ["shulchan-aruj-yore-dea", "shaj-yore-dea", "taz-yore-dea"]) for (const g of await rest(`segmentos?obra_id=eq.${o}&seccion_id=eq.${n}&select=ref,num,original,traduccion&order=orden&limit=1000`)) {
  const es = (g.traduccion && g.traduccion.es) || ""; S.push({ ref: g.ref, num: g.num, he: g.original, es, ...(cortada(g.original, es) ? { cortada: true } : {}) });
}
export function cortada(he, es) { return /\[(\.\.\.|…|Resum)/.test(es) || (he.length > 300 && es.length < he.length * 1.15); }
fs.mkdirSync("tools/smija/pend", { recursive: true }); fs.writeFileSync(`tools/smija/pend/${n}.json`, JSON.stringify(S, null, 1));
console.log(`siman ${n}: ${S.length} pasajes, ${S.filter((x) => x.cortada).length} con la traducción cortada`);
