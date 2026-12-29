# Apartado Smijá: explicación amplia y traducción completa

Modelo terminado: **siman 87** (`data/smija/87.json`, y el texto cómodo de leer en `tools/smija/textos/87.txt`). Leelo entero antes de empezar. Los demás simanim tienen que quedar igual.

PROHIBIDO usar cualquier API, script o servicio automático para traducir o explicar. Lo escribís vos leyendo el hebreo. Los agentes de esta sesión sí pueden escribir, repartidos por siman y por libro.

## Trabajos

1. simanim 69, 78
2. simanim 70, 71, 72, 73, 74
3. simanim 75, 76, 77, 88, 89, 90
4. simanim 91, 92
5. simanim 93, 94, 95
6. simanim 96, 97, 98
7. simanim 99, 100, 101, 102, 103
8. simanim 104, 105, 106, 107
9. simanim 108, 109, 111
10. siman 110

## Cómo se hace

1. Rama `smija`. `node tools/smija/bajar.mjs 91` baja el hebreo y la traducción de los tres libros a `tools/smija/pend/91.json` (no se sube).
2. Por cada siman escribís `data/smija/91.json`: `{ "x": { "<ref>": "explicación" }, "t": { "<ref>": "traducción corregida" } }`.
   - `x`: TODAS las refs del Shulján Aruj, el Shaj y el Taz de ese siman.
   - `t`: solo las traducciones que corregís. Es obligatoria en las que `bajar.mjs` marca `"cortada": true`: terminan en «[...]» y falta el resto. Se traduce el pasaje completo, de principio a fin.
3. `node tools/smija/validar.mjs 91` tiene que dar 0 errores. Después `node tools/smija/armar.mjs`.
4. Commit y push a `smija` después de cada siman, con `git pull --rebase` antes. Agregá `data/smija/91.json`, `data/smija.json` y nada más. No toques `js/`, `css/`, `sw.js` ni la rama `main`.

## La traducción

Revisá las que ya están contra el hebreo. Errores que ya aparecieron:

- Nombres y abreviaturas mal abiertas. `א"ח` en el Shaj muchas veces es **Orjot Jaim**, no Oraj Jaim. `פ' כ"צ` = Keitzad Tzolín (Pesajim). `פג"ה` = Guid HaNashé (cap. 7 de Julín). `פכ"ה` = Kol HaBasar (cap. 8). `ארוך` = Isur VeHeter HaAruj, no «Aruj» solo. `ת"ח` = Torat Jatat. `העט"ז` = el Levush. `ט"ז` = el Taz. `מו"ח` = el Baj, suegro del Taz. `ש"ד` = Shaarei Dura. `סה"ת` = Séfer HaTerumá.
- Si una abreviatura no se puede resolver, se deja como está en hebreo. Nunca se inventa un nombre.
- «כאן… לעיל… לקמן» y los números de siman, seif y seif katán se copian exactos.

## La explicación

- **Muy amplia y muy clara**, para alguien que se prepara para el examen. Shulján Aruj: 900 a 2.500 letras por seif. Shaj y Taz: según el largo del original, de 300 a 2.500.
- Español rioplatense simple, de vos. Frases cortas. Cada palabra técnica se explica la primera vez (kavush, nat bar nat, kelipá, netilá, kli rishón).
- Shulján Aruj: el caso, qué dice el Mejaber, qué agrega el Ramá y dónde discuten, el motivo, qué opinan el Shaj y el Taz de ese siman (con el número), y la regla para acordarse.
- Shaj y Taz: la pregunta, la respuesta, con quién discute, de dónde lo prueba, y la conclusión en la práctica.
- Un párrafo por idea, separados por un salto de línea. Si ayuda, empezá el párrafo con un título corto terminado en punto («La pregunta. …»). Sin asteriscos ni markdown.
- **Solo lo que está en el texto.** Nada de otros poskim, nada de costumbres de hoy que no estén ahí, ninguna indulgencia ni estrictez agregada. Si el Shaj remite a otro lugar, decí a dónde y de qué trata, sin inventar qué dice.
- Prohibido hablar de vos o del pedido: «no tengo a la vista», «el texto que me diste», «prefiero no inventar», «si me pasás».
- No repitas la traducción con otras palabras.
- La letra hebrea del Nombre no se escribe.

## Las preguntas

Ya están las 259 en `tools/smija/preguntas-*.txt`, sacadas del Shulján Aruj. Cuando termines un siman, agregá de 4 a 8 preguntas sobre el Shaj y el Taz de ese siman, con el mismo formato: `seif|pregunta|correcta|mal|mal|por qué`. El seif es el del Shulján Aruj. Las preguntas nuevas van en `tools/smija/nuevas-*.txt` (el formato está arriba de `nuevas-1.txt`), y no tienen que repetir ninguna que ya esté. Si alguna de las que ya están contradice el texto, corregila y avisá en el commit.
