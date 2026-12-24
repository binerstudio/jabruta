// Revisa un trabajo de corrección: node tools/trad/validar-corregir.mjs 60
import fs from "node:fs";
const n = process.argv[2], L = JSON.parse(fs.readFileSync(`trad/corregir/trabajo-${n}.json`)), dir = `trad/corregido/trabajo-${n}`;
const T = {}; let err = 0, av = 0;
const mal = (m) => { err++; console.log("ERROR", m); };
for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.endsWith(".json")) : [])
  for (const [r, t] of Object.entries(JSON.parse(fs.readFileSync(`${dir}/${f}`)).es || {})) { if (T[r]) mal(`${r} repetida (${f})`); T[r] = String(t || "").trim(); }
const refs = new Set(L.map((x) => x.ref));
for (const r of Object.keys(T)) if (!refs.has(r)) mal(`${r} no es de este trabajo`);
let faltan = 0;
for (const x of L) {
  const t = T[x.ref]; if (!t) { faltan++; continue; }
  if (/\[[^\]]*(resum|omit|recato|comentario sigue|detalle técnico)|\[\?\]/i.test(t)) mal(`${x.ref} sigue resumida o con marca`);
  const h = x.he.replace(/[^א-ת ]/g, "").length, k = t.length / Math.max(1, h);
  if (h >= 60 && k < 1.1) mal(`${x.ref} corta: ${t.length} letras para ${h} de hebreo`);
  else if (h >= 60 && (k < 1.3 || k > 3)) { av++; console.log("aviso", x.ref, "largo raro", k.toFixed(2)); }
}
console.log(`${Object.keys(T).length} hechas, faltan ${faltan}, ${err} errores, ${av} avisos.`);
process.exit(err ? 1 : 0);
