#!/usr/bin/env node
// Lo usa GitHub Actions: manda a la base los archivos de trad/listo/ que cambiaron en el último push.
// La función del servidor vuelve a bajar cada archivo desde GitHub en ese commit exacto y sólo
// completa traducciones al español que estén vacías (nunca pisa una existente).
import fs from "node:fs";
import { execSync } from "node:child_process";
import { URL_SB, CLAVE_PUBLICA } from "./comun.mjs";

const sha = process.env.GITHUB_SHA, antes = process.env.ANTES || "";
const cero = /^0+$/.test(antes) || !antes;
const lista = execSync(cero ? `git ls-files 'trad/listo/*.json' 'trad/expl/*.json'` : `git diff --name-only --diff-filter=AM ${antes} ${sha} -- 'trad/listo/*.json' 'trad/expl/*.json'`, { encoding: "utf8" })
  .split("\n").filter(Boolean);
if (!lista.length) { console.log("Nada para importar."); process.exit(0); }
let ok = 0, fallos = 0, nuevas = 0;
for (let i = 0; i < lista.length; i += 20) {
  const grupo = lista.slice(i, i + 20).filter((p) => fs.existsSync(p));
  const r = await fetch(URL_SB + "/functions/v1/trad-importar", {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: CLAVE_PUBLICA, Authorization: "Bearer " + CLAVE_PUBLICA },
    body: JSON.stringify({ sha, rama: process.env.GITHUB_REF_NAME || "", archivos: grupo }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { fallos += grupo.length; console.log("Falló:", r.status, JSON.stringify(d).slice(0, 500)); continue; }
  for (const x of d.resultados || []) { if (x.error) { fallos++; console.log(`✗ ${x.archivo}: ${x.error}`); } else { ok++; nuevas += x.nuevas; console.log(`✓ ${x.archivo}: ${x.nuevas} nuevas`); } }
}
console.log(`Listo: ${ok} archivos, ${nuevas} traducciones nuevas, ${fallos} con error.`);
process.exit(fallos ? 1 : 0);
