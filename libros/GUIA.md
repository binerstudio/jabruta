# Cómo preparar un libro nuevo para Jabruta

La sesión prepara archivos; **no toca la base de datos ni la app**. Después se revisan y se cargan aparte.

PROHIBIDO: APIs pagas, servicios de traducción, inventar o completar texto de memoria, copiar notas, introducciones o traducciones de editores modernos.

## Pasos

1. `git checkout main && git pull --rebase`. Si ya existe `libros/<obra>.json`, ese libro está hecho: pasá al siguiente. Para tomarlo, creá `libros/<obra>.tomado` y subilo.
2. Bajá el texto hebreo de la fuente que dice el pedido. Usá **sólo** ediciones marcadas «Public Domain» (o CC0). Si el libro no tiene ninguna, salteálo y anotalo en el resumen. Si la red no te deja entrar a la fuente, frená y avisá: no busques otra copia por tu cuenta.
3. Limpiá: sacá etiquetas HTML, llamadas y notas al pie, y números de página del editor. No corrijas ni modernices el hebreo. Los párrafos vacíos se eliminan.
4. Armá `libros/<obra>.json` con un script (formato abajo). Una sección es lo que se lee de una sentada: un capítulo, una parashá, un siman. Si pasa de unas 25 mil letras, partila («Bereshit 1», «Bereshit 2»…).
5. `node tools/libros/validar.mjs <obra>` con 0 errores. Compará a ojo 5 secciones al azar con la fuente: principio y final completos, orden correcto, nada repetido.
6. Borrá el `.tomado`, commit «Libro nuevo: <obra>», `git pull --rebase` y push a main. Seguí con el próximo hasta terminar la lista.

## Formato

```json
{
  "obra": {
    "id": "jasidut-noam-elimelej",
    "categoria": "jasidut",
    "titulo": { "he": "נועם אלימלך", "es": "Nóam Elimélej", "en": "Noam Elimelech" },
    "autor": { "he": "רבי אלימלך מליז׳נסק", "es": "Rabí Elimélej de Lizhensk", "en": "Rabbi Elimelech of Lizhensk" },
    "idioma_original": "he"
  },
  "edicion": { "nombre": "Lvov, 1788", "licencia": "Public Domain" },
  "intro": { "es": "Dos o tres oraciones: quién lo escribió, de qué trata y cómo está ordenado." },
  "secciones": [
    { "id": "1", "titulo": { "he": "בראשית", "es": "Bereshit", "en": "Bereshit" }, "segmentos": ["párrafo 1…", "párrafo 2…"] }
  ],
  "indice": { "t": "titulo", "g": [["בראשית", "Bereshit", "1", 0, "12", null, "Bereshit"]] }
}
```

- `id` de la obra: `<categoria>-<nombre>`, minúsculas, sin tildes, con guiones. Categorías: halaja, guemara, mishna, tanaj, tefila, midrash, kabala, majshava, jasidut, musar.
- `id` de sección: sólo letras sin tilde, números y guiones. Corridos y en orden: 1, 2, 3…
- Cada segmento es un párrafo de hasta unas 1.500 letras. Si es más largo, cortalo al final de una oración, sin perder ni una palabra.
- Si la fuente trae nekudot, dejalas.
- `titulo.es` en español con la transliteración de `trad/GUIA.md`. Nunca en inglés.
- `indice` es opcional, sirve si el libro tiene partes: cada grupo es `[hebreo, inglés, primera sección, 0, última sección, null, español]`.
- La intro la escribís vos, corta y sin elogios exagerados. Si no estás seguro de un dato, no lo pongas.
- No nombres el sitio de donde salió el texto en ningún archivo.

## Resumen final

Una línea por libro: nombre, secciones, párrafos, edición usada, y lo que te haya quedado en duda.
