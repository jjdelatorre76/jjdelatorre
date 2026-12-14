/**
 * Nodos JSON-LD propios de algunas páginas. Se comparten entre la versión ES y
 * la EN (las páginas solo llaman a la función con su idioma).
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { t, localePath, type Locale } from '@/i18n/designed';
import { crearSchema, idiomaDe, type Nodo } from '@/lib/schema';
import { ordenDestacado } from '@/lib/archivo';

type Entrada = CollectionEntry<'archivo'>;
const dia = (f: Date) => f.toISOString().slice(0, 10);

/** Noticias: la Prensa destacada como ItemList (autoridad de terceros sobre JJ). */
export async function schemaNoticias(site: URL, locale: Locale) {
  const es = locale === 'es';
  const sch = crearSchema(site, locale);
  const url = new URL(localePath(locale, '/noticias'), site).href;
  const destacadas = ordenDestacado(
    (await getCollection('archivo')).filter((e) => e.data.publicado && e.data.coleccion === 'Noticias')
  );
  const item = (e: Entrada): Nodo => {
    const a = e.data;
    const titulo = es ? a.titulo : a.tituloEn;
    const extracto = (es ? a.extracto : a.extractoEn) || a.extracto;
    const comun = {
      url: a.fuenteExterna,
      datePublished: dia(a.fecha),
      publisher: { '@type': 'Organization', name: a.medio },
      about: { '@id': sch.ids.persona },
    };
    if (a.tipoFuente === 'video' && a.imagenDestacada) {
      return {
        '@type': 'VideoObject',
        name: titulo,
        description: extracto || titulo,
        thumbnailUrl: sch.abs(`/img/archivo/${a.imagenDestacada}`),
        uploadDate: dia(a.fecha),
        ...comun,
      };
    }
    return { '@type': a.tipoFuente === 'linkedin' ? 'SocialMediaPosting' : 'NewsArticle', headline: titulo, ...comun };
  };
  const lista: Nodo = {
    '@type': 'ItemList',
    '@id': `${url}#prensa`,
    name: t(locale).noticias.destacadasKicker,
    itemListElement: destacadas.map((e, i) => ({ '@type': 'ListItem', position: i + 1, item: item(e) })),
  };
  return { pagina: { mainEntity: { '@id': `${url}#prensa` } }, nodos: [lista] };
}

/** Ideas: los textos propios de JJ publicados en la web. */
export async function schemaIdeas(site: URL, locale: Locale) {
  const es = locale === 'es';
  const sch = crearSchema(site, locale);
  const url = new URL(localePath(locale, '/ideas'), site).href;
  const propios = (await getCollection('archivo'))
    .filter((e) => e.data.publicado && e.data.tieneCuerpo)
    .sort((a, b) => b.data.fecha.getTime() - a.data.fecha.getTime());
  const lista: Nodo = {
    '@type': 'ItemList',
    '@id': `${url}#articulos`,
    name: t(locale).ideas.archivoKicker,
    itemListElement: propios.map((e, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'BlogPosting',
        headline: es ? e.data.titulo : e.data.tituloEn,
        url: sch.absLocal(`/ideas/${e.data.slug}`),
        datePublished: dia(e.data.fecha),
        author: { '@id': sch.ids.persona },
      },
    })),
  };
  return { pagina: { mainEntity: { '@id': `${url}#articulos` } }, nodos: [lista] };
}

/** Escenarios: las preguntas frecuentes visibles, marcadas como FAQPage. */
export function faqEscenarios(locale: Locale): Nodo {
  return {
    mainEntity: t(locale).escenarios.faq.map((p) => ({
      '@type': 'Question',
      name: p.q,
      acceptedAnswer: { '@type': 'Answer', text: p.a },
    })),
  };
}

/** Artículo propio de JJ (ideas/[slug]). */
export function schemaArticulo(site: URL, locale: Locale, entrada: Entrada): Nodo {
  const es = locale === 'es';
  const a = entrada.data;
  const sch = crearSchema(site, locale);
  const url = new URL(localePath(locale, `/ideas/${a.slug}`), site).href;
  const titulo = es ? a.titulo : a.tituloEn;
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#articulo`,
    headline: titulo.length > 110 ? `${titulo.slice(0, 107)}…` : titulo,
    description: descripcionArticulo(locale, entrada),
    datePublished: dia(a.fecha),
    dateModified: dia(a.fecha),
    inLanguage: idiomaDe(entrada.body ?? titulo),
    author: { '@id': sch.ids.persona },
    publisher: { '@id': sch.ids.persona },
    mainEntityOfPage: { '@id': `${url}#webpage` },
    isPartOf: { '@id': sch.ids.web },
    ...(a.imagenDestacada ? { image: sch.abs(`/img/archivo/${a.imagenDestacada}`) } : {}),
  };
}

/** Descripción de un artículo: el extracto si da para un snippet; si no, el
 *  arranque del propio texto de JJ (sin marcas de markdown), cortado en palabra. */
export function descripcionArticulo(locale: Locale, entrada: Entrada): string {
  const a = entrada.data;
  const extracto = ((locale === 'es' ? a.extracto : a.extractoEn) || a.extracto || '').trim();
  if (extracto.length >= 90) return extracto;
  const texto = (entrada.body ?? '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#+\s.*$/gm, ' ')
    .replace(/[*_`>#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!texto) return extracto || (locale === 'es' ? a.titulo : a.tituloEn);
  if (texto.length <= 155) return texto;
  const corte = texto.slice(0, 152);
  return `${corte.slice(0, corte.lastIndexOf(' '))}…`;
}
