// Herramientas de traducción de Jabruta: cosas compartidas.
// La clave publicable es la misma que usa la app (sólo lectura); no da permisos para escribir.
export const URL_SB = "https://duqpkochtwukcktfbadv.supabase.co";
export const CLAVE_PUBLICA = "sb_publishable_zbBbEDx3RUFBwWFHXMRf6w_hB-mG0KI";
export async function rest(ruta) {
  for (let intento = 1; ; intento++) {
    try {
      const r = await fetch(URL_SB + "/rest/v1/" + ruta, { headers: { apikey: CLAVE_PUBLICA, Authorization: "Bearer " + CLAVE_PUBLICA } });
      if (!r.ok) throw new Error(r.status + " " + (await r.text()).slice(0, 200));
      return await r.json();
    } catch (e) {
      if (intento >= 4) throw e;
      await new Promise((ok) => setTimeout(ok, 1500 * intento));
    }
  }
}
export const HEB = /[א-ת]/g;
export const sinNikud = (s) => String(s || "").replace(/[֑-ׇ]/g, "");
