// Une historias en hebreo a data/maasiot-he.json. Uso: node tools/maasiot-he.mjs archivo.txt  (formato: @id y un párrafo por línea) | --faltan
import { readFileSync, writeFileSync } from "node:fs";
const R = "data/maasiot-he.json", h = JSON.parse(readFileSync(R, "utf8")), m = JSON.parse(readFileSync("data/maasiot.json", "utf8")).maasiot, ids = new Map(m.map((x) => [x.id, x])), f = process.argv[2]; h.txt = h.txt || {}; let mal = 0;
if (f && !f.startsWith("--")) for (const b of readFileSync(f, "utf8").split(/^@/m).slice(1)) {
  const [id, ...l] = b.trim().split("\n"), p = l.map((x) => x.trim()).filter(Boolean), x = ids.get(id.trim()), t = p.join(" "), e = [];
  if (!x) e.push("no existe"); else {
    if (/[a-záéíóúñ]/i.test(t)) e.push("letras latinas"); if (/יהוה/.test(t)) e.push("Nombre de Hashem"); if (Math.abs(p.length - x.txt.length) > 2) e.push(`párrafos ${p.length} y no ${x.txt.length}`);
    const r = t.length / x.txt.join(" ").length; if (r < .45) e.push("muy corta: " + r.toFixed(2));
  }
  if (e.length) { mal++; console.log(id, e.join("; ")); } else h.txt[id.trim()] = p;
}
writeFileSync(R, JSON.stringify(h)); const n = m.filter((x) => h.txt[x.id]).length; console.log(`${n} historias en hebreo de ${m.length}. Faltan ${m.length - n}.`);
if (process.argv.includes("--faltan")) console.log(m.filter((x) => !h.txt[x.id]).map((x) => x.id).join(" ")); process.exit(mal ? 1 : 0);
