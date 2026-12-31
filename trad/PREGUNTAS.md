# Preguntas escritas para «Repasar con preguntas»

La app ya arma sola preguntas simples con el texto de cada capítulo (qué quiere decir, qué viene después, qué nombre falta).
Acá se escriben las buenas: las que hacen pensar en el contenido. Aparecen primero. No se usa ninguna API: las escribís vos leyendo el texto.

## Dónde
- Historias: `data/preg/ap-maasiot.json` → `{ "<id de la historia>": [pregunta, …] }`, 3 por historia (ids y textos en `data/maasiot.json`).
- Libros: `data/preg/<id de la obra>.json` → `{ "<id de la sección>": [pregunta, …] }`, de 4 a 6 por capítulo.
- Ya está hecho: `data/preg/libro-sidur.json` (mirarlo como modelo).

## Formato
`["¿Pregunta?", ["Correcta", "Otra", "Otra", "Otra"], "Explicación corta, con la fuente."]`
La correcta va siempre PRIMERA: la app mezcla el orden.

## Reglas
1. La respuesta tiene que estar en ese texto. Leelo entero antes de escribir. Nada de memoria ni inventado.
2. Una sola opción correcta, sin discusión. Las otras tres, posibles pero falsas, y de largo parecido a la correcta.
3. Español simple, tono rioplatense («¿por qué pensás que…?»), frases cortas. «Hashem», no «Dios». Nunca el Nombre en hebreo.
4. Sin «todas las anteriores», sin trampas y sin preguntas de memoria inútil (número de página, cantidad de palabras).
5. En halajá, preguntar lo que dice el texto, no dar una decisión para la práctica.
6. No nombrar de qué página web salieron los textos.

## Al terminar cada tanda
`node tools/preg-indice.mjs` (tiene que dar 0 con problemas), `git pull --rebase`, commit y push a la rama `ensenanzas`. No tocar `main`, ni `js/`, ni `css/`.
