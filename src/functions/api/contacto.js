
import { Resend } from "resend";
import { projectTypes } from "../../src/projectTypes";

const MAX_BODY_SIZE = 32768;

export async function onRequestPost(context) {
  const { request, env } = context;

  const format = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  const native =
    format === "application/x-www-form-urlencoded";

  function respond(status) {
    const success = status === 200;

    if (native) {
      return new Response(null, {
        status: 303,
        headers: {
          Location: success
            ? "/#recibido"
            : "/#sin-envio",
          "Cache-Control": "no-store",
        },
      });
    }

    return Response.json(
      { success },
      {
        status,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }

  // ==================================================
  // VALIDAR TIPO DE SOLICITUD
  // ==================================================

  if (!native && format !== "application/json") {
    return respond(415);
  }

  if (
    Number(request.headers.get("content-length")) >
    MAX_BODY_SIZE
  ) {
    return respond(413);
  }

  // ==================================================
  // OBTENER DATOS DEL FORMULARIO
  // ==================================================

  let data;

  try {
    const body = await request.text();

    if (
      new TextEncoder().encode(body).byteLength >
      MAX_BODY_SIZE
    ) {
      return respond(413);
    }

    data = native
      ? Object.fromEntries(new URLSearchParams(body))
      : JSON.parse(body);

  } catch {
    return respond(400);
  }

  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    return respond(400);
  }

  const {
    nombre = "",
    email,
    tipo = "",
    mensaje,
  } = data;

  // ==================================================
  // VALIDACIONES
  // ==================================================

  if (
    ![nombre, email, tipo, mensaje].every(
      value => typeof value === "string"
    ) ||
    nombre.length > 90 ||
    email.length > 254 ||
    mensaje.length > 2000 ||
    !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email) ||
    !mensaje.trim() ||
    (tipo && !Object.hasOwn(projectTypes, tipo))
  ) {
    return respond(400);
  }

  // ==================================================
  // VALIDAR CONFIGURACION DE RESEND
  // ==================================================

  const apiKey = env.RESEND_API_KEY;

  if (!apiKey) {
    console.error(
      "[Contacto] RESEND_API_KEY no configurada."
    );

    return respond(503);
  }

  // ==================================================
  // ENVIAR CORREO ELECTRONICO
  // ==================================================

  try {
    const resend = new Resend(apiKey);

    const { data: result, error } =
      await resend.emails.send({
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

    if (error) {
      console.error(
        "[Contacto] Error de Resend:",
        error.name
      );

      return respond(502);
    }

    console.info(
      "[Contacto] Correo enviado:",
      result?.id
    );

    return respond(200);

  } catch (error) {
    console.error(
      "[Contacto] Error inesperado:",
      error?.name
    );

    return respond(502);
  }
}

// ==================================================
// RESTRINGIR OTROS METODOS HTTP
// ==================================================

export function onRequest() {
  return Response.json(
    { success: false },
    {
      status: 405,
      headers: {
        Allow: "POST",
        "Cache-Control": "no-store",
      },
    }
  );
}
