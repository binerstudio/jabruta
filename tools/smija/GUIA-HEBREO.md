# Smijá en hebreo

El apartado Smijá en hebreo muestra las explicaciones y las preguntas en hebreo. Modelo terminado: **siman 87** (`tools/smija/he/87.txt` y `tools/smija/he-87.txt`). Leé los dos enteros antes de empezar. Los demás tienen que quedar igual.

PROHIBIDO usar cualquier API, script o servicio automático para traducir. Lo escribís vos. Los agentes de esta sesión sí pueden escribir, repartidos por siman y por libro.

## Trabajos

1. simanim 69
2. simanim 70, 71, 72, 73, 74
3. simanim 75, 76, 77, 78, 88, 89, 90
4. simanim 91, 92, 93
5. simanim 94, 95, 96, 97
6. simanim 98, 99, 100, 101
7. simanim 102, 103, 104, 106, 107, 109
8. simanim 105, 108
9. siman 110
10. siman 111, y después repasar que ningún siman quede sin hebreo

## Por cada siman

1. Rama `smija`, con `git pull --rebase` antes.
2. **Explicaciones**: escribís `tools/smija/he/<siman>.txt`. Cada párrafo empieza con `##sa.<siman>.<n>`, `##shaj.<siman>.<n>` o `##taz.<siman>.<n>` y abajo va el texto. Se pasan TODAS las de `data/smija/<siman>.json` (campo `x`), con los mismos párrafos y el mismo contenido.
3. `node tools/smija/he.mjs <siman>` tiene que dar 0 errores. Crea `data/smija/he-<siman>.json`.
4. **Preguntas**: escribís `tools/smija/he-<siman>.txt`:
   - Primera línea: `@<siman>|de qué trata`.
   - Una línea por cada pregunta de elegir una, en el MISMO orden: primero las de `preguntas-*.txt` de ese siman y después las `E` de `nuevas-*.txt`: `pregunta|correcta|mal|mal|por qué`. También las que figuran en `sacadas.txt` (así no se corre el orden).
   - Las `V` de `nuevas-*.txt` (varias correctas), en el mismo orden y con la misma cantidad de opciones: `V <siman>.<seif>|pregunta|correcta;;correcta|mal;;mal|por qué`.
   - Las `T` de `nuevas-*.txt` (para escribir), en el mismo orden: `T <siman>.<seif>|pregunta|respuesta modelo|claves|por qué`.
   - Las líneas que empiezan con `+` son de antes (69 a 77 y 87). Dejalas como están y no hagas nuevas.
   - En 69, 70, 71, 72, 73, 74, 75, 76, 77 y 87 solo falta agregar lo de `nuevas-*.txt`. `armar.mjs` dice cuánto falta en cada uno.
   - Claves: grupos separados por `;` (tienen que estar todos) y, dentro de cada grupo, muchas formas de decirlo en hebreo separadas por `/`. Pensá cómo lo escribiría un bajur: con y sin prefijos, abreviado, con números y con letras.
   - La correcta no puede ser siempre la más larga: en la mayoría tiene que haber una opción mala más larga o parecida.
5. `node tools/smija/armar.mjs` sin errores.
6. Commit y push a `smija` después de cada siman. Agregá `tools/smija/he`, `tools/smija/he-<siman>.txt`, `data/smija/he-<siman>.json` y `data/smija/he.json`. Nada más: no toques `js/`, `css/`, `sw.js` ni la rama `main`. Si `data/smija/he.json` da conflicto, volvé a correr `armar.mjs`.

## Cómo tiene que sonar

- Hebreo claro y correcto, como un libro de estudio de hoy para bajurim. No es traducción palabra por palabra: se dice lo mismo como se diría en hebreo.
- Los términos van en su forma original: כבוש, מליח כרותח, חתיכה נעשית נבלה, נ״ט בר נ״ט, כלי ראשון, בדיעבד, לכתחילה, הפסד מרובה, ס״ק. En hebreo no hace falta explicar la palabra, pero sí el concepto cuando el castellano lo explica.
- Las citas del Shulján Aruj, el Shaj y el Taz se escriben con las palabras del original: abrí el texto hebreo con `node tools/smija/bajar.mjs <siman>`.
- Los números de siman, seif y seif katán van en letras hebreas y exactos.
- Nada agregado: ni otros poskim, ni costumbres, ni indulgencias o estrictezas que no estén en el castellano. Si el castellano contradice el original, corregí los dos y avisá en el commit.
- El Nombre no se escribe: ה׳. Comillas de cita «». Sin asteriscos ni markdown.
