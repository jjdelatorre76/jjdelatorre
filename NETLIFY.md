# Despliegue en Netlify

1. **Importar desde GitHub**: Netlify → *Add new site → Import an existing project → GitHub* → este repo.
   Netlify lee `netlify.toml`: build `node scripts/netlify-redirects.mjs && npm run build`, publica `dist/`, Node 22.
   No hay variables de entorno obligatorias.
2. **Qué hace el build**: regenera `public/_redirects` (las 301 de la web antigua de Squarespace) y compila Astro con base `/`.
   Para el staging antiguo de somosdiga.com (`/pre/jjbrand`) sigue existiendo `npm run build:jjbrand`; no se usa en Netlify.
3. **Pre-lanzamiento (estado actual)**: `netlify.toml` envía `X-Robots-Tag: noindex, nofollow`. La web no se indexa mientras
   `jjdelatorre.co` siga en Squarespace.
4. **Día del lanzamiento**
   - Borrar la línea `X-Robots-Tag` de `netlify.toml` y hacer push.
   - Netlify → *Domain management* → añadir `jjdelatorre.co` (y `www`) y apuntar el DNS según indique Netlify (HTTPS automático).
   - Enviar `https://jjdelatorre.co/sitemap.xml` a Search Console.
5. **Comprobar tras el primer deploy** (no se pudo hacer en el entorno donde se preparó):
   - `/libro/`: el botón de Amazon abre el producto (ASIN B0FS8NQNWP), no una búsqueda.
   - `/escenarios/#evento`: el formulario tiene correo; el primer envío real pide activar formsubmit.co desde contact@jjdelatorre.co.
   - Una 301 con ancla, p. ej. `curl -I https://TU-SITIO.netlify.app/news-1/2016/9/1/juan-jose-de-la-torre-dubai` → `Location: /noticias/#juan-jose-de-la-torre-dubai`.
6. **Formularios**: siguen usando formsubmit.co (no Netlify Forms). La newsletter aún no tiene proveedor (ver README, punto 8).
