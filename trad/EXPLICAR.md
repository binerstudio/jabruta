# Cómo escribir las explicaciones (capa «Explicación» de Jabruta)

La explicación aparece debajo de la traducción cuando el lector prende la capa «Explicación».
Sirve para que alguien que recién empieza entienda **qué dice el texto y qué hay que hacer en la práctica**.

PROHIBIDO: usar cualquier API, script o servicio automático para escribirlas. Las escribís vos mismo leyendo el original y la traducción.

## Reglas

- **1 a 3 oraciones** por seif (entre 15 y 600 letras). Español rioplatense neutro, claro y simple, con la transliteración de `trad/GUIA.md` (Shabat, berajá, tefilín, kohen…).
- Decí **lo práctico**: qué se hace, cuándo y cómo. Si el texto da la razón, explicala en palabras simples.
- Explicá los términos que un principiante no conoce (amá, revi'it, muktzé, kezáit…), con medidas aproximadas solo si son muy conocidas.
- **Nunca agregues halajot que no están en el texto**: ni jumrot (estrictezas) ni kulot (facilidades), ni opiniones de otros poskim, ni costumbres de una comunidad como si fueran obligatorias.
  Si el seif depende de la costumbre o tiene discusión, decí sólo «hay distintas costumbres» o «depende del caso».
- No repitas la traducción con otras palabras: aportá lo que falta para entender.
- No pongas «consultá a tu rav» en cada explicación (la app ya muestra ese aviso). Usalo sólo cuando el seif mismo dice que depende del juicio de un sabio.
- Nada de opiniones propias, sermones ni moralejas.
- Si un seif es sólo una cita o un título, igual escribí una línea que diga de qué trata.

## Ejemplos (Kitzur Shulján Aruj, siman 2)

- **2.1** (lavarse las manos al despertar): «Al levantarse a la mañana, antes de hacer cualquier otra cosa, uno se lava las manos con un recipiente (netilat iadáim). El Kitzur da dos razones: uno empieza el día como un kohen que se preparaba para servir en el Beit HaMikdash, y durante el sueño las manos quedan con una impureza espiritual que se quita con este lavado.»
- **2.2**: «Lo primero que uno se pone al vestirse es el talit katán, para no caminar sin tzitzit. Como todavía no se lavó las manos, se lo pone sin decir la berajá.»

## Formato del archivo

`trad/expl/<obra>/<seccion>.json`:

```json
{ "obra": "kitzur-shulchan-aruj", "seccion": "2", "es": { "kitzur-shulchan-aruj.2.1": "…", "kitzur-shulchan-aruj.2.2": "…" } }
```

Con TODAS las refs de la sección. Validá con `node tools/trad/explicar.mjs <obra> --validar` (0 errores).
