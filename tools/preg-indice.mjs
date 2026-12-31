// Revisa las preguntas de data/preg y arma el índice. Uso: node tools/preg-indice.mjs
import fs from "node:fs";
const D = "data/preg/", ind = {}; let n = 0, mal = 0;
const ver = (d, u, m) => { mal++; console.log("MAL", d, u, m); };
for (const f of fs.readdirSync(D).filter((x) => x.endsWith(".json") && x !== "indice.json").sort()) {
  const k = f.slice(0, -5), j = JSON.parse(fs.readFileSync(D + f, "utf8")); ind[k] = [];
  for (const [id, L] of Object.entries(j)) {
    if (!Array.isArray(L) || !L.length) { ver(k, id, "vacío"); continue; }
    L.forEach((q, i) => {
      const u = id + "#" + (i + 1); n++;
      if (!Array.isArray(q) || q.length !== 3) return ver(k, u, "tiene que ser [pregunta, opciones, explicación]");
      if (!String(q[0]).trim() || String(q[0]).length > 170) ver(k, u, "pregunta vacía o muy larga");
      if (!Array.isArray(q[1]) || q[1].length !== 4 || new Set(q[1].map((x) => x.trim().toLowerCase())).size !== 4) ver(k, u, "van 4 opciones distintas");
      if (q[1].some((x) => x.length > 110)) ver(k, u, "opción muy larga");
      if (/\bDios\b|יהוה/.test(JSON.stringify(q))) ver(k, u, "decir Hashem");
      if (/todas las anteriores|ninguna de las anteriores/i.test(q[1].join(" "))) ver(k, u, "sin «todas las anteriores»");
    });
    ind[k].push(id);
  }
}
fs.writeFileSync(D + "indice.json", JSON.stringify(ind));
console.log(n, "preguntas,", mal, "con problemas"); process.exit(mal ? 1 : 0);
