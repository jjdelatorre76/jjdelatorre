/**
 * COLECCIÓN «archivo» — el contenido histórico de jjdelatorre.co (Squarespace).
 *
 * Dos colecciones de origen (Ideas / Noticias) en un solo tipo con taxonomía,
 * porque comparten exactamente los mismos campos y se listan igual.
 *
 * Bilingüe en el propio frontmatter (no un fichero por idioma): de las 54
 * entradas solo las de JJ se traducen; en las de prensa el titular se queda
 * como lo publicó el medio y solo cambia el extracto. Un fichero por entrada
 * evita duplicar los metadatos compartidos.
 *
 * El CUERPO (markdown bajo el frontmatter) queda deliberadamente vacío: el
 * texto que Squarespace guardaba era el artículo del medio (traducido o no),
 * y no se publica. El campo existe para cuando JJ escriba texto propio.
 */
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const archivo = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/archivo' }),
  schema: z.object({
    /* sin acentos ya desde el origen; es el que forma la URL nueva */
    slug: z.string(),
    titulo: z.string(),
    /* en prensa NO se traduce: es el titular real del medio */
    tituloEn: z.string(),
    fecha: z.coerce.date(),
    coleccion: z.enum(['Ideas', 'Noticias']),
    categorias: z.array(z.string()).default([]),
    etiquetas: z.array(z.string()).default([]),
    extracto: z.string().default(''),
    extractoEn: z.string().default(''),
    imagenDestacada: z.string().optional(),
    fuenteExterna: z.string().optional(),
    tipoFuente: z.enum(['articulo', 'video', 'podcast', 'linkedin', 'sin_fuente']),
    /* false = el enlace original está muerto o no hay: va a la lista histórica */
    enlaceVivo: z.boolean().default(false),
    /* true = el markdown de abajo es texto de JJ y se publica */
    tieneCuerpo: z.boolean().default(false),
    /* nombre legible del medio, derivado del dominio */
    medio: z.string().optional(),
    autor: z.string().default('JJ de la Torre'),
    publicado: z.boolean().default(true),
    /* url_original de la entrada de la que esta es copia */
    duplicadoDe: z.string().optional(),
    /* título en inglés con fuente hispana: pendiente de revisión humana */
    revisarTitulo: z.boolean().default(false),
    /* para las 301 desde Squarespace; las piezas añadidas después
       (scripts/datos/prensa-manual.json) no tienen URL antigua */
    urlAntigua: z.string().optional(),
    /* orden en «Prensa destacada» (1 = primera). Lo fija el equipo de JJ
       en scripts/datos/ajustes.json o prensa-manual.json */
    destacado: z.number().int().positive().optional(),
    /* por qué no se publica, si no se publica */
    notaInterna: z.string().optional(),
  }),
});

export const collections = { archivo };
