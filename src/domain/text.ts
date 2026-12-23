/** Minúsculas, sem acentos e com espaços normalizados, para pesquisas e comparações. */
export const fold = (s: string): string =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
