# jjdelatorre.co — «Designed.»

Web personal de **JJ de la Torre** (Juan José de la Torre): keynote speaker, mentor, advisor y
autor de *Transformation. Designed.* — nivel Awwwards / Apple Design Award. Astro estático,
GSAP + Lenis, fondo que muta con el scroll, bilingüe ES/EN.

> **Este README es el documento maestro de contexto del proyecto.** Resume el estado real,
> las decisiones y las trampas. Se apoya en otros dos `.md` que conviene leer antes de tocar
> nada de fondo:
> - **`.impeccable.md`** — el brief de diseño vivo («el trazo del lápiz rojo»): dirección
>   estética, momentos firma, tipografía, color, disciplina técnica.
> - **`marca-personal-jj-designed.md`** — el documento de marca y **fuente de contenido**
>   (28 KB): voz, tesis «Designed.», reglas de contenido. Es la verdad sobre QUÉ se dice.

> ⚠️ **Aviso histórico:** hubo una versión anterior llamada **«BUILT»** (split-flap, recibos,
> léxico Raven fees/outcomes/Think-Build-Sell, fuentes Archivo/Besley, modo papel/plano) que se
> **descartó por completo** por decisión estratégica del documento de marca. Si encuentras
> referencias a «recibos», `receipts.json`, `content.ts`, `flap.ts` o «BUILT», son residuos —
> no es la web vigente. La vigente es **v5 «Designed.»**.

---

## Puesta en marcha (traspaso a otro equipo)

Este ZIP trae **todo el código fuente y los datos** para seguir trabajando. No lleva `node_modules/`,
`dist/` ni las capturas de QA: se regeneran en un minuto (ver abajo). **No es un repositorio git**:
lo primero, `git init` y un commit inicial.

### 1. Qué hay que tener instalado

| Qué | Versión | Para qué | Obligatorio |
|---|---|---|---|
| **Node.js** | 20.19+ o 22 (probado con 22.22) | Compilar y servir la web | Sí |
| **npm** | 10+ (viene con Node) | Instalar dependencias | Sí |
| **Google Chrome** | actual | Los scripts de QA (`verify`, `responsive`, `filmstrip`) y la generación de la bio en PDF | Para QA y assets |
| **zip** (comando) | cualquiera | `npm run build:jjbrand` empaqueta el staging con `zip` | Para desplegar |
| **Claude Code** | actual | Trabajar con el proyecto | Recomendado |
| pandoc | 3.x | Solo si se regenera el informe `.docx` de `auditoria/` | No |

- **Chrome en una ruta no estándar** (o en Windows/Linux sin las rutas habituales): `CHROME_PATH="/ruta/a/chrome"`
  antes de cada comando (`scripts/chrome.mjs` busca primero esa variable y luego rutas de macOS, Linux y Windows).
- **Windows**: usar WSL o Git Bash (el empaquetado usa `zip` y los scripts asumen shell tipo Unix).
- **Fuentes y librerías**: ninguna se descarga en ejecución. La tipografía (Hanken Grotesk) está en `public/fonts/`
  y las dependencias salen de `package-lock.json`. No hace falta cuenta de nada para compilar.

### 2. Arrancar

```bash
npm ci                    # instala exactamente lo del package-lock (usa 'npm install' si prefieres)
npm run dev               # desarrollo en http://localhost:4321 (hot reload; NO usar para auditar)
npm run build             # compila a dist/ (sitio estático, base '/')
npm run preview           # sirve dist/ en http://localhost:4321  ← contra esto se hace la QA
```

### 3. Comprobar que todo está bien (antes de entregar cualquier cambio)

```bash
npm run build
npm run preview &                  # déjalo en segundo plano
node scripts/verify.mjs            # 72 comprobaciones: coreografía, contenido, SEO/GEO, prensa, Google…
node scripts/responsive.mjs        # 11 páginas × 7 anchos: desbordes, textos tapados, áreas táctiles
```

Si el preview va en otro puerto: `BASE=http://localhost:PUERTO node scripts/verify.mjs`. Ambos deben terminar en verde. `verify` borra `.shots/` al empezar (capturas de apoyo en `.shots/`).
Si algo falla, el mensaje dice qué regla y dónde. Detalle de cada regla: sección «Reglas duras» más abajo.

> **`npm audit` marca avisos (uno crítico en Astro, varios altos en herramientas de compilación e imágenes).**
> El sitio publicado es HTML estático sin servidor ni datos de visitantes, y el único uso de la función afectada
> de Astro (`define:vars` en `Base.astro`) recibe constantes propias de `src/lib/google.ts`, así que no es explotable
> hoy. Aun así, **actualizar es tarea pendiente**: `npm update astro sharp puppeteer-core`, luego `npm run build`,
> `verify` y `responsive`. No usar `npm audit fix --force` a ciegas: puede saltar de versión mayor y romper Astro.

### 4. Qué datos y recursos necesita el proyecto (y dónde están)

| Qué | Dónde | Nota |
|---|---|---|
| Datos de JJ (cifras, charlas, premios, eventos, testimonios, ES+EN) | `src/data/jj.json` | Única fuente; cada elemento lleva su `en` |
| Todo el copy ES/EN | `src/i18n/designed.ts` | Claves duplicadas en un objeto: gana la última, sin error. Cuidado |
| Archivo de prensa e ideas (~190 `.md`) | `src/content/archivo/` | **Generado**: no editar a mano |
| Fuente de ese archivo (web antigua de Squarespace) | `web_old/`, `web_old_extra/` | Imprescindible para volver a ejecutar el importador. No se publica |
| Correcciones y prensa nueva | `scripts/datos/` (`ajustes.json`, `prensa-manual.json`, `prensa-img/`, `redirecciones-paginas.json`, `urls-squarespace.txt`) | Tras editar: `node scripts/importar-archivo.mjs` |
| Fotos y assets públicos | `public/` | Originales sin publicar en `assets-origen/` |
| Códigos de Google | `src/lib/google.ts` | GA4, Tag Manager, Search Console |
| Documento de marca y diseño | `marca-personal-jj-designed.md`, `.impeccable.md` | Leer antes de tocar copy o estética |
| Informes de auditoría | `auditoria/` | SEO+GEO (`.md` y `.docx`) y QA |
| Despliegue en nginx | `deploy/redirecciones-nginx.conf` | Para el vhost si el hosting es nginx |

Importador (idempotente, se puede lanzar cuantas veces haga falta): `node scripts/importar-archivo.mjs`.
Otros scripts de datos que **necesitan internet**: `scripts/comprobar-enlaces.mjs` (revisa enlaces externos)
y `scripts/descargar-archivo-extra.mjs` (descarga de la web antigua; solo si hay que repetir la migración).

### 5. Cuentas, accesos y servicios externos (no están en el ZIP)

Nada de esto lleva contraseñas en el repo; las pone quien despliega.

| Qué | Para qué | Estado / acción |
|---|---|---|
| **Hosting por FTP** | Staging en `https://somosdiga.com/pre/jjbrand/` (nginx); producción en `jjdelatorre.co` (hoy sigue en Squarespace) | Pedir credenciales a Diga—. Staging: `npm run build:jjbrand` → subir el contenido de `dist/` (o del zip) a `/pre/jjbrand/` **vaciando antes la carpeta** |
| **DNS de jjdelatorre.co** | Cambio de Squarespace al hosting nuevo el día del lanzamiento | Pendiente de decisión; antes, comprobar que el hosting aplica `.htaccess` (Apache) o pegar `deploy/redirecciones-nginx.conf` (nginx) |
| **formsubmit.co** | Los formularios (evento y newsletter) envían a `contact@jjdelatorre.co` | **Activar**: el primer envío real manda un correo de confirmación a ese buzón; hasta pulsar el enlace no llega nada. Probarlo antes de lanzar |
| **Google Analytics 4 / Tag Manager / Search Console** | Medición y SEO | Códigos ya puestos (`G-DNYCZNXFRS`, `GTM-P4BVFG5D`). Hace falta acceso a las cuentas de Google de JJ para ver datos y enviar el sitemap |
| **Newsletter** | Hoy solo envía un correo al buzón | Falta conectar un proveedor (Mailchimp, Brevo, Buttondown…) |

### 6. Despliegue

- **Netlify** (vía GitHub): ver `NETLIFY.md` y `netlify.toml`.

- **Staging**: `npm run build:jjbrand` (base `/pre/jjbrand`, `noindex`, sin Google). Genera `jjdelatorre-jjbrand.zip`.
  **Tras ello, `npm run build` de raíz antes de verificar** (el `dist/` queda compilado para staging).
- **Producción** (raíz del dominio): `npm run build` y subir el contenido de `dist/` (o `zip -r` de `dist/`).
  Cada build solo funciona en la carpeta para la que se compiló.
- La carpeta de staging se fija en un único sitio: `BASE_PATH` en el script `build:jjbrand` de `package.json`.

### 7. Trabajar con Claude Code

1. Abre esta carpeta con Claude Code (`claude` en la raíz). Lee `CLAUDE.md` automáticamente; este README es el contexto maestro.
2. `.claude/launch.json` define dos servidores (`jjweb` = dev, `jjweb-preview` = preview en :4321) para el panel de previsualización.
3. No hay servidores MCP ni plugins obligatorios. En la sesión original se usaron las skills de diseño `impeccable` y
   `polish` y la skill `seo-geo-audit`; son opcionales (la dirección de diseño ya está escrita en `.impeccable.md`).
4. Pide siempre que **verifique contra `preview`** y pase `verify` + `responsive` antes de dar un cambio por bueno.

### 8. Pendiente al traspasar (lo que el equipo debe decidir o completar)

- **Press kit** (`src/pages/_prensa.astro`): oculto hasta que Cami cierre el manual de marca y lleguen fotos, logos y bio.
- **Política de privacidad / aviso legal / cookies**: no existen; necesitan los datos legales del titular. El aviso de cookies aún no enlaza a ninguna.
- **Traducción EN**: hecha, pero **sin validar con JJ** (voz de marca).
- **Newsletter**: conectar proveedor. **formsubmit**: activar.
- **Hemeroteca**: unas 15 fichas pre-2020 son perfiles y directorios sueltos; valorar ocultarlas (`ajustes.json`).
- **`raven.inc`**: comprobar el certificado en un navegador (desde un equipo dio «autofirmado»).
- **Artículo «¡Creemos valor! Pero de verdad»**: citado por un lector, no localizado; con el enlace se añade a Ideas.
- **Animación del libro de Orel** (Drive): referencia opcional, sin acceso al archivo.
- **Artículos de JJ en inglés** salen también en `/ideas/` (ES) con el mismo texto: duplicado entre idiomas.
- **Dependencias**: actualizar Astro y compañía (ver el aviso de `npm audit` en el punto 3) y volver a verificar.
- **Analítica**: si alguien añade una etiqueta GA4 dentro de Tag Manager, quitar el `gtag('config')` de `src/layouts/Base.astro`.

### 9. Cómo se generó este ZIP

Contiene el proyecto sin: `node_modules/`, `dist/`, `.astro/`, `.shots/`, los zips de despliegue, la carpeta
`jjdelatorre-jjbrand/` (staging descomprimido), `.DS_Store` y `.claude/settings.local.json` (permisos locales).
Todo se regenera con los comandos de arriba.

---

## Qué es, en una línea

Multipágina scrollytelling: la **Home funciona como landing** (bloques hacia todas las
interiores) y cada sección tiene su página de detalle. La web *es* la demostración de la tesis:
cada píxel deliberado, «el cambio se diseña».

## Stack

- **Astro 5** estático (SSG) + **View Transitions** (`<ClientRouter />`).
- **GSAP 3.15**: ScrollTrigger (pins, scrub, containerAnimation), SplitText, Flip.
- **Lenis** (scroll suave, sincronizado al ticker de GSAP).
- **i18n**: ES por defecto, EN espejo bajo `/en` (marcado TODO de validación con JJ).
- Una sola tipografía: **Hanken Grotesk** variable (wght 100–900). **Cero mayúsculas forzadas.**
- Un solo acento: el **lápiz rojo** `oklch(58% 0.205 33)`.

## Comandos

```bash
npm run dev            # desarrollo (astro dev) — toolbar interfiere con la QA, no auditar aquí
npm run build          # build estático → dist/
npm run preview        # sirve dist/ en :4321 (la QA SIEMPRE contra preview, no dev)
npm run assets         # regenera favicon, OG apilado y bio-PDF (necesita Chrome)
npm run verify         # 72 comprobaciones (coreografía, contenido, hrefs, prensa, SEO, GEO y Google)
npm run build:jjbrand  # build con base /pre/jjbrand + empaqueta zip de staging
node scripts/importar-archivo.mjs   # regenera src/content/archivo/ (prensa e ideas antiguas)
```

> El servidor de desarrollo respeta `PORT` si está definido (panel de preview) y cae a **4321**
> si no — así los scripts de QA, que apuntan a `:4321`, funcionan al lanzarlos a mano.

## Estructura

```
src/
  pages/              10 páginas ES + espejo /en + 404 + fichas del archivo → ~69 compiladas
    index, historia, ideas, noticias, libro, escenarios, mentoria, raven, soy-jj, prensa
    ideas/[slug] (textos propios de JJ) · noticias/[slug] (solo vídeos de YouTube)
  content/archivo/    la colección «archivo» (~190 .md GENERADOS: no editar a mano)
  lib/archivo.ts      reglas compartidas del archivo (YouTube, corte 2020, orden destacado)
  components/         una *View por página (HomeView, HistoriaView…) + RavenMark.astro
  layouts/            Base.astro  ← el layout vivo (nav, footer, preloader, head)
  scripts/            engine.ts (toda la coreografía, ~800 líneas) · form.ts · global.ts
  i18n/               designed.ts  ← TODO el copy ES/EN + helpers (t, localePath, ruta)
  data/               jj.json      ← TODOS los datos (asientos, ideas, talks, links, familia…)
  styles/             global.css · tokens.css · fonts.css
scripts/              verify.mjs · responsive.mjs · filmstrip.mjs · staging-pack.mjs · make-assets.mjs
                      importar-archivo.mjs + datos/ (ajustes, prensa-manual, extractos, enlaces)
public/               img/ (revelado natural) · .htaccess · favicons · OG · bio-PDF
```

**Dónde vive cada cosa:**
- **Copy** (textos, ES y EN): `src/i18n/designed.ts` — fuente única, EN espeja a ES.
- **Datos** (cifras, listas, enlaces, familia, premios, eventos, testimonios): `src/data/jj.json`.
- **Prensa**: `scripts/datos/` → `node scripts/importar-archivo.mjs` → `src/content/archivo/`
  (ver «El archivo de prensa» abajo). Nunca se editan los `.md` generados.
- **Contenido canónico/voz**: `marca-personal-jj-designed.md` (lo de arriba sale de aquí).
- **Logo de Raven**: `RavenMark.astro` (usa `Identidad visual Raven/assets/logo-raven.svg`,
  `currentColor`). Acompaña cada mención estructural de la empresa.

## El mecanismo clave: el fondo que muta

Una capa fija `#fondo` cambia de color según el scroll (blanco → crema → tinta y vuelta).
**No usa ScrollTrigger** sino un handler que mide rects en vivo: los triggers de color no
heredan la compensación del pin-spacer. La línea de cambio está a `0.62·innerHeight`; al tocar
el fondo del documento se fuerza el último tono (si no, el footer no oscurecía). Publica
`html[data-fondo]`, del que cuelgan la inversión de la nav y la legibilidad de los CTAs sueltos.

- **Tonos: solo blanco / crema / tinta** (el «arena» se eliminó).
- Las secciones oscuras llevan `class="sec--tinta" data-bg="tinta"` (remapea texto, formularios,
  CTAs). El **footer global** cierra cada página en tinta con «¿Tomamos un café?».

## El archivo de prensa (Noticias, Escenarios)

Una sola colección de Astro (`archivo`, esquema en `src/content.config.ts`) con dos orígenes, que
escribe `scripts/importar-archivo.mjs`:

1. **El Squarespace viejo** (`web_old/`, `web_old_extra/`): ~167 entradas. Sus cuerpos eran
   artículos de los medios y **no se publican**: son fichas que enlazan a la fuente.
2. **Prensa posterior** (`scripts/datos/prensa-manual.json` + miniaturas en
   `scripts/datos/prensa-img/*.img`): lo de 2023-2026 que nunca estuvo en Squarespace.

Correcciones a mano, **por slug**, en `scripts/datos/ajustes.json`: titular real del medio
(Squarespace guardó muchos traducidos al inglés), **fecha real** (re-fechó decenas al 2 ago 2023),
orden en destacados y piezas ocultas. Ganan a todo; el importador avisa si un slug no casa y
falla si dos piezas piden el mismo puesto de destacado.

Cómo se pinta (decisión del equipo de JJ, sep 2026):
- **Prensa destacada** = las piezas con `destacado` (1…10), en ese orden, en `/noticias` y en
  `/escenarios`. La 1.ª va en formato «lead» (fila entera, foto a la izquierda) con 3 columnas.
- **Desde 2020**: el resto con enlace vivo, con filtro por medio.
- **Hemeroteca** (`ArchivoLista` con `conEnlaces`): lo anterior a 2020 y lo que no tiene enlace,
  en lista compacta por años; enlazado donde el enlace sigue vivo. Cada fila lleva `id={slug}`
  porque las 301 de Squarespace aterrizan en `/noticias#slug`.
- **Página propia solo para vídeos de YouTube** (`tienePaginaVideo`); CBS, Telemadrid… enlazan fuera.
- **Virtus**: JJ pidió desvincularse de todo lo relacionado. Las 3 piezas centradas en Virtus
  están ocultas (`publicado: false` en `ajustes.json`) y `verify` exige cero menciones en la web.

## Escenarios, testimonios y premios

- **Reel**: póster `public/img/reel-poster-{800,1400}.webp` = fotograma del propio reel (6,8 s,
  JJ en escena), recortado sin rótulos ni marca de agua. Carga diferida: cero peticiones a
  YouTube hasta el clic.
- **Eventos** (`jj.eventos`): los escenarios del Board del equipo, con foto recortada del
  propio Board (`public/img/escenarios/`, contraste restaurado: el Board las lleva veladas).
- **Testimonios** (`jj.testimonios`): **literales, en su idioma** (`lang="en"`), sin estrellas.
  Uno abre en grande (`destacado`); los seis de YPO van en rejilla 3 × 2. En `/ideas`, la cita de
  un lector (`jj.testimonioLector`).
- **Premios** (`jj.premios`): solo los **seis que curó el equipo**, en su orden; el libro manda.
  Nada de listas de instituciones ni «sopa de rankings». Viven al final de Historia
  (`#premios`) y tienen **entrada propia en el menú** («Premios» / «Awards»): el equipo no la
  encontraba. El tamaño de las entradas del menú se reparte el alto disponible (`--menu-n`).

## SEO y GEO (auditoría del 25-28 sep 2026)

Informe completo en `auditoria/` (el `.md` de trabajo y el `.docx` ejecutivo para el equipo de JJ).
Lo que la web hace sola en cada build:

- **`/sitemap.xml`** (`src/pages/sitemap.xml.ts`): páginas indexables ES/EN y artículos, con
  `hreflang` y `lastmod`. Fuera la 404 y las fichas de vídeo (su canónica es YouTube).
- **`/llms.txt`** (`src/pages/llms.txt.ts`): índice para motores de IA desde `jj.json`, el
  diccionario y la colección.
- **JSON-LD** (`src/lib/schema.ts` + `schema-paginas.ts`): Person (con variantes del nombre,
  premios, formación, perfiles), WebSite, Raven, WebPage y migas en todas; Book, ProfilePage,
  AboutPage, FAQPage, ItemList y BlogPosting donde toca. **Regla: ningún dato que no esté en
  la web** (ni ISBN, ni fechas inventadas).
- **`robots.txt`**: acceso explícito a los bots de IA (GPTBot, ClaudeBot, PerplexityBot…).
- **Staging nunca indexable**: con `BASE_PATH` en subcarpeta, `noindex, nofollow` en el HTML
  (nginx ignora el `.htaccess`); `staging-pack.mjs` no empaqueta si falta.
- **Enlaces internos con barra final** (`localePath`): el servidor responde `/historia` con 301.
- **301 de la web de Squarespace**: todas las URLs del archivo (también las duplicadas), el mapa
  `scripts/datos/redirecciones-paginas.json` y patrones por colección. `verify` comprueba las 629
  rutas de `scripts/datos/urls-squarespace.txt`. En nginx, destinos **entre comillas** (un `#`
  sin comillas abre un comentario).
- Los títulos y descriptions viven en `designed.ts` (`meta`); límites 60-64 / 155 caracteres.

Pendiente de decisión: analítica (la web vieja tiene GA4 + GTM), páginas legales, Search Console
el día del lanzamiento y una frase definicional aprobada por JJ en Soy JJ.

## Google (analítica y Search Console)

Códigos copiados de la web antigua de Squarespace (oct 2026), en **un solo sitio**: `src/lib/google.ts`
(GA4 `G-DNYCZNXFRS`, Tag Manager `GTM-P4BVFG5D`, verificación de Search Console). Se cargan solo en
la build de **producción**; el staging (base en subcarpeta) no lleva ninguno.

- **Consent Mode v2**: todo `denied` por defecto, antes de cargar GTM/gtag. El aviso (`Cookies.astro`)
  guarda la elección en `localStorage['jj-consent']` y envía `consent update`; aceptar y rechazar pesan
  igual. El enlace «Cookies» del pie lo reabre.
- El contenedor de GTM estaba **vacío** al migrar: la medición es GA4 vía `gtag`. Si alguien añade una
  etiqueta GA4 dentro de GTM, quitar el `gtag('config')` de `Base.astro` o se cuenta doble.
- Falta la política de privacidad/cookies (pendiente de datos legales): enlazarla desde el aviso.
- Los scripts de QA siembran `jj-consent=denied` para que el aviso no tape nada.

## Despliegue (FTP)

Dos paquetes, ambos en la raíz del repo:

| Zip | Va a | Cómo se genera |
|-----|------|----------------|
| `jjdelatorre-jjbrand.zip` | `/pre/jjbrand/` de **somosdiga.com** (staging) | `npm run build:jjbrand` |
| `jjdelatorre-web.zip` | **raíz** del dominio (lanzamiento real) | `npm run build` + zip de `dist/` |

- El base-path se controla con `BASE_PATH` (`astro.config.mjs` usa `||`, **no `??`**: la cadena
  vacía no es «sin definir»). El helper `ruta()` y `localePath` anteponen `import.meta.env.BASE_URL`.
- `staging-pack.mjs` escribe un `.htaccess` de staging (noindex, 404 a `{base}/404.html`).
- **La carpeta del staging se fija en UN sitio**: `BASE_PATH` en el script `build:jjbrand` de
  `package.json` (hoy `/pre/jjbrand`; antes fue `/jjbrand`). Cada build solo funciona en la
  carpeta para la que se compiló: subir el zip de raíz a una subcarpeta rompe CSS, JS e imágenes.
- **Tras `build:jjbrand`, SIEMPRE rebuild de raíz antes de auditar**: si el `dist/` de staging
  queda servido en raíz, rompe todo el JS (preloader eterno).

## Reglas duras de contenido (las audita `verify.mjs`)

- **Léxico Raven prohibido**: fees, outcomes, Think-Build-Sell, built, recibos, anti-consultoría,
  «nosotros» corporativo.
- **Raven**: una mención estructural por página; su única página propia es «Mi empresa» (`/raven`).
  Fuera del cómputo: fichas y hemeroteca de prensa (titulares ajenos) y la lista de premios.
- **Virtus**: ni una mención (petición de JJ). Lo vigila `verify`.
- **Charlas: «+100»** en todos los canales (acuerdo con el equipo, sep 2026). `verify` busca la
  cifra vieja (200) en toda la web; en los artículos propios se corrige con `reemplazosCuerpo`.
- **Premios**: solo los seis curados; un reconocimiento por contexto en el resto de la web.
- **Testimonios y citas**: literales, en el idioma original, con su contexto.
- **Familia**: tres hijos — Cayetano, Borja y Arantxa; esposa María.
- **Footer**: Madrid + año corriente. **Cero enlaces rotos.**
- Sin mayúsculas forzadas en ningún sitio.

## Verificación y QA

Tres scripts, **siempre contra `astro preview` (:4321), nunca `dev`**:

- **`scripts/verify.mjs`** — 72 comprobaciones sobre `dist/`: coreografía, reglas de contenido,
  hrefs, reduced-motion, sin-JS, la prensa (orden de destacados, corte 2020, Virtus, eventos,
  testimonios, premios) y SEO/GEO (301 de las 629 URLs viejas, sitemap, llms.txt, JSON-LD, H1,
  barra final). Borra `.shots/` al arrancar.
- **`scripts/responsive.mjs`** — 11 páginas × 7 anchos (360–1920, táctil emulado): desbordes,
  titulares recortados, textos tapados (`elementFromPoint`), áreas táctiles ≥40px, imágenes rotas.
- **`scripts/filmstrip.mjs`** — auditoría frame a frame (scroll, prueba, menú, esencia) en hojas
  de contacto `.shots/film-*.png`.

## Pendiente para el lanzamiento real

- **Press kit OCULTO** (sep 2026, para salir antes con una base funcional): la página está en
  `src/pages/_prensa.astro` (el guion bajo la saca del build) y sin enlaces. Para publicarla,
  renombrar a `prensa.astro` (y la de `/en`) y restaurar los enlaces del menú, el pie, Noticias
  y Escenarios, cuando Cami cierre el manual de marca y lleguen fotos, logos y bio nuevos.
- **Animación de Orel** (Drive): la animación actual del libro quedó aprobada; la de Orel es
  referencia opcional y aún no tenemos acceso al archivo.
- **Artículo «¡Creemos valor! Pero de verdad»**: lo cita un lector en `/ideas`, pero no está en
  la web ni lo hemos localizado en abierto; con el enlace, se enlaza y se añade a Ideas.
- **Testimonios chilenos de YPO**: llegaron en inglés; si el original era español, sustituirlo.
- **WEF, TEDx, MIT Sloan…**: retirados de «Dónde he estado» y de la intro de Escenarios por no
  estar confirmados (el documento de marca decía «confirmar antes»). Si JJ los confirma, vuelven.

- **EN**: es un espejo funcional, marcado TODO de validación con JJ.
- **Cifras de bio** (nº de mentorías, foros): validar con JJ — centralizadas en `jj.json`.
- **Fotos de archivo**: Wikimedia Commons; revisar licencias/atribución antes de publicar
  (`public/img/raw/CREDITS.txt`).
- **Formulario**: `formsubmit.co` → `contact@jjdelatorre.co`; el primer envío real requiere
  activar por correo. Newsletter sin ESP real todavía.
- **Enlace de Amazon**: `jj.json` tiene una URL de búsqueda como fallback; sustituir por la del
  producto (ASIN) cuando exista. El CTA del libro apunta a Ballast (real).
- **Decisión abierta**: el hero lleva un botón a Raven (wordmark + «Mi empresa»). **Contradice
  la regla 3.2.1 del documento de marca** («nunca Raven en hero»); es decisión explícita del
  usuario, pendiente de que JJ lo valide.

## Código muerto (limpieza pendiente, no urgente)

- `src/data/receipts.json` — residuo de la versión BUILT, sin referencias.
- `src/layouts/Layout.astro` — no lo importa ninguna página (el layout vivo es `Base.astro`).

## Trampas caras de redescubrir

- **SplitText** SIEMPRE tras `document.fonts.ready` (si no, re-rompe líneas → CLS 1.0).
- **Sticky-CSS antes que pin**: los ScrollTriggers ajenos no heredan la compensación del
  pin-spacer. Mínimo de pins (la esencia y el raíl horizontal).
- En la sección horizontal anclada, mide **exactamente 100svh** y el ancho de tarjeta se limita
  también por altura — si no, las tarjetas se cortan bajo el pliegue.
- **Ocultar un fixed solo con `translateY` negativo no basta en iOS** (el rebote del scroll lo
  pinta): usar `clip-path: inset(50%)` y des-cliparlo en `:focus-visible` (el skip-link asomaba).
- En flex-columna con `align-items:end`, un hijo sin `width` encoge a 0 y el `img{max-width:100%}`
  global colapsa fotos a 0×0: `width:100%` explícito; los checks miden ancho real.
- `getComputedStyle` puede devolver `oklch`: para luminancia en tests, pintar 1px en canvas.
- Las capturas `fullPage` no arrastran el `#fondo` fijo: el morphing solo se ve en capturas de
  viewport.

---

*Detalle de momentos firma y dirección estética: ver `.impeccable.md`.
Voz, tesis y reglas de contenido: ver `marca-personal-jj-designed.md`.*
