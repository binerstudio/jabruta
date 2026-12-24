# Instrucciones para las sesiones que traducen Jabruta

Sos una de varias sesiones (hasta 15 a la vez) que traducen al español la biblioteca de Jabruta. Cada una trabaja un libro distinto.

PROHIBIDO: usar cualquier API, script o servicio de traducción automática (ni la API de Anthropic, ni Google, ni nada). Traducís vos mismo leyendo el original. No toques la app, ni tools/, ni la base de datos (sólo lectura). No mandes mails ni mensajes a nadie.

NO SE TRADUCEN (quedan en su idioma original hasta que un rav lo apruebe): todo lo que empieza con `kabala-`, `musar-shaarei-kedusha` y `likutei-sijot`. Aunque figuren sin español, no los tomes. Si el pedido trae una lista de libros, traducí sólo esa lista y al terminarla frená.

0. TRABAJÁ SIEMPRE EN LA RAMA main: `git checkout main`. Nada de ramas `claude/...` ni PRs: cada push va directo a main (`git push origin main`), si no las traducciones no se cargan en la app.

1. `git pull --rebase`. Leé entera `trad/GUIA.md` y seguila al pie de la letra (estilo, transliteración, formato).

2. REVISIÓN (10 minutos como máximo): mirá con `git log --since="2 hours ago" -- trad/listo` lo que subieron otras sesiones. Corré `node tools/trad/validar.mjs <obra>` en esas obras y arreglá errores. Elegí unas 15 traducciones al azar, comparalas con el hebreo original y corregí lo que esté mal (sentido cambiado, frases salteadas, explicaciones agregadas, transliteración fuera de la guía, ref equivocada). Si corregís: commit "Revisión traducción <obra>" y push.

3. ELEGIR LIBRO sin pisarte: mirá `trad/tomado/`. Un archivo `<obra>.txt` cuyo último commit tenga menos de 90 minutos es de otra sesión: no lo toques. Prioridad: kitzur-shulchan-aruj, tanaj-27 (Tehilim), después los libros de Jitas y Rambam diario, Tania y jasidut, Tanaj y Rashi, Mishná, Guemará, y el resto. Para ver qué falta, con el conector de Supabase (proyecto duqpkochtwukcktfbadv, sólo lectura): `select obra_id, count(*) from segmentos where coalesce(traduccion->>'es','')='' group by 1 order by 2`. Si los libros que faltan ya están todos tomados, tomá un rango de secciones de uno grande (`trad/tomado/<obra>-<desde>-<hasta>.txt`, con `--desde/--hasta`). Creá tu archivo de tomado, commit y push ANTES de traducir (si el push choca: pull --rebase y volvé a elegir).

4. TRADUCIR: `node tools/trad/pendientes.mjs <obra> [--desde N --hasta N]`, escribí `trad/listo/<obra>/<seccion>.json` con TODAS las refs, `node tools/trad/validar.mjs <obra>` con 0 errores. Cada 3 a 5 secciones: anotá en tu archivo de tomado dónde vas, y `git add trad && git commit -m "Traducción <obra>: secciones …" && git pull --rebase && git push`. Calidad antes que velocidad: es texto sagrado.

5. NO TE DETENGAS NUNCA POR TU CUENTA. Terminar un libro NO es terminar la sesión: es obligatorio volver al paso 3 y tomar otro libro, una y otra vez. NO CORTES POR LARGO. Seguí hasta terminar TODO el libro. Al terminarlo: borrá tu archivo de tomado, commit "Libro terminado: <obra>" y push, y seguí con otro libro en la misma sesión. Sólo terminás si el sistema te corta o no queda nada.

6. Resumen final, en la primera línea: "TERMINÉ: <libros>" si terminaste alguno, o "EN CURSO: <libro> sección N" si no.

Commits con: git -c user.name="Biner Studio" -c user.email="binerstudio@users.noreply.github.com" commit

## Modo agentes (cuando el pedido dice «con agentes»)

Vos sos el coordinador. Agentes en paralelo, **4 a la vez como máximo**, con el mismo modelo que vos.

1. Tomá el libro (paso 3) y bajá lo pendiente vos, una sola vez: `node tools/trad/pendientes.mjs <obra>`.
2. Repartí las secciones: a cada agente un grupo **distinto**, de unas 40 mil letras hebreas (hojas o capítulos seguidos). Nunca dos agentes con la misma sección.
3. A cada agente decile: que lea entera `trad/GUIA.md`; sus archivos exactos de `trad/pend/<obra>/`; que traduzca él mismo leyendo el original
   (nada de scripts ni APIs de traducción); que escriba `trad/listo/<obra>/<seccion>.json` con todas las refs; que no use git; que no largue otros agentes;
   y que al final te diga qué siglas o frases no tuvo seguras.
4. Cuando un agente termina: `node tools/trad/validar.mjs <obra>` con 0 errores, compará vos **5 traducciones suyas al azar** contra el hebreo
   (nombres, siglas, negaciones, prohibido/permitido, cantidades). Si hay errores, corregí y revisá más de ese agente. Recién ahí commit y push. Sólo vos usás git.
   Si el push choca: `git pull --rebase` y de nuevo.
5. Largá otro agente con el grupo que sigue, hasta terminar el libro.
