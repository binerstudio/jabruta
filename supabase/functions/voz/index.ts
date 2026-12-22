// Jabruta · voz (ElevenLabs)
// - Solo genera audio de textos PUBLICADOS (o de borradores si quien pide es admin).
// - El texto se arma en el servidor desde la base de datos o desde los archivos públicos de la app
//   (Maasiot, Enseñanzas, Brajot): nadie puede mandar texto propio.
// - Cada audio se genera una vez y queda guardado en Storage (bucket "audio").
// Secretos: ELEVENLABS_API_KEY (obligatorio), ELEVENLABS_MODEL (opcional, por defecto eleven_v3),
//           ELEVENLABS_VOICE (opcional, voz por defecto).
import { createClient } from "jsr:@supabase/supabase-js@2";

const API = "https://api.elevenlabs.io/v1";
const KEY = Deno.env.get("ELEVENLABS_API_KEY") ?? "";
const MODELO = Deno.env.get("ELEVENLABS_MODEL") ?? "eleven_v3";
const VOZ_DEF = Deno.env.get("ELEVENLABS_VOICE") ?? "JBFqnCBsd6RMkjVDRZzb";
const SITIO = "https://jabruta.com";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const sinNikud = (s: string) => String(s || "").replace(/[֑-ׇ]/g, "");
const LANGS = ["he", "es", "en"];

let vocesCache: { t: number; lista: any[] } | null = null;
async function voces() {
  if (vocesCache && Date.now() - vocesCache.t < 10 * 60 * 1000) return vocesCache.lista;
  const r = await fetch(`${API}/voices`, { headers: { "xi-api-key": KEY } });
  if (!r.ok) throw new Error("voces " + r.status);
  const d = await r.json();
  const lista = (d.voices || []).map((v: any) => ({
    id: v.voice_id, nombre: v.name, genero: v.labels?.gender || "", acento: v.labels?.accent || "",
    descripcion: v.labels?.description || v.labels?.descriptive || "", muestra: v.preview_url || "",
  }));
  vocesCache = { t: Date.now(), lista };
  return lista;
}

async function esAdmin(req: Request) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token || token.split(".").length !== 3) return false;
  const { data } = await sb.auth.getUser(token);
  if (!data?.user) return false;
  const { data: p } = await sb.from("perfiles").select("rol").eq("id", data.user.id).maybeSingle();
  return p?.rol === "admin";
}

// Mismo armado de texto que el lector (bloquesSeif en app.js)
function textoDe(g: any, parte: string, lang: string, nikud: boolean) {
  const he = (x: string) => (nikud ? x : sinNikud(x));
  if (parte === "o") return nikud && g.nikud ? g.nikud : (g.original || sinNikud(g.nikud));
  if (parte === "t") return g.traduccion?.[lang] || "";
  if (parte === "e") return g.explicacion?.[lang] || "";
  const m = parte.match(/^f(\d+)([te]?)$/);
  if (!m) return "";
  const f = (g.frases || [])[+m[1]];
  if (!f) return "";
  if (!m[2]) return he(f.he || "");
  if (m[2] === "t") return f.tr?.[lang] || "";
  return f.ex?.[lang] || "";
}

// Textos de Maasiot, Enseñanzas y Brajot: se leen de los archivos públicos del sitio (igual que en extras.js)
const archivos: Record<string, { t: number; d: any }> = {};
async function archivo(nombre: string) {
  const c = archivos[nombre];
  if (c && Date.now() - c.t < 10 * 60 * 1000) return c.d;
  const r = await fetch(`${SITIO}/data/${nombre}.json`, { headers: { "cache-control": "no-cache" } });
  if (!r.ok) throw new Error("archivo " + r.status);
  const d = await r.json();
  archivos[nombre] = { t: Date.now(), d };
  return d;
}
const L3 = (o: any, l: string) => (o && (o[l] || o.es || o.en || o.he)) || "";
async function partesExtra(tipo: string, id: string, lang: string): Promise<{ txt: string; lang: string }[]> {
  if (tipo === "maasiot") {
    const d = await archivo("maasiot"), m = (d.maasiot || []).find((x: any) => x.id === id);
    if (!m) return [];
    return [{ txt: m.t + ".", lang: "es" }].concat((m.txt || []).map((p: string) => ({ txt: p, lang: "es" })));
  }
  if (tipo === "ensenanzas") {
    const d = await archivo("ensenanzas"), y = (d.items || []).find((x: any) => x.f === id);
    return y ? [{ txt: L3(y.t, lang), lang }] : [];
  }
  if (tipo === "brajot") {
    const d = await archivo("brajot"), b = (d.brajot || []).find((x: any) => x.id === id);
    if (!b) return [];
    if (b.tipo === "info") return [{ txt: L3(b.t, lang) + ". " + L3(b.cuando, lang), lang }];
    const txt = b.tipo === "texto";
    const he = txt ? b.he : [d.inicio + ",", b.tipo === "mitzva" ? d.mitzva : "", b.fin].filter(Boolean).join(" ");
    const tr = lang === "he" ? "" : txt ? (b.tr?.[lang] || b.tr?.es) : [d.tr_inicio?.[lang] || d.tr_inicio?.es, b.tipo === "mitzva" ? (d.tr_mitzva?.[lang] || d.tr_mitzva?.es) : "", b.tr?.[lang] || b.tr?.es].filter(Boolean).join(" ");
    return [{ txt: he, lang: "he" }, { txt: tr, lang }].filter((x) => x.txt);
  }
  return [];
}

async function sha(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 32);
}
function b64aBytes(b64: string) {
  const bin = atob(b64), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

// Genera (o devuelve el ya guardado) el audio de un texto
async function audioDe(texto: string, lang: string, vozId: string) {
  const hash = await sha(`${MODELO}|${vozId}|${texto}`);
  const bucket = sb.storage.from("audio");
  const url = bucket.getPublicUrl(`${hash}.mp3`).data.publicUrl;
  const prev = await bucket.download(`${hash}.json`);
  if (prev.data) {
    const al = JSON.parse(await prev.data.text());
    return json({ url, texto, inicios: al.inicios, guardado: true });
  }
  const cuerpo: any = { text: texto, model_id: MODELO };
  if (!/multilingual_v2/.test(MODELO)) cuerpo.language_code = lang;
  const r = await fetch(`${API}/text-to-speech/${vozId}/with-timestamps?output_format=mp3_44100_64`, {
    method: "POST",
    headers: { "xi-api-key": KEY, "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
  });
  if (!r.ok) {
    const det = (await r.text()).slice(0, 300);
    console.error("elevenlabs", r.status, det);
    return json({ error: "elevenlabs", status: r.status, detalle: det }, 502);
  }
  const d = await r.json();
  const al = d.alignment || d.normalized_alignment || {};
  const inicios = (al.character_start_times_seconds || []).map((x: number) => Math.round(x * 1000) / 1000);
  const mp3 = b64aBytes(d.audio_base64);
  const up1 = await bucket.upload(`${hash}.mp3`, mp3, { contentType: "audio/mpeg", upsert: true, cacheControl: "31536000" });
  if (up1.error) throw up1.error;
  await bucket.upload(`${hash}.json`, new Blob([JSON.stringify({ inicios, n: texto.length })], { type: "application/json" }), { contentType: "application/json", upsert: true });
  return json({ url, texto, inicios, guardado: false });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "metodo" }, 405);
  if (!KEY) return json({ error: "sin_clave" }, 503);
  let body: any;
  try { body = await req.json(); } catch { return json({ error: "json" }, 400); }

  try {
    if (body.accion === "voces") return json({ voces: await voces(), modelo: MODELO, defecto: VOZ_DEF });

    const lang = LANGS.includes(body.lang) ? body.lang : "es", nikud = body.nikud !== false;
    let vozId = String(body.voz || VOZ_DEF).slice(0, 40);
    if (!/^[A-Za-z0-9]{10,40}$/.test(vozId)) vozId = VOZ_DEF;
    if (vozId !== VOZ_DEF) {
      const ok = (await voces()).some((v: any) => v.id === vozId);
      if (!ok) vozId = VOZ_DEF;
    }

    // accion: "extra" (Maasiot, Enseñanzas, Brajot)
    if (body.accion === "extra") {
      const tipo = String(body.tipo || ""), id = String(body.id || "").slice(0, 80), i = Math.floor(Number(body.parte));
      if (!["maasiot", "ensenanzas", "brajot"].includes(tipo) || !(i >= 0)) return json({ error: "datos" }, 400);
      const partes = await partesExtra(tipo, id, lang);
      const p = partes[i];
      if (!p || !p.txt.trim()) return json({ error: "no_existe" }, 404);
      const texto = p.txt.trim();
      if (texto.length > 4500) return json({ error: "muy_largo" }, 413);
      return await audioDe(texto, p.lang, vozId);
    }

    // accion: "audio"
    const ref = String(body.ref || "").slice(0, 200), parte = String(body.parte || "").slice(0, 10);
    const { data: g } = await sb.from("segmentos").select("*").eq("ref", ref).maybeSingle();
    if (!g) return json({ error: "no_existe" }, 404);
    const [{ data: s }, { data: o }] = await Promise.all([
      sb.from("secciones").select("estado").eq("obra_id", g.obra_id).eq("id", g.seccion_id).maybeSingle(),
      sb.from("obras").select("estado").eq("id", g.obra_id).maybeSingle(),
    ]);
    const publicado = s?.estado === "publicado" && o?.estado === "publicado";
    if (!publicado && !(await esAdmin(req))) return json({ error: "no_publicado" }, 403);

    const texto = String(textoDe(g, parte, lang, nikud) || "").trim();
    if (!texto) return json({ error: "vacio" }, 404);
    if (texto.length > 4500) return json({ error: "muy_largo" }, 413);
    return await audioDe(texto, lang, vozId);
  } catch (e) {
    console.error(e);
    return json({ error: "interno", detalle: String((e as Error)?.message || e).slice(0, 200) }, 500);
  }
});
