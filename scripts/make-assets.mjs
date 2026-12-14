/**
 * Genera los assets diseñados: favicons PNG, imágenes OG y el bio-PDF
 * para eventos. El copy sale de src/data/jj.json.
 *
 * Uso: node --experimental-strip-types scripts/make-assets.mjs [favicons|og|bio]
 *      (sin argumento, todo; con uno, solo ese paso)
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';
import puppeteer from 'puppeteer-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(root, 'public');
import { CHROME } from './chrome.mjs';

const jj = (await import(path.join(root, 'src/data/jj.json'), { with: { type: 'json' } })).default;

/* ------------------------------------------------------------ favicons */
async function favicons() {
  const svg = path.join(pub, 'favicon.svg');
  await sharp(svg, { density: 300 }).resize(32, 32).png().toFile(path.join(pub, 'favicon-32.png'));
  await sharp(svg, { density: 300 }).resize(180, 180).png().toFile(path.join(pub, 'apple-touch-icon.png'));
  console.log('✓ favicons');
}

/* ------------------------------------------------------------ OG */
function og(lang) {
  const url = `file://${path.join(root, 'scripts/assets/og.html')}?lang=${lang}`;
  const out = path.join(pub, `og-${lang}.png`);
  execFileSync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--screenshot=${out}`,
    '--window-size=1200,630',
    '--virtual-time-budget=4000',
    url,
  ], { stdio: 'pipe' });
  console.log(`✓ og-${lang}.png`);
}

/* ------------------------------------------------------------ bio PDF */
function bioHtml() {
  const c = jj.cifras;
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<style>
  @font-face { font-family:'Hanken Grotesk'; src:url('../../public/fonts/hanken-var.woff2') format('woff2-variations'); font-weight:100 900; }
  @page { size: A4; margin: 0; }
  * { margin: 0; box-sizing: border-box; }
  html, body { background: #f4f1ea; color: #3a342c; }
  body { font-family:'Hanken Grotesk', sans-serif; font-size: 10.5pt; line-height: 1.55; padding: 20mm 22mm; height: 297mm; display: flex; flex-direction: column; }
  .top { display:flex; justify-content:space-between; align-items:baseline; border-bottom: 0.6mm solid #3a342c; padding-bottom: 4mm; }
  .marca { font-weight: 660; font-size: 11pt; }
  .punto { color:#d24a23; }
  .meta { font-size: 8.5pt; color: #8d8273; font-weight: 560; }
  h1 { margin-top: 16mm; font-size: 28pt; font-weight: 750; line-height: 1.0; letter-spacing: -0.02em; max-width: 150mm; }
  h1 .acento { color: #d24a23; }
  .quien { margin-top: 8mm; font-size: 12pt; font-weight: 460; line-height: 1.5; color: #564e42; max-width: 152mm; }
  .cifras { margin-top: 12mm; display: grid; grid-template-columns: repeat(4, 1fr); gap: 6mm; }
  .cifra b { display:block; font-size: 22pt; font-weight: 740; letter-spacing: -0.02em; }
  .cifra span { font-size: 8.5pt; color: #6b6155; font-weight: 560; }
  .bloque { margin-top: 10mm; }
  .bloque h2 { font-size: 9pt; font-weight: 640; text-transform: uppercase; letter-spacing: 0.06em; color: #8d8273; margin-bottom: 2.5mm; }
  .bloque h2::before { content:''; display:inline-block; width: 6mm; height: 0.7mm; background:#d24a23; margin-right: 2.5mm; vertical-align: 1mm; }
  .bloque p { color:#564e42; max-width: 158mm; }
  .pie { margin-top: auto; border-top: 0.3mm solid #c9c0b1; padding-top: 4mm; display:flex; justify-content:space-between; font-size: 8.5pt; color:#8d8273; font-weight:560; }
</style>
</head>
<body>
  <div class="top">
    <span class="marca">JJ de la Torre<span class="punto">.</span></span>
    <span class="meta">Bio para eventos · jjdelatorre.co</span>
  </div>

  <h1>Nada de lo que importa ocurre por <span class="acento">accidente.</span></h1>

  <p class="quien">Juan José “JJ” de la Torre ha vivido la transformación desde todos los asientos de la mesa:
  directivo en multinacionales de cuatro continentes (IBM, Orange, TeliaSonera, Etisalat, Booz & Company),
  consultor estratégico, fundador de tres startups —las tres vendidas—, inversor ángel, mentor de más de 150
  compañías y autor de <i>Transformation. Designed.</i> (Silver Award, Nonfiction Book Awards). Creó la primera
  incubadora TIC de Arabia Saudí y el primer acelerador 360 de Oriente Medio, y ha asesorado a Naciones Unidas
  y a la OCDE. En 2022 fundó Raven y hoy vive en Madrid. Sostiene una sola convicción, aplicable a una empresa,
  una carrera o un país: el cambio se diseña.</p>

  <div class="cifras">
    <div class="cifra"><b>${c.anios}</b><span>años · ${c.continentes} continentes</span></div>
    <div class="cifra"><b>${c.startups}</b><span>startups fundadas y vendidas</span></div>
    <div class="cifra"><b>${c.mentorias}</b><span>compañías mentorizadas</span></div>
    <div class="cifra"><b>${c.keynotes}</b><span>escenarios en ES y EN</span></div>
  </div>

  <div class="bloque">
    <h2>Temas</h2>
    <p>Transformación diseñada · la trampa de la transformación digital · el diseño como capacidad organizativa · liderar lo que no se puede predecir · IA en tres niveles.</p>
  </div>

  <div class="bloque">
    <h2>Contacto</h2>
    <p>contact@jjdelatorre.co · linkedin.com/in/delatorrejj</p>
  </div>

  <div class="pie">
    <span>JJ de la Torre — Madrid</span>
    <span>El cambio se diseña.</span>
  </div>
</body>
</html>`;
}

/* con puppeteer y no con `chrome --print-to-pdf`: la vía de línea de comandos
   se queda colgada con --virtual-time-budget en Chrome reciente (sep 2026) */
async function bioPdf() {
  const tmp = path.join(root, 'scripts/assets/.bio.html');
  writeFileSync(tmp, bioHtml());
  const out = path.join(pub, 'jj-de-la-torre-bio.pdf');
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--disable-gpu'] });
  try {
    const page = await browser.newPage();
    await page.goto(`file://${tmp}`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: out, printBackground: true, preferCSSPageSize: true });
  } finally {
    await browser.close();
    rmSync(tmp, { force: true });
  }
  console.log('✓ jj-de-la-torre-bio.pdf');
}

mkdirSync(pub, { recursive: true });
const solo = process.argv[2];
if (!solo || solo === 'favicons') await favicons();
if (!solo || solo === 'og') {
  og('es');
  og('en');
}
if (!solo || solo === 'bio') await bioPdf();
console.log('Assets listos.');
