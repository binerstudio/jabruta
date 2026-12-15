// Jabruta IA · compañero de estudio (sólo cuentas Premium). La clave de Anthropic nunca sale del servidor.
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const IDIOMA: Record<string, string> = { es: "español (rioplatense neutro)", en: "English", he: "עברית" };
const LIMITE_DIA = 80;
type Seg = { ref: string; original: string | null; nikud: string | null; traduccion: Record<string, string> | null; explicacion: Record<string, string> | null };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const srv = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const sb = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") || "" } } });
    const quien = (req.headers.get("Authorization") || "").trim().split(/\s+/).pop() || "";
    const { data: u } = await sb.auth.getUser(quien);
    if (!u?.user) return json({ error: "sin_sesion" }, 401);
    const { data: premium } = await sb.rpc("es_premium");
    if (!premium) return json({ error: "no_premium" }, 403);

    // Límite diario por persona, para que nadie gaste de más
    const hoy = new Date().toISOString().slice(0, 10);
    const { data: uso } = await srv.from("ia_uso").select("n").eq("usuario", u.user.id).eq("dia", hoy).maybeSingle();
    if ((uso?.n || 0) >= LIMITE_DIA) return json({ error: "limite" }, 429);

    let clave = Deno.env.get("ANTHROPIC_API_KEY");
    if (!clave) { const { data } = await srv.rpc("clave_anthropic"); if (data) clave = String(data); }
    if (!clave) return json({ error: "falta_clave" }, 503);

    const { modo, ref, obra, seccion, mensajes, lang } = await req.json();
    const L = IDIOMA[lang] ? lang : "es";

    // Contexto: un texto puntual o el capítulo entero
    let segs: Seg[] = [];
    let obraId = obra as string | undefined;
    if (ref) {
      const { data } = await sb.from("segmentos").select("ref, obra_id, seccion_id, original, nikud, traduccion, explicacion").eq("ref", ref).maybeSingle();
      if (data) { segs = [data as Seg]; obraId = data.obra_id; }
    } else if (obra && seccion) {
      const { data } = await sb.from("segmentos").select("ref, original, nikud, traduccion, explicacion").eq("obra_id", obra).eq("seccion_id", seccion).order("orden").limit(80);
      segs = (data || []) as Seg[];
    }
    if (!segs.length) return json({ error: "sin_texto" }, 404);
    const { data: ob } = await sb.from("obras").select("titulo, autor").eq("id", obraId).maybeSingle();
    let largo = 0;
    const contexto = segs.map((g) => {
      if (largo > 16000) return "";
      const t = [`[${g.ref}]`, g.original || g.nikud || "", g.traduccion?.[L] ? `(${L}) ${g.traduccion[L]}` : (g.traduccion?.es || g.traduccion?.en ? `(trad.) ${g.traduccion.es || g.traduccion.en}` : ""), g.explicacion?.[L] ? `Explicación: ${g.explicacion[L]}` : ""].filter(Boolean).join("\n");
      largo += t.length; return t;
    }).filter(Boolean).join("\n\n");
    const cab = `Obra: ${ob?.titulo?.he || ""} (${ob?.titulo?.es || obraId})${ob?.autor ? " · " + JSON.stringify(ob.autor) : ""}\n${seccion ? "Sección: " + seccion + "\n" : ""}\nTEXTO:\n${contexto}`;

    let system: string, msgs: { role: string; content: string }[], maxTok = 1500;
    if (modo === "repaso") {
      system = `Sos un maestro de Torá que arma un repaso para quien acaba de estudiar este texto. Escribí en ${IDIOMA[L]}.
Devolvé SOLO un JSON, sin nada antes ni después: {"preguntas":[{"p":"pregunta","op":["a","b","c","d"],"ok":0,"por":"explicación corta de por qué es la correcta, citando el texto"}]}
- Exactamente 5 preguntas de opción múltiple, de comprensión del contenido (qué se pregunta, qué se responde, la halajá, el razonamiento), no de memoria de números de página.
- 4 opciones cada una, una sola correcta ("ok" es su índice 0–3), las incorrectas creíbles. Variá la posición de la correcta.
- Basate SOLO en el texto dado; no inventes fuentes.`;
      msgs = [{ role: "user", content: cab }];
      maxTok = 2500;
    } else {
      system = `Sos "Jabruta IA", un compañero de estudio (jabruta) sabio, cálido y preciso, experto en Guemará, halajá, comentaristas, jasidut (en especial Jabad) y Tanaj.
Respondé siempre en ${IDIOMA[L]}, claro y al grano (normalmente 1 a 4 párrafos cortos), adaptándote al nivel de la pregunta.
- Basate en el texto de abajo y en fuentes conocidas; citá la fuente cuando la uses (ej.: Rashi ad loc., Shaj s"k 3).
- Si no sabés algo o hay opiniones, decilo con honestidad. Nunca inventes citas.
- Para preguntas de halajá práctica, explicá lo que dice el texto y aclarále que consulte a su rab para un caso concreto.
- Términos judíos en transliteración sefaradí-israelí (Shabat, Guemará, halajá) salvo que el alumno use otra.
- Si el alumno se va de tema, podés responder brevemente y volver al estudio.

${cab}`;
      msgs = (Array.isArray(mensajes) ? mensajes : []).slice(-12)
        .filter((m: { role: string; content: string }) => (m.role === "user" || m.role === "assistant") && m.content)
        .map((m: { role: string; content: string }) => ({ role: m.role, content: String(m.content).slice(0, 3000) }));
      if (!msgs.length || msgs[msgs.length - 1].role !== "user") return json({ error: "sin_pregunta" }, 400);
      while (msgs.length && msgs[0].role !== "user") msgs.shift();
    }

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": clave, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: maxTok, system, messages: msgs }),
    });
    const d = await r.json();
    if (!r.ok) return json({ error: "api", detalle: d?.error?.message || r.status }, 502);
    await srv.from("ia_uso").upsert({ usuario: u.user.id, dia: hoy, n: (uso?.n || 0) + 1 });
    const txt = (d.content || []).map((c: { text?: string }) => c.text || "").join("").trim();
    if (modo === "repaso") {
      const m = txt.match(/\{[\s\S]*\}/);
      if (!m) return json({ error: "respuesta_rara" }, 502);
      return json({ ok: true, preguntas: JSON.parse(m[0]).preguntas || [], quedan: LIMITE_DIA - (uso?.n || 0) - 1 });
    }
    return json({ ok: true, respuesta: txt, quedan: LIMITE_DIA - (uso?.n || 0) - 1 });
  } catch (e) {
    return json({ error: "error", detalle: String(e) }, 500);
  }
});
