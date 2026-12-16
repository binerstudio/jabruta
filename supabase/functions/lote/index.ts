// TEMPORAL: traducción/explicación en lote de Hiljot Melijá (Ioré Deá 69–78). Se borra al terminar.
import { createClient } from "npm:@supabase/supabase-js@2";
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
const srv = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const MEJ = "shulchan-aruj-yore-dea";
const BASE = `Sos un maestro experto en halajá que enseña el Shulján Aruj Ioré Deá, Hiljot Melijá (la salazón de la carne para quitarle la sangre), con el Shaj (Siftei Cohen) y el Taz (Turei Zahav).
Escribís en español rioplatense neutro, claro y preciso. Terminología en transliteración sefaradí-israelí (Shabat, Guemará, halajá, kasher, melijá, Ramá, Shaj, Taz, Tur, Beit Iosef). Abrí las abreviaturas (ע"ש, מ"מ, כו', ס"ק…) y los nombres de sabios y libros.
Lector: nivel intermedio (sabe estudiar, pero hay que explicarle el razonamiento y los términos técnicos).
No inventes fuentes. Si algo no está claro, decilo.
Ojo con el verbo salar: el pasado es "saló/salaron/salada" (nunca "salió", que es de salir).
Devolvés SOLO un objeto JSON, sin texto antes ni después.`;
const TAREA: Record<string, string> = {
  mejaber: `Te doy un seif del Shulján Aruj (con la glosa del Ramá). Escribí una explicación BUENA y completa en "ex":
- Qué dice el Mejaber (Rabí Iosef Caro) y, por separado, qué agrega o en qué discrepa el Ramá, con el porqué de cada ley (la lógica de la sangre, el tiempo, la sal, etc.).
- Cómo se hace en la práctica hoy, paso a paso si corresponde.
- Si el Shaj o el Taz de este siman aclaran algo importante de este seif, mencionalo brevemente.
- 1 a 3 párrafos cortos, sin repetir la traducción.
Forma: {"ex":"..."}`,
  shaj: `Te doy un comentario del Shaj (Siftei Cohen) sobre este siman, y como contexto el texto del Shulján Aruj del mismo siman.
Escribí en "ex" una explicación clara: sobre qué palabras del Shulján Aruj comenta, qué pregunta o qué aclara, cuál es su razonamiento (y las fuentes que cita, explicadas), y cuál es la conclusión práctica si la hay. 3 a 8 oraciones (más si el comentario es largo y complejo). No repitas la traducción palabra por palabra.
Forma: {"ex":"..."}`,
  taz: `Te doy un comentario del Taz (Turei Zahav) sobre este siman, y como contexto el texto del Shulján Aruj del mismo siman.
Devolvé:
- "tr": traducción fiel y clara al español; podés agregar entre corchetes [ ] palabras mínimas para que se entienda. Abrí abreviaturas y nombres.
- "ex": explicación clara: sobre qué comenta, qué pregunta o qué aclara, cuál es su razonamiento (y las fuentes que cita), y la conclusión práctica si la hay. 3 a 8 oraciones (más si es largo y complejo).
Respondé EXACTAMENTE con este formato de texto (no JSON):
###TRADUCCION###
(la traducción)
###EXPLICACION###
(la explicación)`,
};
TAREA.taz_tr = "Te doy un comentario del Taz (Turei Zahav). Traducilo al español de forma fiel y clara; podés agregar entre corchetes [ ] palabras mínimas para que se entienda. Abrí abreviaturas y nombres. Devolvé SOLO la traducción, en texto común (sin JSON, sin títulos).";
TAREA.taz_ex = "Te doy un comentario del Taz (Turei Zahav) sobre este siman, y como contexto el texto del Shulján Aruj del mismo siman. Escribí SOLO una explicación clara en texto común (sin JSON, sin títulos): sobre qué comenta, qué pregunta o qué aclara, cuál es su razonamiento (y las fuentes que cita), y la conclusión práctica si la hay. 3 a 8 oraciones (más si es largo y complejo).";
async function texto(tarea: string, g: any, k: string) {
  const ctx = tarea === "taz_ex" ? await contexto(g.seccion_id) : "";
  const system: any[] = [{ type: "text", text: BASE.replace("Devolvés SOLO un objeto JSON, sin texto antes ni después.", "") + "\n\n" + TAREA[tarea] }];
  if (ctx) system.push({ type: "text", text: "CONTEXTO — Shulján Aruj, siman " + g.seccion_id + ":\n" + ctx, cache_control: { type: "ephemeral" } });
  let ultimo = "";
  for (let intento = 0; intento < 3; intento++) {
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST",
      headers: { "x-api-key": k, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: 14000, system, messages: [{ role: "user", content: `Comentario: ${g.ref}\n\nTexto:\n${g.original}` }] }) });
    if (r.status === 429 || r.status >= 500) { ultimo = String(r.status); await new Promise((ok) => setTimeout(ok, 5000 * (intento + 1))); continue; }
    const d = await r.json(); if (!r.ok) throw new Error(d?.error?.message || String(r.status));
    const t = (d.content || []).map((c: any) => c.text || "").join("").trim();
    if (d.stop_reason === "max_tokens" || t.length < 40) { ultimo = "corto/max " + d.stop_reason; continue; }
    return { t, uso: d.usage };
  }
  throw new Error("texto " + tarea + " " + ultimo);
}
const falta = (modo: string, g: any) =>
  modo === "taz" ? !(g.traduccion && g.traduccion.es) || !(g.explicacion && (g.explicacion.es || "").length > 80)
  : modo === "shaj" ? !(g.explicacion && (g.explicacion.es || "").length > 80)
  : !(g.explicacion && (g.explicacion.es || "").length > 250);
async function clave() { const { data } = await srv.rpc("clave_anthropic"); return String(data || ""); }
const ctxCache: Record<string, string> = {};
async function contexto(sec: string) {
  if (ctxCache[sec]) return ctxCache[sec];
  const { data } = await srv.from("segmentos").select("ref, original, traduccion").eq("obra_id", MEJ).eq("seccion_id", sec).order("orden");
  return (ctxCache[sec] = (data || []).map((g: any) => `[${g.ref}] ${g.original}\n(trad.) ${g.traduccion?.es || ""}`).join("\n\n"));
}
async function uno(modo: string, g: any, k: string) {
  if (modo === "taz") {
    const [a, b] = await Promise.all([texto("taz_tr", g, k), texto("taz_ex", g, k)]);
    const u = await srv.from("segmentos").update({ traduccion: { ...(g.traduccion || {}), es: a.t }, explicacion: { ...(g.explicacion || {}), es: b.t } }).eq("id", g.id);
    if (u.error) throw new Error(u.error.message);
    return { input_tokens: (a.uso.input_tokens || 0) + (b.uso.input_tokens || 0), output_tokens: (a.uso.output_tokens || 0) + (b.uso.output_tokens || 0), cache_read_input_tokens: b.uso.cache_read_input_tokens || 0, cache_creation_input_tokens: b.uso.cache_creation_input_tokens || 0 };
  }
  const ctx = modo === "mejaber" ? "" : await contexto(g.seccion_id);
  const user = modo === "mejaber"
    ? `Seif: ${g.ref}\n\nTexto:\n${g.original}\n\nTraducción existente:\n${g.traduccion?.es || ""}`
    : `Comentario: ${g.ref}\n\nTexto:\n${g.original}`;
  const system: any[] = [{ type: "text", text: BASE + "\n\n" + TAREA[modo] }];
  if (ctx) system.push({ type: "text", text: "CONTEXTO — Shulján Aruj, siman " + g.seccion_id + ":\n" + ctx, cache_control: { type: "ephemeral" } });
  let ultimo = "";
  for (let intento = 0; intento < 3; intento++) {
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST",
      headers: { "x-api-key": k, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: 6000, system, messages: [{ role: "user", content: user }] }) });
    if (r.status === 429 || r.status >= 500) { ultimo = r.status + " " + (await r.text()).slice(0, 200) + " retry-after=" + r.headers.get("retry-after"); await new Promise((ok) => setTimeout(ok, 4000 * (intento + 1))); continue; }
    const d = await r.json(); if (!r.ok) throw new Error(d?.error?.message || String(r.status));
    const txt = (d.content || []).map((c: any) => c.text || "").join(""); const m = modo === "taz" ? null : txt.match(/\{[\s\S]*\}/);
    let n: any = null;
    try { n = m ? JSON.parse(m[0]) : null; } catch (e) { n = null; }
    // Si contestó en texto común: para las explicaciones sirve tal cual; para el Taz se vuelve a pedir
    if (modo === "taz") {
      const t2 = txt.match(/###\s*TRADUCCI[OÓ]N\s*###([\s\S]*?)###\s*EXPLICACI[OÓ]N\s*###([\s\S]*)/i);
      n = t2 && t2[1].trim().length > 20 && t2[2].trim().length > 40 ? { tr: t2[1].trim(), ex: t2[2].trim() } : null;
    }
    if (!n && modo !== "taz" && txt.trim().length > 80) n = { ex: txt.trim() };
    if (!n) { ultimo = "formato stop=" + d.stop_reason + " len=" + txt.length + " :: " + txt.slice(0, 300).replace(/\n/g, " | ");
      system[0] = { type: "text", text: system[0].text + "\nIMPORTANTE: respondé únicamente con el objeto JSON pedido." }; continue; }
    const fila: any = {};
    if (n.ex) fila.explicacion = { ...(g.explicacion || {}), es: n.ex };
    if (modo === "taz" && n.tr) fila.traduccion = { ...(g.traduccion || {}), es: n.tr };
    const u = await srv.from("segmentos").update(fila).eq("id", g.id); if (u.error) throw new Error(u.error.message);
    return d.usage;
  }
  throw new Error("api_ocupada " + ultimo);
}
Deno.serve(async (req) => {
  try {
    const b = await req.json();
    const { data: llave } = await srv.rpc("clave_lote");
    if (!llave || b.llave !== String(llave)) return json({ error: "no" }, 403);
    const obra = { mejaber: MEJ, shaj: "shaj-yore-dea", taz: "taz-yore-dea" }[b.modo as string]; if (!obra) return json({ error: "modo" }, 400);
    const secs = Array.from({ length: 10 }, (_, i) => String(69 + i));
    const { data } = await srv.from("segmentos").select("id, ref, seccion_id, orden, original, traduccion, explicacion").eq("obra_id", obra).in("seccion_id", secs).order("seccion_id").order("orden");
    const pend = (data || []).filter((g: any) => falta(b.modo, g));
    const tanda = pend.slice(0, Math.min(10, b.limite || 6)); const k = await clave();
    const res = await Promise.allSettled(tanda.map((g: any) => uno(b.modo, g, k)));
    const uso = res.filter((x) => x.status === "fulfilled").map((x: any) => x.value || {});
    return json({ hechos: uso.length, errores: res.filter((x) => x.status === "rejected").map((x: any) => String(x.reason).slice(0, 120)), quedan: pend.length - uso.length,
      tokens_in: uso.reduce((a: number, u: any) => a + (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) * 0.1 + (u.cache_creation_input_tokens || 0) * 1.25, 0), tokens_out: uso.reduce((a: number, u: any) => a + (u.output_tokens || 0), 0) });
  } catch (e) { return json({ error: String(e) }, 500); }
});
