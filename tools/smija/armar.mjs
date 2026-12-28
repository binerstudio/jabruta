#!/usr/bin/env node
// Arma data/smija.json desde tools/smija/preguntas-*.txt y revisa data/smija/<siman>.json.
// Formato: @siman|título|título en hebreo|de qué trata|fuentes  y debajo  seif|pregunta|correcta|mal|mal|por qué
import fs from "node:fs";
const D = "tools/smija/", S = []; let mal = 0; const err = (m) => { mal++; console.log("ERROR", m); };
for (const f of fs.readdirSync(D).filter((x) => /^preguntas-.*\.txt$/.test(x)).sort()) for (const l of fs.readFileSync(D + f, "utf8").split("\n").filter((x) => x.trim())) {
  const p = l.split("|").map((x) => x.trim());
  if (l[0] === "@") { if (p.length !== 5) err("cabecera " + l); S.push({ n: +p[0].slice(1), t: p[1], he: p[2], d: p[3], g: p[4].split(";").filter(Boolean), p: [] }); continue; }
  const s = S.at(-1); if (p.length !== 6 || !+p[0] || p.some((x) => !x)) { err(`${s.n}: ${l.slice(0, 80)}`); continue; }
  if (new Set(p.slice(2, 5)).size < 3) err(`${s.n}: opciones repetidas`);
  s.p.push([+p[0], p[1], p.slice(2, 5), p[5]]);
}
// Preguntas para escribir: siman.seif|pregunta|respuesta|claves|por qué
for (const l of fs.readFileSync(D + "escritas.txt", "utf8").split("\n").filter((x) => x.trim() && x[0] !== "#")) {
  const p = l.split("|").map((x) => x.trim()), [n, f] = p[0].split(".").map(Number), s = S.find((x) => x.n === n);
  if (!s || !f || p.length !== 5 || p.some((x) => !x)) { err("escrita " + l.slice(0, 80)); continue; }
  (s.w = s.w || []).push([f, p[1], p[2], p[3], p[4]]);
}
S.sort((a, b) => a.n - b.n);
const esperados = [...Array(10).keys()].map((i) => 69 + i).concat([...Array(25).keys()].map((i) => 87 + i));
if (S.map((s) => s.n).join() !== esperados.join()) err("faltan simanim: " + esperados.filter((n) => !S.some((s) => s.n === n)));
const am = {}; for (const f of fs.readdirSync("data/smija").filter((x) => /^\d+\.json$/.test(x))) { const d = JSON.parse(fs.readFileSync("data/smija/" + f)); am[parseInt(f)] = 1; for (const [r, t] of Object.entries(d.x || {})) if (typeof t !== "string" || t.length < 120) err(`${f} ${r}: explicación corta`); }
S.forEach((s) => { if (am[s.n]) s.a = 1; });
// Cantidad de párrafos de cada libro, para el avance
const { rest } = await import("../trad/comun.mjs");
for (const [i, o] of ["shulchan-aruj-yore-dea", "shaj-yore-dea", "taz-yore-dea"].entries()) { const c = {}; for (let k = 0; ; k += 1000) { const r = await rest(`segmentos?obra_id=eq.${o}&seccion_id=in.(${esperados.join(",")})&select=seccion_id,num&order=id&limit=1000&offset=${k}`); r.forEach((x) => (c[x.seccion_id] = (c[x.seccion_id] || 0) + 1)); if (r.length < 1000) break; }
  S.forEach((s) => { (s.c = s.c || [])[i] = c[s.n] || 0; s.p.forEach((p) => { if (!i && p[0] > c[s.n]) err(`${s.n}: no hay seif ${p[0]}`); }); }); }
// A qué seif va cada comentario del Shaj y del Taz
for (const s of S) { const v = await rest(`vinculos?base=like.shulchan-aruj-yore-dea.${s.n}.*&select=base,coment&limit=1000`); s.v = [[], []]; v.forEach(({ base, coment }) => { const j = coment.startsWith("shaj-yore-dea.") ? 0 : coment.startsWith("taz-yore-dea.") ? 1 : -1; if (j < 0) return; const k = +coment.split(".")[2] - 1, b = +base.split(".")[2]; if (s.v[j][k]) console.log("dos seifim para", coment); s.v[j][k] = s.v[j][k] || b; }); s.v = s.v.map((a) => Array.from(a, (x) => x || 0)); s.v.forEach((a, j) => { if (a.filter(Boolean).length !== s.c[j + 1]) console.log(`${s.n}: ${["Shaj", "Taz"][j]} con ${a.filter(Boolean).length} vínculos de ${s.c[j + 1]}`); }); }
// Hebreo: tools/smija/he-*.txt, mismo orden que lo de arriba  →  data/smija/he.json
const H = {}, fh = fs.readdirSync(D).filter((x) => /^he-\d+\.txt$/.test(x)).sort();
for (const f of fh) { let n = 0; for (const l of fs.readFileSync(D + f, "utf8").split("\n").filter((x) => x.trim() && x[0] !== "#")) { const p = l.split("|").map((x) => x.trim()); if (l[0] === "@") { n = +p[0].slice(1); H[n] = { d: p[1], p: [], w: [] }; } else if (l[0] === "+") { if (p.length !== 4 || p.some((x) => !x)) err(`${f} ${n}: ${l.slice(0, 60)}`); H[n].w.push([p[0].slice(1).trim(), ...p.slice(1)]); } else { if (p.length !== 5 || p.some((x) => !x)) err(`${f} ${n}: ${l.slice(0, 60)}`); H[n].p.push([p[0], p.slice(1, 4), p[4]]); } } }
for (const s of S) if (H[s.n] && H[s.n].p && (H[s.n].p.length !== s.p.length || H[s.n].w.length !== (s.w || []).length)) err(`hebreo ${s.n}: ${H[s.n].p.length}/${s.p.length} y ${H[s.n].w.length}/${(s.w || []).length}`);
if (mal) process.exit(1);
// a = las explicaciones de ese siman ya están en hebreo (data/smija/he-<siman>.json)
for (const s of S) if (fs.existsSync(`data/smija/he-${s.n}.json`)) (H[s.n] = H[s.n] || {}).a = 1;
fs.writeFileSync("data/smija/he.json", JSON.stringify(H));
fs.writeFileSync("data/smija.json", JSON.stringify(S));
console.log(S.length, "simanim,", S.reduce((a, s) => a + s.p.length, 0), "preguntas,", S.reduce((a, s) => a + (s.w || []).length, 0), "escritas, en hebreo:", Object.keys(H).length, "simanim, ampliados:", Object.keys(am).join(", ") || "ninguno");
