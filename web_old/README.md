# Contenido descargado de jjdelatorre.co (Squarespace) — 2026-09-04

Origen: https://jjdelatorre.co/ideas-transformacion-digital (página índice que agrega dos colecciones de blog de Squarespace).

## Qué hay

| Carpeta / archivo | Contenido |
|---|---|
| `ideas/` | 9 entradas de la colección **Ideas** (`/news_es-1/`) — artículos de opinión de JJ |
| `noticias/` | 45 entradas de la colección **Noticias** (`/news_es-2/`) — prensa, entrevistas, vídeos, podcasts |
| `*/img/` | Todas las imágenes (destacadas + del cuerpo) a máxima resolución disponible (2500w) |
| `indice.csv` / `indice.json` | Índice maestro: título, slug, fecha, autor, categorías, etiquetas, fuente externa, extracto, SEO, rutas de archivo |
| `imagenes.csv` | Mapa URL original → archivo local de cada imagen |
| `wordpress-import.xml` | WXR listo para *Herramientas → Importar → WordPress* (54 posts como **borrador**, categoría "Ideas"/"Noticias") |
| `_squarespace_raw/` | JSON crudo de Squarespace (`?format=json-pretty`) por si hace falta algún campo más |
| `_wayback_raw/` | HTML crudo de las copias de Wayback Machine usadas para recuperar texto |

## Formato de cada entrada

Cada entrada existe en dos formatos con el mismo nombre `AAAA-MM-DD-slug`:

- **`.md`** — Markdown con *frontmatter* YAML (todos los metadatos) + extracto + imagen destacada + cuerpo. Es el formato canónico para migrar a cualquier CMS o generador estático.
- **`.html`** — fragmento HTML limpio (`<article>`), sin el markup de Squarespace, con rutas relativas a `img/`. Pegable directamente en Elementor / editor de bloques.

## Importante: la mayoría son "entradas de enlace"

De las 54 entradas, **30 no tienen cuerpo propio en Squarespace**: son fichas (título + imagen + extracto) que enlazan a un artículo externo (Entrepreneur, DF, La Tercera, Forbes, YouTube…). En Squarespace el título pinchaba directamente a la fuente (`fuente_externa` en el frontmatter).

Para que la nueva web tenga contenido real, cada `.md` incluye al final una sección **"Texto archivado de la fuente externa"** con el texto del artículo original:

- 17 recuperados de la web en vivo.
- 22 recuperados de **Wayback Machine** porque el enlace original está muerto (todos los de Entrepreneur, DF, Capital, innovacion.cl…). Marcados como tal en el frontmatter (`fuente_externa_archivada`).
- 7 omitidos por ser vídeo de YouTube o post de LinkedIn (se conserva el enlace).
- 4 sin texto recuperable (El Mercurio impreso, La Segunda impresa, USM, Digital Studio ME). Sólo queda título, imagen y enlace.

Ese texto archivado es de terceros (medios) o publicado por JJ en medios de terceros: **revisar derechos y reescribir/resumir antes de publicarlo** en la nueva web. Está extraído automáticamente, puede traer algún resto de boilerplate al inicio o final.

## Notas de migración

- Fechas: la fecha de `fecha`/`fecha_iso` es la fecha de publicación configurada en Squarespace (muchas de 2018 se retro-fecharon al artículo original).
- Autor: la mayoría figura como "Guest User" o "J.J. de la Torre" en Squarespace; unificar.
- Varias noticias de 2023 están en inglés con título en inglés aunque la fuente es en español (Squarespace las tenía así).
- Hay una entrada duplicada en ambas colecciones (podcast Laboratorio de Contenidos: "La soberbia…" / "Pride is the enemy…").
- En el WXR las imágenes del cuerpo apuntan a `{{MEDIA_URL}}/archivo.jpg`: subir la carpeta `img/` a la biblioteca de medios y hacer *buscar-reemplazar* de `{{MEDIA_URL}}` por la URL real. La destacada va en el meta `imagen_destacada_archivo`.
