// Jabruta · Traducción y explicación automáticas con la API de Anthropic (solo admin).
// La clave va como secreto de Supabase (ANTHROPIC_API_KEY) o en la bóveda cifrada de la base. Nunca en la página.
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const MODELOS = ["claude-sonnet-5-5", "claude-opus-5-5", "claude-haiku-5-5"];
const IDIOMAS: Record<string, string> = { es: "español neutro", en: "inglés", he: "hebreo moderno claro y simple" };

type Opc = {
  tr?: string[]; ex?: string[]; frases?: boolean; estilo?: string; largo?: string; nivel?: string;
  translit?: string; abrev?: boolean; extra?: string;
};

function sistema(o: Opc) {
  const tr = (o.tr || []).filter((l) => IDIOMAS[l]), ex = (o.ex || []).filter((l) => IDIOMAS[l]);
  const forma: string[] = [];
  if (tr.length) forma.push(`"tr":{${tr.map((l) => `"${l}":"..."`).join(",")}}`);
  if (ex.length) forma.push(`"ex":{${ex.map((l) => `"${l}":"..."`).join(",")}}`);
  if (o.frases) forma.push(`"fr":[{"he":"...","tr":{${tr.map((l) => `"${l}":"..."`).join(",")}}}]`);
  const reglas = [
    `Sos un traductor y maestro experto de textos de Torá: Guemará, halajá, comentaristas (Rashi, Tosafot, Shaj, Taz…), jasidut y Tanaj.`,
    `Recibís un fragmento en hebreo, arameo o ídish y devolvés SOLO un objeto JSON, sin texto antes ni después, con esta forma:`,
    `{${forma.join(",")}}`,
  ];
  if (tr.length) {
    reglas.push(`- "tr": traducción en ${tr.map((l) => IDIOMAS[l]).join(", ")}. ` + ({
      literal: "Literal, palabra por palabra, siguiendo el orden del original lo más posible.",
      libre: "Libre y fluida, fácil de leer, pero sin cambiar el sentido.",
    }[o.estilo || ""] || "Fiel y clara. Podés agregar entre corchetes [ ] palabras mínimas para que se entienda."));
    if (tr.includes("he")) reglas.push(`- La traducción al hebreo es para textos en arameo o ídish; si el original ya está en hebreo, en "tr.he" poné el texto en hebreo simple y moderno.`);
    if (o.abrev !== false) reglas.push(`- Abrí las abreviaturas (ע"ש, מ"מ, כו'…) y los nombres de los sabios y libros en la traducción.`);
  }
  if (ex.length) reglas.push(`- "ex": explicación en ${ex.map((l) => IDIOMAS[l]).join(", ")}: qué se pregunta o se dice, cuál es el razonamiento y, si aplica, la conclusión. ` + ({
    corta: "1 o 2 oraciones.",
    larga: "Detallada, paso a paso, explicando cada argumento y los términos difíciles (puede ser varios párrafos).",
  }[o.largo || ""] || "2 a 5 oraciones."));
  if (o.frases) reglas.push(`- "fr": cortá el original en frases cortas con sentido completo. "he" es el pedazo exacto del original (sin cambiar ni una letra); juntando todos los "he" en orden tiene que salir el texto completo.${tr.length ? ' Cada frase lleva su "tr" en los mismos idiomas.' : ""}`);
  reglas.push(`- Lector: ${({ principiante: "principiante; explicá los conceptos básicos y no des nada por sabido", avanzado: "estudiante avanzado de ieshivá; andá directo, sin explicar lo básico" }[o.nivel || ""] || "nivel intermedio")}.`);
  reglas.push(o.translit === "ashkenazi"
    ? `- Terminología judía en transliteración ashkenazí (Shabbos, Gemore, halocho, Reb).`
    : `- Terminología judía en transliteración sefaradí-israelí (Shabat, Guemará, halajá, Rabí).`);
  reglas.push(`- No inventes fuentes. Si algo no está claro, decilo en la explicación.`);
  if (o.extra) reglas.push(`- Indicaciones del editor: ${String(o.extra).slice(0, 1000)}`);
  return reglas.join("\n");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    // La clave puede estar como secreto de la función o en la bóveda cifrada de la base (sólo la lee el servidor)
    let clave = Deno.env.get("ANTHROPIC_API_KEY");
    if (!clave) {
      const srv = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
      const { data } = await srv.rpc("clave_anthropic");
      if (data) clave = String(data);
    }
    if (!clave) return json({ error: "falta_clave" }, 503);
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
    });
    const { data: admin } = await sb.rpc("es_admin");
    if (!admin) return json({ error: "sin_permiso" }, 403);

    const { ref, modelo, rehacer, prueba, opciones } = await req.json();
    const o: Opc = opciones || { tr: ["es", "en"], ex: ["es", "en", "he"] };
    if (!(o.tr || []).length && !(o.ex || []).length && !o.frases) return json({ error: "nada_que_hacer" }, 400);
    const { data: g, error } = await sb.from("segmentos").select("id, obra_id, ref, original, nikud, traduccion, explicacion, frases").eq("ref", ref).maybeSingle();
    if (error || !g) return json({ error: "no_existe" }, 404);
    const { data: ob } = await sb.from("obras").select("titulo, autor").eq("id", g.obra_id).maybeSingle();

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": clave, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: MODELOS.includes(modelo) ? modelo : MODELOS[0],
        max_tokens: 12000,
        system: sistema(o),
        messages: [{ role: "user", content: `Obra: ${ob?.titulo?.he || ""} (${ob?.titulo?.es || g.obra_id})\nReferencia: ${g.ref}\n\nTexto:\n${g.original || g.nikud}` }],
      }),
    });
    const d = await r.json();
    if (!r.ok) return json({ error: "api", detalle: d?.error?.message || r.status }, 502);
    const txt = (d.content || []).map((c: { text?: string }) => c.text || "").join("");
    const m = txt.match(/\{[\s\S]*\}/);
    if (!m) return json({ error: "respuesta_rara" }, 502);
    const nuevo = JSON.parse(m[0]);
    if (prueba) return json({ ok: true, resultado: nuevo, uso: d.usage || null });

    // Mezcla: solo toca los idiomas pedidos; lo que ya había se respeta salvo «rehacer»
    const mezclar = (viejo: Record<string, string> | null, n: Record<string, string> | undefined, pedidos: string[] = []) => {
      const out: Record<string, string> = { ...(viejo || {}) };
      for (const l of pedidos) if (n && n[l] && (rehacer || !out[l])) out[l] = n[l];
      return out;
    };
    const fila: Record<string, unknown> = {};
    if ((o.tr || []).length) fila.traduccion = mezclar(g.traduccion, nuevo.tr, o.tr);
    if ((o.ex || []).length) fila.explicacion = mezclar(g.explicacion, nuevo.ex, o.ex);
    if (o.frases && Array.isArray(nuevo.fr) && nuevo.fr.length && (rehacer || !(g.frases || []).length)) {
      const limpio = (s: string) => String(s || "").replace(/[֑-ׇ\s]/g, "");
      // Solo se guardan si las frases reconstruyen el texto original
      if (limpio(nuevo.fr.map((f: { he: string }) => f.he).join("")) === limpio(g.original || "")) fila.frases = nuevo.fr;
    }
    if (!Object.keys(fila).length) return json({ ok: true, uso: d.usage || null });
    const u = await sb.from("segmentos").update(fila).eq("id", g.id);
    if (u.error) return json({ error: u.error.message }, 500);
    return json({ ok: true, uso: d.usage || null });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
