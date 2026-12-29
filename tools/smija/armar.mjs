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
// Preguntas nuevas del Shaj y el Taz: nuevas-*.txt (formato explicado arriba de nuevas-1.txt)
//   E: van al final de s.p   V: s.m = [seif, pregunta, [correctas], [malas], por qué]   T: s.e = [seif, pregunta, respuesta, claves, por qué]
for (const f of fs.readdirSync(D).filter((x) => /^nuevas-\d+\.txt$/.test(x)).sort()) for (const l of fs.readFileSync(D + f, "utf8").split("\n").filter((x) => x.trim() && x[0] !== "#")) {
  const c = /^([EVT]) (\d+)\.(\d+)\|(.+)$/.exec(l), s = c && S.find((x) => x.n === +c[2]), p = c ? c[4].split("|").map((x) => x.trim()) : [], sf = c && +c[3];
  if (!s || p.length !== (c[1] === "E" ? 5 : 4) || p.some((x) => !x)) { err(`${f}: ${l.slice(0, 80)}`); continue; }
  if (c[1] === "E") { if (new Set(p.slice(1, 4)).size < 3) err(`${s.n}: opciones repetidas`); s.p.push([sf, p[0], p.slice(1, 4), p[4]]); }
  if (c[1] === "T") (s.e = s.e || []).push([sf, ...p]);
  if (c[1] === "V") { const si = p[1].split(";;").map((x) => x.trim()), no = p[2].split(";;").map((x) => x.trim()), t = si.concat(no); if (!no.length || t.length < 4 || t.length > 6 || new Set(t).size < t.length || t.some((x) => !x)) err(`${s.n}: opciones de «${p[0].slice(0, 60)}»`); (s.m = s.m || []).push([sf, p[0], si, no, p[3]]); }
}
for (const l of fs.readFileSync(D + "sacadas.txt", "utf8").split("\n").filter((x) => /^\d/.test(x))) { const [n, r] = l.split(":"), s = S.find((x) => x.n === +n); s.q = r.trim().split(/\s+/).map(Number); if (s.q.some((i) => !s.p[i])) err("sacadas " + l); }
// Preguntas para escribir de antes: solo dan el seif a las que ya están en hebreo (en castellano las reemplazan las T de nuevas-*.txt)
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
for (const f of fh) { let n = 0; for (const l of fs.readFileSync(D + f, "utf8").split("\n").filter((x) => x.trim() && x[0] !== "#")) { const p = l.split("|").map((x) => x.trim()); if (l[0] === "@") { n = +p[0].slice(1); H[n] = { d: p[1], p: [], w: [], m: [], e: [] }; } else if (/^[VT] /.test(l)) { const q = p.slice(1), sf = +p[0].slice(2).split(".").at(-1); if (q.length !== 4 || q.some((x) => !x) || !sf) err(`${f} ${n}: ${l.slice(0, 60)}`); if (l[0] === "T") H[n].e.push(q); else H[n].m.push([q[0], q[1].split(";;").map((x) => x.trim()), q[2].split(";;").map((x) => x.trim()), q[3]]); } else if (l[0] === "+") { if (p.length !== 4 || p.some((x) => !x)) err(`${f} ${n}: ${l.slice(0, 60)}`); H[n].w.push([p[0].slice(1).trim(), ...p.slice(1)]); } else { if (p.length !== 5 || p.some((x) => !x)) err(`${f} ${n}: ${l.slice(0, 60)}`); H[n].p.push([p[0], p.slice(1, 4), p[4]]); } } }
// Lo nuevo puede faltar en hebreo: hasta que se traduzca no aparece. Pero lo que está tiene que ir en el mismo orden.
for (const s of S) { const h = H[s.n]; if (!h) continue; for (const k of ["p", "m", "e"]) { const a = h[k].length, b = (s[k] || []).length; if (a > b) err(`hebreo ${s.n}: ${a} ${k}, hay ${b}`); else if (a < b) console.log(`hebreo ${s.n}: faltan ${b - a} ${{ p: "de elegir", m: "de varias", e: "de escribir" }[k]}`); }
  h.m.forEach((q, i) => { if (q[1].length !== s.m[i][2].length || q[2].length !== s.m[i][3].length) err(`hebreo ${s.n} V${i}: otra cantidad de opciones`); });
  if (h.w.length !== (s.w || []).length) err(`hebreo ${s.n}: escritas ${h.w.length}/${(s.w || []).length}`); h.w = h.w.map((w, i) => [...w, s.w[i][0]]); }
for (const s of S) { delete s.w; for (const k of ["p", "m", "e"]) for (const q of s[k] || []) if (q[0] > s.c[0]) err(`${s.n}: no hay seif ${q[0]}`); }
if (mal) process.exit(1);
// a = las explicaciones de ese siman ya están en hebreo (data/smija/he-<siman>.json)
for (const s of S) if (fs.existsSync(`data/smija/he-${s.n}.json`)) (H[s.n] = H[s.n] || {}).a = 1;
fs.writeFileSync("data/smija/he.json", JSON.stringify(H));
fs.writeFileSync("data/smija.json", JSON.stringify(S));
console.log(S.length, "simanim,", S.reduce((a, s) => a + s.p.length - (s.q || []).length, 0), "de elegir,", S.reduce((a, s) => a + (s.m || []).length, 0), "de varias,", S.reduce((a, s) => a + (s.e || []).length, 0), "de escribir, en hebreo:", Object.keys(H).length, "simanim, ampliados:", Object.keys(am).join(", ") || "ninguno");
