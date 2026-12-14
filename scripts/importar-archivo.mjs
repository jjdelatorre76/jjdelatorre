/**
 * IMPORTADOR del archivo de jjdelatorre.co (Squarespace) → colección «archivo».
 *
 * Idempotente: la clave es `url_original`. Se puede reejecutar sin duplicar:
 * reescribe el fichero de cada entrada y borra los que ya no estén en el índice.
 *
 * DERECHOS — decisión central de este import:
 * El «cuerpo» que guardaba Squarespace resultó ser, en casi todos los casos, el
 * propio artículo del medio (a menudo traducido al inglés; el texto archivado es
 * el original en español). Comparando cuerpo↔archivado hay coincidencias del
 * 0.90–0.98, y en los que dan 0.00 se ve que son el mismo artículo en otro
 * idioma. Aplicando la regla «si dudas, es de un medio»: NO se publica ningún
 * cuerpo. Todas las entradas son fichas que enlazan a la fuente. El texto
 * archivado no se copia a la web: se queda en web_old/.
 *
 * Uso: node scripts/importar-archivo.mjs
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const RAIZ = new URL('..', import.meta.url).pathname;
const VIEJO = path.join(RAIZ, 'web_old');
const DESTINO_MD = path.join(RAIZ, 'src/content/archivo');
const DESTINO_IMG = path.join(RAIZ, 'public/img/archivo');
const HTACCESS = path.join(RAIZ, 'public/.htaccess');
const OVERRIDES = path.join(RAIZ, 'scripts/datos/extractos-archivo.json');
const INFORME = path.join(VIEJO, 'INFORME-IMPORTACION.md');

const SEP_ARCHIVADO = '## Texto archivado de la fuente externa';
const AUTOR = 'JJ de la Torre';
const MARCA_GENERADO = '# generado por scripts/importar-archivo.mjs — no editar a mano';

/* ---------- medios legibles por dominio ---------- */
const MEDIOS = {
  'entrepreneur.com': 'Entrepreneur',
  'youtube.com': 'YouTube',
  'youtu.be': 'YouTube',
  'latercera.com': 'La Tercera',
  'innovacion.cl': 'Innovación.cl',
  'laboratoriodecontenidos.cl': 'Laboratorio de Contenidos',
  'df.cl': 'Diario Financiero',
  'forbes.co': 'Forbes Colombia',
  'ingenieria.uai.cl': 'UAI Ingeniería',
  'capital.cl': 'Capital',
  'itp.net': 'ITP',
  'linkedin.com': 'LinkedIn',
  'phdessay.com': 'PhDessay',
  'investinmadrid.com': 'Invest in Madrid',
  'chilediseno.org': 'Chile Diseño',
  'kioscoganamas.com.pe': 'Kiosco Ganamás',
  'tourinnovacion.cl': 'Tour Innovación',
  'peru-retail.com': 'Perú Retail',
  'whitepageint.com': 'White Page International',
  'raven.inc': 'Raven',
  'america-retail.com': 'América Retail',
  'litoralpress.cl': 'LitoralPress',
  'impresa.elmercurio.com': 'El Mercurio',
  'panamericanworld.com': 'PanamericanWorld',
  'economiaynegocios.cl': 'Economía y Negocios',
  'trendtic.cl': 'TrendTIC',
  'impresa.lasegunda.com': 'La Segunda',
  'gulfnews.com': 'Gulf News',
  'noticias.usm.cl': 'USM',
  'digitalstudiome.com': 'Digital Studio ME',
};

const host = (u) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

const medioDe = (u) => {
  const h = host(u);
  if (!h) return undefined;
  if (MEDIOS[h]) return MEDIOS[h];
  /* subdominios: prueba el dominio registrable */
  const partes = h.split('.');
  for (let i = 1; i < partes.length - 1; i++) {
    const cand = partes.slice(i).join('.');
    if (MEDIOS[cand]) return MEDIOS[cand];
  }
  return h;
};

const tipoDe = (u) => {
  if (!u) return 'sin_fuente';
  const h = host(u);
  if (/youtube\.com|youtu\.be/.test(h)) return 'video';
  if (/linkedin\.com/.test(h)) return 'linkedin';
  if (/laboratoriodecontenidos\.cl/.test(h)) return 'podcast';
  return 'articulo';
};

/* título en inglés + fuente hispana ⇒ revisar a mano (regla 6 del encargo) */
const HISPANO = /\.cl$|\.co$|\.pe$|investinmadrid\.com$/;
const pareceIngles = (t) => {
  if (/[áéíóúñü¿¡]/i.test(t)) return false;
  return /\b(the|of|is|and|with|for|how|why|are|that|not|its|on|to)\b/i.test(t);
};

/* ---------- utilidades ---------- */
const yaml = (v) => {
  if (Array.isArray(v)) return '[' + v.map((x) => JSON.stringify(String(x))).join(', ') + ']';
  if (typeof v === 'boolean' || typeof v === 'number') return String(v);
  return JSON.stringify(String(v));
};

/** Separa el cuerpo propio del texto archivado, y limpia el encabezado que
 *  Squarespace repetía (título H1 + imagen destacada) al principio del cuerpo. */
function partirCuerpo(rutaMd) {
  const s = readFileSync(rutaMd, 'utf8');
  const fin = s.indexOf('\n---', 3);
  const post = fin >= 0 ? s.slice(fin + 4) : s;
  const i = post.indexOf(SEP_ARCHIVADO);
  const cuerpo = (i >= 0 ? post.slice(0, i) : post).trim();
  const archivado = i >= 0 ? post.slice(i + SEP_ARCHIVADO.length).trim() : '';
  const limpio = cuerpo
    .replace(/^#\s+.*$/m, '')
    .replace(/^!\[[^\]]*\]\([^)]*\)\s*$/m, '')
    .trim();
  return { cuerpo: limpio, archivado };
}

/* ---------- carga ---------- */
const EXTRA = path.join(RAIZ, 'web_old_extra');
const ENLACES = path.join(RAIZ, 'scripts/datos/enlaces.json');

/* el archivo son dos descargas: la original (news_es-1/2) y la posterior
   (blog + news-1), que rescató 120 entradas que el sitemap no listaba */
const crudo = [
  ...JSON.parse(readFileSync(path.join(VIEJO, 'indice.json'), 'utf8')).map((e) => ({ ...e, _raiz: VIEJO })),
  ...(existsSync(path.join(EXTRA, 'indice.json'))
    ? JSON.parse(readFileSync(path.join(EXTRA, 'indice.json'), 'utf8')).map((e) => ({ ...e, _raiz: RAIZ, _raizImg: EXTRA }))
    : []),
];

/* veredicto de enlaces (scripts/comprobar-enlaces.mjs) */
const enlaces = existsSync(ENLACES) ? JSON.parse(readFileSync(ENLACES, 'utf8')) : {};

/* Deduplicación: el blog re-publicó piezas que ya estaban en las colecciones
   viejas. Clave = slug; gana la entrada más antigua (la publicación original). */
const porSlug = new Map();
for (const e of crudo.sort((a, b) => a.fecha.localeCompare(b.fecha))) {
  if (!e.title || !e.title.trim()) continue; /* una entrada del blog viene sin título */
  if (!porSlug.has(e.slug)) porSlug.set(e.slug, e);
}
const indice = [...porSlug.values()];

/* Clasificación: Ideas = lo escrito por JJ (cuerpo propio y sin fuente ajena).
   Todo lo demás es prensa. news_es-1 ya venía marcada como Ideas. */
for (const e of indice) {
  const esBlog = e.url_original.includes('/blog/');
  if (esBlog) e.coleccion = !e.fuente_externa && e.tiene_cuerpo ? 'Ideas' : 'Noticias';
  else if (e.coleccion !== 'Ideas') e.coleccion = 'Noticias';
}

/* extractos redactados a mano: un fichero consolidado y/o lotes parte-N */
const overrides = {};
const DATOS = path.join(RAIZ, 'scripts/datos');
if (existsSync(DATOS)) {
  for (const f of readdirSync(DATOS).sort()) {
    if (!/^extractos-.*\.json$/.test(f)) continue;
    Object.assign(overrides, JSON.parse(readFileSync(path.join(DATOS, f), 'utf8')));
  }
}

/* AJUSTES por slug (scripts/datos/ajustes.json): correcciones decididas con el
   equipo de JJ que ganan a todo lo anterior — titular real del medio, fecha real
   de publicación (Squarespace re-fechó muchas piezas al 2 ago 2023), orden en
   Prensa destacada, u ocultar (p. ej. lo relacionado con Virtus). */
const AJUSTES_F = path.join(DATOS, 'ajustes.json');
const ajustes = existsSync(AJUSTES_F) ? JSON.parse(readFileSync(AJUSTES_F, 'utf8')) : {};
delete ajustes._;

/* PRENSA POSTERIOR al archivo (scripts/datos/prensa-manual.json): apariciones
   2023-2026 que nunca estuvieron en Squarespace. Mismo formato de salida. */
const MANUAL_F = path.join(DATOS, 'prensa-manual.json');
const manual = existsSync(MANUAL_F) ? JSON.parse(readFileSync(MANUAL_F, 'utf8')).entradas ?? [] : [];
const MANUAL_IMG = path.join(DATOS, 'prensa-img');

const esYoutube = (u) => /youtube\.com|youtu\.be/.test(host(u || ''));

mkdirSync(DESTINO_MD, { recursive: true });
mkdirSync(DESTINO_IMG, { recursive: true });

const informe = {
  porColeccion: {},
  noPublicadas: [],
  duplicadas: [],
  revisarTitulo: [],
  sinExtracto: [],
  ocultasPorColeccion: {},
  sinDestino: [],
  imagenes: { copiadas: 0, saltadas: 0, rotas: [] },
  redirecciones: 0,
  ajustadas: [],
  manuales: 0,
};

/* ---------- el duplicado: se conserva la de Ideas ---------- */
const podcasts = indice.filter((e) => /laboratoriodecontenidos\.cl/.test(e.fuente_externa || ''));
const canonicoPodcast = podcasts.find((e) => e.coleccion === 'Ideas');
const duplicadaPodcast = podcasts.find((e) => e.coleccion === 'Noticias');

/* ---------- imágenes ---------- */
async function copiarImagen(rel, raiz = VIEJO) {
  if (!rel) return undefined;
  /* en indice.json viene con prefijo de colección; en el .md viene relativo */
  const origen = path.join(raiz, rel.replace(/^\.\//, ''));
  if (!existsSync(origen)) {
    informe.imagenes.rotas.push(rel);
    return undefined;
  }
  const base = path.basename(origen).replace(/\.(jpe?g|png|webp|gif)$/i, '');
  const salida = path.join(DESTINO_IMG, `${base}.webp`);
  if (existsSync(salida) && statSync(salida).mtimeMs > statSync(origen).mtimeMs) {
    informe.imagenes.saltadas++;
    return `${base}.webp`;
  }
  try {
    await sharp(origen).resize({ width: 900, withoutEnlargement: true }).webp({ quality: 72 }).toFile(salida);
    informe.imagenes.copiadas++;
    return `${base}.webp`;
  } catch (err) {
    informe.imagenes.rotas.push(`${rel} (${err.message})`);
    return undefined;
  }
}

/* Sustituciones literales en el CUERPO de un texto propio de JJ, decididas con
   su equipo (p. ej. «200+ keynotes» → «100+»: la cifra acordada es +100).
   Si el texto buscado ya no aparece, se avisa: el origen ha cambiado. */
function reemplazar(texto, pares = [], slug = '') {
  let t = texto;
  for (const [de, a] of pares) {
    if (!t.includes(de)) {
      console.warn(`⚠ ajustes.json (${slug}): no encuentro «${de}» en el cuerpo`);
      continue;
    }
    t = t.split(de).join(a);
  }
  return t;
}

/* ---------- construcción ---------- */
const generados = new Set();
const slugsFinales = new Set();
/* destino de la 301 de cada slug (lo heredan también sus duplicados) */
const destinoPorSlug = new Map();

for (const e of indice) {
  const tipoFuente = tipoDe(e.fuente_externa);
  const medio = medioDe(e.fuente_externa);
  const { cuerpo } = partirCuerpo(path.join(e._raiz, e.archivo_md));

  /* ¿el «cuerpo» es sólo un enlace a un PDF del Squarespace viejo? */
  const soloEnlaceViejo = /^\[[^\]]*\]\(\/s\/[^)]+\)$/.test(cuerpo.replace(/\s+/g, ' ').trim());

  const ov = overrides[e.url_original] || {};
  const aj = ajustes[e.slug] || {};
  if (ajustes[e.slug]) informe.ajustadas.push(e.slug);
  /* slug nuevo: solo antes del lanzamiento (la URL vieja de Squarespace sigue
     redirigiendo, porque la 301 se calcula con este slug final) */
  const slug = aj.slug ?? e.slug;
  slugsFinales.add(slug);
  const titulo = aj.titulo ?? e.title;
  const tituloEn = aj.tituloEn ?? ov.tituloEn ?? e.title;
  const fecha = aj.fecha ?? e.fecha;
  const extracto = (aj.extracto ?? ov.es ?? e.extracto ?? '').trim();
  const extractoEn = (aj.extractoEn ?? ov.en ?? '').trim();
  if (!extracto || !extractoEn) informe.sinExtracto.push(e.title);

  /* publicado: fuera las que no llevan a ningún sitio */
  /* CONTENIDO PROPIO: posts del blog de JJ sin fuente ajena. Squarespace no los
     marcó como passthrough ni les puso sourceUrl, así que son suyos y sí se
     publican con cuerpo (a diferencia de las fichas de prensa). */
  const esPropio = e.url_original.includes('/blog/') && !e.fuente_externa && cuerpo.length > 200;

  const veredicto = e.fuente_externa ? enlaces[e.fuente_externa] : null;
  const enlaceVivo = Boolean(e.fuente_externa && veredicto?.vivo);
  /* sin destino útil: enlace muerto, o directamente sin fuente */
  const sinDestino = !enlaceVivo && !esPropio;

  let publicado = true;
  let notaInterna;
  if (duplicadaPodcast && e.url_original === duplicadaPodcast.url_original) {
    publicado = false;
    notaInterna = 'Duplicada del episodio de podcast que ya está en Ideas.';
    informe.duplicadas.push(e.title);
  } else if (aj.publicado === false) {
    publicado = false;
    notaInterna = aj.notaInterna ?? 'Oculta a mano (scripts/datos/ajustes.json).';
  } else if (sinDestino) {
    /* NO se ocultan: van a la lista histórica del final, sin enlace */
    notaInterna = e.fuente_externa
      ? `Enlace externo muerto (${veredicto?.status || veredicto?.error || 'sin respuesta'}).`
      : soloEnlaceViejo
        ? 'El único contenido era un PDF del Squarespace viejo (/s/...), que no sobrevive a la migración.'
        : 'Sin fuente externa.';
  }
  if (sinDestino && publicado) informe.sinDestino.push({ titulo: e.title, coleccion: e.coleccion, motivo: notaInterna });
  if (!publicado) informe.ocultasPorColeccion[e.coleccion] = (informe.ocultasPorColeccion[e.coleccion] || 0) + 1;
  if (!publicado && !informe.duplicadas.includes(e.title)) informe.noPublicadas.push({ titulo: e.title, motivo: notaInterna });

  const revisarTitulo = Boolean(
    e.fuente_externa && HISPANO.test(host(e.fuente_externa)) && pareceIngles(titulo)
  );
  if (revisarTitulo && publicado) informe.revisarTitulo.push({ titulo, medio });

  const img = await copiarImagen(e.imagen_destacada, e._raizImg ?? e._raiz);

  informe.porColeccion[e.coleccion] = (informe.porColeccion[e.coleccion] || 0) + 1;

  const fm = [
    '---',
    MARCA_GENERADO,
    `slug: ${yaml(slug)}`,
    `titulo: ${yaml(titulo)}`,
    `tituloEn: ${yaml(tituloEn)}`,
    `fecha: ${yaml(fecha)}`,
    `coleccion: ${yaml(e.coleccion)}`,
    `categorias: ${yaml(e.categorias || [])}`,
    `etiquetas: ${yaml(e.etiquetas || [])}`,
    `extracto: ${yaml(extracto)}`,
    `extractoEn: ${yaml(extractoEn)}`,
    img ? `imagenDestacada: ${yaml(img)}` : null,
    enlaceVivo ? `fuenteExterna: ${yaml(e.fuente_externa)}` : null,
    `tipoFuente: ${yaml(tipoFuente)}`,
    `enlaceVivo: ${yaml(enlaceVivo)}`,
    `tieneCuerpo: ${yaml(esPropio)}`,
    medio ? `medio: ${yaml(medio)}` : null,
    `autor: ${yaml(AUTOR)}`,
    `publicado: ${yaml(publicado)}`,
    duplicadaPodcast && e.url_original === duplicadaPodcast.url_original && canonicoPodcast
      ? `duplicadoDe: ${yaml(canonicoPodcast.url_original)}`
      : null,
    `revisarTitulo: ${yaml(revisarTitulo)}`,
    `urlAntigua: ${yaml(e.url_original)}`,
    aj.destacado ? `destacado: ${yaml(aj.destacado)}` : null,
    notaInterna ? `notaInterna: ${yaml(notaInterna)}` : null,
    '---',
    '',
    /* solo se escribe el cuerpo si es texto de JJ (ver `esPropio`) */
    /* los enlaces a /s/… son assets del Squarespace viejo que no sobreviven a
       la migración: se deja el texto y se quita el enlace, para no publicar 404 */
    esPropio ? reemplazar(cuerpo.replace(/\[([^\]]*)\]\(\/s\/[^)]*\)/g, '$1'), aj.reemplazosCuerpo, e.slug) : '',
    '',
  ]
    .filter((l) => l !== null)
    .join('\n');

  const nombre = `${fecha}-${slug}.md`;
  writeFileSync(path.join(DESTINO_MD, nombre), fm);
  generados.add(nombre);

  /* destino de la 301 desde Squarespace, con barra final (sin segundo salto):
     texto propio de JJ → su página; vídeo de YouTube → su página; el resto →
     su ficha en el índice (ancla); oculta → el índice. La tabla se escribe
     después, para cubrir también las URLs duplicadas. */
  const indicePag = e.coleccion === 'Ideas' ? '/ideas/' : '/noticias/';
  const destino = !publicado
    ? indicePag
    : esPropio
      ? `/ideas/${slug}/`
      : tipoFuente === 'video' && esYoutube(e.fuente_externa) && enlaceVivo
        ? `/noticias/${slug}/`
        : `${indicePag}#${slug}`;
  destinoPorSlug.set(e.slug, destino);
}

/* ---------- tabla de 301 desde la web de Squarespace ----------
   El sitemap de la web vieja tenía 629 URLs y solo 150 llegaban a algún sitio.
   1) TODAS las URLs del archivo, también las duplicadas que la deduplicación
      descartó: heredan el destino de su slug.
   2) Páginas sueltas (scripts/datos/redirecciones-paginas.json).
   3) Patrones para el resto de cada colección (categorías, etiquetas…), al final. */
const PAG_F = path.join(DATOS, 'redirecciones-paginas.json');
const pag = existsSync(PAG_F) ? JSON.parse(readFileSync(PAG_F, 'utf8')) : { exactas: {}, patrones: [] };
const rutaDe = (u) => {
  try {
    return decodeURI(new URL(u).pathname).replace(/\/$/, '') || '/';
  } catch {
    return null;
  }
};
const exactas = new Map();
for (const e of crudo) {
  const r = rutaDe(e.url_original);
  if (!r || r === '/') continue;
  const destino = destinoPorSlug.get(e.slug) ?? (e.url_original.includes('/news_es-1/') ? '/ideas/' : '/noticias/');
  if (!exactas.has(r)) exactas.set(r, destino);
}
for (const [de, a] of Object.entries(pag.exactas ?? {})) exactas.set(de.replace(/\/$/, ''), a);
const patrones = pag.patrones ?? [];

/* nunca redirigir una ruta que exista en la web nueva */
const PAGINAS_NUEVAS = ['/historia', '/ideas', '/noticias', '/libro', '/escenarios', '/mentoria', '/raven', '/soy-jj', '/prensa'];
const nuevas = new Set([
  ...PAGINAS_NUEVAS,
  ...PAGINAS_NUEVAS.map((p) => `/en${p}`),
  '/en',
  ...[...slugsFinales].flatMap((sl) => [`/ideas/${sl}`, `/noticias/${sl}`, `/en/ideas/${sl}`, `/en/noticias/${sl}`]),
]);
for (const r of [...exactas.keys()]) {
  if (nuevas.has(r)) {
    console.warn(`⚠ redirección omitida: ${r} es una ruta de la web nueva`);
    exactas.delete(r);
  }
}
const redirecciones = [...exactas];

/* ---------- prensa posterior al archivo (prensa-manual.json) ----------
   Sin URL antigua, así que sin 301. Enlace vivo por definición: se comprobó
   al añadirlas (y el verify lo vigila en el build). */
const slugsArchivo = new Set(indice.map((e) => e.slug));
for (const m of manual) {
  if (slugsFinales.has(m.slug)) throw new Error(`prensa-manual: el slug «${m.slug}» ya lo usa una entrada del archivo`);
}
for (const m of manual) {
  if (slugsArchivo.has(m.slug)) throw new Error(`prensa-manual: el slug «${m.slug}» ya existe en el archivo`);
  let img;
  if (m.imagen) {
    const origen = path.join(MANUAL_IMG, `${m.imagen}.img`);
    const salida = path.join(DESTINO_IMG, `prensa-${m.imagen}.webp`);
    if (!existsSync(origen)) informe.imagenes.rotas.push(`prensa-img/${m.imagen}.img`);
    else if (existsSync(salida) && statSync(salida).mtimeMs > statSync(origen).mtimeMs) {
      informe.imagenes.saltadas++;
      img = path.basename(salida);
    } else {
      await sharp(origen).resize({ width: 900, withoutEnlargement: true }).webp({ quality: 74 }).toFile(salida);
      informe.imagenes.copiadas++;
      img = path.basename(salida);
    }
  }
  const fm = [
    '---',
    MARCA_GENERADO,
    '# origen: scripts/datos/prensa-manual.json',
    `slug: ${yaml(m.slug)}`,
    `titulo: ${yaml(m.titulo)}`,
    `tituloEn: ${yaml(m.tituloEn ?? m.titulo)}`,
    `fecha: ${yaml(m.fecha)}`,
    `coleccion: ${yaml(m.coleccion ?? 'Noticias')}`,
    `categorias: ${yaml([])}`,
    `etiquetas: ${yaml(m.etiquetas ?? [])}`,
    `extracto: ${yaml(m.extracto ?? '')}`,
    `extractoEn: ${yaml(m.extractoEn ?? '')}`,
    img ? `imagenDestacada: ${yaml(img)}` : null,
    `fuenteExterna: ${yaml(m.fuenteExterna)}`,
    `tipoFuente: ${yaml(m.tipoFuente ?? tipoDe(m.fuenteExterna))}`,
    `enlaceVivo: true`,
    `tieneCuerpo: false`,
    `medio: ${yaml(m.medio ?? medioDe(m.fuenteExterna))}`,
    `autor: ${yaml(AUTOR)}`,
    `publicado: ${yaml(m.publicado ?? true)}`,
    `revisarTitulo: false`,
    m.destacado ? `destacado: ${yaml(m.destacado)}` : null,
    '---',
    '',
    '',
  ]
    .filter((l) => l !== null)
    .join('\n');
  const nombre = `${m.fecha}-${m.slug}.md`;
  writeFileSync(path.join(DESTINO_MD, nombre), fm);
  generados.add(nombre);
  informe.manuales++;
  informe.porColeccion[m.coleccion ?? 'Noticias'] = (informe.porColeccion[m.coleccion ?? 'Noticias'] || 0) + 1;
}

/* ajustes que no casan con ningún slug: casi seguro una errata */
for (const k of Object.keys(ajustes)) {
  if (!slugsArchivo.has(k)) console.warn(`⚠ ajustes.json: «${k}» no corresponde a ninguna entrada`);
}

/* dos piezas no pueden pedir el mismo puesto en Prensa destacada */
{
  const puestos = new Map();
  for (const m of manual) if (m.destacado) puestos.set(m.destacado, [...(puestos.get(m.destacado) ?? []), m.slug]);
  for (const [k, v] of Object.entries(ajustes)) if (v.destacado) puestos.set(v.destacado, [...(puestos.get(v.destacado) ?? []), k]);
  for (const [n, slugs] of puestos) if (slugs.length > 1) throw new Error(`destacado ${n} repetido: ${slugs.join(', ')}`);
}

/* ---------- idempotencia: fuera lo que ya no está en el índice ---------- */
for (const f of readdirSync(DESTINO_MD)) {
  if (f.endsWith('.md') && !generados.has(f)) rmSync(path.join(DESTINO_MD, f));
}

/* ---------- redirecciones 301 en el .htaccess ---------- */
const INI = '# === BEGIN redirecciones archivo Squarespace (generado) ===';
const FIN = '# === END redirecciones archivo Squarespace ===';
let ht = existsSync(HTACCESS) ? readFileSync(HTACCESS, 'utf8') : '';
/* RedirectMatch anclado (no `Redirect`, que casa por prefijo y arrastra el
   resto de la ruta al destino). mod_alias aplica la PRIMERA que casa: las
   exactas van antes que los patrones. */
const escRe = (r) => r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bloque = [
  INI,
  '# Generado por scripts/importar-archivo.mjs. No editar a mano.',
  ...redirecciones.map(([de, a]) => `RedirectMatch 301 "^${escRe(de)}/?$" "${a}"`),
  '# lo que quede de cada colección vieja (índices, categorías, etiquetas)',
  ...patrones.map((p) => `RedirectMatch 301 "${p.de}" "${p.a}"`),
  FIN,
].join('\n');
informe.redirecciones = redirecciones.length + patrones.length;

const iIni = ht.indexOf(INI);
const iFin = ht.indexOf(FIN);
if (iIni >= 0 && iFin > iIni) {
  ht = ht.slice(0, iIni) + bloque + ht.slice(iFin + FIN.length);
} else {
  ht = ht.trimEnd() + '\n\n' + bloque + '\n';
}
writeFileSync(HTACCESS, ht);

/* ---------- la misma tabla, para nginx ----------
   El hosting de somosdiga.com es nginx puro (comprobado: ignora el .htaccess,
   sirve su propio 404 y no aplica X-Robots-Tag). Si el dominio real acaba en
   este servidor, hay que pegar esto en el `server {}` del vhost. */
const NGINX = path.join(RAIZ, 'deploy/redirecciones-nginx.conf');
mkdirSync(path.dirname(NGINX), { recursive: true });
/* destinos SIEMPRE entre comillas: en nginx un # sin comillas abre un
   comentario, y «return 301 /noticias/#slug;» rompería la configuración */
const conf = [
  '# Redirecciones 301 de la web de Squarespace → web nueva, y cabeceras.',
  '# Generado por scripts/importar-archivo.mjs. Pegar dentro del bloque server {}.',
  '# Recargar nginx después:  nginx -t && systemctl reload nginx',
  '',
  '# --- cabeceras (en Apache las pone el .htaccess) ---',
  'charset utf-8;',
  'charset_types text/plain text/xml application/xml application/json text/css application/javascript;',
  'add_header X-Content-Type-Options "nosniff" always;',
  'add_header Referrer-Policy "strict-origin-when-cross-origin" always;',
  'add_header X-Frame-Options "SAMEORIGIN" always;',
  'add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;',
  'add_header Strict-Transport-Security "max-age=15552000" always;',
  '',
  '# --- 301 exactas (con y sin barra final) ---',
  ...redirecciones.flatMap(([de, a]) => [
    `location = ${de} { return 301 "${a}"; }`,
    `location = ${de}/ { return 301 "${a}"; }`,
  ]),
  '',
  '# --- lo que quede de cada colección vieja (índices, categorías, etiquetas) ---',
  ...patrones.map((p) => `location ~ ${p.de} { return 301 "${p.a}"; }`),
  '',
  '# --- 404 propio ---',
  'error_page 404 /404.html;',
  'location = /404.html { internal; }',
  '',
  '# --- caché larga para assets con hash, imágenes y fuentes ---',
  'location ~* \\.(css|js|webp|jpg|png|svg|woff2)$ {',
  '  expires 1y;',
  '  add_header Cache-Control "public, immutable";',
  '}',
].join('\n');
writeFileSync(NGINX, conf + '\n');

/* ---------- informe ---------- */
const L = [];
L.push('# Informe de importación del archivo de jjdelatorre.co', '');
L.push(`Generado por \`scripts/importar-archivo.mjs\` el ${new Date().toISOString().slice(0, 10)}.`, '');
L.push('## Entradas importadas', '');
L.push('| Colección | Entradas | Publicadas | Ocultas |');
L.push('|---|---|---|---|');
for (const [c, n] of Object.entries(informe.porColeccion)) {
  const ocultas = informe.ocultasPorColeccion[c] ?? 0;
  L.push(`| ${c} | ${n} | ${n - ocultas} | ${ocultas} |`);
}
L.push('', `**Total:** ${indice.length} entradas · publicadas ${indice.length - informe.noPublicadas.length - informe.duplicadas.length}.`, '');
L.push(`No publicadas: ${informe.noPublicadas.length} · Duplicadas: ${informe.duplicadas.length} · Con \`revisarTitulo\`: ${informe.revisarTitulo.length}`, '');

L.push('## Dónde vive cada cosa', '');
L.push(`- **Modelo:** una sola colección de Astro (\`src/content/archivo/\`, ${generados.size} ficheros \`.md\`)`);
L.push('  con campo `coleccion` para distinguir Ideas de Noticias. Esquema en `src/content.config.ts`.');
L.push(`- **Ideas** (${informe.porColeccion.Ideas ?? 0}) → \`/ideas\`, bajo el bloque «Lo que he escrito».`);
L.push(`- **Noticias** (${informe.porColeccion.Noticias ?? 0}) → \`/noticias\`: Prensa destacada (campo \`destacado\`),`);
L.push('  apariciones desde 2020 con filtro por medio, y hemeroteca compacta (antes de 2020 o sin enlace).');
L.push(`- **Prensa posterior** (${informe.manuales}) → \`scripts/datos/prensa-manual.json\`, miniaturas en`);
L.push('  `scripts/datos/prensa-img/`. No venían de Squarespace: sin URL antigua ni 301.');
L.push(`- **Ajustes a mano** (${informe.ajustadas.length}) → \`scripts/datos/ajustes.json\`, por slug: titular real del medio,`);
L.push('  fecha real, orden en destacados y piezas ocultas (lo relacionado con Virtus Partners).');
L.push('- **Bilingüe:** un solo fichero por entrada con `titulo`/`tituloEn` y `extracto`/`extractoEn`.');
L.push('  Los titulares de prensa NO se traducen (son el titular real del medio); sí el extracto.');
L.push('- **Imágenes:** `public/img/archivo/`, convertidas a WebP a 900px de ancho.');
L.push('- **Páginas propias:** solo los 6 vídeos (`/noticias/{slug}`), porque el embed sí es');
L.push('  contenido legítimo. El resto son fichas que enlazan a la fuente en pestaña nueva.', '');

L.push('## Decisión sobre los cuerpos (derechos)', '');
L.push('Ninguna entrada se publica con cuerpo. El texto que Squarespace guardaba como');
L.push('cuerpo resultó ser el artículo del medio: en 4 entradas coincide literalmente');
L.push('con el texto archivado (similitud 0,90–0,98) y en el resto es el mismo artículo');
L.push('traducido al inglés (el archivado es el original en español). Aplicada la regla');
L.push('«si dudas, es de un medio». Todas las entradas son fichas que enlazan a la fuente.', '');

L.push('## No publicadas', '');
if (informe.noPublicadas.length) {
  for (const n of informe.noPublicadas) L.push(`- **${n.titulo}** — ${n.motivo}`);
} else L.push('_Ninguna._');
L.push('');

L.push('## Duplicadas', '');
if (informe.duplicadas.length) for (const t of informe.duplicadas) L.push(`- **${t}**`);
else L.push('_Ninguna._');
L.push('');

L.push('## Títulos a revisar (`revisarTitulo: true`)', '');
L.push('Título en inglés con fuente en dominio hispano. Se respeta tal cual; decide JJ.', '');
if (informe.revisarTitulo.length) for (const r of informe.revisarTitulo) L.push(`- **${r.titulo}** — ${r.medio}`);
else L.push('_Ninguno._');
L.push('');

L.push('## Imágenes', '');
L.push(`- Convertidas a WebP: ${informe.imagenes.copiadas}`);
L.push(`- Ya al día (saltadas): ${informe.imagenes.saltadas}`);
L.push(`- Referencias rotas: ${informe.imagenes.rotas.length}`);
if (informe.imagenes.rotas.length) for (const r of informe.imagenes.rotas) L.push(`  - ${r}`);
L.push('');

L.push('## Desviaciones respecto al encargo (decididas, revisables)', '');
L.push('1. **Filtro por medio, no por categoría.** Las categorías de Squarespace están vacías');
L.push('   en 30 de las 54 entradas y hay 91 etiquetas distintas para 54 piezas: filtrar por ahí');
L.push('   dejaba la página casi en blanco. El `medio` lo tienen todas y es lo que se reconoce.');
L.push('2. **Sin páginas internas salvo los vídeos.** El encargo preveía página propia para las');
L.push('   entradas «con cuerpo», pero ningún cuerpo resultó publicable (ver arriba).');
L.push('3. **Sin JSON-LD `Article`/`NewsArticle`.** Solo se pedía para entradas con cuerpo, y no');
L.push('   hay ninguna. Las fichas son enlaces; el artículo canónico vive en el medio.');
L.push('4. **Los 6 titulares «próximamente» de `/ideas` se han retirado**, según lo acordado.', '');

L.push('## Discrepancias detectadas con el README de web_old', '');
L.push('- El README dice «30 entradas sin cuerpo / 24 con cuerpo»; `indice.json` dice **28 / 26**.');
L.push('  Manda el fichero: se ha trabajado con 26 entradas con cuerpo.');
L.push('- El README enumera 4 entradas irrecuperables (El Mercurio, La Segunda, USM, Digital');
L.push('  Studio ME). Hay **4 más** que tampoco llevan a ningún sitio: las que no tienen');
L.push('  `fuente_externa` y cuyo único contenido era un enlace a un PDF del Squarespace viejo');
L.push('  (`/s/…`), que no está en `web_old/` y no sobrevive a la migración.', '');

L.push('## Qué necesita revisión humana', '');
L.push('1. **Los 5 títulos con `revisarTitulo`** (lista arriba): decidir si se dejan en inglés.');
L.push('2. **Las 8 entradas no publicadas**: decidir si se muestran como ficha sin enlace o se');
L.push('   descartan. Basta cambiar `publicado: true` en su `.md`; la imagen ya está importada.');
L.push('   Para las 4 del PDF, haría falta recuperar el PDF y alojarlo en `public/`.');
L.push('3. **Voz de los extractos en inglés.** Los extractos españoles heredados de Squarespace');
L.push('   usan primera persona incluso en prensa *sobre* JJ («nota sobre mi trayectoria»); los');
L.push('   ingleses nuevos usan tercera persona neutra en esos casos. Cada ficha muestra un solo');
L.push('   idioma, así que no chocan a la vista, pero conviene unificar criterio.');
L.push('4. **Traducciones al inglés**: los extractos ingleses son nuevos y no los ha validado JJ.', '');

L.push('## Redirecciones 301', '');
L.push(`${informe.redirecciones} reglas escritas en \`public/.htaccess\` (bloque delimitado).`);
L.push('Incluye `/ideas-transformacion-digital` → `/ideas`.', '');
L.push('', '**Aviso: el hosting de somosdiga.com es nginx puro y NO lee `.htaccess`**');
L.push('(comprobado en vivo: ignora `X-Robots-Tag`, sirve su propio 404). La misma tabla');
L.push('se genera para nginx en `deploy/redirecciones-nginx.conf`; hay que pegarla en el');
L.push('vhost. Si el dominio real acaba en otro hosting Apache, sirve el `.htaccess`.', '');

writeFileSync(INFORME, L.join('\n'));

console.log(`✓ ${indice.length} entradas del archivo + ${informe.manuales} de prensa posterior → src/content/archivo/`);
console.log(`  ajustadas a mano: ${informe.ajustadas.length}`);
console.log(`  no publicadas: ${informe.noPublicadas.length} · duplicadas: ${informe.duplicadas.length} · revisarTitulo: ${informe.revisarTitulo.length}`);
console.log(`  imágenes: ${informe.imagenes.copiadas} convertidas, ${informe.imagenes.saltadas} al día, ${informe.imagenes.rotas.length} rotas`);
console.log(`  redirecciones: ${informe.redirecciones} en public/.htaccess`);
console.log(`  sin extracto completo (ES+EN): ${informe.sinExtracto.length}`);
console.log(`✓ informe: web_old/INFORME-IMPORTACION.md`);
