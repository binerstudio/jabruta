# Vidas largas de los tzadikim

Un archivo por tzadik: `data/vidas/<id>.json`, con el `id` de `data/tzadikim.json`. Modelo a copiar en tono y largo: `rabi-akiva.json`, `rambam.json`, `alter-rebe.json`.

```json
{"es": [["Título del capítulo", ["Párrafo.", "Párrafo."]]], "he": [["כותרת", ["פסקה.", "פסקה."]]]}
```

- Entre 5 y 7 capítulos: de dónde viene, cómo se formó, qué hizo, un par de historias suyas, qué libros o enseñanzas dejó, cómo terminó. Español: 2.000 a 3.500 caracteres. Hebreo: 1.200 a 2.200. Los mismos capítulos en los dos idiomas.
- De los sabios de los que se sabe poco no se rellena: 4 capítulos con lo que cuentan la Guemará y los midrashim alcanzan.
- **Nada inventado.** Cada fecha, lugar, parentesco e historia se comprueba en al menos dos fuentes. Si es tradición o leyenda, se dice («se cuenta que…», ״מסופר ש…״). Si las fuentes no coinciden, se dice «alrededor de» o se saca.
- No copiar ni traducir frases de ninguna fuente: se cuenta con palabras propias. No nombrar en la app de dónde salió.
- Español rioplatense, claro y cercano (vos, papá, mamá, plata), frases cortas, sin tono de enciclopedia ni frases de relleno. «Hashem», «Torá», «Guemará», «Bet HaMidrash», «Shabat». Hebreo natural, no traducido palabra por palabra, sin letras latinas, con ״ ״ y con ה׳.
- No repetir igual lo que ya dice la vida corta (`txt` de `tzadikim.json` y `tzadikim-he.json`). Si al chequear aparece un error en la corta (fecha, lugar, iortzait), corregirlo ahí y anotarlo en `data/vidas/CORRECCIONES.md`.
- Respeto parejo: sin tomar partido en las peleas de la época.
- Al terminar: `node tools/vidas.mjs` tiene que salir sin problemas (también arma `indice.json`). `node tools/vidas.mjs --faltan` lista los que faltan.
