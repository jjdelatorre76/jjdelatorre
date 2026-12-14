/**
 * AUDITORÍA RESPONSIVE — todas las páginas × todos los anchos.
 * Checks programáticos:
 *   1. sin desborde horizontal
 *   2. ningún titular recortado (scrollWidth > clientWidth)
 *   3. nada tapa textos ni CTAs (hit-test con elementFromPoint)
 *   4. botones con área táctil digna (≥ 40px de alto)
 *   5. imágenes del viewport cargadas
 * Y hojas de contacto por página (.shots/resp-*.png) para revisión visual.
 *
 * Móvil/tablet se emulan con TÁCTIL real (hasTouch): se ejercita la
 * rama coarse del engine (sin cursor, sin trail, raíl nativo).
 *
 * Uso: node scripts/responsive.mjs   (server en :4321)
 */

import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://localhost:4321';
import { CHROME } from './chrome.mjs';
const OUT = new URL('../.shots/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [
  { w: 360, h: 740, touch: true },
  { w: 390, h: 844, touch: true },
  { w: 768, h: 1024, touch: true },
  { w: 1024, h: 768, touch: false },
  { w: 1280, h: 720, touch: false },
  { w: 1440, h: 900, touch: false },
  { w: 1920, h: 1080, touch: false },
];

const PAGES = [
  '/',
  '/historia/',
  '/ideas/',
  '/noticias/',
  /* una entrada de vídeo: el embed diferido es el único caso con página propia */
  '/noticias/broadband-world-forum-2011/',
  '/libro/',
  '/escenarios/',
  '/mentoria/',
  '/raven/',
  '/soy-jj/',
  '/404',
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fallos = [];
const nota = (pagina, vp, tipo, detalle) => {
  fallos.push({ pagina, vp, tipo, detalle });
  console.log(`  ✗ [${vp}] ${pagina} — ${tipo}: ${detalle}`);
};

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--disable-gpu', '--font-render-hinting=none', '--hide-scrollbars'],
});

const hojas = {}; // pagina -> [{vp, buf}]

for (const pagina of PAGES) {
  console.log(`\n— ${pagina}`);
  hojas[pagina] = [];

  for (const { w, h, touch } of VIEWPORTS) {
    const vp = `${w}×${h}`;
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
    await page.evaluateOnNewDocument(() => {
      try {
        sessionStorage.setItem('jj-visto', '1');
        localStorage.setItem('jj-consent', 'denied');
      } catch {}
    });
    page.on('pageerror', (err) => nota(pagina, vp, 'JS error', err.message.slice(0, 80)));

    await page.goto(`${BASE}${pagina}`, { waitUntil: 'networkidle0' });
    await sleep(1300);

    /* recorrer la página entera para disparar todos los revelados */
    const alto = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < alto; y += Math.round(h * 0.8)) {
      await page.evaluate((t) => window.scrollTo({ top: t, behavior: 'instant' }), y);
      await sleep(140);
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await sleep(700);

    /* 1. desborde horizontal */
    const overflow = await page.evaluate(() => document.scrollingElement.scrollWidth);
    if (overflow > w) nota(pagina, vp, 'desborde', `${overflow}px > ${w}px`);

    /* 2. titulares recortados */
    const recortes = await page.evaluate(() =>
      [...document.querySelectorAll('h1, h2, h3, .hero-linea, .esencia-palabra, .pie-grande')]
        .filter((el) => el.scrollWidth > el.clientWidth + 2)
        .map((el) => `${el.className.split(' ')[0] || el.tagName}: «${(el.textContent ?? '').trim().slice(0, 26)}»`)
    );
    recortes.forEach((r) => nota(pagina, vp, 'titular recortado', r));

    /* 3. nada tapa textos ni CTAs (hit-test al centro del elemento) */
    const tapados = await page.evaluate(async () => {
      const objetivos = [
        ...document.querySelectorAll('h1, .kicker, .accion-caja, .accion, .hero-credencial, .tarjeta-rol, .fila-titulo'),
      ].slice(0, 40);
      const malos = [];
      for (const el of objetivos) {
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 60));
        const rect = el.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) continue;
        const x = rect.left + rect.width / 2;
        const y = rect.top + Math.min(rect.height / 2, 24);
        if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
        const hit = document.elementFromPoint(x, y);
        if (!hit) continue;
        if (el.contains(hit) || hit.contains(el)) continue;
        /* la nav fija puede pasar por encima en mitad de scroll: solo es fallo
           si el elemento está en reposo bajo ella (centro de viewport) */
        if (hit.closest('[data-nav]') && y < 90) continue;
        malos.push(
          `«${(el.textContent ?? '').trim().slice(0, 22)}» tapado por ${hit.tagName}.${(hit.className?.toString() ?? '').split(' ')[0]}`
        );
      }
      return malos;
    });
    tapados.forEach((t) => nota(pagina, vp, 'texto tapado', t));

    /* 4. área táctil de los botones */
    const enanos = await page.evaluate(() =>
      [...document.querySelectorAll('.accion-caja, .nav-menu, .menu-cerrar, .vinilo-toggle, button[type="submit"]')]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.height > 0 && r.height < 40;
        })
        .map((el) => `${(el.textContent ?? '').trim().slice(0, 18)}: ${Math.round(el.getBoundingClientRect().height)}px`)
    );
    enanos.forEach((e) => nota(pagina, vp, 'botón pequeño', e));

    /* 5. imágenes rotas */
    const rotas = await page.evaluate(() =>
      [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth === 0 && i.offsetParent !== null).length
    );
    if (rotas > 0) nota(pagina, vp, 'imágenes rotas', String(rotas));

    /* captura de página completa para la hoja de contacto */
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await sleep(500);
    const buf = await page.screenshot({ fullPage: true });
    hojas[pagina].push({ vp: `${w}`, buf });

    await page.close();
  }
}

/* hojas de contacto: cada página, todos los anchos lado a lado */
for (const [pagina, capturas] of Object.entries(hojas)) {
  const W = 320;
  const piezas = [];
  let x = 6;
  /* el lienzo tiene tope: páginas muy largas (el archivo son 45 fichas) hay que
     recortarlas por arriba o sharp revienta al componer una pieza más alta */
  const TOPE = 16000;
  let maxH = 0;
  for (const { buf } of capturas) {
    const img = sharp(buf);
    const meta = await img.metadata();
    const hpx = Math.round((W * meta.height) / meta.width);
    const alto = Math.min(hpx, TOPE - 12);
    let pieza = img.resize(W, hpx);
    if (alto < hpx) pieza = sharp(await pieza.toBuffer()).extract({ left: 0, top: 0, width: W, height: alto });
    piezas.push({ input: await pieza.toBuffer(), left: x, top: 6, hpx: alto });
    x += W + 6;
    maxH = Math.max(maxH, alto);
  }
  const lienzo = sharp({
    create: { width: x, height: Math.min(maxH + 12, TOPE), channels: 3, background: { r: 24, g: 22, b: 19 } },
  });
  const nombre = pagina === '/' ? 'home' : pagina.replaceAll('/', '');
  await lienzo.composite(piezas).png().toFile(`${OUT}resp-${nombre}.png`);
  console.log(`🗺  resp-${nombre}.png`);
}

await browser.close();

console.log(`\n${fallos.length === 0 ? '✓ responsive limpio en todas las páginas y anchos' : `${fallos.length} hallazgos`}`);
process.exit(fallos.length ? 1 : 0);
