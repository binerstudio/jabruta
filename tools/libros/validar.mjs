// Revisa un libro nuevo: node tools/libros/validar.mjs <obra>
import fs from "node:fs";
const id = process.argv[2], E = [], A = []; let d;
try { d = JSON.parse(fs.readFileSync(`libros/${id}.json`, "utf8")); } catch (e) { console.log("ERROR no se puede leer: " + e.message); process.exit(1); }
const CAT = ["halaja", "guemara", "mishna", "tanaj", "tefila", "midrash", "kabala", "majshava", "jasidut", "musar"], o = d.obra || {};
const tres = (x, q) => ["he", "es", "en"].forEach((l) => { if (!x || !String(x[l] || "").trim()) E.push(`${q}: falta ${l}`); });
if (o.id !== id || !/^[a-z0-9-]+$/.test(id)) E.push("obra.id mal escrito");
if (!CAT.includes(o.categoria)) E.push("categoria desconocida: " + o.categoria);
tres(o.titulo, "titulo"); tres(o.autor, "autor");
if (!["he", "arc"].includes(o.idioma_original)) E.push("idioma_original debe ser he o arc");
if (!/^(Public Domain|PD|CC0)$/i.test((d.edicion || {}).licencia || "")) E.push("la edición no es de dominio público");
if (!((d.intro || {}).es || "").trim()) E.push("falta la intro");
const S = d.secciones || [], ids = new Set(), vistos = new Map(); let n = 0, letras = 0;
if (!S.length) E.push("no hay secciones");
S.forEach((s, i) => {
  const q = `sección ${s.id || "#" + (i + 1)}`;
  if (!/^[A-Za-z0-9-]+$/.test(String(s.id || ""))) E.push(q + ": id mal escrito");
  if (ids.has(s.id)) E.push(q + ": id repetido"); ids.add(s.id); tres(s.titulo, q);
  if (!(s.segmentos || []).length) E.push(q + ": vacía");
  let l = 0;
  (s.segmentos || []).forEach((t, k) => {
    const r = `${q}, párrafo ${k + 1}`; n++;
    if (typeof t !== "string" || !/[א-ת]/.test(t)) return E.push(r + ": sin texto hebreo");
    if (/<[a-z/]|&[a-z]+;|https?:/i.test(t)) E.push(r + ": quedó HTML o un enlace");
    const h = t.replace(/[^א-ת]/g, ""); l += h.length;
    if (h.length > 2200) E.push(r + `: muy largo (${h.length} letras)`);
    if (h.length > 120) { if (vistos.has(h)) A.push(`${r}: igual a ${vistos.get(h)}`); else vistos.set(h, r); }
  });
  letras += l; if (l > 40000) A.push(`${q}: larga (${l} letras)`);
});
((d.indice || {}).g || []).forEach((g) => { if (!ids.has(g[2]) || !ids.has(g[4])) E.push("índice: sección que no existe en " + g[1]); });
if (/sefaria/i.test(JSON.stringify(d))) E.push("nombra el sitio de origen");
E.slice(0, 40).forEach((x) => console.log("ERROR " + x)); A.slice(0, 20).forEach((x) => console.log("aviso " + x));
console.log(`${id}: ${S.length} secciones, ${n} párrafos, ${letras} letras, ${E.length} errores, ${A.length} avisos`);
process.exit(E.length ? 1 : 0);
