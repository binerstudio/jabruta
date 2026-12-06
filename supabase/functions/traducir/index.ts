// Jabruta · Traducción y explicación automáticas con la API de Anthropic (solo admin).
// La clave va como secreto de Supabase: ANTHROPIC_API_KEY. Nunca en la página.
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const MODELOS = ["claude-sonnet-5-5", "claude-opus-5-5", "claude-haiku-5-5"];

const SISTEMA = `Sos un traductor experto de textos de Torá: Guemará, halajá, comentaristas (Rashi, Tosafot, Shaj, Taz…), jasidut y Tanaj.
Recibís un fragmento en hebreo o arameo y devolvés SOLO un objeto JSON, sin texto antes ni después, con esta forma:
{"tr":{"es":"...","en":"..."},"ex":{"es":"...","en":"...","he":"..."}}
- "tr": traducción fiel y clara. Abrí las abreviaturas (ע"ש, מ"מ, כו'…) y los nombres de los sabios y libros en la traducción. Podés agregar entre corchetes [ ] palabras mínimas para que se entienda.
- "ex": explicación breve para quien estudia: qué se pregunta o se dice, cuál es el razonamiento y, si aplica, la conclusión. 2 a 5 oraciones. En hebreo, "he" va en hebreo claro y simple.
- Español neutro, terminología judía en transliteración sefaradí-israelí (Shabat, Guemará, halajá, Rabí).
- No inventes fuentes. Si algo no está claro, decilo en la explicación.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const clave = Deno.env.get("ANTHROPIC_API_KEY");
    if (!clave) return json({ error: "falta_clave" }, 503);
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") || "" } },
    });
    const { data: admin } = await sb.rpc("es_admin");
    if (!admin) return json({ error: "sin_permiso" }, 403);

    const { ref, modelo, rehacer } = await req.json();
    const { data: g, error } = await sb.from("segmentos").select("id, obra_id, ref, original, nikud, traduccion, explicacion").eq("ref", ref).maybeSingle();
    if (error || !g) return json({ error: "no_existe" }, 404);
    const { data: o } = await sb.from("obras").select("titulo, autor").eq("id", g.obra_id).maybeSingle();

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": clave, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: MODELOS.includes(modelo) ? modelo : MODELOS[0],
        max_tokens: 8000,
        system: SISTEMA,
        messages: [{ role: "user", content: `Obra: ${o?.titulo?.he || ""} (${o?.titulo?.es || g.obra_id})\nReferencia: ${g.ref}\n\nTexto:\n${g.original || g.nikud}` }],
      }),
    });
    const d = await r.json();
    if (!r.ok) return json({ error: "api", detalle: d?.error?.message || r.status }, 502);
    const txt = (d.content || []).map((c: { text?: string }) => c.text || "").join("");
    const m = txt.match(/\{[\s\S]*\}/);
    if (!m) return json({ error: "respuesta_rara" }, 502);
    const nuevo = JSON.parse(m[0]);
    const quedar = (viejo: Record<string, string> | null, n: Record<string, string>) => {
      const out: Record<string, string> = { ...(n || {}) };
      if (!rehacer) for (const [k, v] of Object.entries(viejo || {})) if (v) out[k] = v;
      return out;
    };
    const fila = { traduccion: quedar(g.traduccion, nuevo.tr), explicacion: quedar(g.explicacion, nuevo.ex) };
    const u = await sb.from("segmentos").update(fila).eq("id", g.id);
    if (u.error) return json({ error: u.error.message }, 500);
    return json({ ok: true, uso: d.usage || null });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
