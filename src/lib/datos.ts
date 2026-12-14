/**
 * Datos bilingües de jj.json: cada elemento lleva su versión inglesa en `en`
 * (solo los campos que cambian). `loc` devuelve el elemento ya en el idioma.
 */
import type { Locale } from '@/i18n/designed';

export const loc = <T extends { en?: object }>(o: T, locale: Locale): Omit<T, 'en'> & Partial<NonNullable<T['en']>> =>
  (locale === 'en' && o.en ? { ...o, ...o.en } : o) as never;
