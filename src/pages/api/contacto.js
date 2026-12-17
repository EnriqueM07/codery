import { Resend } from "resend";
import { RESEND_API_KEY } from "astro:env/server";
import { projectTypes } from "../../projectTypes";

export const prerender = false;

// El formulario anterior de Codery en Pages conserva su propio secreto de Resend.
// Retirar este respaldo al configurar RESEND_API_KEY en Workers.
async function sendViaPages({ nombre, email, tipo, mensaje }) {
  const escapeHtml = value => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const result = await fetch("https://e378df28.codery.pages.dev/api/contacto", {
    method: "POST",
    redirect: "manual",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre: escapeHtml(nombre.trim() || "Sin indicar"),
      email: escapeHtml(email),
      tipo: projectTypes[tipo] || "Necesita asesoría",
      mensaje: escapeHtml(mensaje.trim()).replace(/\r?\n/g, "<br>"),
    }),
    signal: AbortSignal.timeout(15000),
  });
  return result.ok && (await result.json()).success === true;
}

export async function POST({ request }) {
  const format = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  const native = format === "application/x-www-form-urlencoded";
  function respond(status) {
    const success = status === 200;
    if (native) {
      return new Response(null, {
        status: 303,
        headers: { Location: success ? "/#recibido" : "/#sin-envio" },
      });
    }
    return Response.json({ success }, { status });
  }

  if (!native && format !== "application/json") return respond(415);
  if (Number(request.headers.get("content-length")) > 32768) return respond(413);

  let data;
  try {
    data = native ? Object.fromEntries(await request.formData()) : await request.json();
  } catch {
    return respond(400);
  }
  if (!data || typeof data !== "object") return respond(400);
  const { nombre = "", email, tipo = "", mensaje } = data;
  if (
    ![nombre, email, tipo, mensaje].every(value => typeof value === "string") ||
    nombre.length > 90 || email.length > 254 || mensaje.length > 2000 ||
    !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email) ||
    !mensaje.trim() || (tipo && !Object.hasOwn(projectTypes, tipo))
  ) return respond(400);

  try {
    if (!RESEND_API_KEY) {
      const host = new URL(request.url).hostname;
      if (!import.meta.env.PROD || !["codery.mx", "www.codery.mx", "codery-web.enriq-mart98.workers.dev"].includes(host)) {
        return respond(503);
      }
      const sent = await sendViaPages({ nombre, email, tipo, mensaje });
      return respond(sent ? 200 : 502);
    }
    const resend = new Resend(RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: "Codery.mx <no-reply@codery.mx>",
      to: ["info@codery.mx"],
      replyTo: email,
      subject: "Nueva solicitud de cotización",
      text: [
        `Nombre: ${nombre.trim() || "Sin indicar"}`,
        `Correo: ${email}`,
        `Proyecto: ${projectTypes[tipo] || "Necesita asesoría"}`,
        "",
        mensaje.trim(),
      ].join("\n"),
    });
    return respond(error ? 502 : 200);
  } catch {
    return respond(502);
  }
}
