/**
 * Comprueba TODOS los `fuente_externa` del archivo (web_old + web_old_extra).
 * Guarda el veredicto en scripts/datos/enlaces.json para que el importador lo
 * consuma sin volver a salir a la red.
 *
 * Un enlace se considera MUERTO si: no resuelve, da 4xx/5xx, o tarda demasiado.
 * 403/999 se marcan como "bloqueado" (el medio veta bots): el enlace se conserva,
 * porque para una persona sí funciona.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const RAIZ = new URL('..', import.meta.url).pathname;
const SALIDA = path.join(RAIZ, 'scripts/datos/enlaces.json');
const UA = { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36' };

const indices = [
  path.join(RAIZ, 'web_old/indice.json'),
  path.join(RAIZ, 'web_old_extra/indice.json'),
].filter(existsSync);

const urls = new Map();
for (const f of indices) {
  for (const e of JSON.parse(readFileSync(f, 'utf8'))) {
    if (e.fuente_externa) urls.set(e.fuente_externa, e.title);
  }
}
console.log(`comprobando ${urls.size} enlaces…`);

async function probar(url) {
  const intento = async (method) => {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 12000);
    try {
      const r = await fetch(url, { method, headers: UA, redirect: 'follow', signal: ctl.signal });
      return r.status;
    } finally {
      clearTimeout(t);
    }
  };
  try {
    let s = await intento('HEAD');
    /* muchos servidores no admiten HEAD: reintenta con GET antes de condenarlo */
    if (s === 405 || s === 501 || s >= 400) s = await intento('GET');
    return { status: s };
  } catch (err) {
    return { status: 0, error: String(err.name || err).slice(0, 40) };
  }
}

const entradas = [...urls.entries()];
const resultado = {};
const LOTE = 8;
for (let i = 0; i < entradas.length; i += LOTE) {
  await Promise.all(
    entradas.slice(i, i + LOTE).map(async ([url, titulo]) => {
      const r = await probar(url);
      const bloqueado = [401, 403, 405, 429, 999].includes(r.status);
      const vivo = (r.status >= 200 && r.status < 400) || bloqueado;
      resultado[url] = { status: r.status, vivo, bloqueado, ...(r.error ? { error: r.error } : {}) };
      if (!vivo) console.log(`  ✗ ${r.status || r.error}  ${titulo.slice(0, 55)}`);
    })
  );
  process.stdout.write(`\r  ${Math.min(i + LOTE, entradas.length)}/${entradas.length}   `);
}

mkdirSync(path.dirname(SALIDA), { recursive: true });
writeFileSync(SALIDA, JSON.stringify(resultado, null, 2));

const muertos = Object.values(resultado).filter((r) => !r.vivo).length;
const bloq = Object.values(resultado).filter((r) => r.bloqueado).length;
console.log(`\n\n✓ ${entradas.length} comprobados · vivos ${entradas.length - muertos} (de ellos ${bloq} bloquean bots) · MUERTOS ${muertos}`);
console.log(`  → scripts/datos/enlaces.json`);
