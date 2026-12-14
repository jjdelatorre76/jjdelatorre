/**
 * llms.txt — índice en Markdown para los motores generativos (ChatGPT,
 * Perplexity, Gemini, Claude…): quién es JJ, qué páginas importan y dónde está
 * cada dato. Se genera en cada build desde jj.json, el diccionario y la
 * colección, así que nunca se queda atrás de la web.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import jj from '@/data/jj.json';
import { t, localePath } from '@/i18n/designed';
import { ordenDestacado } from '@/lib/archivo';

export const GET: APIRoute = async ({ site }) => {
  const origen = site ?? new URL('https://jjdelatorre.co');
  const es = t('es');
  const en = t('en');
  const url = (p: string, locale: 'es' | 'en' = 'es') => new URL(localePath(locale, p), origen).href;
  const c = jj.cifras;

  const archivo = (await getCollection('archivo')).filter((e) => e.data.publicado);
  const prensa = ordenDestacado(archivo.filter((e) => e.data.coleccion === 'Noticias' && e.data.enlaceVivo));
  const articulos = archivo
    .filter((e) => e.data.tieneCuerpo)
    .sort((a, b) => b.data.fecha.getTime() - a.data.fecha.getTime());
  const mes = (f: Date) => f.toISOString().slice(0, 7);

  const L: string[] = [];
  L.push('# JJ de la Torre', '');
  L.push(
    `> Juan José «JJ» de la Torre es keynote speaker, mentor, inversor y autor de *Transformation. Designed.* (Silver Award, Nonfiction Book Awards 2025), y fundador y CEO de Raven. Lleva más de veinte años liderando transformación en cuatro continentes, en IBM, Orange, Etisalat y Booz & Company. Vive en Madrid. Su tesis: el cambio se diseña.`,
    ''
  );
  L.push('Web bilingüe: español en la raíz y la misma web en inglés bajo /en/.', '');
  L.push('Datos clave:');
  L.push(`- Más de ${c.keynotes.replace('+', '')} charlas en ${c.continentes} continentes, en español e inglés.`);
  L.push(`- Mentor de ${c.mentorias} compañías y ${c.inversiones} inversiones ángel; ${c.startups} startups fundadas y vendidas.`);
  L.push('- Formación: Ingeniería Industrial en la Universidad Adolfo Ibáñez (Chile) y MBA en INSEAD.');
  L.push('- Creó InspireU, la primera incubadora TIC de Arabia Saudí, y Afkar.me, el primer acelerador 360 de Oriente Medio.');
  L.push(`- Contacto para charlas, mentoría y prensa: ${jj.links.email}`);
  L.push('');

  L.push('## Páginas principales', '');
  L.push(`- [Inicio](${url('/')}): quién es JJ y un resumen de todo lo demás.`);
  L.push(`- [Historia y premios](${url('/historia')}): su trayectoria (Chile, INSEAD, Oriente Medio, IBM, Raven, Madrid) y sus seis premios.`);
  L.push(`- [Escenarios](${url('/escenarios')}): charlas, eventos recientes, testimonios, preguntas frecuentes y formulario para organizadores.`);
  L.push(`- [Libro](${url('/libro')}): *Transformation. Designed.*, su tesis y sus seis capítulos.`);
  L.push(`- [Ideas](${url('/ideas')}): artículos y columnas de JJ.`);
  L.push(`- [En los medios](${url('/noticias')}): prensa destacada, apariciones desde 2020 y hemeroteca.`);
  L.push(`- [Mentoría](${url('/mentoria')}): mentoría a founders, advisory a CEOs y boards, inversión ángel.`);
  L.push(`- [Soy JJ](${url('/soy-jj')}): la parte personal.`);
  L.push(`- [Raven](${url('/raven')}): la empresa que fundó.`);
  L.push('');

  L.push('## Charlas', '');
  for (const tk of jj.talks) L.push(`- **${tk.titulo.replace(/\.$/, '')}.** ${tk.cuerpo} (${tk.specs})`);
  L.push('');
  L.push('Preguntas frecuentes de organizadores:', '');
  for (const p of es.escenarios.faq) L.push(`- **${p.q}** ${p.a}`);
  L.push('');

  L.push('## Premios', '');
  for (const p of jj.premios) L.push(`- **${p.nombre}** (${p.anio}): ${p.texto}`);
  L.push('');

  L.push('## Prensa destacada', '');
  for (const e of prensa) L.push(`- [${e.data.titulo}](${e.data.fuenteExterna}): ${e.data.medio}, ${mes(e.data.fecha)}.`);
  L.push('');

  if (articulos.length) {
    L.push('## Artículos de JJ', '');
    for (const e of articulos) L.push(`- [${e.data.titulo}](${url(`/ideas/${e.data.slug}`)}) (${mes(e.data.fecha)})`);
    L.push('');
  }

  L.push('## English', '');
  L.push(
    `> Juan José “JJ” de la Torre is a keynote speaker, mentor, investor and the author of *Transformation. Designed.* (Silver Award, Nonfiction Book Awards 2025), and the founder and CEO of Raven. More than ${c.keynotes.replace('+', '')} talks across four continents, in Spanish and English.`,
    ''
  );
  L.push(`- [Home](${url('/', 'en')})`);
  L.push(`- [${en.nav.items.find((i) => i.href === '/historia')?.label} and awards](${url('/historia', 'en')})`);
  L.push(`- [Stages: keynotes, events, testimonials and FAQ](${url('/escenarios', 'en')})`);
  L.push(`- [The book](${url('/libro', 'en')})`);
  L.push(`- [Ideas](${url('/ideas', 'en')})`);
  L.push(`- [In the media](${url('/noticias', 'en')})`);
  L.push('');

  return new Response(L.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
