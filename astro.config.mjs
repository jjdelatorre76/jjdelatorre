import { defineConfig } from 'astro/config';

export default defineConfig({
  /* build de staging en subcarpeta: BASE_PATH=/pre/jjbrand SITE_URL=https://somosdiga.com */
  site: process.env.SITE_URL || 'https://jjdelatorre.co',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
  /* el panel de preview asigna puerto via PORT; en local, 4321 */
  server: { port: process.env.PORT ? Number(process.env.PORT) : 4321 },
  compressHTML: true,
  devToolbar: { enabled: false },
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  build: {
    /* todo el CSS inline: cero peticiones render-blocking (sitio de 5 páginas) */
    inlineStylesheets: 'always',
  },
});
