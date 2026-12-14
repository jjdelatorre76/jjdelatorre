/**
 * Empaqueta el build de staging para somosdiga.com/pre/jjbrand/:
 * - .htaccess seguro para subcarpeta (sin rewrites de dominio,
 *   404 con base, noindex: el staging no se indexa).
 * - jjdelatorre-jjbrand.zip listo para subir.
 *
 * La carpeta sale de BASE_PATH (la misma que usó el build). Si el staging
 * vuelve a cambiar de sitio, se cambia SOLO en package.json.
 *
 * Uso: npm run build:jjbrand
 */

import { writeFileSync, rmSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const BASE = (process.env.BASE_PATH || '/pre/jjbrand').replace(/\/$/, '');

/* staging NUNCA indexable: nginx ignora el X-Robots-Tag del .htaccess, así que
   el noindex tiene que ir en el HTML. Si falta, no se empaqueta. */
if (!readFileSync(path.join(dist, 'index.html'), 'utf8').includes('<meta name="robots" content="noindex, nofollow">')) {
  console.error('✗ la build de staging no lleva <meta name="robots" content="noindex, nofollow">: no se empaqueta');
  process.exit(1);
}

writeFileSync(
  path.join(dist, '.htaccess'),
  `# jjdelatorre — STAGING en ${BASE}/ (sin rewrites de dominio, sin indexar)
ErrorDocument 404 ${BASE}/404.html

<IfModule mod_headers.c>
  Header set X-Robots-Tag "noindex, nofollow"
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/html "access plus 0 seconds"
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType image/webp "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType image/svg+xml "access plus 1 year"
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType application/pdf "access plus 1 week"
</IfModule>

AddType font/woff2 .woff2
AddCharset utf-8 .html .css .js .json .svg
`
);

const zip = path.join(root, 'jjdelatorre-jjbrand.zip');
/* de cero: `zip -r` sobre un zip existente AÑADE pero no borra, y arrastraría
   páginas e imágenes que ya no existen en dist/ */
rmSync(zip, { force: true });
execFileSync('zip', ['-qr', zip, '.', '-x', '.DS_Store'], { cwd: dist });
console.log('✓ dist/.htaccess de staging');
console.log(`✓ jjdelatorre-jjbrand.zip listo (contenido de ${BASE}/)`);
