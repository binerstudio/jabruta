// Jabruta · páginas para buscadores e IA
// Arma una página de verdad por cada libro (jabruta.com/libros/<id>/), el índice /libros/,
// el sitemap.xml y el llms.txt, a partir del catálogo de Supabase. No usa ninguna IA.
// Uso: node tools/seo/generar.mjs <carpeta-del-sitio>
import { cabeceras } from "./cabeceras.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SITIO = "https://jabruta.com";
const SB = "https://duqpkochtwukcktfbadv.supabase.co/rest/v1";
const KEY = "sb_publishable_zbBbEDx3RUFBwWFHXMRf6w_hB-mG0KI"; // clave pública (la misma que usa la app)
const OUT = process.argv[2] || "_sitio";

const CAT = {
  tefila: { es: "Sidur y tefilá", sing: "el sidur", txt: "con el texto hebreo con nikud, traducción al español y fonética para leerlo en voz alta" },
  tanaj: { es: "Tanaj", sing: "el Tanaj", txt: "con el texto hebreo original, traducción al español y los comentarios clásicos" },
  guemara: { es: "Guemará", sing: "la Guemará", txt: "con el texto arameo original, traducción al español y Rashi y Tosafot" },
  mishna: { es: "Mishná", sing: "la Mishná", txt: "con el texto hebreo original y traducción al español" },
  halaja: { es: "Halajá", sing: "la halajá", txt: "con el texto hebreo original y traducción al español, seif por seif" },
  jasidut: { es: "Jasidut", sing: "la Jasidut", txt: "con el texto original y traducción al español" },
  musar: { es: "Musar", sing: "el musar", txt: "con el texto original y traducción al español" },
};
const ORDEN_CAT = ["tefila", "tanaj", "guemara", "mishna", "halaja", "jasidut", "musar"];

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const tit = (o) => (o.titulo && (o.titulo.es || o.titulo.en || o.titulo.he)) || o.id;
// Para buscar: «Guemará Julín», «Mishná Brajot», como lo escribe la gente
const nom = (o) => {
  const t = tit(o);
  if (o.categoria === "guemara" && /^(bavli|yerushalmi)-/.test(o.id) && !/guemar/i.test(t)) return `Guemará ${t}`;
  if (o.categoria === "mishna" && !/mishn/i.test(t)) return `Mishná ${t}`;
  return t;
};

async function traer(ruta) {
  const r = await fetch(`${SB}/${ruta}`, { headers: { apikey: KEY } });
  if (!r.ok) throw new Error(`${r.status} ${ruta}`);
  return r.json();
}
async function catalogo() {
  const todo = [];
  for (let d = 0; ; d += 100) {
    const p = await traer(`obras?select=id,categoria,titulo,autor,estado,orden,comenta,secciones(id,titulo,orden,estado)&estado=eq.publicado&order=orden&offset=${d}&limit=100`);
    todo.push(...p); if (p.length < 100) break;
  }
  for (const o of todo) o.secciones = (o.secciones || []).filter((x) => !x.estado || x.estado === "publicado").sort((a, b) => (a.orden || 0) - (b.orden || 0));
  return todo.filter((o) => o.secciones.length);
}

const CSS = `:root{--papel:#F6F1E7;--tinta:#1F1A14;--t2:#5A5148;--verde:#2F4A3B;--laton:#9A7B3F;--hilo:#E4DACA}
*{box-sizing:border-box}body{margin:0;background:var(--papel);color:var(--tinta);font:17px/1.6 Georgia,"Times New Roman",serif}
a{color:var(--verde)}header,main,footer{max-width:760px;margin:0 auto;padding:0 20px}
header{display:flex;align-items:center;gap:10px;padding-top:18px}header img{width:36px;height:36px;border-radius:9px}header a{font-weight:700;text-decoration:none;color:var(--tinta);font-size:20px}
nav.migas{font:14px system-ui,sans-serif;color:var(--t2);margin:22px 0 6px}nav.migas a{color:var(--t2)}
h1{font-size:34px;line-height:1.15;margin:6px 0 4px}.he{font-family:"Frank Ruhl Libre","Times New Roman",serif;direction:rtl;font-size:24px;color:var(--laton);margin:0 0 6px}
.autor{color:var(--t2);font-size:15px;margin:0 0 18px}.cta{display:inline-block;background:var(--verde);color:#fff;text-decoration:none;font:600 17px system-ui,sans-serif;padding:13px 24px;border-radius:99px;margin:8px 0 22px}
h2{font-size:22px;margin:30px 0 10px;border-top:1px solid var(--hilo);padding-top:20px}ol.secs{columns:2 220px;padding-inline-start:22px;font-size:16px}ol.secs li{break-inside:avoid;margin:2px 0}
ul.libros{list-style:none;padding:0;columns:2 260px}ul.libros li{margin:4px 0;break-inside:avoid}
footer{color:var(--t2);font:14px/1.5 system-ui,sans-serif;padding:40px 20px 50px}`;

function pagina({ ruta, titulo, desc, cuerpo, ld }) {
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titulo)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITIO}${ruta}"><link rel="icon" href="/favicon.ico"><link rel="apple-touch-icon" href="/assets/favicon-192.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="Jabruta"><meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITIO}${ruta}"><meta property="og:locale" content="es_ES">
<style>${CSS}</style>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` : ""}
</head><body>
<header><img src="/assets/favicon-96.png" alt=""><a href="/">Jabruta</a></header>
<main>${cuerpo}</main>
<footer>Jabruta es una app gratuita para estudiar Torá en español: Tanaj, Guemará, Mishná, Shulján Aruj, Rambam, Tania, sidur y más, con el texto original al lado, traducción, explicación y modo sin conexión. Las traducciones automáticas pueden tener errores: verificá con el texto original y consultá a tu rav en cuestiones prácticas.<br><a href="/libros/">Todos los libros</a> · <a href="/">Abrir la app</a><br><br>© ${new Date().getFullYear()} Jabruta. El diseño, el código y los contenidos propios son de Jabruta. Los textos originales y las traducciones de terceros pertenecen a sus autores. <a href="/#/creditos">Créditos y licencias</a></footer>
</body></html>`;
}

function paginaLibro(o, todos) {
  const c = CAT[o.categoria] || { es: "Torá", sing: "la Torá", txt: "con el texto original y traducción al español" };
  const t = nom(o), he = o.titulo && o.titulo.he, autor = o.autor && (o.autor.es || o.autor.en);
  const ruta = `/libros/${o.id}/`, app = `/#/obra/${o.id}`;
  const n = o.secciones.length;
  const desc = `Estudiá ${t} en español, ${c.txt}. Gratis, online y sin conexión en Jabruta.`.slice(0, 300);
  const secs = o.secciones.slice(0, 400).map((s) => {
    const st = (s.titulo && (s.titulo.es || s.titulo.en || s.titulo.he)) || s.id;
    return `<li><a href="/#/leer/${esc(o.id)}/${esc(s.id)}">${esc(st)}</a></li>`;
  }).join("");
  const base = o.comenta && todos.find((x) => x.id === o.comenta);
  const comentarios = todos.filter((x) => x.comenta === o.id);
  const hermanos = todos.filter((x) => x.categoria === o.categoria && x.id !== o.id).slice(0, 12);
  const cuerpo = `<nav class="migas"><a href="/libros/">Libros</a> › <a href="/libros/#${esc(o.categoria)}">${esc(c.es)}</a></nav>
<h1>${esc(t)} en español</h1>${he ? `<p class="he" lang="he">${esc(he)}</p>` : ""}${autor ? `<p class="autor">${esc(autor)}</p>` : ""}
<p>Leé y estudiá <strong>${esc(t)}</strong> completo en español, ${esc(c.txt)}. En Jabruta tenés el texto original al lado de la traducción, un diccionario palabra por palabra, audio, marcadores y la posibilidad de descargarlo para estudiar sin internet. Es gratis.</p>
<a class="cta" href="${app}">Abrir ${esc(t)} en Jabruta</a>
${base ? `<p>Es un comentario sobre <a href="/libros/${esc(base.id)}/">${esc(tit(base))}</a>.</p>` : ""}
${comentarios.length ? `<p>Comentarios disponibles: ${comentarios.map((x) => `<a href="/libros/${esc(x.id)}/">${esc(tit(x))}</a>`).join(", ")}.</p>` : ""}
<h2>Contenido (${n} ${n === 1 ? "sección" : "secciones"})</h2><ol class="secs">${secs}</ol>${n > 400 ? `<p><a href="${app}">Ver las ${n} secciones en la app</a></p>` : ""}
${hermanos.length ? `<h2>Más de ${esc(c.es)} en español</h2><ul class="libros">${hermanos.map((x) => `<li><a href="/libros/${esc(x.id)}/">${esc(tit(x))}</a></li>`).join("")}</ul>` : ""}`;
  const ld = { "@context": "https://schema.org", "@type": "Book", name: `${t} (en español)`, alternateName: he || undefined, inLanguage: ["es", "he"], author: autor ? { "@type": "Person", name: autor } : undefined, url: `${SITIO}${ruta}`, isAccessibleForFree: true, publisher: { "@type": "Organization", name: "Jabruta", url: SITIO }, potentialAction: { "@type": "ReadAction", target: `${SITIO}${app}` } };
  return { ruta, html: pagina({ ruta, titulo: `${t} en español · Jabruta`, desc, cuerpo, ld }) };
}

// La misma cuenta que muestra la app: sin los comentarios, y los sidurim contados como las 3 tefilot
const totalLibros = (obras) => obras.filter((o) => !o.comenta && !["shaj-yore-dea", "taz-yore-dea"].includes(o.id) && !/^sidur-/.test(o.id)).length + 3;

function indice(obras) {
  const grupos = ORDEN_CAT.filter((k) => obras.some((o) => o.categoria === k)).concat([...new Set(obras.map((o) => o.categoria))].filter((k) => !ORDEN_CAT.includes(k)));
  const cuerpo = `<nav class="migas"><a href="/">Jabruta</a></nav><h1>Libros de Torá en español</h1>
<p>Todos los libros que podés estudiar gratis en Jabruta, con el texto original y traducción al español: ${totalLibros(obras)} libros entre Tanaj, Guemará, Mishná, halajá, Jasidut, musar y sidurim.</p>
<a class="cta" href="/">Abrir la app</a>
${grupos.map((k) => `<h2 id="${esc(k)}">${esc((CAT[k] || { es: k }).es)}</h2><ul class="libros">${obras.filter((o) => o.categoria === k).map((o) => `<li><a href="/libros/${esc(o.id)}/">${esc(nom(o))}</a></li>`).join("")}</ul>`).join("")}`;
  return pagina({ ruta: "/libros/", titulo: "Libros de Torá en español · Jabruta", desc: `${totalLibros(obras)} libros de Torá para estudiar gratis en español: Tanaj, Guemará, Mishná, Shulján Aruj, Rambam, Tania y sidurim, con el texto original al lado.`, cuerpo });
}

function llms(obras) {
  const porCat = ORDEN_CAT.map((k) => [k, obras.filter((o) => o.categoria === k)]).filter(([, l]) => l.length);
  return `# Jabruta

> Jabruta (${SITIO}) es una app web gratuita para estudiar Torá en español. Tiene ${totalLibros(obras)} libros con el texto original en hebreo o arameo al lado de la traducción al español: Tanaj con Rashi, Guemará con Rashi y Tosafot, Mishná, Shulján Aruj, Kitzur Shulján Aruj, Mishné Torá (Rambam), Tania, sidurim de varios nusajim con fonética, y el Jitas diario (Jumash, Tehilim, Tania y Rambam del día). Funciona en el celular y en la compu, se instala como app y se puede usar sin conexión.

Es útil para quien busca estudiar Guemará, halajá, Jasidut o rezar en español, sobre todo hispanohablantes de comunidades judías y de Jabad. Las traducciones son en gran parte automáticas y se van revisando; en cuestiones prácticas de halajá hay que consultar a un rav.

## Páginas principales
- [Abrir la app](${SITIO}/): biblioteca, Jitas diario, sidur y buscador.
- [Todos los libros](${SITIO}/libros/): índice completo por categoría.

${porCat.map(([k, l]) => `## ${(CAT[k] || { es: k }).es}\n${l.map((o) => `- [${nom(o)} en español](${SITIO}/libros/${o.id}/)`).join("\n")}`).join("\n\n")}
`;
}

cabeceras(OUT); // primero: que estén aunque falle el resto
const obras = await catalogo();
const urls = [`${SITIO}/`, `${SITIO}/libros/`];
mkdirSync(join(OUT, "libros"), { recursive: true });
writeFileSync(join(OUT, "libros", "index.html"), indice(obras));
for (const o of obras) {
  const { ruta, html } = paginaLibro(o, obras);
  mkdirSync(join(OUT, ruta), { recursive: true });
  writeFileSync(join(OUT, ruta, "index.html"), html);
  urls.push(SITIO + ruta);
}
const hoy = new Date().toISOString().slice(0, 10);
writeFileSync(join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u, i) => `  <url><loc>${u}</loc><lastmod>${hoy}</lastmod><priority>${i === 0 ? "1.0" : i === 1 ? "0.9" : "0.7"}</priority></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(join(OUT, "llms.txt"), llms(obras));
console.log(`Listo: ${obras.length} libros, ${urls.length} direcciones en el sitemap.`);
