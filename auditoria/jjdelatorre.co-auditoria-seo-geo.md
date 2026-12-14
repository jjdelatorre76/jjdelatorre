# Auditoría SEO + GEO — jjdelatorre.co (web nueva, antes del lanzamiento)

**URL auditada:** web nueva de JJ de la Torre. En staging vive en `https://somosdiga.com/pre/jjbrand/`; su dominio final será `https://jjdelatorre.co`, que hoy sirve la web antigua de Squarespace.
**Páginas analizadas:** portada ES y EN, Escenarios, Historia, Noticias, Libro, Soy JJ y un artículo de Ideas (8). Además, la web actual de Squarespace, como referencia de migración, y el servidor de staging, por sus cabeceras.
**Plataforma:** Astro 5, sitio estático (no es WordPress: ese módulo no aplica).
**Fecha:** 25 de septiembre de 2026 · **Lente comercial:** Diga—.

> **Estado:** diagnóstico del 25 de septiembre y arreglos aplicados el 28 de septiembre de 2026 (ver «Estado tras los arreglos» al final).
>
> **Cómo se ha medido.** El análisis HTML se ha hecho con el motor de la skill (`analizar_web.py`) sobre la build actual servida en local, porque staging todavía tiene subida una versión anterior con los estilos rotos. Las cabeceras de servidor se han medido en staging (nginx) y en la web actual (Squarespace). **PageSpeed no se pudo medir**: el endpoint público devolvió HTTP 429. Los datos de rendimiento son de laboratorio propio, con Chrome emulando un móvil medio (CPU ×4, red de 1,6 Mbps y 150 ms). Son orientativos, no son datos de campo.

---

## Resumen ejecutivo

**Score global: 52/100 — Mejorable.**

| Dimensión | Peso | Score | Banda |
|---|---|---|---|
| SEO técnico | 30 % | 45 | Deficiente (tope por hallazgo crítico) |
| SEO on-page y contenido | 20 % | 62 | Mejorable |
| GEO (motores generativos) | 30 % | 55 | Mejorable |
| Marketing digital | 20 % | 50 | Mejorable |

**Los tres hallazgos más graves**
1. 🔴 **La migración rompería 479 de las 629 URLs que Google conoce hoy de jjdelatorre.co.** Solo 150 tienen redirección 301 o página equivalente; el resto daría 404 el día del lanzamiento.
2. 🟠 **El sitemap publicado es un resto de una versión antigua.** Tiene 4 URLs, 2 de ellas no existen (`/sobre/`, `/en/about/`), y no incluye ninguna página real de la web.
3. 🟠 **Cero datos estructurados y sin `llms.txt`.** Ni Google ni los motores de IA tienen una ficha explícita de quién es JJ, su libro o sus premios.

**Quick win nº 1:** completar las redirecciones 301 y generar el sitemap real en cada build. Es lo que protege el posicionamiento que ya existe.

---

## 1. SEO técnico

| Punto | Estado | Dato | Impacto |
|---|---|---|---|
| HTTPS | ✅ | Staging y web actual sirven por HTTPS; el `.htaccess` de producción fuerza HTTPS y quita el `www`. | — |
| Estado HTTP | ✅ | 200 en todas las páginas analizadas. | — |
| Canonical | ✅ | Autorreferencial en todas (`https://jjdelatorre.co/…/`). | — |
| `lang` y `hreflang` | ✅ | `lang` correcto; `es`, `en` y `x-default` recíprocos en todas. | — |
| hreflang en fichas de vídeo | 🟢 | Las páginas de vídeo tienen canónica externa (YouTube) pero declaran `hreflang` locales: señales contradictorias. | Menor. |
| robots.txt | ✅ | Permite todo y declara el sitemap. | — |
| **Sitemap** | 🟠 | `sitemap.xml` estático y obsoleto: 4 URLs, 2 inexistentes, 0 páginas reales de las 67 que se generan. | Google no recibe la lista de páginas ni sus fechas. |
| **Redirecciones de migración** | 🔴 | 629 URLs en el sitemap actual; 150 cubiertas. Sin destino: 326 de `/news-1`, 81 de `/news_es-2`, 21 de `/news_es-1`, unas 50 páginas sueltas (`/speaking`, `/contacto`, `/sobre-juan-jose-de-la-torre`, `/libro-xform-disenado`…) y 5 en `/en/`. Además, las URLs duplicadas que el importador descartó no heredan la 301 de su entrada. | Pérdida de la autoridad acumulada y avalancha de 404 en Search Console al lanzar. |
| **Staging indexable** | 🟠 | nginx ignora el `.htaccess` (no aplica el `X-Robots-Tag: noindex`) y las páginas de staging se declaran canónicas de sí mismas. | Riesgo de contenido duplicado frente a jjdelatorre.co. |
| **Enlaces internos sin barra final** | 🟡 | 1.528 de 1.733 enlaces internos (88 %) apuntan a `/historia` y no a `/historia/`; el servidor responde con una 301 en cada clic (comprobado en staging). | Un salto extra en cada navegación y en cada rastreo. |
| Rendimiento (laboratorio) | 🟡 | LCP: portada 0,6 s (1.ª visita) y 1,6 s (repetida), Escenarios 2,2 s, Noticias 2,0 s, artículo 1,8 s. **Historia 5,3 s**: carga dos fotos de 1.400 px de entrada (687 KB de imagen). CLS 0 en todas. TBT ≤ 156 ms. | Historia está en rojo; el resto, en verde. |
| Caché y compresión | ✅ / 🟡 | gzip activo. El `.htaccess` de producción fija caché de un año para assets; staging (nginx) no envía `Cache-Control`. | Solo afecta a staging. |
| Cabeceras de seguridad | 🟢 | Ninguna (HSTS, `X-Content-Type-Options`, `Referrer-Policy`…). La web actual de Squarespace sí envía HSTS. | Señal de mantenimiento; resta en *Best Practices*. |
| `Content-Type` sin charset | 🟢 | nginx sirve `text/html` sin `charset=utf-8` (el HTML sí lo declara). | Menor. |

**Score SEO técnico: 45/100.** Lo básico está bien hecho (HTTPS, canónicas, hreflang, CLS 0), pero la migración sin redirecciones completas es un hallazgo crítico, y la regla de la skill limita la dimensión a 49.

## 2. SEO on-page y contenido

| Punto | Estado | Dato | Impacto |
|---|---|---|---|
| Title de portada | 🟡 | «JJ de la Torre — Nada de lo que importa ocurre por accidente» (62 caracteres). Lema sin rol ni tema; la web actual usa «Global Digital Transformation Leader, Speaker & Author». | Se pierde la asociación nombre + «speaker» + «transformación» en el resultado. |
| Titles interiores | 🟡 | Correctos pero genéricos: «Escenarios — JJ de la Torre» (29), «Historia — JJ de la Torre» (27), «Soy JJ — JJ de la Torre» (25). | Desaprovechan las búsquedas de conferencias, trayectoria y biografía. |
| Meta descriptions | 🟡 | Portada ES 190 y EN 192 caracteres (se truncan por encima de ~155). Artículo: 61. Resto: 95-145, correctas. | CTR. |
| **H1 de portada ilegible para buscadores** | 🟠 | El texto del H1 llega como «Nadade lo queimportaocurre poraccidente.» (EN: «Nothingthatmattershappens byaccident.»): las líneas son bloques sin espacio entre ellas, y así lo lee cualquier rastreador que no aplique CSS. | El encabezado principal de la web se lee como palabras inexistentes. |
| Jerarquía | 🟡 | Un H1 por página ✅. Libro no tiene ningún H2/H3 (los capítulos son `<span>`); Soy JJ tampoco. | Estructura plana para buscadores e IA. |
| Profundidad | ✅ / 🟡 | Portada 554 palabras, Escenarios 1.604, Noticias 4.077, Historia 683, artículo 698. Soy JJ 286 y Libro 418, algo cortas. | — |
| Imágenes | 🟡 | 100 % WebP ✅, lazy ✅. Sin `alt` descriptivo: las 10 fotos de eventos de Escenarios, las de Historia («Fotografía del archivo personal» en todas) y el retrato de la portada. Las miniaturas de prensa llevan `alt=""` a propósito (el titular ya es su nombre accesible). | SEO de imágenes («JJ de la Torre speaker») y contexto para la IA. |
| Open Graph | ✅ | Completo en todas. Twitter: solo `twitter:card`; faltan `twitter:site` y el tipo `article` en los artículos. | Menor. |

**Score on-page: 62/100.**

## 3. GEO — visibilidad en motores generativos

| Bloque | Estado | Dato | Impacto |
|---|---|---|---|
| 1. Acceso de bots de IA | ✅ | robots.txt no bloquea ningún bot de IA; sin Cloudflare; todo el contenido está en el HTML estático (no depende de JavaScript). | Base sólida: la IA puede leerlo todo. |
| 2. `llms.txt` | 🟡 | No existe. | Quick win de GEO con poca competencia. |
| 3. Respuesta primero y extractabilidad | 🟡 | 0 encabezados en forma de pregunta en las páginas clave. No hay una frase definicional explícita (tipo «JJ de la Torre es…»): la voz es en primera persona. No hay FAQ para organizadores de eventos. | La IA extrae peor; las consultas «¿quién es…?», «¿da charlas en inglés?» no tienen respuesta directa. |
| 4. Citabilidad y autoridad | ✅ | Muy buena materia prima: cifras concretas (+100 charlas, 150+ compañías), seis premios con año, prensa con medio y fecha, testimonios con nombre, cargo y contexto. | Es el punto fuerte: solo falta marcarlo. |
| 5. Datos estructurados | 🟠 | **Ningún JSON-LD** en ninguna página (ni `Person`, ni `WebSite`, ni `Book`, ni `BlogPosting`, ni `FAQPage`), comprobado en el código. La web actual de Squarespace **sí** tiene seis bloques (WebSite, Organization, LocalBusiness y dos Person): lanzar así era un retroceso. | La entidad «JJ de la Torre» no queda definida para Google ni para la IA: nombre y variantes, cargo, premios, libro, perfiles. |
| Frescura | 🟡 | Fechas visibles en prensa y artículos ✅; el sitemap no aporta `lastmod` real. | — |
| Menciones externas | ✅ | Prensa reciente sólida (El Español, La Tercera, Forbes, CBS…). | Alimenta la citabilidad fuera del dominio. |

**Score GEO: 55/100.**

## 4. WordPress

No aplica: la web es estática (Astro).

## 5. Marketing digital

| Punto | Estado | Dato | Impacto |
|---|---|---|---|
| **Analítica** | 🟠 | La web nueva no tiene ninguna. La actual sí: GA4 y Google Tag Manager. | Al lanzar se pierde la continuidad de datos y no se podrá medir la migración. |
| Presencia social | ✅ | LinkedIn, X, Instagram y Spotify enlazados. | — |
| Conversión | ✅ / 🟡 | CTA claros (formulario de eventos, newsletter), prueba social fuerte (prensa, premios, testimonios). El formulario va por formsubmit.co (el primer envío requiere activación) y la newsletter no tiene proveedor real. | Riesgo de perder los primeros contactos si no se activa. |
| Confianza y cumplimiento | 🟡 | No hay aviso legal, política de privacidad ni de cookies, y los formularios recogen nombre y correo. | Punto a revisar por RGPD/LSSI (no es asesoría jurídica). |

**Score marketing digital: 50/100.**

---

## Plan de acción

### 🚀 Quick wins (esta semana)

| # | Acción | Dimensión | Impacto | Esfuerzo | Cómo |
|---|---|---|---|---|---|
| 1 | Redirecciones 301 completas | SEO técnico | Muy alto | Bajo | 301 para todas las URLs del archivo (también las duplicadas), mapa de páginas sueltas → página nueva, y reglas por patrón para categorías y etiquetas de Squarespace. En `.htaccess` y en la conf de nginx. |
| 2 | Sitemap real en cada build | SEO técnico | Alto | Bajo | Generarlo desde las páginas y la colección, con `hreflang` y `lastmod`; excluir 404 y fichas con canónica externa. Borrar el estático. |
| 3 | `noindex` en staging | SEO técnico | Alto | Bajo | Meta robots `noindex, nofollow` cuando la build lleva base de subcarpeta. |
| 4 | Datos estructurados | GEO / SEO | Alto | Medio | `Person` (con variantes de nombre, cargo, Raven, premios, formación, perfiles), `WebSite`, `WebPage` + `BreadcrumbList`, `Book` en Libro, `ProfilePage` en Soy JJ, `BlogPosting` en los artículos, `ItemList` de prensa en Noticias y `FAQPage` en Escenarios. |
| 5 | `llms.txt` | GEO | Medio | Bajo | Generado en la build desde los datos: quién es JJ, páginas clave, charlas, libro, premios, prensa y artículos. |
| 6 | Arreglar los H1 | On-page | Alto | Bajo | Separar las líneas con espacios reales (mismo aspecto visual). |
| 7 | Titles y descriptions | On-page | Medio | Bajo | Nombre + rol + tema en portada e interiores; descriptions de portada ≤ 155 caracteres. |
| 8 | Barra final en enlaces internos | SEO técnico | Medio | Bajo | `localePath` añade la barra: cero 301 internas. |
| 9 | LCP de Historia | SEO técnico | Medio | Bajo | `srcset` 900/1.400, solo la primera foto con carga prioritaria. |
| 10 | `alt` descriptivos | On-page / GEO | Medio | Bajo | Fotos de eventos («JJ de la Torre en…»), lugares en Historia y retratos. |
| 11 | Encabezados en Libro y Soy JJ | On-page / GEO | Medio | Bajo | Capítulos como H3 bajo un H2, sin cambio visual. |
| 12 | FAQ para organizadores | GEO / conversión | Alto | Bajo | Bloque de preguntas en Escenarios (temas, idiomas y formatos, dónde ha hablado, cómo contratar) con datos ya publicados. |
| 13 | Cabeceras de seguridad | SEO técnico | Bajo | Bajo | HSTS, `nosniff`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` en `.htaccess` y nginx. |
| 14 | Detalles de metadatos | On-page | Bajo | Bajo | `twitter:site`, `og:type=article` con fechas, sin `hreflang` en fichas con canónica externa. |

### 🏗️ Mejoras estratégicas (proyecto)

| # | Acción | Dimensión | Impacto | Esfuerzo | Cómo |
|---|---|---|---|---|---|
| E1 | Analítica respetuosa | Marketing | Alto | Medio | Decidir herramienta: GA4 con Consent Mode y banner, o una sin cookies (Plausible, Umami, Cloudflare Web Analytics). Necesita cuenta y decisión de JJ. |
| E2 | Páginas legales | Marketing / confianza | Alto | Medio | Aviso legal, privacidad y cookies con los datos del titular, más un aviso en los formularios. Necesita los datos legales del titular. |
| E3 | Search Console y Bing Webmaster | SEO | Alto | Bajo | Verificar el dominio, enviar el sitemap y vigilar 404 y cobertura las semanas posteriores al lanzamiento. |
| E4 | Contenido respuesta-primero en Ideas | GEO | Alto | Alto | Artículos nuevos con frase definicional al inicio, subtítulos en pregunta, listas y datos propios (el «framework» de JJ). |
| E5 | Frase definicional visible | GEO | Medio | Bajo | Una línea en Soy JJ del tipo «Soy Juan José “JJ” de la Torre: speaker, mentor y autor…». Requiere aprobar el texto con la voz de marca. |
| E6 | Proveedor de newsletter y activación del formulario | Conversión | Medio | Bajo | Activar formsubmit.co con un envío real y conectar un proveedor de email. |

---

## Medición recomendada

**SEO clásico:** impresiones y clics por consulta de marca y de tema, páginas indexadas frente a enviadas en el sitemap, errores 404 tras la migración y Core Web Vitals de campo en Search Console.

**GEO:** un set fijo de 15-25 preguntas probadas cada mes en ChatGPT, Perplexity, Gemini y Google AI Overviews. Para cada una se mide:
- **Mention Rate:** si nombran a JJ.
- **Citation Rate:** si enlazan a jjdelatorre.co.
- **Share of Model:** en qué posición aparece frente a otros speakers.

Preguntas de partida: «¿Quién es JJ de la Torre?», «¿Quién es Juan José de la Torre, CEO de Raven?», «speakers de transformación digital en Latinoamérica», «conferencistas sobre disrupción e IA en España», «libro Transformation. Designed.», «¿qué premios ha ganado Transformation. Designed.?», «keynote speaker sobre IA para comités de dirección en Chile», «mentores de startups en Madrid».

## Oportunidad comercial — Diga—

La web nueva ya resuelve lo difícil: diseño, velocidad, contenido citable y prensa curada. El riesgo está en el lanzamiento y en lo que pasa después. La propuesta natural es un **servicio de visibilidad continuo** tras el lanzamiento:

- **Migración vigilada** durante las primeras semanas: Search Console, 404 y redirecciones.
- **Monitorización GEO mensual** con el set de preguntas de arriba.
- **Programa de contenidos en Ideas** en formato respuesta-primero, alineado con la agenda de charlas y prensa de JJ y de Raven.

Es un encargo pequeño y recurrente. Protege la inversión en la web y conecta con la capacidad del grupo de construir la narrativa de JJ de punta a punta.

---

## Estado tras los arreglos (28 de septiembre de 2026)

**Score global estimado: 79/100 — Bueno** (antes, 52).

| Dimensión | Antes | Después | Qué lo explica |
|---|---|---|---|
| SEO técnico | 45 | 88 | Migración cubierta al 100 %, sitemap real, staging sin indexar, cero 301 internas, Historia en verde. |
| SEO on-page y contenido | 62 | 84 | Titles y descriptions con rol y tema, H1 legible, encabezados en Libro y Soy JJ, `alt` descriptivos. |
| GEO | 55 | 82 | JSON-LD completo, `llms.txt`, preguntas frecuentes con encabezados en forma de pregunta, bots de IA invitados de forma explícita. |
| Marketing digital | 50 | 55 | Las preguntas frecuentes ayudan a convertir; siguen pendientes la analítica y las páginas legales. |

### Aplicado y verificado

| # | Arreglo | Evidencia |
|---|---|---|
| 1 | **301 para toda la web vieja.** 224 reglas exactas más 5 patrones, en `.htaccess` y en la conf de nginx. Los artículos propios de JJ van a su página nueva, no al índice. | Las 629 rutas del sitemap de Squarespace redirigen a una página que existe, y las anclas existen (0 fallos). Lo comprueba `verify.mjs` con `scripts/datos/urls-squarespace.txt`. |
| 2 | **Sitemap generado en cada build** (`src/pages/sitemap.xml.ts`), con `hreflang` y `lastmod`. Borrado el estático. | 40 URLs (9 páginas y 11 artículos, en ES y EN), ninguna inexistente. |
| 3 | **Staging con `noindex, nofollow`** en el propio HTML cuando la build va en subcarpeta. | El empaquetado de staging se niega a generar el zip si falta. |
| 4 | **JSON-LD** (`src/lib/schema.ts`): Person, WebSite, Organization (Raven), WebPage y BreadcrumbList en todas; Book en Libro; ProfilePage en Soy JJ; AboutPage en Historia; ItemList de prensa en Noticias y de artículos en Ideas; BlogPosting en cada artículo; FAQPage en Escenarios. | JSON válido en las 66 páginas indexables (la 404 va sin él a propósito). |
| 5 | **`llms.txt`** generado desde los datos de la web: quién es JJ, cifras, páginas clave, charlas, preguntas frecuentes, premios, prensa destacada y artículos, con un resumen en inglés. | 9,5 KB, en la raíz. |
| 6 | **robots.txt** con acceso explícito para GPTBot, ClaudeBot, PerplexityBot, Google-Extended y el resto de bots de IA, y referencia a `llms.txt`. | — |
| 7 | **H1 de portada con espacios reales** entre líneas (mismo aspecto visual). | El texto del H1 es ahora «Nada de lo que importa ocurre por accidente.». |
| 8 | **Titles y descriptions** nuevos en ES y EN; descriptions de portada de 190 a 158 caracteres. | Ninguno por encima de 64/155. |
| 9 | **Barra final en todos los enlaces internos.** | De 1.528 enlaces sin barra a 0. |
| 10 | **Historia más rápida:** `srcset` 900/1.400 y solo la primera foto prioritaria. | LCP de 5,3 s a 2,1 s; imágenes de 687 a 338 KB (laboratorio local). |
| 11 | **`alt` descriptivos:** fotos de eventos («JJ de la Torre en Volcano Innovation Summit»), lugares de Historia, café y vinilo de Soy JJ, retratos. Las miniaturas de prensa siguen con `alt=""` a propósito. | — |
| 12 | **Encabezados:** capítulos de Libro como H3 bajo un H2; secciones de Soy JJ como H2. | Mismo aspecto visual. |
| 13 | **Preguntas frecuentes en Escenarios:** temas, idiomas y formatos, dónde ha hablado y cómo contratar, con datos ya publicados en la web. | 4 preguntas con encabezado H3, en ES y EN. |
| 14 | **Cabeceras de seguridad y caché** en `.htaccess` y nginx; `charset` en los ficheros de texto. | — |
| 15 | **Metadatos finos:** `twitter:site` y `twitter:creator`, `og:type=article` con fecha en los artículos, `og:locale:alternate`, sin `hreflang` en fichas con canónica externa. | — |

Todo queda vigilado por `scripts/verify.mjs` (69 comprobaciones en verde) y por la prueba responsive (11 páginas × 7 anchos, limpia).

### Pendiente (necesita una decisión o datos que no están en la web)

| Acción | Qué hace falta |
|---|---|
| Analítica | Elegir herramienta. La web actual tiene GA4 y Tag Manager: si se reutilizan sus IDs se conserva el histórico, con banner de consentimiento. |
| Páginas legales | Datos legales del titular para el aviso legal, la privacidad y las cookies, y el aviso en los formularios. |
| Search Console y Bing Webmaster | Verificar jjdelatorre.co, enviar el sitemap el día del lanzamiento y vigilar los 404 las primeras semanas. |
| Servidor de producción | Que el hosting final aplique el `.htaccess` (Apache) o pegar `deploy/redirecciones-nginx.conf` en el vhost (nginx). |
| Frase definicional en Soy JJ | Aprobar con JJ una línea del tipo «Soy Juan José “JJ” de la Torre: speaker, mentor y autor…». |
| Contenido respuesta-primero en Ideas | Programa editorial (mejora estratégica E4). |
| PageSpeed de campo | Una clave gratuita de la API de PageSpeed para tener Core Web Vitals reales. |

### Nota sobre el motor de análisis

El motor de la skill (`analizar_web.py`) tiene dos limitaciones, detectadas al contrastar sus datos con el HTML:

- **Nunca detecta JSON-LD.** Borra todos los `<script>` para contar palabras antes de buscar los datos estructurados. Por eso marcaba «sin schema» también en la web de Squarespace, que sí tiene. Se arregla moviendo la detección de JSON-LD antes de ese borrado.
- **Lee el texto de los encabezados con `strip=True`.** Pega palabras que en el HTML están separadas. Por eso sigue mostrando el H1 de portada junto, aunque su texto real ya es la frase completa.

