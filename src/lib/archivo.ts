/**
 * Reglas compartidas del archivo de prensa. Viven aquí para que la ficha, las
 * páginas de vídeo y los índices no puedan discrepar entre sí.
 */

/** Solo YouTube se incrusta: CBS, Telemadrid… enlazan a su web. */
export const esYoutube = (u?: string) => {
  if (!u) return false;
  try {
    return /(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(new URL(u).hostname);
  } catch {
    return false;
  }
};

/** ¿Tiene página propia en /noticias/{slug}? */
export const tienePaginaVideo = (a: { publicado: boolean; tipoFuente: string; enlaceVivo: boolean; fuenteExterna?: string }) =>
  a.publicado && a.tipoFuente === 'video' && a.enlaceVivo && esYoutube(a.fuenteExterna);

/** Desde aquí, lo «reciente»; lo anterior va a la hemeroteca (lo pidió el equipo de JJ). */
export const CORTE_RECIENTE = new Date('2020-01-01T00:00:00Z');

/** Prensa destacada, en el orden que fijó el equipo (campo `destacado`). */
export const ordenDestacado = <T extends { data: { destacado?: number } }>(lista: T[]) =>
  lista.filter((e) => e.data.destacado).sort((a, b) => a.data.destacado! - b.data.destacado!);
