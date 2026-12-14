/**
 * SITEMAP generado en cada build: todas las páginas indexables en ES y EN, con
 * sus alternativas hreflang y lastmod. Sustituye al sitemap.xml estático que
 * quedó de una versión antigua (listaba /sobre/ y /en/about/, que no existen).
 *
 * Fuera: la 404 y las fichas de vídeo (su canónica es YouTube). El press kit
 * está oculto y no se genera.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { localePath } from '@/i18n/designed';

const PAGINAS = ['/', '/historia', '/ideas', '/noticias', '/libro', '/escenarios', '/mentoria', '/raven', '/soy-jj'];

export const GET: APIRoute = async ({ site }) => {
  const origen = site ?? new URL('https://jjdelatorre.co');
  const abs = (p: string) => new URL(p, origen).href;
  const hoy = new Date().toISOString().slice(0, 10);

  const articulos = (await getCollection('archivo'))
    .filter((e) => e.data.publicado && e.data.tieneCuerpo)
    .map((e) => ({ path: `/ideas/${e.data.slug}`, lastmod: e.data.fecha.toISOString().slice(0, 10) }));

  const entradas = [...PAGINAS.map((path) => ({ path, lastmod: hoy })), ...articulos];

  const url = (path: string, locale: 'es' | 'en', lastmod: string) => {
    const es = abs(localePath('es', path));
    const en = abs(localePath('en', path));
    return [
      '  <url>',
      `    <loc>${locale === 'es' ? es : en}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      `    <xhtml:link rel="alternate" hreflang="es" href="${es}" />`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${en}" />`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${es}" />`,
      '  </url>',
    ].join('\n');
  };

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entradas.flatMap((e) => [url(e.path, 'es', e.lastmod), url(e.path, 'en', e.lastmod)]),
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
