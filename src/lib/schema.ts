/**
 * DATOS ESTRUCTURADOS (JSON-LD) — la ficha de la entidad «JJ de la Torre»
 * para Google y para los motores generativos (ChatGPT, Perplexity, Gemini…).
 *
 * Todo sale de jj.json y del diccionario: si un dato cambia en la web, cambia
 * aquí solo. Regla: NINGÚN dato que no esté publicado en la propia web (nada de
 * ISBN, fechas o cifras inventadas).
 *
 * Los nodos se enlazan por @id (Person, WebSite, Raven, Book) y Base.astro los
 * publica como un único @graph por página.
 */
import jj from '@/data/jj.json';
import { t, ruta, localePath, type Locale } from '@/i18n/designed';

export type Nodo = Record<string, unknown>;

export function crearSchema(site: URL, locale: Locale) {
  const es = locale === 'es';
  const d = t(locale);
  const abs = (p: string) => new URL(ruta(p), site).href;
  const absLocal = (p: string) => new URL(localePath(locale, p), site).href;

  const ids = {
    persona: abs('/#jj'),
    web: abs('/#website'),
    raven: 'https://raven.inc/#organization',
    libro: abs('/libro/#libro'),
  };

  const persona: Nodo = {
    '@type': 'Person',
    '@id': ids.persona,
    name: 'JJ de la Torre',
    alternateName: ['Juan José de la Torre', 'Juan Jose de la Torre', 'Juan José “JJ” de la Torre', 'JJ De La Torre'],
    givenName: 'Juan José',
    familyName: 'de la Torre',
    url: abs('/'),
    image: abs('/img/jj-retrato-1000.jpg'),
    description: es
      ? 'Juan José «JJ» de la Torre es keynote speaker, mentor, inversor y autor de Transformation. Designed. (Silver Award, Nonfiction Book Awards 2025), y fundador y CEO de Raven. Lleva más de veinte años liderando transformación en cuatro continentes, en IBM, Orange, Etisalat y Booz & Company.'
      : 'Juan José “JJ” de la Torre is a keynote speaker, mentor, investor and the author of Transformation. Designed. (Silver Award, Nonfiction Book Awards 2025), and the founder and CEO of Raven. He has spent more than twenty years leading transformation across four continents, at IBM, Orange, Etisalat and Booz & Company.',
    jobTitle: es ? 'Keynote speaker, mentor y autor' : 'Keynote speaker, mentor and author',
    worksFor: { '@id': ids.raven },
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'INSEAD', url: 'https://www.insead.edu' },
      { '@type': 'CollegeOrUniversity', name: 'Universidad Adolfo Ibáñez', url: 'https://www.uai.cl' },
    ],
    award: jj.premios.map((p) => `${es ? p.nombre : p.nombreEn} (${es ? p.anio : p.anioEn})`),
    knowsAbout: es
      ? ['Transformación digital', 'Disrupción de negocios', 'Diseño estratégico', 'Innovación', 'Inteligencia artificial aplicada al negocio', 'Liderazgo', 'Emprendimiento', 'Mentoría de startups']
      : ['Digital transformation', 'Business disruption', 'Strategic design', 'Innovation', 'AI applied to business', 'Leadership', 'Entrepreneurship', 'Startup mentoring'],
    knowsLanguage: ['es', 'en'],
    nationality: { '@type': 'Country', name: 'Chile' },
    homeLocation: { '@type': 'City', name: 'Madrid' },
    email: `mailto:${jj.links.email}`,
    sameAs: [jj.links.linkedin, jj.links.x, jj.links.instagram, jj.links.spotify],
  };

  const raven: Nodo = {
    '@type': 'Organization',
    '@id': ids.raven,
    name: 'Raven',
    url: 'https://raven.inc',
    founder: { '@id': ids.persona },
  };

  const web: Nodo = {
    '@type': 'WebSite',
    '@id': ids.web,
    url: abs('/'),
    name: 'JJ de la Torre',
    inLanguage: ['es', 'en'],
    publisher: { '@id': ids.persona },
    about: { '@id': ids.persona },
  };

  const libro: Nodo = {
    '@type': 'Book',
    '@id': ids.libro,
    name: 'Transformation. Designed.',
    author: { '@id': ids.persona },
    publisher: { '@type': 'Organization', name: 'Ballast Books' },
    inLanguage: 'en',
    award: 'Silver Award, Nonfiction Book Awards 2025 (Nonfiction Authors Association)',
    image: abs('/img/book-cover-800.jpg'),
    url: absLocal('/libro'),
    description: d.libro.intro2,
    sameAs: [jj.links.ballast],
  };

  /** Nodo de la página + migas. `url` es la canónica absoluta. */
  function pagina(opc: {
    url: string;
    nombre: string;
    descripcion: string;
    tipo?: string;
    migas?: Array<{ nombre: string; url: string }>;
    extra?: Nodo;
  }): Nodo[] {
    const { url, nombre, descripcion, tipo = 'WebPage', migas, extra } = opc;
    const nodos: Nodo[] = [
      {
        '@type': tipo,
        '@id': `${url}#webpage`,
        url,
        name: nombre,
        description: descripcion,
        inLanguage: locale,
        isPartOf: { '@id': ids.web },
        about: { '@id': ids.persona },
        ...(migas && migas.length > 1 ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
        ...(extra ?? {}),
      },
    ];
    if (migas && migas.length > 1) {
      nodos.push({
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: migas.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m.nombre, item: m.url })),
      });
    }
    return nodos;
  }

  return { ids, persona, raven, web, libro, pagina, abs, absLocal };
}

/** JSON-LD seguro dentro de <script>: sin «</» que pueda cerrar la etiqueta. */
export const jsonLd = (grafo: Nodo[]) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': grafo }).replace(/</g, '\\u003c');

/** Idioma de un texto propio de JJ (sus posts del blog antiguo están en inglés). */
export const idiomaDe = (texto: string): 'es' | 'en' => {
  const en = (texto.match(/\b(the|and|of|to|is|that|with)\b/gi) ?? []).length;
  const es = (texto.match(/\b(el|la|de|que|y|los|las|con)\b/gi) ?? []).length;
  return en > es ? 'en' : 'es';
};
