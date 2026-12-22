# Guía de traducción de Jabruta (hebreo / arameo / ídish → español)

Esta guía es para las sesiones que traducen la biblioteca. **Traducís vos mismo**: no uses ninguna API,
script ni servicio de traducción automática. Leé el original y escribí la traducción.

## Cómo se trabaja

1. Bajá lo pendiente de tu obra (sólo lo que todavía no tiene español):
   `node tools/trad/pendientes.mjs <obra> [--desde N] [--hasta N]`
   Deja un archivo por sección en `trad/pend/<obra>/<seccion>.json` con `items: [{ref, he, num?, en?}]`.
   `en` es una traducción inglesa existente: usala sólo como ayuda, traducí desde el original.
2. Por cada archivo pendiente, escribí `trad/listo/<obra>/<seccion>.json`:
   ```json
   { "obra": "<obra>", "seccion": "<seccion>", "es": { "<ref>": "traducción", "...": "..." } }
   ```
   Tiene que estar **cada** `ref` del pendiente, sin saltear ninguno.
3. Revisá: `node tools/trad/validar.mjs <obra>` — tiene que dar **0 errores**. Si hay avisos, miralos.
4. Cada 3 a 5 secciones: `git add trad/listo && git commit -m "Traducción <obra>: secciones …" && git push`.
   Al subir, GitHub carga solo las traducciones en la app (sólo completa las vacías, nunca pisa nada).
5. Seguí hasta terminar el rango que te tocó. Si la sesión se está haciendo muy larga, subí lo que tengas
   y avisá en qué sección quedaste: otra sesión sigue con `pendientes.mjs`, que saltea lo ya hecho.

No toques nada fuera de `trad/listo/` (no cambies la app, ni `tools/`, ni la base de datos).

## Estilo

- **Español neutro**, claro y fiel. Ni palabra por palabra ni libre: que se entienda y que no cambie el sentido.
- Podés agregar entre corchetes `[ ]` palabras mínimas para que se entienda (ej.: «y [la Guemará] pregunta»).
  **No agregues explicaciones** ni comentarios propios: sólo traducción.
- **Abrí las abreviaturas** (ע״ש → ver allí; מ״מ → de todos modos; כו׳ → etc.; ז״ל → de bendita memoria;
  א״כ → si es así; וכו׳ → etcétera). Nombres de sabios y libros, completos (רמב״ם → el Rambam; ש״ע → el Shulján Aruj).
- El Nombre de Dios **יהוה** → **Hashem**. אלהים → Dios (o Elokim cuando es nombre). אל שדי → Kel Shakai.
  הקב״ה → el Santo, Bendito Sea.
- Transliteración **sefaradí-israelí**: Shabat, Guemará, halajá, Rabí, Moshé, Aharón, Avraham, Itzjak, Iaakov,
  Kóraj, Mishkán, Ohel Moed, kohen/kohanim, leví/leviím, Pésaj, Sucot, tefilín, tzitzit, mitzvá, berajá, kashrut.
  Usá «j» para ח/כ (Jabad, Janucá, berajá), nunca «ch» ni «kh».
- Diálogos y citas entre comillas latinas «…»; citas dentro de citas con “…”.
- Citas de versículos dentro de comentarios: traducilas y, si el original da la fuente, mantenela.
- Términos técnicos que el estudiante conoce mejor en hebreo, dejalos en hebreo transliterado
  (kal vajómer, guezerá shavá, safek, kezáit, revi'it, muktzé, bitul, ta'am…).
- Números en palabras cuando son cantidades del texto («doscientos cincuenta hombres»); capítulos y versículos en cifras.
- Rashi, Tosafot, Shaj, Taz, etc.: traducí también el **dibur hamatjil** (las palabras citadas al principio)
  y poné dos puntos después. Ej.: «Y tomó Kóraj: tomó para sí…». Sin cursivas ni negritas.
- Arameo de la Guemará: traducí al español natural (no al hebreo).
- Ídish: igual, al español natural.
- Si una palabra es dudosa, elegí la lectura más aceptada; no dejes notas ni signos de pregunta.
- **Nunca resumas ni saltees un pasaje**, aunque trate temas delicados (relaciones prohibidas, parto, muerte, idolatría, impureza).
  Traducilo completo con lenguaje respetuoso y sobrio, como lo haría un libro de estudio. Prohibido escribir «[Pasaje resumido…]».
- Nombres: no corrijas a ojo entre Rabí Eliezer (אליעזר) y Rabí Elazar (אלעזר); si el contexto muestra que es el otro
  (por ejemplo, una Mishná conocida), usá el nombre correcto.

## Nombres de meforshim y abreviaturas (obligatorio en halajá)

Un nombre mal puesto en halajá es un error grave (ya pasó: ט״ז, el Taz, se tradujo con un nombre inventado).
**Nunca inventes ni adivines un nombre.** Antes de traducir una abreviatura, buscala en la lista `ab` de `data/dic-es.json`:
`node -e 'const a=JSON.parse(require("fs").readFileSync("data/dic-es.json")).ab;for(const k of process.argv.slice(1))console.log(k,JSON.stringify(a[k]))' 'ט"ז' 'ב"ח'`
Si tiene varias lecturas, elegí por el contexto. Si no está y no sabés con certeza cuál es, dejala transliterada; no la completes a ojo.

- ש״ך → el Shaj · ט״ז → el Taz (o dieciséis, si es un número) · ב״י → el Beit Iosef · ב״ח → el Baj · ד״מ → Darjei Moshé
- רמ״א → el Ramá · רמב״ם → el Rambam · רמב״ן → el Ramban · רשב״א → el Rashbá · ריטב״א → el Ritvá · ר״ן → el Ran
- רא״ש → el Rosh · רי״ף → el Rif · ראב״ד → el Raavad · ר״ת → Rabenu Tam · ר״ח → Rabenu Jananel (o Rosh Jódesh)
- מ״א / מג״א → el Maguén Avraham · מ״ב → la Mishná Brurá · פר״ח → el Prí Jadash · פמ״ג → el Prí Megadim · א״ר → Eliá Rabá
- רש״ל / מהרש״ל → el Maharshal · מהרי״ל → el Maharil · מהרי״ק → el Maharik · ת״ה → Terumat HaDeshen · או״ה → Isur VeHeter
- סמ״ג → el Semag · סמ״ק → el Semak · סמ״ע → el Sma · ש״ד → Shaarei Dura (o «está bien», según el lugar) · כ״מ → Késef Mishné
- סי׳ → siman · ס״ק → seif katán · ס״א, ס״ב… → seif 1, seif 2… · סק״ג → seif katán 3 · פ״ב → capítulo 2

Abreviaturas que ya se tradujeron mal (sobre todo en el Maguén Avraham y la Mishná Brurá):
- **ע״ש**: casi siempre «ver allí»; si «escribe» algo (ובע״ש כתב), es el libro **Olat Shabat**. · **ע״ה** (ובע״ה כתב) → Emek HaBerajá
- **ש״כ** → el Shaj · **כ״ה** (כתב בכ״ה) → Kenéset HaGuedolá · **מגימ״י** → Maguid Meisharim · **הגהת י״נ** → glosa de Iesh Nojalín
- **ר״י**: en la Guemará, Rabí Iehudá; citado por Tosafot, el Mordejai o la Agudá, **el Ri** · **ס״ג**: seif 3, o «comida grande» (סעודה גדולה)

**Prohibido dejar marcas como «[?]» y prohibido completar con una frase inventada lo que no se entiende.** Se publica tal cual.
Si después de buscar no sabés qué es una sigla, poné la sigla en hebreo (ej.: «en el סי״מ») y seguí.

En halajá cuidá dos cosas más que cambian la ley: **prohibido/permitido** (אסור/מותר) y las negaciones, y las **cantidades y medidas**
(60, kezáit, horas). Al terminar cada sección releé esas frases contra el original.

## Ejemplo (Bamidbar 16:1-2)

```json
{ "obra": "tanaj-04", "seccion": "16", "es": {
  "tanaj-04.16.1": "Y tomó Kóraj, hijo de Itzhar, hijo de Kehat, hijo de Leví, y Datán y Aviram, hijos de Eliav, y On, hijo de Pélet, descendientes de Reuvén,",
  "tanaj-04.16.2": "y se levantaron frente a Moshé, junto con doscientos cincuenta hombres de los hijos de Israel, príncipes de la congregación, convocados a la asamblea, hombres de renombre."
} }
```
