# Codery.mx

Sitio en Astro 7 con Tailwind CSS 4, iconos de Lucide y renderizado en Cloudflare Workers. La ruta `POST /api/contacto` envía solicitudes de cotización mediante Resend.

## Desarrollo local

Usa Node.js 24.22.2 o una versión compatible con `engines` en `package.json`.

```sh
npm ci
npm run dev
```

Para probar el envío real, define `RESEND_API_KEY` en un archivo local `.dev.vars` en la raíz. Usa una clave de prueba y ten en cuenta que el formulario tiene un destinatario fijo. La página principal se puede consultar sin la clave.

## Compilación y verificación

```sh
npm run build
npm run preview
```

El adaptador genera la salida de Workers en `.cloudflare/output/v1/`. Después de compilar, ejecuta `npx cf deploy --prebuilt --dry-run` para validar el paquete localmente sin publicarlo.

## Publicación en Cloudflare Workers

El nombre del Worker es `codery-web` en `cloudflare.config.ts`. En la primera publicación, configura `RESEND_API_KEY` como secreto del Worker. Puedes pasar un archivo local `.secrets` con la línea `RESEND_API_KEY=...` a la CLI autenticada mediante `npm run deploy -- --secrets-file .secrets`. Para publicaciones posteriores con el secreto configurado, usa `npm run deploy`.

Si migras desde Pages, comprueba el sitio y el formulario en el nuevo Worker antes de cambiar la asociación del dominio `codery.mx`. En Workers Builds puedes usar `npm run build` para compilar y `npx cf deploy --prebuilt` para publicar.

## Mantenimiento

El override de `css-what` se limita a SVGO 4 para incluir las correcciones de la versión 8.1.0. Revisa si se puede retirar cuando SVGO actualice su dependencia.
