// Cabeceras de seguridad de Cloudflare Pages (_headers). Se arma al publicar, así las huellas de los
// scripts escritos dentro de index.html siempre coinciden aunque alguien los cambie.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export function cabeceras(out) {
  const html = readFileSync(join(out, "index.html"), "utf8");
  const huellas = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash("sha256").update(m[1].replace(/\r\n/g, "\n")).digest("base64")}'`);
  const SB = "duqpkochtwukcktfbadv.supabase.co";
  const csp = [
    "default-src 'self'",
    `script-src 'self' ${huellas.join(" ")} https://static.cloudflareinsights.com`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    `img-src 'self' data: blob: https://${SB}`,
    "media-src 'self' data: blob: https:",
    `connect-src 'self' data: blob: https://${SB} wss://${SB} https://www.hebcal.com https://www.sefaria.org https://nakdan-2-0.loadbalancer.dicta.org.il https://fonts.googleapis.com https://fonts.gstatic.com https://cloudflareinsights.com`,
    "frame-src 'self' blob:", "worker-src 'self'", "manifest-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'self'", "upgrade-insecure-requests",
  ].join("; ");
  // La página de PayPal va aparte: carga su propio código, pero sólo se puede mostrar dentro de Jabruta
  const pp = "object-src 'none'; base-uri 'none'; frame-ancestors 'self'";
  const con = (rutas, v) => rutas.map((r) => `${r}\n  Content-Security-Policy: ${v}\n`).join("\n");
  writeFileSync(join(out, "_headers"), `/*
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), usb=(), serial=(), bluetooth=(), midi=(), display-capture=(), geolocation=(self), microphone=(self)

${con(["/", "/index.html", "/libros/*"], csp)}
${con(["/pp", "/pp.html"], pp)}`);
  return csp;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(cabeceras(process.argv[2]));
