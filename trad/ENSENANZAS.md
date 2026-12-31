# Escribir enseñanzas para Jabruta

El pedido dice «hacé el trabajo de enseñanzas N». Buscalo abajo y hacé **sólo ese**.

**Para quién:** alguien que nunca estudió Torá y está con el celular en la mano. No sabe qué es una sugiá ni quién es Rava. En un minuto se tiene que llevar algo que le sirva hoy.

**Rama:** trabajá en `ensenanzas` (`git checkout ensenanzas && git pull --rebase`). NUNCA en `main`. Tu único archivo es `trad/ens/1NN-<tema>.txt` (NN = tu número de trabajo con dos cifras). No toques `data/`, `js/`, `css/` ni los archivos de otros.

**Prohibido:** usar cualquier API o servicio para escribir. Las escribís vos.

## Formato
Un renglón por enseñanza, seis campos separados por `|`, debajo del apartado (`#talmud`, `#rebe`, `#parasha`, `#halaja`, `#avot`, `#tehilim`, `#tania`, `#midrash`, `#musar`):

`ref|tema|título|texto|para hoy|fuente`

- **ref**: la referencia exacta del párrafo en la base (ej.: `bavli-taanit.7a.12`). Vacía sólo en `#rebe` y si la fuente no está en la app.
- **tema**: animo, fe, crecer, familia, pareja, amigos, plata, trabajo, enojo, perdon, habla, alegria, shabat o tefila.
- **título**: hasta 48 letras. Que dé ganas de abrirla. Nunca «La importancia de…».
- **texto**: de 40 a 80 palabras (mínimo 28, máximo 95).
- **para hoy**: una acción chiquita y concreta que se pueda hacer hoy.
- **fuente**: ej. `Talmud, Taanit 7a` · `Parashá Bo · Rashi, Shemot 12:17` · `Idea del Rebe, Likutei Sijot, tomo 1, Noaj`.

Mirá `trad/ens/001-base.txt`: ése es el tono. Español rioplatense, de vos, frases cortas, concreto. Una sola idea por enseñanza. Si hay historia, contala. Una palabra hebrea se explica o no se usa.

## Reglas que no se rompen
1. **Leé la fuente antes de escribir**, siempre, en la base (conector de Supabase, proyecto duqpkochtwukcktfbadv, sólo lectura): `select ref, original, traduccion->>'es' from segmentos where obra_id='…' and seccion_id='…' order by orden`. Nunca de memoria. No agregues datos ni palabras que la fuente no dice.
2. **Nada de texto copiado.** La idea contada con tus palabras; una cita corta entre «» como mucho.
3. **Del Rebe**: sólo lo que está en la sijá o el maamar que leíste, con la fuente exacta. Si no podés ver la fuente, no se la atribuyas. Decí «el Rebe explica», nunca inventes una cita textual.
4. **Halajá**: el principio y el porqué, no un psak. Si hay opiniones distintas o es delicado, elegí otra.
5. No uses temas que un principiante leería mal sin contexto: castigos, no judíos, relaciones íntimas, enfermedades como castigo. Nada de asustar ni de retar.
6. «Hashem», nunca el Nombre. No nombres sitios ni editoriales. Sin rayas largas (—). No repitas títulos ni ideas que ya estén en otros archivos de `trad/ens/`.

## Cómo se trabaja
Tomalo con `trad/tomado/ens-N.txt` (commit y push antes de empezar; si ya está y tiene menos de 90 minutos, frená). Con agentes: 4 a la vez como máximo, cada uno con fuentes distintas y su propio borrador; vos juntás. Cada 50: `node tools/ens-armar.mjs` con 0 errores, `git checkout -- data 2>/dev/null; git clean -fdq data/ens`, releé 5 al azar contra la fuente, commit «Enseñanzas N: van X» y push (`git pull --rebase` si choca). Al terminar borrá tu archivo de tomado y poné «Enseñanzas N terminado». **Mejor 180 buenas que 250 flojas.**

## Trabajos (unas 250 cada uno)
- **1.** #talmud: Berajot y Shabat
- **2.** #talmud: de Eruvín a Jaguigá
- **3.** #talmud: de Yevamot a Kidushín
- **4.** #talmud: Bava Kama, Bava Metziá, Bava Batra, Sanhedrín, Makot, Avodá Zará, Menajot, Julín y Arajín
- **5.** #halaja: Shulján Aruj Oraj Jaim y Kitzur (rezar, brajot, Shabat, fiestas)
- **6.** #halaja: Ioré Deá, Joshen Mishpat y Kitzur (padres, tzedaká, honestidad, palabras, trabajo, enfermos, duelo)
- **7.** #parasha: Bereshit y Shemot, unas 10 por parashá, con Rashi y el Midrash. Antes, reescribí las 41 de `002-parasha.txt` en 80 palabras como máximo, sin cambiar la fuente y con un «para hoy» propio de cada una (en este caso sí tocás ese archivo)
- **8.** #parasha: Vaikrá, Bamidbar y Devarim, unas 8 por parashá
- **9.** #rebe: `likutei-sijot` en la base (34 sijot del tomo 1), unas 6 por sijá. Donde dice «texto ilegible», no completes
- **10.** #rebe: otras sijot y maamarim que puedas leer enteros en la web. Fuente exacta (tomo y sijá, o nombre y año del maamar). Si no podés abrir la fuente, no la escribas
- **11.** #tania: Tania, Kéter Shem Tov, Tzavaat HaRivash, Kedushat Leví, Meor Einaim y Likutei Torá
- **12.** #avot (Pirkei Avot, varias por mishná) y #midrash (Bereshit a Devarim Rabá, Kohelet y Rut Rabá)
- **13.** #tehilim: Tehilim, Mishlei, Kohelet, y frases de los Neviim
- **14.** #musar: Mesilat Iesharim, Orjot Tzadikim, Jovot HaLevavot, Shaarei Teshuvá y Séfer Jasidim
