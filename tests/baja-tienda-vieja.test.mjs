// Baja de la tienda vieja (Max, 29/11/2026: «dá de baja la tienda vieja, para no tener gastos»).
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const m = await import("../src/worker-professional.mjs");
const req = (path, method = "GET") => new Request("https://amarangoelectro.com.ar" + path, { method });
test("las páginas mandan a la V16", () => {
  for (const p of ["/", "/index.html", "/tienda", "/calculadora", "/calculadora.html", "/revendedores.html", "/?p=123"]) {
    const r = m.bajaTiendaVieja(req(p)); assert.equal(r.status, 307, p); assert.equal(r.headers.get("location"), "https://app.amarangoelectro.com.ar/");
  }
});
test("Margarita, envíos y funciones quedan cerrados; las lecturas que usa la V16 siguen", () => {
  assert.equal(m.bajaTiendaVieja(req("/api/margarita", "POST")).status, 410);
  assert.equal(m.bajaTiendaVieja(req("/.netlify/functions/amara", "POST")).status, 410);
  assert.equal(m.bajaTiendaVieja(req("/.netlify/functions/proveedores-sync", "POST")).status, 410);
  assert.equal(m.bajaTiendaVieja(req("/api/estado")).status, 410);
  assert.equal(m.bajaTiendaVieja(req("/api/catalogo-cache")), null);
  assert.equal(m.bajaTiendaVieja(req("/api/imagen-tienda")), null);
  assert.equal(m.bajaTiendaVieja(req("/api/catalogo-cache", "POST")).status, 405);
  assert.equal(m.bajaTiendaVieja(req("/icon-192.png")), null, "los archivos siguen (enlaces compartidos)");
});
test("sin tareas programadas", async () => {
  assert.match(readFileSync("wrangler.jsonc", "utf8"), /"crons": \[\]/);
  await m.default.scheduled({ cron: "30 12 * * *" }, {}, { waitUntil() { throw Error("no debe programar nada"); } });
});
