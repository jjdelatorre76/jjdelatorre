/**
 * Convierte las 301 de deploy/redirecciones-nginx.conf (generado por importar-archivo.mjs)
 * en public/_redirects, el formato de Netlify.
 *   node scripts/netlify-redirects.mjs
 * Las exactas van primero y las de colección (splat) después: Netlify aplica la primera que casa.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const origen = join(raiz, 'deploy', 'redirecciones-nginx.conf');
const destino = join(raiz, 'public', '_redirects');

const exactas = [];
const colecciones = [];
const vistos = new Set();

for (const linea of readFileSync(origen, 'utf8').split('\n')) {
  let m = linea.match(/^location = (\S+) \{ return 301 "([^"]+)"; \}$/);
  if (m) {
    const regla = `${m[1]}  ${m[2]}  301`;
    if (!vistos.has(regla)) {
      vistos.add(regla);
      exactas.push(regla);
    }
    continue;
  }
  m = linea.match(/^location ~ \^(\/[^(]+)\(\/\.\*\)\?\$ \{ return 301 "([^"]+)"; \}$/);
  if (m) {
    colecciones.push(`${m[1]}  ${m[2]}  301`, `${m[1]}/*  ${m[2]}  301`);
  }
}

if (!exactas.length) {
  console.error('No se encontró ninguna redirección en', origen);
  process.exit(1);
}

const salida = [
  '# 301 de la web antigua (Squarespace) → web nueva. GENERADO por scripts/netlify-redirects.mjs',
  '# a partir de deploy/redirecciones-nginx.conf. No editar a mano.',
  ...exactas,
  '',
  '# colecciones antiguas sin ficha propia',
  ...colecciones,
  '',
].join('\n');

writeFileSync(destino, salida);
console.log(`public/_redirects: ${exactas.length} exactas + ${colecciones.length} de colección`);
