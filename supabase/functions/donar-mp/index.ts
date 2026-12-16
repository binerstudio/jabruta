// Jabruta · donación con Mercado Pago (Checkout Pro). El access token vive sólo en la bóveda de la base.
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });
// Vuelve al mismo sitio desde el que se donó (jabruta.com o la dirección vieja)
const SITIOS = ["https://jabruta.com", "https://www.jabruta.com", "https://jabruta.pages.dev"];

Deno.serve(async (req) => {
  const org = req.headers.get("origin") || "";
  const SITIO = (SITIOS.includes(org) ? org : "https://jabruta.com") + "/";
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const { monto } = await req.json();
    const valor = Math.round(Number(monto) * 100) / 100;
    if (!isFinite(valor) || valor < 1000 || valor > 5000000) return json({ error: "monto" }, 400);
    const srv = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: llave } = await srv.rpc("clave_mp");
    if (!llave) return json({ error: "falta_clave" }, 503);
    const r = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: { Authorization: "Bearer " + String(llave), "Content-Type": "application/json", "X-Idempotency-Key": crypto.randomUUID() },
      body: JSON.stringify({
        items: [{ id: "donacion", title: "Donación a Jabruta", description: "Para sostener Jabruta, estudio de Torá gratis", quantity: 1, unit_price: valor, currency_id: "ARS", category_id: "donations" }],
        back_urls: { success: SITIO + "#/donar?mp=ok", failure: SITIO + "#/donar?mp=error", pending: SITIO + "#/donar?mp=pendiente" },
        auto_return: "approved",
        statement_descriptor: "JABRUTA",
        external_reference: "jabruta-" + Date.now(),
      }),
    });
    const d = await r.json();
    if (!r.ok || !d.init_point) return json({ error: "mp", detalle: d?.message || r.status }, 502);
    return json({ ok: true, url: d.init_point });
  } catch (e) {
    return json({ error: "error", detalle: String(e) }, 500);
  }
});
