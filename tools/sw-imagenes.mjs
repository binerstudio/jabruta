#!/usr/bin/env node
// Actualiza la lista de imágenes del service worker (sw.js) con todo lo que hay en assets/.
// Correr después de agregar o sacar imágenes:  node tools/sw-imagenes.mjs
import fs from "node:fs";
import path from "node:path";
const lista = [];
(function recorrer(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (f !== "voz") recorrer(p); } else if (f !== "og.png" && !f.startsWith(".")) lista.push(p.split(path.sep).join("/")); } })("assets");
lista.push("assets/voz/ort.wasm.min.js"); // las voces no van acá: son grandes y se bajan aparte
lista.sort();
const sw = fs.readFileSync("sw.js", "utf8").replace(/const IMAGENES = \[.*?\];/s, "const IMAGENES = " + JSON.stringify(lista) + ";");
fs.writeFileSync("sw.js", sw);
console.log(lista.length + " imágenes en sw.js");
