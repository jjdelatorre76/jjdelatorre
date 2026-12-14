# Informe de importación del archivo de jjdelatorre.co

Generado por `scripts/importar-archivo.mjs` el 2026-10-07.

## Entradas importadas

| Colección | Entradas | Publicadas | Ocultas |
|---|---|---|---|
| Noticias | 170 | 165 | 5 |
| Ideas | 20 | 20 | 0 |

**Total:** 167 entradas · publicadas 162.

No publicadas: 4 · Duplicadas: 1 · Con `revisarTitulo`: 5

## Dónde vive cada cosa

- **Modelo:** una sola colección de Astro (`src/content/archivo/`, 190 ficheros `.md`)
  con campo `coleccion` para distinguir Ideas de Noticias. Esquema en `src/content.config.ts`.
- **Ideas** (20) → `/ideas`, bajo el bloque «Lo que he escrito».
- **Noticias** (170) → `/noticias`: Prensa destacada (campo `destacado`),
  apariciones desde 2020 con filtro por medio, y hemeroteca compacta (antes de 2020 o sin enlace).
- **Prensa posterior** (23) → `scripts/datos/prensa-manual.json`, miniaturas en
  `scripts/datos/prensa-img/`. No venían de Squarespace: sin URL antigua ni 301.
- **Ajustes a mano** (19) → `scripts/datos/ajustes.json`, por slug: titular real del medio,
  fecha real, orden en destacados y piezas ocultas (lo relacionado con Virtus Partners).
- **Bilingüe:** un solo fichero por entrada con `titulo`/`tituloEn` y `extracto`/`extractoEn`.
  Los titulares de prensa NO se traducen (son el titular real del medio); sí el extracto.
- **Imágenes:** `public/img/archivo/`, convertidas a WebP a 900px de ancho.
- **Páginas propias:** solo los 6 vídeos (`/noticias/{slug}`), porque el embed sí es
  contenido legítimo. El resto son fichas que enlazan a la fuente en pestaña nueva.

## Decisión sobre los cuerpos (derechos)

Ninguna entrada se publica con cuerpo. El texto que Squarespace guardaba como
cuerpo resultó ser el artículo del medio: en 4 entradas coincide literalmente
con el texto archivado (similitud 0,90–0,98) y en el resto es el mismo artículo
traducido al inglés (el archivado es el original en español). Aplicada la regla
«si dudas, es de un medio». Todas las entradas son fichas que enlazan a la fuente.

## No publicadas

- **JJ MIDDLE TOWER LANDSCAPE ENVIRONMENT AND SERVICES** — QA 7 oct 2026: ficha de un directorio de empresas (expansion.com) sobre otra compañía de jardinería y medio ambiente; no es de JJ.
- **Raven, the story ** — Relacionada con Virtus Partners: JJ pidió desvincularse de todo lo relacionado con Virtus (comentarios del equipo, septiembre 2026).
- **Raven, the Virtus consultancy spin-off that is applying innovation to pensions** — Relacionada con Virtus Partners: JJ pidió desvincularse de todo lo relacionado con Virtus (comentarios del equipo, septiembre 2026).
- **The next step for companies toward digital disruption** — Relacionada con Virtus Partners: JJ pidió desvincularse de todo lo relacionado con Virtus (comentarios del equipo, septiembre 2026).

## Duplicadas

- **Juan José de la Torre: "Pride is the enemy of transformation processes"**

## Títulos a revisar (`revisarTitulo: true`)

Título en inglés con fuente en dominio hispano. Se respeta tal cual; decide JJ.

- **Dubai is committed to attract digital ideas from around the globe** — pulso.cl
- **JJ to attend as a key speaker to Thebreak.co** — thebreak.co
- **Interview and Profiling at EyN - El Mercurio - Chile** — Economía y Negocios
- **Recognized as one of the top 25 Chileans under 40** — Capital
- **"Juan Jose de la Torre: Driving Digital Transformation and Innovation at UAI"** — UAI Ingeniería

## Imágenes

- Convertidas a WebP: 0
- Ya al día (saltadas): 190
- Referencias rotas: 0

## Desviaciones respecto al encargo (decididas, revisables)

1. **Filtro por medio, no por categoría.** Las categorías de Squarespace están vacías
   en 30 de las 54 entradas y hay 91 etiquetas distintas para 54 piezas: filtrar por ahí
   dejaba la página casi en blanco. El `medio` lo tienen todas y es lo que se reconoce.
2. **Sin páginas internas salvo los vídeos.** El encargo preveía página propia para las
   entradas «con cuerpo», pero ningún cuerpo resultó publicable (ver arriba).
3. **Sin JSON-LD `Article`/`NewsArticle`.** Solo se pedía para entradas con cuerpo, y no
   hay ninguna. Las fichas son enlaces; el artículo canónico vive en el medio.
4. **Los 6 titulares «próximamente» de `/ideas` se han retirado**, según lo acordado.

## Discrepancias detectadas con el README de web_old

- El README dice «30 entradas sin cuerpo / 24 con cuerpo»; `indice.json` dice **28 / 26**.
  Manda el fichero: se ha trabajado con 26 entradas con cuerpo.
- El README enumera 4 entradas irrecuperables (El Mercurio, La Segunda, USM, Digital
  Studio ME). Hay **4 más** que tampoco llevan a ningún sitio: las que no tienen
  `fuente_externa` y cuyo único contenido era un enlace a un PDF del Squarespace viejo
  (`/s/…`), que no está en `web_old/` y no sobrevive a la migración.

## Qué necesita revisión humana

1. **Los 5 títulos con `revisarTitulo`** (lista arriba): decidir si se dejan en inglés.
2. **Las 8 entradas no publicadas**: decidir si se muestran como ficha sin enlace o se
   descartan. Basta cambiar `publicado: true` en su `.md`; la imagen ya está importada.
   Para las 4 del PDF, haría falta recuperar el PDF y alojarlo en `public/`.
3. **Voz de los extractos en inglés.** Los extractos españoles heredados de Squarespace
   usan primera persona incluso en prensa *sobre* JJ («nota sobre mi trayectoria»); los
   ingleses nuevos usan tercera persona neutra en esos casos. Cada ficha muestra un solo
   idioma, así que no chocan a la vista, pero conviene unificar criterio.
4. **Traducciones al inglés**: los extractos ingleses son nuevos y no los ha validado JJ.

## Redirecciones 301

229 reglas escritas en `public/.htaccess` (bloque delimitado).
Incluye `/ideas-transformacion-digital` → `/ideas`.


**Aviso: el hosting de somosdiga.com es nginx puro y NO lee `.htaccess`**
(comprobado en vivo: ignora `X-Robots-Tag`, sirve su propio 404). La misma tabla
se genera para nginx en `deploy/redirecciones-nginx.conf`; hay que pegarla en el
vhost. Si el dominio real acaba en otro hosting Apache, sirve el `.htaccess`.
