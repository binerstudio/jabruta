// Une las tandas de trad/ens/*.txt en data/ens/ (un archivo por apartado, de a 100) y controla que estén bien.
// Uso: node tools/ens-armar.mjs        Formato de cada renglón: ref|tema|título|texto|para hoy|fuente   (los apartados van con «#id»)
import fs from "node:fs";
const CATS = ["rebe", "talmud", "parasha", "avot", "halaja", "tehilim", "tania", "midrash", "musar"], TEMAS = ["animo", "fe", "crecer", "familia", "pareja", "amigos", "plata", "trabajo", "enojo", "perdon", "habla", "alegria", "shabat", "tefila"];
const D = Object.fromEntries(CATS.map((c) => [c, []])), tit = new Set(); let mal = 0;
const err = (f, n, m) => { mal++; console.log(`ERROR ${f}:${n} ${m}`); };
const hash = (s) => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
for (const f of fs.readdirSync("trad/ens").filter((x) => x.endsWith(".txt")).sort()) {
  let cat = "";
  fs.readFileSync("trad/ens/" + f, "utf8").split("\n").forEach((l, i) => {
    if (!l.trim() || l.startsWith("//")) return;
    if (l[0] === "#") { cat = l.slice(1).trim(); if (!D[cat]) err(f, i + 1, "apartado desconocido " + cat); return; }
    const p = l.split("|").map((x) => x.trim()); if (p.length !== 6) return err(f, i + 1, `tiene ${p.length} campos y van 6`);
    const [ref, tema, t, x, h, s] = p, n = x.split(/\s+/).length;
    if (!TEMAS.includes(tema)) err(f, i + 1, "tema desconocido " + tema);
    if (!t || t.length > 48) err(f, i + 1, "título vacío o muy largo: " + t);
    if (n < 28 || (n > 95 && cat !== "parasha")) err(f, i + 1, `texto de ${n} palabras (van de 28 a 95): ${t}`);
    if (!s) err(f, i + 1, "falta la fuente"); if (!h) err(f, i + 1, "falta «para hoy»");
    if (/sefaria|kehot|chabad\.org/i.test(l)) err(f, i + 1, "nombra un sitio o editorial");
    if (/[—–]/.test(x + t + h)) err(f, i + 1, "tiene raya larga: " + t);
    const k = cat + t.toLowerCase(); if (tit.has(k)) err(f, i + 1, "título repetido: " + t); tit.add(k);
    const o = { i: hash(cat + "|" + t), m: tema, t, x, h, s }; if (ref && !ref.startsWith("likutei-sijot")) o.r = ref; /* Likutei Sijot no está publicado: va la fuente, sin enlace */ D[cat]?.push(o);
  });
}
if (mal) { console.log(mal + " errores"); process.exit(1); }
fs.mkdirSync("data/ens", { recursive: true }); fs.readdirSync("data/ens").forEach((f) => fs.unlinkSync("data/ens/" + f));
const ind = { cats: {}, total: 0 };
for (const c of CATS) { const L = D[c], P = Math.max(1, Math.ceil(L.length / 100)); for (let i = 0; i < P; i++) fs.writeFileSync(`data/ens/${c}-${i + 1}.json`, JSON.stringify(L.slice(i * 100, i * 100 + 100))); ind.cats[c] = [L.length, P]; ind.total += L.length; }
// Muestra para el inicio: una por día, sin tener que bajar todo
const TODO = CATS.filter((c) => c !== "parasha").flatMap((c) => D[c].map((x) => ({ ...x, c }))).sort((a, b) => (a.i < b.i ? -1 : 1));
ind.dia = TODO.slice(0, 120);
fs.writeFileSync("data/ens/indice.json", JSON.stringify(ind)); console.log(JSON.stringify(ind.cats), "total", ind.total);
