import assert from "node:assert/strict";
import test from "node:test";
import { onRequest } from "../functions/api/contacto.js";

const url = "https://codery.mx/api/contacto";
const form = { email: "prueba@example.com", tipo: "mobile", mensaje: "Quiero una app" };

function post(data, native = false) {
  const request = new Request(url, {
    method: "POST",
    headers: { "Content-Type": native ? "application/x-www-form-urlencoded" : "application/json" },
    body: native ? new URLSearchParams(data) : JSON.stringify(data),
  });
  return onRequest({ request, env: { RESEND_API_KEY: "test" } });
}

test("la ruta admite POST y rechaza solicitudes incompletas sin enviar correo", async (t) => {
  const send = t.mock.method(globalThis, "fetch", () => Response.error());
  const get = await onRequest({ request: new Request(url), env: {} });
  assert.equal(get.status, 405);
  assert.equal(get.headers.get("Allow"), "POST");
  assert.equal((await post({})).status, 400);
  assert.equal((await post({ ...form, tipo: "desconocido" })).status, 400);
  assert.equal(send.mock.callCount(), 0);
});

test("una cotización de app móvil llega a Resend con el correo de respuesta", async (t) => {
  const send = t.mock.method(globalThis, "fetch", () => Response.json({ id: "simulado" }));
  const response = await post(form);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  assert.equal(send.mock.callCount(), 1);
  const [endpoint, options] = send.mock.calls[0].arguments;
  assert.equal(String(endpoint), "https://api.resend.com/emails");
  const payload = JSON.parse(options.body);
  assert.deepEqual(payload.to, ["info@codery.mx"]);
  assert.equal(payload.reply_to, form.email);
  assert.match(payload.text, /Apps móviles/);
  assert.match(payload.text, /Quiero una app/);
});

test("sin JavaScript el formulario redirige según el resultado", async (t) => {
  t.mock.method(globalThis, "fetch", () => Response.json({ id: "simulado" }));
  const response = await post(form, true);
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("Location"), "/#recibido");
  assert.equal((await post({}, true)).headers.get("Location"), "/#sin-envio");
});

test("un error de Resend no se muestra como éxito", async (t) => {
  t.mock.method(globalThis, "fetch", () => Response.json({ name: "error" }, { status: 403 }));
  const response = await post(form);
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { success: false });
});
