/**
 * FILMSTRIP — auditoría frame a frame de la coreografía.
 * Captura secuencias (scroll, FLIP, menú, esencia) y las monta en
 * hojas de contacto (.shots/film-*.png) para revisión visual dura.
 *
 * Uso: node scripts/filmstrip.mjs   (server en :4321)
 */

import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://localhost:4321';
import { CHROME } from './chrome.mjs';
const OUT = new URL('../.shots/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--disable-gpu', '--font-render-hinting=none', '--hide-scrollbars'],
});

async function nuevaPagina() {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument(() => {
    try {
      sessionStorage.setItem('jj-visto', '1');
      localStorage.setItem('jj-consent', 'denied');
    } catch {}
  });
  return page;
}

/* montar N frames en una hoja de contacto */
async function hoja(nombre, frames, porFila = 4) {
  const w = 480;
  const h = Math.round((w * 900) / 1440);
  const filas = Math.ceil(frames.length / porFila);
  const sep = 6;
  const lienzo = sharp({
    create: {
      width: porFila * w + (porFila + 1) * sep,
      height: filas * h + (filas + 1) * sep,
      channels: 3,
      background: { r: 24, g: 22, b: 19 },
    },
  });
  const piezas = await Promise.all(
    frames.map(async (buf, i) => ({
      input: await sharp(buf).resize(w, h).toBuffer(),
      left: sep + (i % porFila) * (w + sep),
      top: sep + Math.floor(i / porFila) * (h + sep),
    }))
  );
  await lienzo.composite(piezas).png().toFile(`${OUT}film-${nombre}.png`);
  console.log(`🎞  film-${nombre}.png (${frames.length} frames)`);
}

/* --- 1. el viaje de scroll completo de la home ---------------- */
{
  const page = await nuevaPagina();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  await sleep(1600);
  const alto = await page.evaluate(() => document.body.scrollHeight - innerHeight);
  const frames = [];
  const N = 12;
  for (let i = 0; i < N; i++) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), (alto * i) / (N - 1));
    await sleep(750);
    frames.push(await page.screenshot());
  }
  await hoja('scroll-home', frames, 4);
  await page.close();
}

/* --- 2. la prueba: el viaje horizontal, frame a frame ------------ */
{
  const page = await nuevaPagina();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  await sleep(1200);
  const geo = await page.evaluate(() => {
    const spacers = document.querySelectorAll('.pin-spacer');
    const sp = spacers[spacers.length - 1];
    const r = sp.getBoundingClientRect();
    return { top: r.top + scrollY, dist: r.height - innerHeight };
  });
  const frames = [];
  const N = 10;
  for (let i = 0; i < N; i++) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), geo.top + (geo.dist * i) / (N - 1));
    await sleep(750);
    frames.push(await page.screenshot());
  }
  await hoja('viaje-prueba', frames, 4);
  await page.close();
}

/* --- 3. el menú: cortina de tinta, frame a frame ---------------- */
{
  const page = await nuevaPagina();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  await sleep(800);
  const frames = [await page.screenshot()];
  await page.click('[data-menu-abrir]');
  for (let i = 0; i < 6; i++) {
    await sleep(140);
    frames.push(await page.screenshot());
  }
  await hoja('menu', frames, 4);
  await page.close();
}

/* --- 4. la esencia: las palabras se asientan --------------------- */
{
  const page = await nuevaPagina();
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  await sleep(900);
  const geo = await page.evaluate(() => {
    const spacer = document.querySelector('.pin-spacer');
    const r = spacer.getBoundingClientRect();
    return { top: r.top + scrollY, dist: r.height - innerHeight };
  });
  const frames = [];
  const N = 8;
  for (let i = 0; i < N; i++) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), geo.top + (geo.dist * i) / (N - 1));
    await sleep(700);
    frames.push(await page.screenshot());
  }
  await hoja('esencia', frames, 4);
  await page.close();
}

await browser.close();
console.log('Filmstrips listos en .shots/');
