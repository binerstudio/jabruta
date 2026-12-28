#!/usr/bin/env node
// Pasa tools/smija/he/<siman>.txt a data/smija/he-<siman>.json y revisa que esté completo.   node tools/smija/he.mjs 87
import fs from "node:fs";
const O = { sa: "shulchan-aruj-yore-dea", shaj: "shaj-yore-dea", taz: "taz-yore-dea" }; let mal = 0; const err = (m) => { mal++; console.log("ERROR", m); };
for (const n of process.argv.slice(2)) {
  const es = JSON.parse(fs.readFileSync(`data/smija/${n}.json`)).x, H = {};
  for (const b of fs.readFileSync(`tools/smija/he/${n}.txt`, "utf8").split(/^##/m).slice(1)) {
    const i = b.indexOf("\n"), [k, s, m] = b.slice(0, i).trim().split("."), r = `${O[k]}.${s}.${m}`, t = b.slice(i + 1).trim();
    if (!es[r]) err(`${r}: no existe`); if (H[r]) err(`${r}: repetida`); H[r] = t;
  }
  for (const [r, x] of Object.entries(es)) {
    const t = H[r]; if (!t) { err(`${r}: falta`); continue; }
    const pe = x.split(/\n+/).filter(Boolean).length, ph = t.split(/\n+/).filter(Boolean).length;
    if (Math.abs(pe - ph) > 1) err(`${r}: ${ph} párrafos, en castellano ${pe}`);
    if (t.length < x.length * 0.45) err(`${r}: muy corta (${t.length} de ${x.length})`);
    if (/[a-záéíóúñ]{2}/i.test(t)) err(`${r}: quedó texto en castellano`);
    if (/[*_#`]/.test(t)) err(`${r}: markdown`);
    if (/יהוה|אלהים|אלוהים/.test(t)) err(`${r}: Nombre`);
  }
  if (!mal) { fs.writeFileSync(`data/smija/he-${n}.json`, JSON.stringify(H)); console.log(n, Object.keys(H).length, "explicaciones"); }
}
process.exit(mal ? 1 : 0);
