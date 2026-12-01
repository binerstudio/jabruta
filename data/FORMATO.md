# Formato de los textos

1. Agregar la obra en `js/datos.js` → `OBRAS`:
```js
{ id: "mi-obra", categoria: "halaja",
  titulo: { es: "...", en: "...", he: "..." },
  secciones: [ { id: "1", titulo: { es: "Capítulo 1", en: "Chapter 1", he: "סימן א" } } ] }
```

2. Cada sección es un archivo `data/textos/<obra>/<seccion>.json`:
```json
{
  "titulo": { "es": "...", "en": "...", "he": "..." },
  "anterior": null,
  "siguiente": "#/leer/mi-obra/2",
  "segmentos": [
    {
      "ref": "mi-obra.1.1",
      "num": "א",
      "original": "texto sin nikud",
      "nikud": "טֶקְסְט עִם נִקּוּד",
      "traduccion":  { "es": "...", "en": "...", "he": "" },
      "explicacion": { "es": "...", "en": "...", "he": "..." }
    }
  ]
}
```
Si una capa falta en un idioma, el lector muestra "Todavía no disponible".
