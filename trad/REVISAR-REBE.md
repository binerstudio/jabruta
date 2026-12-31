# Revisar las enseñanzas del Rebe (`trad/ens/110-rebe.txt`)
Son 307, de 113 sijot y maamarim. Un rab que enseña Likutei Sijot las va a leer: tienen que decir lo que dice el original, ni más ni menos.

## Qué se hace con cada una
1. Abrí el texto completo de esa sijá o maamar (hebreo, ídish o traducción completa; no resúmenes ni títulos de video). Si una página no muestra el texto, buscá otra fuente completa.
2. Compará **frase por frase**. Lo que más falla: **quién dijo qué** y de quién se habla (Rebe anterior, Rebe Rashab, Alter Rebe, «alguien»), «los sabios» cuando lo dijo un Rebe, una propuesta del Rebe («se puede decir») contada como un hecho, y conclusiones que agregamos nosotros puestas en boca del Rebe.
3. Revisá que el tomo, la parashá y el número de sijá (o el nombre y año del maamar) sean ésos.
4. Si hay un error, corregilo con el mismo tono y casi el mismo largo. **No cambies el título** (de ahí sale el enlace), salvo que el título esté mal.
5. Si no pudiste leer el original, **sacá el renglón** de `110-rebe.txt` y pasalo a `trad/revisar/rebe-sin-confirmar.txt`.

## Registro
En `trad/revisar/rebe-control.txt`, un renglón por enseñanza: `número de renglón|título|bien / corregida / sin confirmar|dirección donde lo leíste y apartado (א, ב…)|qué estaba mal`.

Ya están confirmadas o corregidas con el original: «Contales los milagros», «Sin camisa, pero con corbata», «Los caramelos del abuelo», «El artesano adentro de la cosa». Igual anotalas.

## Cómo
Hasta 4 agentes, cada uno con sijot distintas. Cada 40: `node tools/ens-armar.mjs` con 0 errores, `git checkout -- data; git clean -fdq data/ens`, commit «Rebe: revisadas X» y push a `ensenanzas` (`git pull --rebase` si choca). Nada de APIs pagas. No toques `main`. Al terminar, decí cuántas estaban bien, cuántas corregiste y cuántas quedaron sin confirmar.
