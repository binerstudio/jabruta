// Revisa data/vidas/*.json y arma data/vidas/indice.json. Uso: node tools/vidas.mjs
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const D = "data/vidas/", tz = JSON.parse(readFileSync("data/tzadikim.json", "utf8")).tzadikim, ids = new Set(tz.map((x) => x.id)), ok = [], mal = [];
for (const f of readdirSync(D).filter((x) => x.endsWith(".json") && x !== "indice.json")) {
  const id = f.slice(0, -5), e = [];
  try {
    const v = JSON.parse(readFileSync(D + f, "utf8")), forma = (l) => Array.isArray(v[l]) && v[l].length >= 4 && v[l].every((c) => Array.isArray(c) && typeof c[0] === "string" && c[0] && Array.isArray(c[1]) && c[1].length && c[1].every((p) => typeof p === "string" && p.length > 20));
    if (!ids.has(id)) e.push("no existe ese id en tzadikim.json");
    for (const l of ["es", "he"]) if (!forma(l)) e.push(l + ": forma incorrecta o menos de 4 capítulos");
    if (!e.length) {
      const es = JSON.stringify(v.es), he = JSON.stringify(v.he);
      if (v.es.length !== v.he.length) e.push("distinta cantidad de capítulos en es y he");
      if (/[א-ת]/.test(es)) e.push("hay hebreo en el español"); if (/[a-záéíóúñ]/i.test(he)) e.push("hay letras latinas en el hebreo");
      if (es.length < 1900) e.push("español corto: " + es.length); if (he.length < 1100) e.push("hebreo corto: " + he.length);
      if (/יהוה|sefaria|wikipedia/i.test(es + he)) e.push("palabra que no va");
    }
  } catch (x) { e.push(String(x.message)); }
  if (e.length) mal.push(id + ": " + e.join("; ")); else ok.push(id);
}
const orden = tz.map((x) => x.id).filter((i) => ok.includes(i)); writeFileSync(D + "indice.json", JSON.stringify(orden));
writeFileSync("data/vidas-todas.json", JSON.stringify(Object.fromEntries(orden.map((i) => [i, JSON.parse(readFileSync(D + i + ".json", "utf8"))])))); // todas juntas, para leer sin internet
console.log(`${ok.length} vidas bien de ${tz.length}. Faltan ${tz.length - ok.length}.`); if (mal.length) console.log("CON PROBLEMAS\n" + mal.join("\n"));
if (process.argv.includes("--faltan")) console.log(tz.map((x) => x.id).filter((i) => !ok.includes(i)).join(" "));
process.exit(mal.length ? 1 : 0);
