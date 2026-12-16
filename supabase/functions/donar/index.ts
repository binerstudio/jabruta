// Jabruta · donaciones: crea cobros (Mercado Pago / PayPal), los confirma con el proveedor y los anota.
// Las claves viven sólo en la bóveda de la base. Nada se cuenta si el proveedor no lo confirma.
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });
// Vuelve al mismo sitio desde el que se donó (jabruta.com o la dirección vieja)
const SITIOS = ["https://jabruta.com", "https://www.jabruta.com", "https://jabruta.pages.dev"];
const PP_ID = "BAAuuX7IaKBylvB41EtiV-79ua4DUepmUqzJeSxllyRNC68zQdgH379A-qmK2FVAh5wMRjiHSuxDXm_3ts";
const PP = "https://api-m.paypal.com";
const TIPOS = ["nishmat", "refua", "hatzlaja", "honor"];
const srv = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

const limpiarNombre = (s: unknown) => String(s || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 80);
function dedic(tipo: unknown, nombre: unknown) {
  const t = TIPOS.includes(String(tipo)) ? String(tipo) : null, n = limpiarNombre(nombre);
  return t && n ? { dedic_tipo: t, dedic_nombre: n } : { dedic_tipo: null, dedic_nombre: null };
}
// "tipo|nombre" para guardar la dedicación dentro del pago (PayPal custom_id, MP external_reference)
const empacar = (d: { dedic_tipo: string | null; dedic_nombre: string | null }) => (d.dedic_tipo ? d.dedic_tipo + "|" + d.dedic_nombre : "");
const desempacar = (s: string) => { const [t, ...r] = String(s || "").split("|"); return dedic(t, r.join("|")); };
async function anotar(fila: Record<string, unknown>) {
  const { error } = await srv.from("donaciones").upsert(fila, { onConflict: "ref_externa", ignoreDuplicates: true });
  return !error;
}

/* ---------- Mercado Pago ---------- */
async function mpLlave() { const { data } = await srv.rpc("clave_mp"); return data ? String(data) : ""; }
async function mp(ruta: string, op: RequestInit = {}) {
  const r = await fetch("https://api.mercadopago.com" + ruta, { ...op, headers: { Authorization: "Bearer " + (await mpLlave()), "Content-Type": "application/json", ...(op.headers || {}) } });
  return { ok: r.ok, d: await r.json().catch(() => ({})) };
}
async function mpConfirmarPago(id: string) {
  const { ok, d } = await mp("/v1/payments/" + encodeURIComponent(id));
  if (!ok || d.status !== "approved" || !String(d.external_reference || "").startsWith("jabruta")) return false;
  const de = dedic(d.metadata?.dedic_tipo, d.metadata?.dedic_nombre);
  return anotar({ proveedor: "mp", ref_externa: "mp:" + d.id, monto: d.transaction_amount, moneda: d.currency_id, mensual: !!d.metadata?.mensual, ...de });
}
async function mpConfirmarSuscripcion(id: string) {
  const { ok, d } = await mp("/preapproval/" + encodeURIComponent(id));
  if (!ok || !["authorized", "pending"].includes(d.status) || !String(d.external_reference || "").startsWith("jabruta")) return false;
  if (d.status !== "authorized") return false;
  const de = desempacar(String(d.external_reference).replace(/^jabruta\|?/, ""));
  return anotar({ proveedor: "mp", ref_externa: "mpsub:" + d.id, monto: d.auto_recurring?.transaction_amount, moneda: d.auto_recurring?.currency_id || "ARS", mensual: true, ...de });
}

/* ---------- PayPal ---------- */
async function ppToken() {
  const { data } = await srv.rpc("clave_paypal"); if (!data) return "";
  const r = await fetch(PP + "/v1/oauth2/token", { method: "POST", headers: { Authorization: "Basic " + btoa(PP_ID + ":" + String(data)), "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=client_credentials" });
  const d = await r.json().catch(() => ({})); return d.access_token || "";
}
async function pp(ruta: string, op: RequestInit = {}, tok?: string) {
  tok = tok || (await ppToken()); if (!tok) return { ok: false, d: { error: "falta_clave" } };
  const r = await fetch(PP + ruta, { ...op, headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json", ...(op.headers || {}) } });
  return { ok: r.ok, d: await r.json().catch(() => ({})) };
}
async function ppPlan(monto: number, moneda: string) {
  const { data: hay } = await srv.from("pp_planes").select("plan_id").eq("moneda", moneda).eq("monto", monto).maybeSingle();
  if (hay) return hay.plan_id;
  const tok = await ppToken(); if (!tok) return "";
  const { data: cfg } = await srv.from("donar_config").select("pp_producto").eq("id", 1).maybeSingle();
  let prod = cfg?.pp_producto;
  if (!prod) {
    const r = await pp("/v1/catalogs/products", { method: "POST", body: JSON.stringify({ name: "Donación mensual a Jabruta", type: "SERVICE", category: "EDUCATIONAL_AND_TEXTBOOKS" }) }, tok);
    if (!r.ok) return ""; prod = r.d.id; await srv.from("donar_config").update({ pp_producto: prod }).eq("id", 1);
  }
  const r = await pp("/v1/billing/plans", { method: "POST", body: JSON.stringify({
    product_id: prod, name: `Jabruta mensual ${monto} ${moneda}`, status: "ACTIVE",
    billing_cycles: [{ frequency: { interval_unit: "MONTH", interval_count: 1 }, tenure_type: "REGULAR", sequence: 1, total_cycles: 0, pricing_scheme: { fixed_price: { value: String(monto), currency_code: moneda } } }],
    payment_preferences: { auto_bill_outstanding: true, payment_failure_threshold: 2 },
  }) }, tok);
  if (!r.ok) return "";
  await srv.from("pp_planes").insert({ moneda, monto, plan_id: r.d.id });
  return r.d.id;
}
async function ppConfirmarOrden(id: string) {
  const { ok, d } = await pp("/v2/checkout/orders/" + encodeURIComponent(id));
  if (!ok || d.status !== "COMPLETED") return false;
  const u = d.purchase_units?.[0] || {}, cap = u.payments?.captures?.[0];
  if (!cap || cap.status !== "COMPLETED") return false;
  return anotar({ proveedor: "paypal", ref_externa: "pp:" + d.id, monto: cap.amount.value, moneda: cap.amount.currency_code, mensual: false, ...desempacar(u.custom_id) });
}
async function ppConfirmarSuscripcion(id: string) {
  const { ok, d } = await pp("/v1/billing/subscriptions/" + encodeURIComponent(id));
  if (!ok || !["ACTIVE", "APPROVED"].includes(d.status)) return false;
  const { data: plan } = await srv.from("pp_planes").select("monto, moneda").eq("plan_id", d.plan_id).maybeSingle();
  if (!plan) return false;
  return anotar({ proveedor: "paypal", ref_externa: "ppsub:" + d.id, monto: plan.monto, moneda: plan.moneda, mensual: true, ...desempacar(d.custom_id) });
}

Deno.serve(async (req) => {
  const org = req.headers.get("origin") || "";
  const SITIO = (SITIOS.includes(org) ? org : "https://jabruta.com") + "/";
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const url = new URL(req.url);
    // Aviso automático de Mercado Pago (webhook)
    if (url.searchParams.get("webhook") === "mp") {
      const b = await req.json().catch(() => ({}));
      const tipo = b.type || b.topic || url.searchParams.get("type") || url.searchParams.get("topic");
      const id = String(b.data?.id || url.searchParams.get("data.id") || url.searchParams.get("id") || "");
      if (id && tipo === "payment") await mpConfirmarPago(id);
      if (id && String(tipo).includes("preapproval")) await mpConfirmarSuscripcion(id);
      return json({ ok: true });
    }
    const b = await req.json();
    const de = dedic(b.dedic_tipo, b.dedic_nombre);
    switch (b.accion) {
      case "mp_crear": {
        const monto = Math.round(Number(b.monto));
        if (!(monto >= 1000 && monto <= 5000000)) return json({ error: "monto" }, 400);
        if (b.mensual) {
          const email = String(b.email || "").trim().slice(0, 120);
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "email" }, 400);
          const { ok, d } = await mp("/preapproval", { method: "POST", body: JSON.stringify({
            reason: "Donación mensual a Jabruta", payer_email: email, external_reference: ("jabruta|" + empacar(de)).slice(0, 250),
            back_url: SITIO + "?mp=ok&mensual=1", status: "pending",
            auto_recurring: { frequency: 1, frequency_type: "months", transaction_amount: monto, currency_id: "ARS" },
          }) });
          if (!ok || !d.init_point) return json({ error: "mp", detalle: d?.message }, 502);
          return json({ ok: true, url: d.init_point });
        }
        const { ok, d } = await mp("/checkout/preferences", { method: "POST", headers: { "X-Idempotency-Key": crypto.randomUUID() }, body: JSON.stringify({
          items: [{ id: "donacion", title: "Donación a Jabruta", quantity: 1, unit_price: monto, currency_id: "ARS", category_id: "donations" }],
          back_urls: { success: SITIO + "?mp=ok", failure: SITIO + "?mp=error", pending: SITIO + "?mp=pendiente" },
          auto_return: "approved", statement_descriptor: "JABRUTA", external_reference: "jabruta-" + Date.now(),
          metadata: { ...de, mensual: false },
          notification_url: Deno.env.get("SUPABASE_URL") + "/functions/v1/donar?webhook=mp",
        }) });
        if (!ok || !d.init_point) return json({ error: "mp", detalle: d?.message }, 502);
        return json({ ok: true, url: d.init_point });
      }
      case "mp_confirmar": {
        const hecho = b.preapproval_id ? await mpConfirmarSuscripcion(String(b.preapproval_id)) : await mpConfirmarPago(String(b.payment_id || ""));
        return json({ ok: hecho });
      }
      case "pp_plan": {
        const moneda = ["USD", "ILS"].includes(b.moneda) ? b.moneda : "USD", monto = Math.round(Number(b.monto) * 100) / 100;
        if (!(monto >= 1 && monto <= 100000)) return json({ error: "monto" }, 400);
        const plan = await ppPlan(monto, moneda);
        return plan ? json({ ok: true, plan, custom: empacar(de) }) : json({ error: "falta_clave" }, 503);
      }
      case "pp_confirmar": {
        const hecho = b.subscription_id ? await ppConfirmarSuscripcion(String(b.subscription_id)) : await ppConfirmarOrden(String(b.order_id || ""));
        return json({ ok: hecho });
      }
    }
    return json({ error: "accion" }, 400);
  } catch (e) {
    return json({ error: "error", detalle: String(e) }, 500);
  }
});
