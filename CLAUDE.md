# jjdelatorre.co — instrucciones para Claude Code

Web personal de JJ de la Torre (Astro 5 estático, bilingüe ES/EN). **Lee primero `README.md`**
(puesta en marcha, estructura, reglas, trampas) y, antes de tocar copy o diseño, `.impeccable.md`
(dirección de diseño) y `marca-personal-jj-designed.md` (voz y reglas de contenido).

## Cómo trabajar aquí
- Instalar: `npm ci`. Desarrollar: `npm run dev`. **Auditar siempre contra `npm run preview` (:4321), nunca contra `dev`.**
- Antes de dar algo por hecho: `npm run build` → `npm run preview` (en segundo plano) → `node scripts/verify.mjs`
  y `node scripts/responsive.mjs`. Deben quedar en verde. `verify` borra `.shots/` al arrancar.
- `npm run build:jjbrand` deja `dist/` compilado para el STAGING (base `/pre/jjbrand`): después, **rebuild de raíz
  (`npm run build`) antes de verificar**. Cada build solo funciona en la carpeta para la que se compiló.
- Los scripts de QA necesitan Google Chrome: `CHROME_PATH=/ruta/a/chrome` si no está en una ruta estándar.

## Reglas que no se negocian (las vigila `verify.mjs`)
- **Virtus Partners: ni una mención** en la web (petición expresa de JJ).
- **«+100 charlas»** (no 200). Cifras y datos biográficos solo en `src/data/jj.json`; textos en `src/i18n/designed.ts`.
- Léxico de marca prohibido, una mención estructural de Raven por página, sin mayúsculas forzadas, cero enlaces rotos.
- Premios: solo los 6 curados por el equipo de JJ. Testimonios y citas: literales, en su idioma.
- El **press kit está oculto** (`src/pages/_prensa.astro`): no publicarlo ni enlazarlo hasta que lo pida el equipo.
- La versión EN no puede llevar copy de marca en español (comprobación incluida).

## Cosas generadas: no editar a mano
- `src/content/archivo/*.md` → los escribe `node scripts/importar-archivo.mjs` (también `public/.htaccess`, bloque de
  301, y `deploy/redirecciones-nginx.conf`). Para corregir una pieza: `scripts/datos/ajustes.json` o
  `scripts/datos/prensa-manual.json` y volver a ejecutar el importador.
- `dist/`, `.astro/`, `.shots/`.

## Secretos
No hay ninguno en el repo. Las credenciales de FTP/hosting las pone quien despliega, nunca en ficheros ni en el chat.
