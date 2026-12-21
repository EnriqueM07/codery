# Codery.mx

Sitio estático en Astro 7 con Tailwind CSS 4 y Lucide, publicado en Cloudflare Pages. La función `functions/api/contacto.js` atiende `POST /api/contacto` y envía solicitudes de cotización mediante Resend.

## Desarrollo local

Usa Node.js 24.22.2 o una versión compatible con `engines` en `package.json`.

```sh
npm ci
npm run dev
```

El servidor de Astro permite revisar la interfaz. Para ejecutar también la API, usa Wrangler desde la raíz del proyecto como se indica abajo.

## Compilación y verificación

```sh
node --test test/contacto.test.mjs
npm run build
npx wrangler pages dev dist
```

Las pruebas de Node simulan Resend. Con Wrangler, un POST JSON con `{}` a `/api/contacto` debe devolver 400 sin enviar correo. Para un envío real a `info@codery.mx`, define `RESEND_API_KEY` en `.dev.vars` en la raíz antes de iniciar Wrangler.

## Publicación en Cloudflare Pages

Cloudflare Pages publica la rama `master` en el proyecto `codery` para `codery.mx`. Astro genera `dist/` y Pages detecta automáticamente `functions/` en la raíz del repositorio, al mismo nivel que `src/`. Mantén `RESEND_API_KEY` como secreto de producción en Pages. El comando `npm run deploy` corresponde al Worker independiente `codery-web`.

## Mantenimiento

El override de `css-what` se limita a SVGO 4 para incluir las correcciones de la versión 8.1.0. Revisa si se puede retirar cuando SVGO actualice su dependencia.
