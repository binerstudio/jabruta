# Revisión de traducciones acortadas

Hay textos ya publicados que quedaron resumidos o con pedazos salteados. Están en `trad/revisar/<lista>.json`: `[{ref, he, es}]` (`es` es lo publicado hoy).
No todos están mal: la lista se armó por el largo, y algunos son frases cortas correctas.

PROHIBIDO usar APIs o servicios de traducción. Leé entera `trad/GUIA.md` antes de empezar (sobre todo «Nunca resumas ni saltees» y la lista de siglas).

1. Trabajá en `main`. Seguí el «Modo agentes» de `trad/SESION.md`, repartiendo la lista por índices, sin repetir.
2. Por cada item compará `es` con `he` frase por frase:
   - **Falta algo** (una opinión, un motivo, una cita, un caso, una glosa del Ramá, un «etcétera» que no está en el hebreo, o un resumen como «se agregan opiniones…»): traducilo COMPLETO de nuevo desde el hebreo.
   - **Está completo**: no lo toques ni lo reescribas por gusto.
   - Las palabras entre paréntesis ( ) que en la Guemará van seguidas de una corrección entre corchetes [ ] son una versión que se descarta: no hace falta traducirlas.
3. Mantené el tono del resto del libro (en la Guemará, voseo: «decí», «vení y escuchá»). En el Shulján Aruj, la glosa del Ramá va como «Glosa: …», sin corchetes alrededor.
4. Escribí SOLO los corregidos en `trad/listo/<obra>/<seccion>.json` (`{obra, seccion, es:{ref: texto}}`; la sección es la parte del medio de la ref). Si el archivo ya existe, cambiá esa ref y dejá las demás.
   Anotá cada ref corregida, una por renglón, en `trad/revisar/<lista>-hechos.txt`. Sólo el coordinador escribe ese archivo.
5. `node tools/trad/validar.mjs <obra>` con 0 errores. Commit y push cada unos 100 items: «Revisión <lista>: items A a B».
6. No toques la base de datos: lo ya publicado no se pisa solo. Al terminar, el dueño avisa y se cargan aparte.
7. Primera línea del resumen final: «TERMINÉ <lista>: X corregidos, Y estaban bien».
