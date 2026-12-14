/**
 * Códigos de Google de jjdelatorre.co, copiados tal cual de la web antigua de
 * Squarespace (25 oct 2026). Son públicos: van en el HTML de cualquier web.
 *
 * Si cambian (otra propiedad de GA4, otro contenedor), se cambian SOLO aquí.
 * El contenedor de Tag Manager estaba VACÍO al migrar (sin etiquetas): la
 * medición real es GA4. Si alguien añade una etiqueta GA4 en GTM, hay que
 * quitar el gtag('config') de Base.astro o se contará cada visita dos veces.
 */
export const GOOGLE = {
  /** Google Analytics 4 (flujo de datos web) */
  ga4: 'G-DNYCZNXFRS',
  /** Google Tag Manager */
  gtm: 'GTM-P4BVFG5D',
  /** Search Console: verificación por etiqueta meta */
  verificacion: 'SOmZiVX3aNkdzrKqQQLJq_a1Jv6505A5Kbf0COlRrQg',
} as const;
