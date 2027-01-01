// Carga en la base las explicaciones YA REVISADAS de trad/expl2 (commit subido a GitHub). Uso: node tools/trad/cargar-expl2.mjs <sha> <rama> [obra…]
import fs from "node:fs";
import { execSync } from "node:child_process";
import { URL_SB, CLAVE_PUBLICA } from "./comun.mjs";
const [sha, rama, ...obras] = process.argv.slice(2);
let L = execSync("git ls-files 'trad/expl2/*.json'", { encoding: "utf8", maxBuffer: 1e8 }).split("\n").filter(Boolean);
if (obras.length) L = L.filter((p) => obras.includes(p.split("/")[2]));
const G = []; for (let i = 0; i < L.length; i += 20) G.push(L.slice(i, i + 20));
let n = 0, mal = [], ok = 0;
async function uno(g, v = 1) {
  const r = await fetch(URL_SB + "/functions/v1/trad-importar", { method: "POST", headers: { "Content-Type": "application/json", apikey: CLAVE_PUBLICA, Authorization: "Bearer " + CLAVE_PUBLICA }, body: JSON.stringify({ sha, rama, archivos: g }) }).catch((e) => ({ ok: false, status: String(e), json: async () => ({}) }));
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { if (v < 4) { await new Promise((s) => setTimeout(s, 3000 * v)); return uno(g, v + 1); } mal.push(g[0] + " " + r.status + JSON.stringify(d)); return; }
  for (const x of d.resultados) x.error ? mal.push(x.archivo + ": " + x.error) : (ok++, n += x.nuevas);
}
const cola = G.slice(); await Promise.all([1, 2, 3].map(async () => { while (cola.length) await uno(cola.shift()); }));
console.log(L.length, "archivos", ok, "bien", n, "explicaciones cargadas", mal.length, "con error"); mal.slice(0, 15).forEach((m) => console.log(m));
