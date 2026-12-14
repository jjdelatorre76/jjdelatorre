/**
 * Localiza Google Chrome para los scripts de QA y de assets (puppeteer-core no
 * lleva navegador propio). Orden: variable CHROME_PATH → rutas habituales de
 * macOS, Linux y Windows. Si no hay ninguno, el error dice qué hacer.
 */
import { existsSync } from 'node:fs';

const CANDIDATOS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
];

export function detectarChrome() {
  const elegido = process.env.CHROME_PATH || CANDIDATOS.find((p) => existsSync(p));
  if (!elegido || !existsSync(elegido)) {
    console.error('✗ No encuentro Google Chrome. Instálalo o indica su ruta: CHROME_PATH="/ruta/a/chrome" node scripts/…');
    process.exit(1);
  }
  return elegido;
}

export const CHROME = detectarChrome();
