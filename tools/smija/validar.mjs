#!/usr/bin/env node
// Revisa data/smija/<siman>.json:  node tools/smija/validar.mjs 91
import fs from "node:fs"; import { execFileSync } from "node:child_process";
const n = process.argv[2], f = `data/smija/${n}.json`; if (!fs.existsSync(f)) { console.log("No existe " + f); process.exit(1); }
execFileSync("node", ["tools/smija/bajar.mjs", n]);
const P = JSON.parse(fs.readFileSync(`tools/smija/pend/${n}.json`)), D = JSON.parse(fs.readFileSync(f)), X = D.x || {}, T = D.t || {}; let e = 0, a = 0;
const mal = (m) => { e++; console.log("ERROR", m); }, ojo = (m) => { a++; console.log("ojo", m); };
const refs = new Set(P.map((p) => p.ref)); for (const r of [...Object.keys(X), ...Object.keys(T)]) if (!refs.has(r)) mal(r + " no es de este siman");
const HABLA = /no tengo (a mano|presente|a la vista|certeza)|que me diste|me pasás|no recuerdo|inventar(lo|la|te)?\b|no puedo (citar|precisar|afirmar|reconstruir)|prefiero no|como (IA|modelo)/i;
for (const p of P) {
  const x = X[p.ref], t = T[p.ref], L = p.he.length, sa = p.ref.startsWith("shulchan");
  if (!x) { mal(p.ref + " sin explicación"); continue; }
  const min = sa ? 600 : L < 150 ? 200 : Math.min(1100, 260 + L * 0.35);
  if (x.length < min) mal(`${p.ref} explicación corta: ${x.length}, mínimo ${Math.round(min)}`);
  if (HABLA.test(x)) mal(p.ref + " habla de sí misma"); if (/\*\*|^#|[\u0590-\u05FF]{40}/m.test(x)) mal(p.ref + " tiene markdown o mucho hebreo");
  if (p.cortada && !t) mal(p.ref + " tiene la traducción cortada: falta en t");
  if (t && /\[(\.\.\.|…|Resum)/.test(t)) mal(p.ref + " sigue cortada");
  if (t && L > 120 && t.length < L * 1.2) mal(`${p.ref} traducción corta: ${t.length} letras para ${L} de hebreo`);
  if (t && L > 120 && t.length > L * 3.2) ojo(p.ref + " traducción muy larga");
}
console.log(`siman ${n}: ${Object.keys(X).length} explicaciones, ${Object.keys(T).length} traducciones corregidas, ${e} errores, ${a} avisos`); process.exit(e ? 1 : 0);
