/**
 * DESCARGA las colecciones de jjdelatorre.co que faltaban en web_old/:
 *   · /blog    (19)  — la colección viva, no está en el sitemap
 *   · /news-1  (98)  — la colección en inglés 2015-2018
 *
 * Vuelca en web_old_extra/ con el MISMO formato que web_old/ (indice.json +
 * .md por entrada + img/), para que scripts/importar-archivo.mjs los consuma
 * sin cambios. No toca web_old/, que es el archivo original.
 */
import { mkdirSync, writeFileSync, existsSync, createWriteStream } from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';

const RAIZ = new URL('..', import.meta.url).pathname;
const DEST = path.join(RAIZ, 'web_old_extra');
const UA = { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' };
const COLECCIONES = [
  { ruta: 'blog', nombre: 'Blog' },
  { ruta: 'news-1', nombre: 'Noticias' },
];

const slugify = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90);

const txt = (html) =>
  (html || '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;/g, '’')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();

/* HTML → markdown ligero (títulos, párrafos, enlaces, listas) */
const aMarkdown = (html) =>
  (html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n, c) => `\n\n${'#'.repeat(+n)} ${txt(c)}\n`)
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, c) => `\n- ${txt(c)}`)
    .replace(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, h, c) => `[${txt(c)}](${h})`)
    .replace(/<\/p>|<br\s*\/?>/gi, '\n\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n').trim();

async function paginas(ruta) {
  const items = [];
  let url = `https://jjdelatorre.co/${ruta}?format=json-pretty`;
  const vistos = new Set();
  while (url) {
    const r = await fetch(url, { headers: UA });
    if (!r.ok) break;
    const j = await r.json();
    for (const it of j.items || []) if (!vistos.has(it.id)) { vistos.add(it.id); items.push(it); }
    const next = j.pagination?.nextPageUrl;
    url = next ? `https://jjdelatorre.co${next}${next.includes('?') ? '&' : '?'}format=json-pretty` : null;
    if (url) await new Promise((r) => setTimeout(r, 350)); // cortesía con el servidor
  }
  return items;
}

const indice = [];
let imagenes = 0, fallos = 0;

for (const col of COLECCIONES) {
  const items = await paginas(col.ruta);
  const dirCol = path.join(DEST, col.ruta);
  const dirImg = path.join(dirCol, 'img');
  mkdirSync(dirImg, { recursive: true });
  console.log(`\n/${col.ruta}: ${items.length} entradas`);

  for (const it of items) {
    const fecha = new Date(it.publishOn).toISOString().slice(0, 10);
    const slug = slugify(it.urlId.split('/').pop() || it.title);
    const base = `${fecha}-${slug}`;

    /* imagen destacada */
    let imagenRel;
    if (it.assetUrl) {
      const ext = (it.assetUrl.match(/\.(jpe?g|png|webp|gif)/i) || ['.jpg'])[0].toLowerCase();
      const nombre = `${base}-destacada${ext.startsWith('.') ? ext : '.' + ext}`;
      const destino = path.join(dirImg, nombre);
      if (!existsSync(destino)) {
        try {
          const r = await fetch(it.assetUrl.replace(/\/$/, '') + '?format=2500w', { headers: UA });
          if (r.ok) { await pipeline(Readable.fromWeb(r.body), createWriteStream(destino)); imagenes++; }
          else fallos++;
        } catch { fallos++; }
      }
      if (existsSync(destino)) imagenRel = `${col.ruta}/img/${nombre}`;
    }

    const fuente = (it.passthrough && it.sourceUrl) || it.sourceUrl || '';
    const cuerpo = aMarkdown(it.body);
    const entrada = {
      title: it.title,
      slug_original: it.urlId.split('/').pop() || slug,
      slug,
      url_original: `https://jjdelatorre.co${it.fullUrl}`,
      coleccion: col.nombre,
      fecha,
      fecha_iso: new Date(it.publishOn).toISOString(),
      autor: it.author?.displayName || 'J.J. de la Torre',
      categorias: (it.categories || []),
      etiquetas: (it.tags || []),
      fuente_externa: fuente,
      imagen_destacada: imagenRel || '',
      extracto: txt(it.excerpt),
      seo_title: '',
      seo_description: '',
      tiene_cuerpo: cuerpo.length > 40,
      fuente_externa_archivada: '',
      archivo_md: `web_old_extra/${col.ruta}/${base}.md`,
      archivo_html: '',
    };
    indice.push(entrada);

    const fm = [
      '---',
      `title: ${JSON.stringify(it.title)}`,
      `slug: ${JSON.stringify(slug)}`,
      `url_original: ${JSON.stringify(entrada.url_original)}`,
      `coleccion: ${JSON.stringify(col.nombre)}`,
      `fecha: ${JSON.stringify(fecha)}`,
      `autor: ${JSON.stringify(entrada.autor)}`,
      `categorias: ${JSON.stringify(entrada.categorias)}`,
      `etiquetas: ${JSON.stringify(entrada.etiquetas)}`,
      `fuente_externa: ${JSON.stringify(fuente)}`,
      `imagen_destacada: ${JSON.stringify(imagenRel ? 'img/' + path.basename(imagenRel) : '')}`,
      `extracto: ${JSON.stringify(entrada.extracto)}`,
      `tiene_cuerpo: ${entrada.tiene_cuerpo}`,
      '---',
      '',
      cuerpo,
      '',
    ].join('\n');
    writeFileSync(path.join(dirCol, `${base}.md`), fm);
  }
}

mkdirSync(DEST, { recursive: true });
writeFileSync(path.join(DEST, 'indice.json'), JSON.stringify(indice, null, 2));

console.log(`\n✓ ${indice.length} entradas → web_old_extra/`);
console.log(`  imágenes descargadas: ${imagenes} (fallos: ${fallos})`);
console.log(`  con cuerpo propio: ${indice.filter((e) => e.tiene_cuerpo).length}`);
console.log(`  con fuente externa: ${indice.filter((e) => e.fuente_externa).length}`);
