# Incorporar el contenido antiguo de jjdelatorre.co a la nueva web

## Contexto

Estamos construyendo la nueva web de JJ de la Torre (jjdelatorre.co). El contenido de la web antigua (Squarespace) ya está descargado y normalizado en `web_old/` (ruta absoluta: `/Users/ketodico/Proyectos/jjweb/web_old/`). **Lee primero `web_old/README.md` completo** y después `web_old/indice.json`: son la fuente de verdad sobre qué hay y cómo está estructurado. No vuelvas a descargar nada de la web antigua ni de fuentes externas.

Resumen de lo que hay:

- 54 entradas en dos colecciones: `ideas/` (9 artículos de opinión de JJ) y `noticias/` (45 apariciones en prensa, entrevistas, podcasts, vídeos).
- Cada entrada existe como `AAAA-MM-DD-slug.md` (Markdown con frontmatter YAML: título, slug, fecha, autor, categorías, etiquetas, extracto, SEO, `fuente_externa`, `imagen_destacada`, `tiene_cuerpo`, `fuente_externa_archivada`) y como `AAAA-MM-DD-slug.html` (fragmento limpio equivalente).
- Imágenes en `ideas/img/` y `noticias/img/`, ya a máxima resolución; `imagenes.csv` mapea cada una a su URL original.
- `indice.json` / `indice.csv`: tabla maestra con todos los metadatos y rutas de archivo.
- `wordpress-import.xml`: WXR con los 54 posts, **solo útil si la nueva web es WordPress**.
- `_squarespace_raw/`: JSON crudo de Squarespace y HTML de Wayback. No lo uses salvo que te falte un dato concreto.

## Cómo es este contenido (léelo, condiciona todo el trabajo)

1. **30 de las 54 entradas no tienen cuerpo propio** (`tiene_cuerpo: false`). En Squarespace eran fichas título+imagen+extracto cuyo título enlazaba a un medio externo (`fuente_externa`). Las 24 restantes sí tienen cuerpo en Markdown/HTML.
2. Para compensar, la mayoría de `.md` llevan al final una sección `## Texto archivado de la fuente externa` (separada por `---`) con el texto del artículo original, extraído automáticamente de la web en vivo o de Wayback Machine (ver `fuente_externa_archivada`). **Es texto de terceros con derechos de los medios**: úsalo solo como referencia para escribir extractos/resúmenes propios; **nunca lo publiques íntegro** como cuerpo del post. Puede traer restos de boilerplate al principio o al final.
3. 7 entradas son vídeo de YouTube o post de LinkedIn (`fuente_externa` con esos dominios): deben renderizarse con el embed correspondiente, no como texto.
4. 4 entradas son irrecuperables (solo título, imagen y enlace muerto): El Mercurio impreso, La Segunda impresa, USM, Digital Studio ME. Se publican como ficha con enlace o se marcan como no publicadas; decídelo por un flag, no borrando el archivo.
5. Hay una **entrada duplicada** en ambas colecciones: el podcast de Laboratorio de Contenidos ("La soberbia es el enemigo…" en `ideas/`, "Pride is the enemy…" en `noticias/`). Conserva la de `ideas/` y marca la otra como duplicada.
6. Las noticias de 2023 tienen **título en inglés aunque la fuente es en español**. No los traduzcas tú de forma silenciosa: respeta el título tal cual pero deja un campo/flag `revisar_titulo: true` en las que tengan `fuente_externa` en dominio `.cl`, `.co`, `.pe` o `investinmadrid.com` con título en inglés.
7. Autores inconsistentes ("Guest User", "J.J. de la Torre"): unifica a un único autor "JJ de la Torre".
8. Las fechas (`fecha_iso`) son las de publicación en Squarespace, ya retrodatadas a la fecha aproximada del artículo original. Úsalas tal cual.

## Qué quiero que hagas

### Fase 0 — Descubrimiento (antes de tocar nada)

Inspecciona el repo de la nueva web y dime en un resumen corto: stack y CMS/generador (WordPress, Astro, Next, Hugo, Eleventy, otro), cómo se modelan hoy los contenidos (colecciones, tipos de post, frontmatter, base de datos), dónde viven las imágenes, cómo se enrutan las URLs y si ya existe algún tipo "artículo", "noticia", "prensa" o "blog". **No asumas el stack: derívalo del código.** Si hay una decisión de modelado que no puedas deducir del repo (por ejemplo, si Ideas y Noticias deben ser dos tipos distintos o uno con taxonomía), párate y pregúntame antes de seguir.

### Fase 1 — Modelo de contenido

Propón e implementa el modelo mínimo que soporte ambas colecciones con estos campos: título, slug, fecha, colección (Ideas/Noticias), categorías, etiquetas, extracto, imagen destacada, cuerpo (opcional), `fuente_externa` (URL, opcional), `tipo_fuente` (articulo | video | podcast | linkedin | sin_fuente), `medio` (nombre legible derivado del dominio de la fuente: Entrepreneur, Diario Financiero, La Tercera, Forbes…), `publicado` (bool), `duplicado_de` (opcional), `revisar_titulo` (bool), `url_antigua` (la `url_original` de Squarespace, para redirecciones). Si el stack es WordPress, esto son un CPT o categorías + campos personalizados y se importa con `wordpress-import.xml` **y después** se completan los campos que el WXR no trae; en cualquier otro stack, se genera desde `indice.json` con un script.

### Fase 2 — Script de importación idempotente

Escribe un script (en el lenguaje del repo) que lea `web_old/indice.json` y los `.md`/`.html` y genere los contenidos en el formato nativo del proyecto. Requisitos:

- Idempotente: se puede volver a ejecutar sin duplicar nada (clave = `url_original`).
- Separa el **cuerpo propio** del **texto archivado**: el cuerpo va al campo cuerpo; el texto archivado **no se publica**; si el proyecto tiene un campo de notas internas/borrador, guárdalo ahí, si no, ignóralo.
- Para las entradas sin cuerpo: genera un extracto propio de 2–3 frases a partir del `extracto` y, si lo necesitas, del texto archivado, en el idioma del título, y un texto de llamada a la acción tipo "Leer en {medio}". No inventes datos que no estén en el material.
- Copia las imágenes a la ubicación nativa del proyecto, con nombres estables (mantén el nombre de archivo actual), optimízalas al formato que el proyecto ya use (WebP/AVIF con fallback si hay pipeline; si no, déjalas como están) y reescribe las rutas dentro del cuerpo (`img/...` → ruta definitiva). Comprueba después que ninguna referencia queda rota.
- Aplica las reglas 3–8 de arriba (embed para vídeo/LinkedIn, flag para las 4 irrecuperables, duplicado, `revisar_titulo`, autor único, fechas).
- Los slugs nuevos son los del campo `slug` (ya sin acentos); las URLs antiguas (`url_original`, patrón `/news_es-1/AAAA/M/D/slug-viejo` y `/news_es-2/...`) deben generar un fichero de **redirecciones 301** en el formato que use el hosting del proyecto (`_redirects`, `vercel.json`, `.htaccess`, `redirects` de Astro/Next…). Incluye también `/ideas-transformacion-digital` → la nueva página índice.

### Fase 3 — Presentación

- Una página índice para Ideas y otra para Noticias (o una con filtro por colección, según lo que ya exista en la web), con filtro por categoría y ordenadas por fecha descendente.
- Tarjeta de entrada: imagen, medio (logo o nombre), fecha, título, extracto. Las entradas con `fuente_externa` y sin cuerpo enlazan **directamente** a la fuente en pestaña nueva (con `rel="noopener"`) y muestran un indicador de enlace externo; las que tienen cuerpo abren su página interna, que al final enlaza a la fuente con "Publicado originalmente en {medio}".
- Vídeos y podcasts: embed responsivo con carga diferida (lite-embed o equivalente, sin cargar el iframe de YouTube hasta el click).
- Respeta el sistema de diseño, tokens y componentes que ya existan en el repo. No introduzcas librerías nuevas si el proyecto ya resuelve lo mismo.
- SEO: `title`, `meta description` (del extracto), Open Graph con la imagen destacada, `canonical` apuntando a la fuente externa en las entradas de enlace sin cuerpo propio, y JSON-LD `Article`/`NewsArticle` en las que tengan cuerpo.

### Fase 4 — Verificación y entrega

- Ejecuta el import, la build y los tests/linters del proyecto.
- Genera `web_old/INFORME-IMPORTACION.md` con: número de entradas importadas por colección, las marcadas como no publicadas/duplicadas/`revisar_titulo` (lista con título), imágenes copiadas y cualquier referencia rota, y las redirecciones creadas.
- Haz commits pequeños por fase con mensajes claros. No hagas push.
- Al terminar, dame la lista exacta de decisiones que tomaste sin poder confirmar del repo y qué necesitas que revise yo a mano (especialmente los títulos en inglés y las 4 entradas irrecuperables).

## Restricciones

- No modifiques nada dentro de `web_old/` salvo añadir `INFORME-IMPORTACION.md`. Es el archivo fuente.
- No publiques el texto archivado de terceros. Si dudas de si un fragmento es propio o de un medio, es de un medio.
- No traduzcas ni reescribas títulos ni cuerpos existentes; solo generas extractos nuevos donde no hay cuerpo.
- Si algo del README contradice lo que ves en los ficheros, manda el fichero y avísame.
