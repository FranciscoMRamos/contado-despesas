import type { Cents } from './types';

export const MAX_AMOUNT: Cents = 99_999_999_99;

/**
 * Lê um valor escrito à mão: "12,5", "1.250,50", "1,250.50", "1 250" ou "50 €".
 * Um único separador seguido de exatamente três dígitos é lido como milhares.
 */
export function parseMoney(input: string): Cents | null {
  const s = input.replace(/[€\s\u00a0\u202f'’]/g, '');
  if (!/^\d[\d.,]*$|^[.,]\d+$/.test(s)) return null;
  const last = Math.max(s.lastIndexOf(','), s.lastIndexOf('.'));
  let whole = s;
  let decimals = '';
  if (last >= 0) {
    const tail = s.slice(last + 1);
    const separators = s.replace(/\d/g, '');
    const sameSeparator = new Set(separators).size === 1;
    const thousands = tail.length === 3 && sameSeparator && /^[1-9]\d{0,2}([.,]\d{3})+$/.test(s);
    if (!thousands) {
      if (sameSeparator && separators.length > 1) return null;
      whole = s.slice(0, last);
      decimals = tail;
    }
  }
  whole = whole.replace(/[.,]/g, '') || '0';
  if (decimals.length > 2) return null;
  const cents = Number(whole) * 100 + Number(decimals.padEnd(2, '0'));
  return Number.isSafeInteger(cents) && cents <= MAX_AMOUNT ? cents : null;
}

/** Valor para preencher um campo de texto: 1250 → "12,50". */
export const centsToInput = (c: Cents, decimal = ','): string =>
  `${Math.floor(c / 100)}${c % 100 ? decimal + String(c % 100).padStart(2, '0') : ''}`;
