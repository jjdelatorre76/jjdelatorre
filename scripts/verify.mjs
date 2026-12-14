/**
 * VERIFICACIÓN — la vara de medir, automatizada con Chrome real:
 * preloader, esencia (pin), paneles sticky, Historia, menú,
 * formularios, vinilo, reduced-motion, sin-JS, CLS… y las reglas
 * duras de contenido: léxico prohibido, menciones de Raven, hijos,
 * footer Madrid + año, y auditoría de TODOS los hrefs internos.
 *
 * Requiere un server en :4321 (o BASE en env) — `astro preview`,
 * NUNCA `astro dev`. Scrolls de test siempre behavior:'instant'
 * (con Lenis activo, los saltos del test van por window.scrollTo).
 */

import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { mkdirSync, rmSync, readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';

const BASE = process.env.BASE ?? 'http://localhost:4321';
import { CHROME } from './chrome.mjs';
const DIST = new URL('../dist/', import.meta.url).pathname;
const OUT = new URL('../.shots/', import.meta.url).pathname;
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const results = [];
const ok = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`);
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ============================================================
 * A. AUDITORÍAS ESTÁTICAS sobre dist/ (reglas duras de contenido)
 * ========================================================== */
{
  const htmls = [];
  const walk = (dir) => {
    for (const f of readdirSync(dir)) {
      const p = path.join(dir, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (f.endsWith('.html')) htmls.push(p);
    }
  };
  walk(DIST);

  /* léxico prohibido (regla 3.2.2) */
  const prohibido = /Think.?Build.?Sell|\bfees\b|\boutcomes\b|\brecibos\b|anti-consultor/i;
  const violaciones = [];
  for (const h of htmls) {
    /* La regla 3.2.2 limita el COPY DE MARCA de la web. No aplica ni al cuerpo
       de los artículos (palabras de JJ ya publicadas) ni a las fichas y la lista
       histórica, que llevan titulares literales de los medios: «Business
       Outcomes Through Experience Co-creation» es el título real de Entrepreneur. */
    const cuerpo = readFileSync(h, 'utf8')
      .replace(/<div class="art-cuerpo[^"]*"[\s\S]*?<\/div>/g, ' ')
      .replace(/<article[^>]*class="[^"]*tarjeta-arch[^"]*"[\s\S]*?<\/article>/g, ' ')
      .replace(/<section[^>]*class="[^"]*historico[^"]*"[\s\S]*?<\/section>/g, ' ')
      /* testimonios y cita del lector: palabras de terceros, literales */
      .replace(/<figure[^>]*class="[^"]*(testimonio|lector-cita)[^"]*"[\s\S]*?<\/figure>/g, ' ');
    const m = cuerpo.match(prohibido);
    if (m) violaciones.push(`${path.relative(DIST, h)}: «${m[0]}»`);
  }
  ok('léxico Raven ausente en toda la web', violaciones.length === 0, violaciones.slice(0, 3).join(' · '));

  /* Raven: una mención estructural por página (fuera de /raven y /mentoria) */
  const excesos = [];
  for (const h of htmls) {
    const rel = path.relative(DIST, h);
    /* /prensa queda fuera: un press kit tiene que ofrecer el logo de Raven
       para descarga, y eso son dos apariciones funcionales, no promoción. */
    if (rel.includes('raven') || rel.includes('mentoria') || rel.includes('prensa')) continue;
    const crudo = readFileSync(h, 'utf8').match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
    const main = crudo
      .replace(/<!--[\s\S]*?-->/g, '')
      /* Las fichas del archivo llevan titulares y extractos de PRENSA: si un
         medio tituló «Raven, the story», eso es hemeroteca, no copy de JJ.
         La regla del documento limita la promoción propia, así que se mide
         fuera del archivo. */
      .replace(/<article[^>]*class="[^"]*tarjeta-arch[^"]*"[\s\S]*?<\/article>/g, ' ')
      /* el bloque de ideas de la home lista titulares del archivo en filas */
      .replace(/<ol[^>]*class="[^"]*b-indice[^"]*"[\s\S]*?<\/ol>/g, ' ')
      /* la hemeroteca: titulares literales de prensa, como las fichas */
      .replace(/<section[^>]*class="[^"]*historico[^"]*"[\s\S]*?<\/section>/g, ' ')
      /* los seis premios los curó el equipo de JJ y dos son de Raven por
         nombre (Premio LA RAZÓN, Raven AI): es palmarés, no promoción */
      .replace(/<ol[^>]*class="[^"]*premios-lista[^"]*"[\s\S]*?<\/ol>/g, ' ')
      .replace(/<[^>]*>/g, ' '); /* solo texto visible */
    const veces = (main.match(/Raven/g) ?? []).length;
    /* la home dedica un bloque (kicker + párrafo): hasta 2 apariciones en un solo bloque */
    /* home y el cruce «La vuelta» de historia dedican UN bloque con dos apariciones */
    const tope = ['index.html', 'en/index.html', 'historia/index.html', 'en/historia/index.html'].includes(rel) ? 2 : 1;
    if (veces > tope) excesos.push(`${rel}: ${veces}`);
  }
  ok('Raven: una mención estructural por página', excesos.length === 0, excesos.join(' · '));

  /* los hijos son tres; footer Madrid + año corriente */
  const soy = readFileSync(path.join(DIST, 'soy-jj/index.html'), 'utf8');
  ok(
    'tres hijos: Cayetano, Borja y Arantxa',
    soy.includes('Cayetano') && soy.includes('Borja') && soy.includes('Arantxa')
  );
  const home = readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const year = String(new Date().getFullYear());
  ok('footer: Madrid y año corriente', home.includes('Madrid') && home.includes(`© jjdelatorre.co ${year}`));

  /* auditoría de hrefs internos: cero enlaces rotos */
  const rotos = new Set();
  for (const h of htmls) {
    const cuerpo = readFileSync(h, 'utf8');
    for (const [, href] of cuerpo.matchAll(/href="([^"#]+)(?:#[^"]*)?"/g)) {
      if (/^(https?:|mailto:|tel:)/.test(href)) continue;
      const limpio = href.replace(/\/$/, '');
      const candidatos = [
        path.join(DIST, limpio),
        path.join(DIST, limpio, 'index.html'),
        path.join(DIST, `${limpio}.html`),
      ];
      if (!candidatos.some((c) => existsSync(c))) rotos.add(href);
    }
  }
  ok('cero enlaces internos rotos', rotos.size === 0, [...rotos].slice(0, 4).join(' · '));

  /* VIRTUS: JJ pidió desvincularse de todo lo relacionado (equipo, sep 2026).
     Se mide el texto visible de TODA la web, archivo de prensa incluido. */
  const conVirtus = htmls
    .filter((h) => /virtus/i.test(readFileSync(h, 'utf8').replace(/<[^>]*>/g, ' ')))
    .map((h) => path.relative(DIST, h));
  ok('Virtus: ni una mención en la web', conVirtus.length === 0, conVirtus.slice(0, 4).join(' · '));

  /* PRENSA DESTACADA: la selección y el orden del equipo, igual en Noticias y Escenarios */
  const ordenEquipo = [
    'el-espanol-latam-poca-vision-publica-ecosistemas-innovacion',
    'presslatam-nuevo-libro-premio-plata-nonfiction-book-awards',
    'vida-y-exito-trayectoria-disruptiva-juan-jose-de-la-torre',
    'cbs-a-moment-with-jj-de-la-torre',
    'la-razon-premio-multinacional-raven-disrupcion-para-liderar-industrias',
    'la-razon-raven-adquiere-diga',
    'la-tercera-unico-latinoamericano-200-lideres-inspiradores-2023',
    'most-companies-make-technological-investments-that-are-not-linked-to-the-evoluti',
    'entorno-vc-transformacion-con-impacto',
    'startups-latam-estas-listo-para-disrumpir',
  ];
  const idsEn = (html, clase) => {
    const zona = html.match(new RegExp(`<(?:section|div)[^>]*class="[^"]*${clase}[^"]*"[\\s\\S]*?<\\/section>`))?.[0] ?? '';
    return [...zona.matchAll(/<article[^>]*class="[^"]*tarjeta-arch[^"]*"[^>]*id="([^"]+)"/g)].map((m) => m[1]);
  };
  for (const pag of ['noticias/index.html', 'en/noticias/index.html', 'escenarios/index.html', 'en/escenarios/index.html']) {
    const html = readFileSync(path.join(DIST, pag), 'utf8');
    const ids = idsEn(html, pag.includes('noticias') ? 'destacadas-zona' : 'prensa-dest');
    ok(`prensa destacada en el orden del equipo (${pag.replace('/index.html', '')})`, ids.join() === ordenEquipo.join(), `${ids.length} fichas · 1.ª ${ids[0] ?? '—'}`);
  }

  /* NOTICIAS: en fichas, solo 2020 en adelante; lo anterior, a la hemeroteca */
  {
    const html = readFileSync(path.join(DIST, 'noticias/index.html'), 'utf8');
    const zona = html.match(/<section[^>]*class="[^"]*archivo-zona[^"]*"[\s\S]*?<\/section>/)?.[0] ?? '';
    const anios = [...zona.matchAll(/class="ta-fecha"[^>]*>[^<]*?(\d{4})</g)].map((m) => +m[1]);
    const hemeroteca = (html.match(/<section[^>]*class="[^"]*historico[\s\S]*?<\/section>/)?.[0] ?? '').match(/<li id=/g)?.length ?? 0;
    ok('noticias: fichas desde 2020; lo anterior en la hemeroteca', anios.length > 10 && anios.every((y) => y >= 2020) && hemeroteca > 50, `${anios.length} fichas (${Math.min(...anios)}–${Math.max(...anios)}) · hemeroteca ${hemeroteca}`);
  }

  /* ESCENARIOS: los eventos del Board con foto, y siete testimonios literales en inglés */
  for (const pag of ['escenarios/index.html', 'en/escenarios/index.html']) {
    const html = readFileSync(path.join(DIST, pag), 'utf8');
    const eventos = (html.match(/class="evento-ficha/g) ?? []).length;
    const testimonios = (html.match(/<figure[^>]*class="testimonio /g) ?? []).length;
    const enIngles = (html.match(/<figure[^>]*class="testimonio [^>]*>\s*<blockquote lang="en"/g) ?? []).length;
    ok(`escenarios: 10 eventos y 7 testimonios en su idioma (${pag.replace('/index.html', '')})`, eventos === 10 && testimonios === 7 && enIngles === 7, `eventos ${eventos} · testimonios ${testimonios} · lang=en ${enIngles}`);
  }

  /* HISTORIA: los seis reconocimientos curados, y ni un hueco pendiente
     fuera del press kit (que sigue en stand-by hasta el manual de marca) */
  {
    const premios = (readFileSync(path.join(DIST, 'historia/index.html'), 'utf8').match(/<li[^>]*class="premio /g) ?? []).length;
    ok('historia: los seis premios curados', premios === 6, String(premios));
    const conHueco = htmls
      .filter((h) => !path.relative(DIST, h).includes('prensa') && readFileSync(h, 'utf8').includes('class="hueco"'))
      .map((h) => path.relative(DIST, h));
    ok('sin huecos «pendiente de material» fuera del press kit', conHueco.length === 0, conHueco.join(' · '));
  }

  /* PRESS KIT OCULTO hasta el manual de marca: ni página ni enlaces */
  {
    const conEnlace = htmls
      .filter((h) => /href="[^"]*\/prensa\/?"/.test(readFileSync(h, 'utf8')))
      .map((h) => path.relative(DIST, h));
    const pagina = existsSync(path.join(DIST, 'prensa')) || existsSync(path.join(DIST, 'en/prensa'));
    ok('press kit oculto: sin página ni enlaces', !pagina && conEnlace.length === 0, `${pagina ? 'página publicada · ' : ''}${conEnlace.slice(0, 3).join(' · ')}`);
  }

  /* ========== SEO / GEO (auditoría sep 2026) ========== */

  /* MIGRACIÓN: cada ruta del sitemap de la web vieja (Squarespace) tiene una 301
     a una página que existe, y si lleva ancla, el ancla existe */
  {
    const reglas = [...readFileSync(path.join(DIST, '.htaccess'), 'utf8').matchAll(/^RedirectMatch 301 "([^"]+)" "([^"]+)"/gm)].map((m) => [new RegExp(m[1]), m[2]]);
    const viejas = readFileSync(new URL('./datos/urls-squarespace.txt', import.meta.url), 'utf8')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'));
    const fallos = [];
    for (const v of viejas) {
      const r = v.replace(/\/$/, '') || '/';
      if (r === '/') continue;
      const regla = reglas.find(([re]) => re.test(r));
      if (!regla) { fallos.push(`${v} sin 301`); continue; }
      const [ruta, ancla] = regla[1].split('#');
      const html = path.join(DIST, ruta, 'index.html');
      if (!existsSync(html)) { fallos.push(`${v} → ${regla[1]} (no existe)`); continue; }
      if (ancla && !readFileSync(html, 'utf8').includes(`id="${ancla}"`)) fallos.push(`${v} → #${ancla} (sin ancla)`);
    }
    ok(`migración: las ${viejas.length} URLs de Squarespace llevan 301 a una página que existe`, viejas.length > 600 && fallos.length === 0, fallos.slice(0, 3).join(' · '));
  }

  /* SITEMAP generado: todas las páginas indexables, ninguna que no exista */
  {
    const xml = readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
    const locs = [...xml.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1]);
    const inexistentes = locs.filter((l) => !existsSync(path.join(DIST, l, 'index.html')));
    const esperadas = ['/', '/historia/', '/escenarios/', '/libro/', '/noticias/', '/en/', '/en/escenarios/'];
    ok(
      'sitemap: páginas reales con hreflang, ninguna inexistente',
      locs.length >= 30 && inexistentes.length === 0 && esperadas.every((e) => locs.includes(e)) && xml.includes('hreflang="en"'),
      `${locs.length} URLs${inexistentes.length ? ' · inexistentes: ' + inexistentes.slice(0, 3).join(' ') : ''}`
    );
  }

  /* llms.txt para los motores generativos */
  {
    const llms = existsSync(path.join(DIST, 'llms.txt')) ? readFileSync(path.join(DIST, 'llms.txt'), 'utf8') : '';
    ok('llms.txt: quién es JJ, páginas clave, premios y prensa', /^# JJ de la Torre/.test(llms) && llms.includes('## Premios') && llms.includes('## Prensa destacada') && llms.includes('/escenarios/'), `${llms.length} caracteres`);
  }

  /* JSON-LD válido en todas las páginas indexables, con la entidad de cada una */
  {
    const tipos = (rel) => {
      const html = readFileSync(path.join(DIST, rel), 'utf8');
      return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])['@graph'].map((n) => n['@type']));
    };
    let invalidos = [];
    for (const h of htmls) {
      const rel = path.relative(DIST, h);
      if (rel === '404.html') continue;
      try {
        if (!tipos(rel).includes('Person')) invalidos.push(`${rel} sin Person`);
      } catch (e) {
        invalidos.push(`${rel}: ${e.message.slice(0, 40)}`);
      }
    }
    const art = htmls.map((h) => path.relative(DIST, h)).find((r) => r.startsWith('ideas/') && r !== 'ideas/index.html');
    const clave = {
      'index.html': 'WebSite',
      'libro/index.html': 'Book',
      'escenarios/index.html': 'FAQPage',
      'soy-jj/index.html': 'ProfilePage',
      'noticias/index.html': 'ItemList',
      [art]: 'BlogPosting',
    };
    for (const [rel, tipo] of Object.entries(clave)) if (!tipos(rel).includes(tipo)) invalidos.push(`${rel} sin ${tipo}`);
    ok('JSON-LD: válido en todas las páginas, con Person, Book, FAQPage, ProfilePage, ItemList y BlogPosting', invalidos.length === 0, invalidos.slice(0, 3).join(' · '));
  }

  /* H1 legible: el texto que leen buscadores e IA es la frase entera */
  {
    const leer = (rel) => {
      const h1 = readFileSync(path.join(DIST, rel), 'utf8').match(/<h1[^>]*aria-label="([^"]*)"[^>]*>([\s\S]*?)<\/h1>/);
      return [h1?.[1] ?? '', (h1?.[2] ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()];
    };
    const [esA, esT] = leer('index.html');
    const [enA, enT] = leer('en/index.html');
    ok('H1 de portada: texto real igual a la frase (sin palabras pegadas)', esA === esT && enA === enT, `«${esT}» · «${enT}»`);
  }

  /* enlaces internos con barra final: ninguna 301 interna */
  {
    let total = 0;
    const sinBarra = new Set();
    for (const h of htmls) {
      for (const [, href] of readFileSync(h, 'utf8').matchAll(/href="(\/[^"#?]*)(?:[#?][^"]*)?"/g)) {
        if (/\.[a-z0-9]{2,5}$/i.test(href)) continue;
        total++;
        if (!href.endsWith('/')) sinBarra.add(href);
      }
    }
    ok('enlaces internos con barra final (sin 301 en cada clic)', total > 500 && sinBarra.size === 0, `${total} enlaces · sin barra: ${[...sinBarra].slice(0, 3).join(' ')}`);
  }

  /* GOOGLE: los códigos de la web antigua están en TODAS las páginas de la build
     de producción, con el consentimiento DENEGADO antes de cargar ninguna etiqueta */
  {
    const COD = { ga4: 'G-DNYCZNXFRS', gtm: 'GTM-P4BVFG5D', ver: 'SOmZiVX3aNkdzrKqQQLJq_a1Jv6505A5Kbf0COlRrQg' };
    const faltan = [];
    for (const h of htmls) {
      const s2 = readFileSync(h, 'utf8');
      const rel = path.relative(DIST, h);
      const iDef = s2.indexOf("gtag('consent', 'default'");
      const iGtm = s2.indexOf('googletagmanager.com/gtm.js');
      if (!(s2.includes(COD.ga4) && s2.includes(COD.gtm) && s2.includes(COD.ver) && iDef > 0 && iDef < iGtm && /analytics_storage: 'denied'/.test(s2) && s2.includes('data-cookies-abrir'))) faltan.push(rel);
    }
    ok('Google: GA4, GTM y Search Console en todas las páginas, consentimiento denegado por defecto', faltan.length === 0, `${htmls.length} páginas${faltan.length ? ' · faltan: ' + faltan.slice(0, 3).join(' ') : ''}`);
    const es = readFileSync(path.join(DIST, 'index.html'), 'utf8').match(/<aside class="cookies"[\s\S]*?<\/aside>/)?.[0] ?? '';
    const en = readFileSync(path.join(DIST, 'en/index.html'), 'utf8').match(/<aside class="cookies"[\s\S]*?<\/aside>/)?.[0] ?? '';
    const txt = (x) => x.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    ok('aviso de cookies con texto y botones en ES y EN', /Rechazar/.test(es) && /Aceptar/.test(es) && /Reject/.test(en) && /Accept/.test(en) && txt(es).length > 120 && txt(en).length > 120);
  }

  /* INGLÉS SIN ESPAÑOL: ni un bloque de copy de marca en español en /en/.
     Se excluyen lo que es ajeno y literal (fichas y hemeroteca de prensa,
     testimonios, cita del lector, artículos) y los nombres de eventos. */
  {
    const ES = /\b(el|la|los|las|del|que|con|para|una|por|es|mi|tu|su|aprendí|más)\b/gi;
    const EN = /\b(the|of|and|with|for|your|my|is|are|that|to|in|from|I|a)\b/gi;
    const malos = [];
    for (const h of htmls) {
      const rel = path.relative(DIST, h);
      if (!rel.startsWith('en/') || rel.startsWith('en/ideas/') || rel.startsWith('en/noticias/') && rel !== 'en/noticias/index.html') continue;
      let m = readFileSync(h, 'utf8').match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
      m = m
        .replace(/<article[^>]*tarjeta-arch[\s\S]*?<\/article>/g, ' ')
        .replace(/<figure[^>]*(testimonio|lector-cita)[\s\S]*?<\/figure>/g, ' ')
        .replace(/<section[^>]*historico[\s\S]*?<\/section>/g, ' ')
        .replace(/<ul[^>]*eventos[\s\S]*?<\/ul>/g, ' ')
        .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ');
      for (const [, t] of m.matchAll(/>([^<>]{20,})</g)) {
        if ((t.match(ES) ?? []).length >= 3 && (t.match(ES) ?? []).length > (t.match(EN) ?? []).length) malos.push(`${rel}: ${t.trim().slice(0, 50)}`);
      }
    }
    ok('inglés: ningún bloque de copy en español en /en/', malos.length === 0, `${malos.length} · ${malos.slice(0, 2).join(' · ')}`);
  }

  /* +100 CHARLAS: la cifra acordada con el equipo, igual en toda la web */
  {
    const viejas = htmls
      .filter((h) => /(200\+?|doscient\w*|two hundred)\s*(charlas|escenarios|talks|keynotes|stages|events)|more than 200|más de 200|200 keynotes/i.test(readFileSync(h, 'utf8').replace(/<[^>]*>/g, ' ')))
      .map((h) => path.relative(DIST, h));
    ok('charlas: +100 en toda la web (ni rastro de la cifra vieja)', viejas.length === 0, viejas.slice(0, 4).join(' · '));
  }
}

/* ============================================================
 * B. NAVEGADOR REAL
 * ========================================================== */
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--disable-gpu', '--font-render-hinting=none', '--hide-scrollbars'],
});

async function newPage({ width = 1440, height = 900, reduced = false, js = true, sesionVista = true } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  if (!js) await page.setJavaScriptEnabled(false);
  /* cada pestaña nace con sessionStorage limpio; solo sembramos la marca si toca */
  await page.evaluateOnNewDocument((vista) => {
    try {
      if (vista) sessionStorage.setItem('jj-visto', '1');
      localStorage.setItem('jj-consent', 'denied'); /* sin aviso de cookies encima */
    } catch {}
  }, sesionVista);
  page.on('pageerror', (err) => ok(`JS error: ${err.message.slice(0, 90)}`, false));
  return page;
}

const scrollTo = (page, y) => page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
const scrollToSel = (page, sel, offset = -120) =>
  page.evaluate(
    ({ s, o }) => {
      const el = document.querySelector(s);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + o, behavior: 'instant' });
    },
    { s: sel, o: offset }
  );

async function shot(page, name) {
  await page.screenshot({ path: `${OUT}${name}.png` });
  console.log(`  📷 ${name}`);
}

/* Luma REAL del fondo detrás de un texto: oculta la capa de texto, fotografía
   esa misma zona (foto + velo ya compuestos por el navegador) y promedia el
   píxel. Es la única forma honesta de auditar «¿se lee sobre la imagen?». */
async function lumaDetras(page, selCapaTexto, selMedir) {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await sleep(120);
  const caja = await page.$eval(selMedir, (el) => {
    const r = el.getBoundingClientRect();
    const x = Math.max(0, r.x), y = Math.max(0, r.y);
    return { x, y, width: Math.max(1, Math.min(r.width, innerWidth - x)), height: Math.max(1, Math.min(r.height, innerHeight - y)) };
  });
  await page.evaluate((s) => { document.querySelector(s).style.visibility = 'hidden'; }, selCapaTexto);
  const buf = await page.screenshot({ clip: caja });
  await page.evaluate((s) => { document.querySelector(s).style.visibility = ''; }, selCapaTexto);
  const { data } = await sharp(buf).resize(1, 1, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
  return 0.2126 * data[0] + 0.7152 * data[1] + 0.0722 * data[2];
}

/* ------------------------------------------------------------
 * 1. PRELOADER — primera visita: cadencia y desaparición
 * ---------------------------------------------------------- */
{
  const page = await newPage({ sesionVista: false });
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  const visible = await page.$eval('[data-preloader]', (el) => el.isConnected).catch(() => false);
  ok('preloader presente en primera visita', visible === true);
  await sleep(2300);
  const fuera = await page.$('[data-preloader]');
  ok('preloader se retira en < 2.3 s', fuera === null);

  /* y NO vuelve en la segunda carga */
  await page.reload({ waitUntil: 'networkidle0' });
  const repite = await page.$('[data-preloader]');
  ok('preloader nunca en visitas repetidas', repite === null);
  await page.close();
}

/* ------------------------------------------------------------
 * 2. HOME — hero, esencia, paneles, CLS
 * ---------------------------------------------------------- */
{
  const page = await newPage();
  await page.evaluateOnNewDocument(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  await sleep(1800);

  const h1 = await page.$eval('h1', (el) => el.getAttribute('aria-label'));
  ok('hero: la frase completa', h1 === 'Nada de lo que importa ocurre por accidente.', h1 ?? '(sin aria-label)');

  const lineas = await page.$$eval('.hero-h1 .linea-split', (els) => els.length);
  const lumaHero = await lumaDetras(page, '.hero-inner', '.hero-h1');
  ok('hero: el velo deja legible el titular sobre la foto', lumaHero < 105, `luma ${lumaHero.toFixed(0)}`);
  ok('hero: líneas enmascaradas (SplitText)',lineas >= 5, `${lineas} líneas`);
  await shot(page, '01-hero-1440');

  /* CLS de carga (los saltos instantáneos a un pin del propio test
     fabrican shifts que ningún humano con scroll continuo genera) */
  const cls = await page.evaluate(() => window.__cls);
  ok('CLS de carga < 0.1', cls < 0.1, cls.toFixed(4));

  /* los CTAs y la credencial caben SIEMPRE en el primer viewport */
  const cabe900 = await page.evaluate(() => {
    const pie = document.querySelector('.hero-pie').getBoundingClientRect();
    return Math.round(pie.bottom) <= innerHeight;
  });
  await page.setViewport({ width: 1440, height: 800, deviceScaleFactor: 1 });
  await sleep(500);
  const cabe800 = await page.evaluate(() => {
    const pie = document.querySelector('.hero-pie').getBoundingClientRect();
    return Math.round(pie.bottom) <= innerHeight;
  });
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await sleep(400);
  ok('hero: CTAs y credencial visibles a 900 y 800 de alto', cabe900 && cabe800, `900:${cabe900} · 800:${cabe800}`);

  const sinCaps = await page.evaluate(() =>
    ['h1', '.kicker', '.nav-menu', '.fila-meta'].every((sel) => {
      const el = document.querySelector(sel);
      return !el || getComputedStyle(el).textTransform === 'none';
    })
  );
  ok('ni una mayúscula forzada (text-transform)', sinCaps);

  /* esencia: pin + palabras que se asientan */
  const pin = await page.$('.pin-spacer [data-esencia]');
  ok('esencia anclada (pin)', pin !== null);
  await page.evaluate(() => {
    const spacer = document.querySelector('.pin-spacer'); /* el primero es la esencia */
    const r = spacer.getBoundingClientRect();
    window.scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * 0.96, behavior: 'instant' });
  });
  await sleep(1100);
  const palabras = await page.$$eval('[data-esencia-palabra]', (els) =>
    els.map((e) => +parseFloat(getComputedStyle(e).opacity).toFixed(2))
  );
  ok('esencia: las palabras se asientan', palabras.every((o) => o > 0.85), palabras.join(' · '));
  await shot(page, '03-esencia-1440');

  /* la prueba: tarjetas desplegadas que viajan en horizontal */
  await scrollToSel(page, '[data-prueba]', -80);
  await sleep(900);
  const horizontal = await page.evaluate(() => ({
    modo: document.querySelector('[data-prueba]').classList.contains('is-horizontal'),
    tarjetas: document.querySelectorAll('[data-tarjeta]').length,
    infoVisible: [...document.querySelectorAll('.tarjeta-rol')].every((e) => e.textContent.length > 3),
  }));
  ok('la prueba: cuatro tarjetas desplegadas en raíl', horizontal.modo && horizontal.tarjetas === 4 && horizontal.infoVisible, JSON.stringify(horizontal));
  await shot(page, '04-prueba-inicio-1440');

  /* el scroll vertical conduce el viaje horizontal */
  const geoP = await page.evaluate(() => {
    const spacers = document.querySelectorAll('.pin-spacer');
    const sp = spacers[spacers.length - 1]; /* el segundo pin es la prueba */
    const r = sp.getBoundingClientRect();
    return { top: r.top + scrollY, dist: r.height - innerHeight };
  });
  const xEn = (f) => page.evaluate(() => getComputedStyle(document.querySelector('[data-pista]')).transform);
  await scrollTo(page, geoP.top + geoP.dist * 0.15);
  await sleep(800);
  const x1 = await xEn();
  await scrollTo(page, geoP.top + geoP.dist * 0.7);
  await sleep(800);
  const x2 = await xEn();
  const paso = await page.$eval('[data-prueba-paso]', (el) => el.textContent);
  ok('la prueba: el raíl viaja con el scroll', x1 !== x2 && x2.includes('matrix'), `${x1.slice(0, 22)}… → ${x2.slice(0, 22)}…`);
  ok('la prueba: el contador acompaña', paso === '03' || paso === '04', `paso=${paso}`);

  /* la tarjeta ENTERA es legible dentro del pin (foto + las dos frases) */
  const legible = await page.evaluate(() => {
    const t = [...document.querySelectorAll('[data-tarjeta]')].find((el) => {
      const r = el.getBoundingClientRect();
      return r.left >= -20 && r.right <= innerWidth + 20;
    });
    if (!t) return { ok: false, motivo: 'sin tarjeta en viewport' };
    const r = t.getBoundingClientRect();
    const l2 = t.querySelector('.tarjeta-l2').getBoundingClientRect();
    return { ok: r.top >= 0 && l2.bottom <= innerHeight, top: Math.round(r.top), l2b: Math.round(l2.bottom), vh: innerHeight };
  });
  ok('la prueba: la tarjeta entera se lee (nada cortado)', legible.ok === true, JSON.stringify(legible));
  await shot(page, '05b-prueba-viaje-1440');
  await scrollTo(page, geoP.top + geoP.dist + 200);
  await sleep(600);

  /* el lienzo recorre tonos: la esencia es el momento oscuro */
  await page.evaluate(() => {
    const spacer = document.querySelectorAll('.pin-spacer')[0]; /* primer pin: la esencia */
    const r = spacer.getBoundingClientRect();
    window.scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * 0.5, behavior: 'instant' });
  });
  await sleep(1100);
  const lumaOscuro = await page.evaluate(() => {
    const col = getComputedStyle(document.getElementById('fondo')).backgroundColor;
    const cv = document.createElement('canvas'); cv.width = cv.height = 1;
    const c = cv.getContext('2d'); c.fillStyle = col; c.fillRect(0, 0, 1, 1);
    const [rr, gg, bb] = c.getImageData(0, 0, 1, 1).data;
    return 0.2126 * rr + 0.7152 * gg + 0.0722 * bb;
  });
  ok('el lienzo muta a tinta en la esencia', lumaOscuro < 80, lumaOscuro.toFixed(0));
  await shot(page, '04-asientos-1440');

  /* al fondo del documento: el footer es una placa oscura propia y el
     cierre (crema) de encima conserva su texto legible. Regresión doble:
     antes el footer no oscurecía (blanco sobre crema) y luego el forzado
     del #fondo a tinta dejaba el cierre oscuro-sobre-oscuro. */
  await scrollTo(page, 1e7);
  await sleep(900);
  const legibBajo = await page.evaluate(() => {
    const luma = (col) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 1;
      const c = cv.getContext('2d'); c.fillStyle = col; c.fillRect(0, 0, 1, 1);
      const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const fondo = luma(getComputedStyle(document.getElementById('fondo')).backgroundColor);
    const pieBg = luma(getComputedStyle(document.querySelector('.pie')).backgroundColor);
    const cierre = luma(getComputedStyle(document.querySelector('.cierre-texto')).color);
    const pie = luma(getComputedStyle(document.querySelector('.pie-grande')).color);
    return { pieBg, contrasteCierre: Math.abs(fondo - cierre), contrastePie: Math.abs(pieBg - pie) };
  });
  ok(
    'al fondo: footer placa oscura y cierre legible (sin oscuro sobre oscuro)',
    legibBajo.pieBg < 80 && legibBajo.contrasteCierre > 90 && legibBajo.contrastePie > 90,
    JSON.stringify({ pieBg: legibBajo.pieBg.toFixed(0), cCierre: legibBajo.contrasteCierre.toFixed(0), cPie: legibBajo.contrastePie.toFixed(0) })
  );
  await shot(page, '05c-cierre-footer-1440');

  await page.close();
}

/* ------------------------------------------------------------
 * 3. MENÚ + NAV
 * ---------------------------------------------------------- */
{
  const page = await newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  await sleep(400);

  await page.click('[data-menu-abrir]');
  await sleep(900);
  const abierto = await page.$eval('[data-menu]', (el) => el.dataset.abierto);
  const items = await page.$$eval('[data-menu-item]', (els) => els.length);
  ok('menú abre como pieza (con Premios y Contacto dentro)', abierto === 'true' && items === 11, `items=${items}`);
  await shot(page, '05-menu-1440');

  await page.keyboard.press('Escape');
  await sleep(1500); // la cortina tarda ~0.95 s en recogerse
  const cerrado = await page.$eval('[data-menu]', (el) => el.dataset.abierto);
  ok('menú cierra con Escape', cerrado === 'false');

  /* PREMIOS: la sección vive al final de Historia y el equipo no la encontraba.
     Desde el menú de cualquier página se aterriza con el título a la vista. */
  await page.click('[data-menu-abrir]');
  await sleep(900);
  await page.evaluate(() => {
    const a = [...document.querySelectorAll('[data-menu] a')].find((x) => /\/historia\/?#premios$/.test(x.getAttribute('href') ?? ''));
    a?.click();
  });
  await sleep(2600);
  const aterrizaje = await page.evaluate(() => {
    const t = document.querySelector('#premios-titulo');
    const r = t?.getBoundingClientRect();
    return { ruta: location.pathname + location.hash, top: r ? Math.round(r.top) : null, vh: innerHeight };
  });
  ok(
    'premios: el menú aterriza en la sección con el título a la vista',
    /\/historia\/?#premios$/.test(aterrizaje.ruta) && aterrizaje.top !== null && aterrizaje.top >= 0 && aterrizaje.top < aterrizaje.vh * 0.6,
    JSON.stringify(aterrizaje)
  );
  await shot(page, '05d-premios-desde-menu-1440');

  /* la píldora: siempre visible, vidrio al despegar, orden Menú·Contacto·idioma */
  await scrollTo(page, 1600);
  await sleep(700);
  const pildora = await page.evaluate(() => {
    const nav = document.querySelector('[data-nav]');
    const fila = nav.querySelector('.nav-fila');
    const cs = getComputedStyle(fila);
    const fin = [...nav.querySelectorAll('.nav-fin > *')].map((e) => e.className.split(' ')[0]);
    return {
      visible: nav.getBoundingClientRect().top >= 0,
      vidrio: cs.backdropFilter.includes('blur'),
      radio: cs.borderRadius,
      orden: fin.join(','),
    };
  });
  ok(
    'nav: píldora siempre visible con vidrio y orden pedido',
    pildora.visible && pildora.vidrio && pildora.radio.includes('999') && pildora.orden === 'nav-menu,nav-contacto,nav-lang',
    JSON.stringify(pildora)
  );
  await page.close();
}

/* ------------------------------------------------------------
 * 4. HISTORIA — topónimos, máscaras, bio
 * ---------------------------------------------------------- */
{
  const page = await newPage();
  await page.goto(`${BASE}/historia/`, { waitUntil: 'networkidle0' });
  await sleep(900);

  const cruces = await page.$$eval('[data-capitulo]', (els) => els.length);
  ok('historia: seis cruces', cruces === 6, String(cruces));

  await scrollToSel(page, '[data-capitulo]:nth-child(3)', -200);
  await sleep(900);
  const lugarT = await page.$eval('[data-capitulo]:nth-child(3) [data-lugar]', (el) => getComputedStyle(el).transform);
  ok('historia: topónimo con parallax', lugarT.startsWith('matrix'), lugarT.slice(0, 28));

  const clip = await page.$eval('[data-capitulo]:nth-child(3) [data-capitulo-foto]', (el) => getComputedStyle(el).clipPath);
  ok('historia: foto con máscara viva', clip.includes('inset'), clip.slice(0, 40));
  await shot(page, '06-historia-1440');

  const bio = await page.evaluate(async () => (await fetch('/jj-de-la-torre-bio.pdf', { method: 'HEAD' })).status);
  ok('bio PDF existe (cero enlaces rotos)', bio === 200, `HTTP ${bio}`);
  await page.close();
}

/* ------------------------------------------------------------
 * 5. IDEAS + LIBRO
 * ---------------------------------------------------------- */
{
  const page = await newPage();
  await page.goto(`${BASE}/ideas/`, { waitUntil: 'networkidle0' });
  await sleep(800);
  /* el archivo importado: 9 artículos, cada ficha con destino y sin cuerpo de terceros */
  const fichas = await page.$$eval('.tarjeta-arch', (els) =>
    els.map((e) => {
      const a = e.querySelector('a');
      return {
        href: a?.getAttribute('href') ?? '',
        externo: a?.getAttribute('target') === '_blank',
        rel: a?.getAttribute('rel') ?? '',
        titulo: (e.querySelector('.ta-titulo')?.textContent ?? '').trim().length,
      };
    })
  );
  ok('ideas: el archivo publica fichas', fichas.length >= 9, `${fichas.length} fichas`);
  ok(
    'archivo: toda ficha tiene destino, título y rel=noopener si es externa',
    fichas.length > 0 &&
      fichas.every((f) => f.href && f.titulo > 0 && (!f.externo || f.rel.includes('noopener'))),
    `${fichas.filter((f) => f.externo).length} externas`
  );
  await shot(page, '07-ideas-1440');

  await scrollToSel(page, '[data-newsletter]', -300);
  await page.type('#news-email', 'esto-no-es-un-correo');
  await page.click('[data-newsletter] button[type="submit"]');
  await sleep(250);
  const err = await page.$eval('[data-newsletter] [data-msg]', (el) => el.dataset.state);
  ok('newsletter rechaza correo inválido', err === 'error');
  await page.close();
}

{
  const page = await newPage();
  await page.goto(`${BASE}/libro/`, { waitUntil: 'networkidle0' });
  await sleep(900);
  const estado = await page.evaluate(() => ({
    cover: document.querySelector('.cab-libro img')?.naturalWidth > 0,
    caps: document.querySelectorAll('.indice .fila--cap').length,
    amazon: document.querySelector('a[href*="amazon"]')?.href.startsWith('https://www.amazon.com'),
  }));
  ok('libro: portada real, seis capítulos, Amazon', estado.cover && estado.caps === 6 && estado.amazon, JSON.stringify(estado));
  await shot(page, '08-libro-1440');
  await page.close();
}

/* ------------------------------------------------------------
 * 6. ESCENARIOS — hover revela el teatro, marquee, formulario
 * ---------------------------------------------------------- */
{
  const page = await newPage();
  await page.goto(`${BASE}/escenarios/`, { waitUntil: 'networkidle0' });
  await sleep(900);

  const talks = await page.$$eval('[data-talk]', (els) => els.length);
  ok('escenarios: cuatro talks', talks === 4, String(talks));

  await scrollToSel(page, '[data-talks]', -140);
  await sleep(600);
  const fila2 = await page.$('[data-talk="1"]');
  const box = await fila2.boundingBox();
  await page.mouse.move(box.x + 200, Math.min(box.y + box.height / 2, 880));
  await sleep(800);
  const fotoViva = await page.$eval('[data-talk-foto] img[data-img="1"]', (el) => parseFloat(getComputedStyle(el).opacity));
  ok('escenarios: la foto respira tras la talk', fotoViva > 0.8, `opacity=${fotoViva}`);
  await shot(page, '09-escenarios-1440');

  const marquee = await page.$('.marquee-pista');
  ok('marquee de escenarios presente', marquee !== null);

  /* el reel: el póster es JJ en escena (fotograma del propio reel), casi opaco */
  await scrollToSel(page, '.reel', -60);
  await sleep(700);
  const poster = await page.$eval('.reel .vembed-poster', (el) => ({
    src: el.currentSrc.split('/').pop(),
    cargado: el.naturalWidth > 0,
    opacidad: +parseFloat(getComputedStyle(el).opacity).toFixed(2),
  }));
  ok('reel: póster con JJ en escena, visible antes del play', poster.cargado && /reel-poster/.test(poster.src) && poster.opacidad >= 0.85, JSON.stringify(poster));

  /* escenarios recientes: diez fichas con foto real (lazy: hay que llegar) */
  await scrollToSel(page, '.eventos', -100);
  await sleep(1200);
  const fotosEv = await page.$$eval('.ev-foto img', (els) => els.filter((i) => i.complete && i.naturalWidth > 0).length);
  ok('escenarios recientes: las diez fotos cargan', fotosEv === 10, `${fotosEv}/10`);
  await shot(page, '09b-eventos-1440');
  await scrollToSel(page, '.test-destacado', -120);
  await sleep(700);
  await shot(page, '09c-testimonios-1440');

  /* formulario: vacío marca, lleno (stub) confirma */
  await scrollToSel(page, '#evento', -100);
  await page.click('[data-evento] button[type="submit"]');
  await sleep(250);
  const errores = await page.$eval('[data-evento] [data-campo]', (el) => el.dataset.error);
  ok('evento: vacío marca el campo', errores === 'true');

  await page.evaluate(() => {
    window.fetch = async () => new Response('{}', { status: 200 });
  });
  await page.type('#ev-nombre', 'Carmen Ejemplo');
  await page.type('#ev-email', 'correo-sin-arroba');
  await page.type('#ev-msg', 'Queremos a JJ en nuestro encuentro anual de liderazgo.');
  await page.click('[data-evento] button[type="submit"]');
  await sleep(250);
  const emailMal = await page.$eval('#ev-email', (el) => el.closest('[data-campo]').dataset.error);
  ok('evento: email sin formato válido se rechaza', emailMal === 'true');
  await page.click('#ev-email', { clickCount: 3 });
  await page.type('#ev-email', 'carmen@ejemplo.com');
  await page.click('[data-evento] button[type="submit"]');
  await sleep(600);
  const done = await page.$eval('[data-form-done]', (el) => !el.hidden);
  ok('evento: confirmación visible', done);
  await shot(page, '10-evento-1440');
  await page.close();
}

/* ------------------------------------------------------------
 * 7. MENTORÍA + RAVEN (la quietud) + SOY JJ (el vinilo)
 * ---------------------------------------------------------- */
{
  const page = await newPage();
  await page.goto(`${BASE}/mentoria/`, { waitUntil: 'networkidle0' });
  await sleep(700);
  const formas = await page.$$eval('.forma', (els) => els.length);
  const puerta = await page.evaluate(() => {
    const a = document.querySelector('main a[href$="/raven"], main a[href$="/raven/"]');
    return { texto: a?.textContent.trim() ?? '', marca: a?.querySelector('svg[aria-label="Raven"]') !== null };
  });
  ok('mentoría: tres formas y la puerta lleva el wordmark', formas === 3 && puerta.marca, JSON.stringify(puerta));
  await shot(page, '11-mentoria-1440');
  await page.close();
}

{
  const page = await newPage();
  await page.goto(`${BASE}/raven/`, { waitUntil: 'networkidle0' });
  await sleep(700);
  const quietud = await page.evaluate(() => ({
    pins: document.querySelectorAll('.pin-spacer').length,
    fotos: document.querySelectorAll('main img').length,
    enlace: document.querySelector('main a[href^="https://raven.inc"]') !== null,
    marca: document.querySelector('main svg[aria-label="Raven"]') !== null,
  }));
  ok('raven: quieta, con su wordmark oficial presidiendo', quietud.pins === 0 && quietud.fotos === 0 && quietud.enlace && quietud.marca, JSON.stringify(quietud));
  await shot(page, '12-raven-1440');
  await page.close();
}

{
  const page = await newPage();
  await page.goto(`${BASE}/soy-jj/`, { waitUntil: 'networkidle0' });
  await sleep(900);
  await shot(page, '13-soy-1440');
  await scrollToSel(page, '[data-vinilo]', -400);
  await sleep(400);
  await page.click('[data-vinilo]');
  await sleep(300);
  const sonando = await page.$eval('[data-vinilo]', (el) => el.getAttribute('aria-pressed'));
  await page.click('[data-vinilo]');
  const parado = await page.$eval('[data-vinilo]', (el) => el.getAttribute('aria-pressed'));
  ok('vinilo: opt-in y reversible', sonando === 'true' && parado === 'false', `${sonando}→${parado}`);
  await shot(page, '14-vinilo-1440');
  await page.close();
}

/* ------------------------------------------------------------
 * 8. EN + 404
 * ---------------------------------------------------------- */
{
  const page = await newPage();
  await page.goto(`${BASE}/en/`, { waitUntil: 'networkidle0' });
  await sleep(1200);
  const h1 = await page.$eval('h1', (el) => el.getAttribute('aria-label'));
  ok('EN: hero traducido', h1 === 'Nothing that matters happens by accident.', h1 ?? '');
  await page.close();
}

{
  const page = await newPage();
  await page.goto(`${BASE}/404`, { waitUntil: 'networkidle0' });
  await sleep(1500);
  const punto = await page.$eval('.nf-punto', (el) => getComputedStyle(el).transform);
  ok('404: el punto se cae (su propia pieza)', punto.startsWith('matrix'), punto.slice(0, 30));
  await shot(page, '15-404-1440');
  await page.close();
}

/* ------------------------------------------------------------
 * 9. MÓVIL 390
 * ---------------------------------------------------------- */
{
  const page = await newPage({ width: 390, height: 844 });
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  await sleep(1500);
  const overflow = await page.evaluate(() => document.scrollingElement.scrollWidth);
  ok('móvil: sin desborde horizontal', overflow <= 390, `${overflow}px`);
  const fondoMovil = await page.$eval('.hero-foto', (el) => ({
    ancho: Math.round(el.getBoundingClientRect().width),
    cargada: el.naturalWidth > 0,
  }));
  ok('móvil: el fondo del hero carga a sangre', fondoMovil.cargada && fondoMovil.ancho >= 380, JSON.stringify(fondoMovil));
  const lumaMovil = await lumaDetras(page, '.hero-inner', '.hero-h1');
  ok('móvil: el velo deja legible el titular sobre la foto', lumaMovil < 110, `luma ${lumaMovil.toFixed(0)}`);
  await shot(page, '20-hero-movil-390');

  await page.click('[data-menu-abrir]');
  await sleep(900);
  await shot(page, '21-menu-movil-390');
  await page.keyboard.press('Escape');
  await sleep(500);

  await page.goto(`${BASE}/historia/`, { waitUntil: 'networkidle0' });
  await sleep(900);
  await scrollToSel(page, '[data-capitulo]:nth-child(2)', -100);
  await sleep(700);
  await shot(page, '22-historia-movil-390');
  await page.close();
}

/* ------------------------------------------------------------
 * 10. REDUCED MOTION + SIN JS — versiones dignas
 * ---------------------------------------------------------- */
{
  const page = await newPage({ reduced: true, sesionVista: false });
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  await sleep(600);
  const estado = await page.evaluate(() => ({
    preloader: document.querySelector('[data-preloader]') === null,
    pins: document.querySelectorAll('.pin-spacer').length,
    esencia: [...document.querySelectorAll('[data-esencia-palabra]')].every(
      (e) => parseFloat(getComputedStyle(e).opacity) === 1
    ),
    h1: document.querySelector('h1').offsetHeight > 0,
  }));
  ok(
    'reduced: sin preloader, sin pin; esencia plena',
    estado.preloader && estado.pins === 0 && estado.esencia && estado.h1,
    JSON.stringify(estado)
  );
  await shot(page, '30-reduced-1440');
  await page.close();
}

{
  const page = await newPage({ js: false });
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  const estado = await page.evaluate(() => ({
    h1: document.querySelector('h1')?.offsetHeight > 0,
    navPlano: document.querySelectorAll('.nav-plano-lista a').length,
    esencia: [...document.querySelectorAll('[data-esencia-palabra]')].every((e) => e.offsetHeight > 0),
  }));
  ok('sin JS: frase, esencia y nav plano dignos', estado.h1 && estado.navPlano === 10 && estado.esencia, JSON.stringify(estado));
  await shot(page, '31-sinjs-1440');
  await page.close();
}

/* ============================================================ */
await browser.close();

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} comprobaciones en verde`);
if (failed.length) {
  console.log('FALLOS:');
  failed.forEach((f) => console.log(`  ✗ ${f.name} ${f.detail}`));
  process.exit(1);
}
