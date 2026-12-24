# Trabajos de traducción por tandas

El pedido dice «hacé el trabajo N». Buscalo acá y hacé **sólo ese**, siguiendo `trad/SESION.md` (modo agentes) y `trad/GUIA.md`.

- Los números de `--desde` y `--hasta` son la posición de la sección, tal como los usa `node tools/trad/pendientes.mjs`.
- Para tomarlo: `trad/tomado/trabajo-N.txt`, commit y push antes de empezar. Si ya existe con menos de 90 minutos, avisá y frená: lo está haciendo otra sesión.
- Si ya no queda nada pendiente en ese rango, avisá «ya estaba hecho» y frená.
- No toques secciones fuera del rango, aunque estén sin traducir.
- Un párrafo muy largo se traduce por partes, pero completo.
- Al terminar: borrá `trad/tomado/trabajo-N.txt`, commit «Trabajo N terminado» y push. No sigas con otro.

## Tanda 1

- **1.** `majshava-emunot-vedeot` entero y después `halaja-sefer-mitzvot-katan` entero
- **2.** `majshava-tiferet-israel` entero
- **3.** `jasidut-deguel-majane-efraim` entero
- **4.** `jasidut-meor-einaim` entero
- **5.** `majshava-netivot-olam` entero
- **6.** `jasidut-kedushat-levi` entero

## Tanda 2

- **7.** `jasidut-toldot-iaakov-iosef` --desde 1 --hasta 45
- **8.** `jasidut-toldot-iaakov-iosef` --desde 46 --hasta 90
- **9.** `musar-menorat-hamaor` --desde 1 --hasta 81
- **10.** `musar-menorat-hamaor` --desde 82 --hasta 233
- **11.** `halaja-sefer-mitzvot-gadol` --desde 1 --hasta 347
- **12.** `halaja-sefer-mitzvot-gadol` --desde 348 --hasta 478

## Tanda 3

- **13.** `halaja-sefer-mitzvot-gadol` --desde 479 --hasta 646
- **14.** `musar-shenei-lujot-haberit` --desde 1 --hasta 64
- **15.** `musar-shenei-lujot-haberit` --desde 65 --hasta 102
- **16.** `musar-shenei-lujot-haberit` --desde 103 --hasta 140
- **17.** `musar-shenei-lujot-haberit` --desde 141 --hasta 210
- **18.** `musar-shenei-lujot-haberit` --desde 211 --hasta 319

## Tanda 4

- **19.** `musar-sefer-jasidim` --desde 1001 --hasta 1172 y después `musar-shenei-lujot-haberit` --desde 320 --hasta 378
- **20.** `halaja-minjat-jinuj` --desde 1 --hasta 52
- **21.** `halaja-minjat-jinuj` --desde 53 --hasta 141
- **22.** `halaja-minjat-jinuj` --desde 142 --hasta 285
- **23.** `halaja-minjat-jinuj` --desde 286 --hasta 347
- **24.** `halaja-minjat-jinuj` --desde 348 --hasta 469

## Tanda 5

- **25.** `halaja-minjat-jinuj` --desde 470 --hasta 760
- **26.** `beit-iosef-oj` --desde 1 --hasta 129
- **27.** `beit-iosef-oj` --desde 130 --hasta 284
- **28.** `beit-iosef-oj` --desde 285 --hasta 379
- **29.** `beit-iosef-oj` --desde 380 --hasta 536
- **30.** `beit-iosef-oj` --desde 537 --hasta 696

## Tanda 6

- **31.** `beit-iosef-yd` --desde 1 --hasta 87
- **32.** `beit-iosef-yd` --desde 88 --hasta 158
- **33.** `beit-iosef-yd` --desde 159 --hasta 200
- **34.** `beit-iosef-yd` --desde 201 --hasta 266
- **35.** `beit-iosef-yd` --desde 267 --hasta 402
- **36.** `beit-iosef-eh` --desde 1 --hasta 101

## Tanda 7

- **37.** `beit-iosef-eh` --desde 102 --hasta 178
- **38.** `beit-iosef-jm` --desde 1 --hasta 87
- **39.** `beit-iosef-jm` --desde 88 --hasta 176
- **40.** `beit-iosef-jm` --desde 177 --hasta 253
- **41.** `beit-iosef-jm` --desde 254 --hasta 425
- **42.** `aruj-hashuljan-oj` --desde 1 --hasta 126

## Tanda 8

- **43.** `aruj-hashuljan-oj` --desde 127 --hasta 241
- **44.** `aruj-hashuljan-oj` --desde 242 --hasta 315
- **45.** `aruj-hashuljan-oj` --desde 316 --hasta 409
- **46.** `aruj-hashuljan-oj` --desde 410 --hasta 540
- **47.** `aruj-hashuljan-oj` --desde 541 --hasta 697
- **48.** `aruj-hashuljan-yd` --desde 1 --hasta 63

## Tanda 9

- **49.** `aruj-hashuljan-yd` --desde 64 --hasta 107
- **50.** `aruj-hashuljan-yd` --desde 108 --hasta 138
- **51.** `aruj-hashuljan-yd` --desde 139 --hasta 188
- **52.** `aruj-hashuljan-yd` --desde 189 --hasta 305
- **53.** `aruj-hashuljan-eh` --desde 1 --hasta 38
- **54.** `aruj-hashuljan-eh` --desde 39 --hasta 84

## Tanda 10

- **55.** `aruj-hashuljan-eh` --desde 85 --hasta 125
- **56.** `aruj-hashuljan-jm` --desde 1 --hasta 89
- **57.** `aruj-hashuljan-jm` --desde 90 --hasta 187
- **58.** `aruj-hashuljan-jm` --desde 188 --hasta 292
- **59.** `aruj-hashuljan-jm` --desde 293 --hasta 427

## Correcciones (hacer ANTES que las tandas): traducciones resumidas o cortadas

Hay pasajes donde en vez de la traducción quedó un «[Resumen:]» de un renglón, o falta parte del texto. Hay que traducirlos de nuevo, enteros.

- **60.** `trad/corregir/trabajo-60.json` — Mishná y Bartenura, de Berajot a Temurá (777 pasajes)
- **61.** `trad/corregir/trabajo-61.json` — Mishná y Bartenura, de Keritot a Uktzín, con casi todo Nidá (775 pasajes)
- **62.** `trad/corregir/trabajo-62.json` — Shaj Yore Deá, Zohar, Mesilat Iesharim, Orjot Tzadikim y pasajes sueltos (291 pasajes)

Cómo se hacen (distinto de los otros trabajos):

1. Cada archivo es una lista de `{ref, he, es_actual}`. `es_actual` es la traducción mala: sirve sólo para ver el estilo. Traducí **todo** `he` desde el original, de principio a fin, siguiendo `trad/GUIA.md`.
2. Prohibido resumir, saltear o escribir «[Resumen:]», aunque el tema sea nidá, partos, relaciones prohibidas o impureza: lenguaje sobrio, traducción completa. Los párrafos muy largos se traducen por partes, enteros.
3. Si `es_actual` ya está completa y bien (hebreo muy conciso no da más largo), se puede copiar igual. Si no corresponde a ese texto, se traduce de nuevo.
4. Escribí `trad/corregido/trabajo-N/<parte>.json` con `{ "es": { "<ref>": "traducción" } }` (varios archivos, uno por grupo). **No toques** `trad/listo/`.
5. `node tools/trad/validar-corregir.mjs N` tiene que dar 0 errores y «faltan 0». Lo que marque como «corta» se compara otra vez con el hebreo; si está completa y es sólo concisa, anotala en el commit.
6. Tomado, commits y push igual que los otros trabajos. Estas correcciones no se cargan solas: se cargan después desde el chat.
