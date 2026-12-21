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

## Ejemplo (Bamidbar 16:1-2)

```json
{ "obra": "tanaj-04", "seccion": "16", "es": {
  "tanaj-04.16.1": "Y tomó Kóraj, hijo de Itzhar, hijo de Kehat, hijo de Leví, y Datán y Aviram, hijos de Eliav, y On, hijo de Pélet, descendientes de Reuvén,",
  "tanaj-04.16.2": "y se levantaron frente a Moshé, junto con doscientos cincuenta hombres de los hijos de Israel, príncipes de la congregación, convocados a la asamblea, hombres de renombre."
} }
```
