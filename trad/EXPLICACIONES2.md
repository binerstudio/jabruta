# Explicaciones de verdad: los trabajos E1 a E20

Miles de textos de la app tienen como explicación un relleno («Continúa.», «La pregunta.», «Najshón.») o no tienen nada. Hay que escribirlas bien.
El pedido dice «hacé el trabajo E-N». Hacé **sólo ese** y frená.

PROHIBIDO usar cualquier API, script o servicio automático para escribirlas: las escribís vos, leyendo el original y la traducción. Leé antes `trad/EXPLICAR.md` (siguen valiendo todas sus reglas, menos el formato de la carpeta) y los nombres y abreviaturas de `trad/GUIA.md`.

## Cómo se trabaja

1. Rama `ensenanzas`: `git checkout ensenanzas && git pull --rebase`. Nunca `main`. No toques `js/`, `css/`, `data/`, `tools/`, `trad/expl/` ni la base.
2. Tomalo: creá `trad/tomado/expl-N.txt`, commit y push. Si ya existe con un commit de menos de 90 minutos, avisá y frená.
3. Bajá lo que falta: `node tools/trad/explicar.mjs <obra> --flojas [--desde A --hasta B]`. Deja `trad/pend-expl2/<obra>/<seccion>.json` con `{ref, he, es, actual}` (`actual` es el relleno que hay hoy).
4. Leé **la sección entera, seguida**, antes de escribir: una línea de Guemará suelta no se entiende. Si en el pendiente faltan líneas del medio es porque ya están bien explicadas; si las necesitás, el texto completo está en la base (sólo lectura).
5. Escribí `trad/expl2/<obra>/<seccion>.json`: `{ "obra": "…", "seccion": "…", "es": { "<ref>": "explicación" } }`, con TODAS las refs del pendiente.
6. `node tools/trad/explicar.mjs <obra> --flojas --validar` tiene que dar 0 errores y «Faltan: 0».
7. Cada 5 a 10 secciones: commit, `git pull --rebase`, push. Al terminar: borrá el archivo de tomado, commit «Explicaciones E-N terminado» y push.

Esto **no se carga solo** en la app: se revisa y se carga después.

## Con agentes

Hasta 4 a la vez, con tu mismo modelo. A cada uno, secciones distintas y seguidas (unos 250 textos). Que lean las guías, escriban ellos mismos, no usen git y no larguen otros agentes. Cuando uno termina, compará 8 explicaciones suyas al azar con el hebreo antes de hacer commit. Si encontrás una equivocada, revisá todo lo de ese agente.

## Qué es una buena explicación

Que alguien que nunca estudió Guemará ni halajá diga «ah, ahora entendí».

- **De 1 a 4 oraciones**, entre 60 y 500 letras. Español simple, frases cortas, tono cercano. «Hashem», no «Dios».
- Decí **quién habla, qué quiere probar y por qué importa**. En la Guemará, seguí el hilo: qué se preguntó antes, qué contesta esta línea, qué queda en pie.
- Explicá las palabras difíciles ahí mismo, y usá un ejemplo de la vida de hoy cuando ayude.
- **Sólo lo que dice ese texto.** No agregues halajot, opiniones de otros, historias ni fuentes que no estén ahí. Si explicás algo según Rashi u otro comentarista, tiene que ser lo que él dice en ese lugar, leído, no de memoria.
- Si algo no lo entendés con seguridad, no lo inventes: poné `""` y anotalo en `trad/expl2/dudas-N.txt` con la ref y la duda.
- No repitas la traducción con otras palabras. Nada de rellenos, ni «en este pasaje se habla de…».
- Una línea de dos o tres palabras que se entiende con la anterior puede quedar `""` (como mucho una de cada cinco).
- Temas de intimidad, nidá o partos: se explican igual, con lenguaje sobrio. Nunca «resumido por recato».
- En halajá, explicá lo que dice el texto. Si el Ramá dice otra cosa que el Shulján Aruj, aclarar quién dice qué. No des la conclusión para la práctica de hoy.

**Ejemplo** (Sotá 37a, hoy dice «Najshón.»): «Rabí Iehudá cuenta otra versión. Frente al mar nadie se peleaba por entrar: cada tribu decía "yo no bajo primero". Entonces Najshón, el jefe de la tribu de Iehudá, saltó al agua antes de que el mar se abriera. Lo aprende de un versículo de Hoshea que habla bien de Iehudá.»

## Tanda 1

- **E1.** `tanaj-27` (Tehilim) entero. Acá, una explicación por versículo, corta: qué siente o pide David. Si dos versículos son una misma idea, explicala en el primero y dejá el otro `""` (acá se permite, hasta uno de cada cuatro).
- **E2.** `jasidut-tania`, `musar-mesilat-iesharim`, `musar-orjot-tzadikim` y `kitzur-shulchan-aruj`, enteros
- **E3.** Mishná: `mishna-02` a `mishna-32`, enteras, una atrás de la otra
- **E4.** Mishná: `mishna-33` a `mishna-63`, enteras, una atrás de la otra
- **E5.** `shulchan-aruj-oraj-jaim` --desde 1 --hasta 300
- **E6.** `shulchan-aruj-oraj-jaim` --desde 301 --hasta 697
- **E7.** `shulchan-aruj-yore-dea` --desde 1 --hasta 232
- **E8.** `shulchan-aruj-yore-dea` --desde 233 --hasta 402
- **E9.** Guemará: `bavli-berajot`, `bavli-taanit`, `bavli-suka`, `bavli-beitza`, `bavli-meguila`, `bavli-moed-katan`, `bavli-jaguiga`, `bavli-rosh-hashana` y `bavli-shabat`, enteras
- **E10.** `bavli-sota` y `bavli-makot`, enteras

## Tanda 2

- **E11.** `bavli-bava-metzia` --desde 1 --hasta 117
- **E12.** `bavli-bava-metzia` --desde 118 --hasta 235
- **E13.** `bavli-sanhedrin` --desde 1 --hasta 119
- **E14.** `bavli-sanhedrin` --desde 120 --hasta 224
- **E15.** `bavli-kidushin` entera
- **E16.** `bavli-bava-kama` entera
- **E17.** `bavli-bava-batra` --desde 1 --hasta 159
- **E18.** `bavli-bava-batra` --desde 160 --hasta 350
- **E19.** `bavli-ketubot` entera
- **E20.** `bavli-guitin` entera

## Traducciones para arreglar (salieron de la revisión de E1 a E10)

Al explicar, aparecieron traducciones cortadas, suavizadas o que no dicen lo que dice el hebreo. Están anotadas en `trad/expl2/dudas-*.txt`.

- **C1.** Mishná, Guemará, Tehilim y musar: `dudas-1`, `dudas-2`, `dudas-3-*`, `dudas-4`, `dudas-9`, `dudas-10-*`
- **C2.** Shulján Aruj: `dudas-5`, `dudas-6`, `dudas-7`, `dudas-8-*`

Cómo se hacen:

1. Leé las dudas y armá la lista completa de refs (algunas están abreviadas: «3.14» en `dudas-5` es `shulchan-aruj-oraj-jaim.3.14`). Una duda sin problema de traducción se saltea.
2. Por cada ref, leé en la base (sólo lectura) el `original`, la `traduccion` y, si hay, el comentario del mismo lugar. Comprobá vos si el error es real: la nota puede estar equivocada.
3. Si es real, traducí de nuevo **todo** el texto de esa ref, de principio a fin, con `trad/GUIA.md`: sin resumir, sin suavizar y sin agregar casos que no están.
4. Escribilo en `trad/corregido/C-N/<obra>.json`: `{ "obra": "…", "es": { "<ref>": "traducción completa" }, "expl": { "<ref>": "…" } }`. En `expl` va sólo la explicación que también haya que rehacer.
5. Anotá en `trad/corregido/C-N/descartadas.txt` las que miraste y estaban bien, con el motivo en pocas palabras.
6. Tomado (`trad/tomado/corregir-C-N.txt`), rama `ensenanzas`, commits y push igual que los otros. No se carga solo: se revisa y se carga después.
