import type { Lang } from '../../i18n/languages';
import { parseMoney } from '../money';
import { fold } from '../text';
import type { Cents } from '../types';
import { LEXICONS, type Lexicon } from './lexicons';

export interface Prepared {
  value: Map<string, number>;
  hundred: Set<string>; thousand: Set<string>; and: Set<string>; point: Set<string>; half: Set<string>;
  euro: Set<string>; cent: Set<string>; category: Set<string>; noise: Set<string>;
  pieces: string[] | null;
}

const cache = new Map<Lang, Prepared>();
export function prepared(lang: Exclude<Lang, 'zh' | 'ja'>): Prepared {
  let p = cache.get(lang);
  if (!p) {
    const l: Lexicon = LEXICONS[lang];
    const set = (a: string[]) => new Set(a.map(fold));
    const value = new Map(Object.entries(l.numbers).map(([k, v]) => [fold(k), v]));
    p = {
      value, hundred: set(l.hundred), thousand: set(l.thousand), and: set(l.and), point: set(l.point),
      half: set(l.half), euro: set(l.euro), cent: set(l.cent), category: set(l.category), noise: set(l.noise),
      pieces: l.compound
        ? [...value.keys(), ...set(l.hundred), ...set(l.thousand), ...(lang === 'de' ? ['und'] : [])].sort((a, b) => b.length - a.length)
        : null,
    };
    cache.set(lang, p);
  }
  return p;
}

export interface Token { text: string; key: string }

export const tokenize = (s: string): Token[] =>
  s
    .replace(/[\u00a0\u202f]/g, ' ')
    .replace(/’/g, "'")
    .replace(/(\d)\s*([€$£])\s*(\d{2})\b(?![.,]?\d)/g, '$1,$3 $2')
    .replace(/(?:\b(?:US|CA|AU|NZ|HK|NT|MX|A|R))?\$|\p{Sc}/gu, ' $& ')
    .replace(/(\d)([^\d.,\s])/g, '$1 $2')
    .replace(/\b(\d{1,3}) (?=\d{3}\b)/g, '$1')
    .split(/\s+/)
    .map((t) => t.replace(/^[.,;:!?¡¿"«»()]+|[.,;:!?"«»()]+$/g, ''))
    .filter(Boolean)
    .map((text) => ({ text, key: fold(text) }));

/** Separa "fünfundzwanzig" ou "centocinquanta" nas partes conhecidas. */
function splitCompound(key: string, pieces: string[]): string[] | null {
  if (!key) return [];
  for (const p of pieces) {
    if (key.startsWith(p)) {
      const rest = splitCompound(key.slice(p.length), pieces);
      if (rest) return [p, ...rest];
    }
  }
  return null;
}

/** Decompõe uma palavra em partes numéricas, ou null se não for um número. */
function numberParts(key: string, p: Prepared): string[] | null {
  const known = (k: string) => p.value.has(k) || p.hundred.has(k) || p.thousand.has(k);
  if (known(key)) return [key];
  if (key.includes('-')) {
    const bits = key.split('-').filter((b) => !p.and.has(b));
    return bits.length && bits.every(known) ? bits : null;
  }
  return p.pieces ? splitCompound(key, p.pieces) : null;
}

function wordsToNumber(list: string[], p: Prepared): number {
  let total = 0;
  let current = 0;
  for (const k of list) {
    if (p.thousand.has(k)) {
      total += (current || 1) * 1000;
      current = 0;
    } else if (p.hundred.has(k)) current = (current || 1) * 100;
    // "quatre-vingt(s)" é 4 × 20.
    else if (/^vingts?$/.test(k) && current % 100 === 4) current += 76;
    else current += p.value.get(k) ?? (/^\d+$/.test(k) ? Number(k) : 0);
  }
  return total + current;
}

export interface NumberSpan { from: number; to: number; cents: Cents; decimals: boolean; article: boolean }

export function readNumber(tokens: Token[], from: number, p: Prepared): NumberSpan | null {
  const first = tokens[from];
  if (!first) return null;
  const isDigits = /^\d/.test(first.key);
  if (isDigits && !/^\d+$/.test(first.key)) {
    const cents = parseMoney(first.key);
    return cents === null ? null : { from, to: from + 1, cents, decimals: true, article: false };
  }
  const list: string[] = [];
  let i = from;
  while (i < tokens.length) {
    const key = tokens[i]!.key;
    if (/^\d+$/.test(key)) {
      if (list.length) break;
      list.push(key);
      i++;
      continue;
    }
    const bits = numberParts(key, p);
    if (bits && !(isDigits && !p.thousand.has(key))) {
      list.push(...bits);
      i++;
      continue;
    }
    const next = tokens[i + 1];
    if (list.length && !isDigits && p.and.has(key) && next && numberParts(next.key, p)) {
      i++;
      continue;
    }
    break;
  }
  if (!list.length) return null;
  let cents = wordsToNumber(list, p) * 100;
  let decimals = false;
  if (tokens[i] && p.point.has(tokens[i]!.key)) {
    const tail = readNumber(tokens, i + 1, p);
    const units = tail ? Math.round(tail.cents / 100) : -1;
    if (tail && units >= 0 && units < 100) {
      // "doze vírgula cinco" é 12,50 e "doze vírgula zero cinco" é 12,05.
      const zero = p.value.get(tokens[i + 1]!.key) === 0 && tail.to - i > 2;
      cents += units < 10 && !zero ? units * 10 : units;
      decimals = true;
      i = tail.to;
    }
  }
  return { from, to: i, cents, decimals, article: list.length === 1 && !isDigits && cents === 100 };
}

/* ---------- Números chineses e japoneses ---------- */

const HAN_DIGITS: Record<string, number> = {
  零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9,
};
const HAN_UNITS: Record<string, number> = { 十: 10, 百: 100, 千: 1000 };

export function hanToNumber(s: string): number {
  if (/^\d/.test(s)) return Number(s.replace(/[,，]/g, ''));
  const [whole = '', fraction = ''] = s.split(/[点點]/);
  let total = 0;
  let section = 0;
  let digit = 0;
  for (const ch of whole) {
    if (ch === '万' || ch === '萬') {
      total = (total + section + digit) * 10_000;
      section = digit = 0;
    } else if (HAN_UNITS[ch]) {
      section += (digit || 1) * HAN_UNITS[ch]!;
      digit = 0;
    } else digit = HAN_DIGITS[ch] ?? 0;
  }
  const decimals = [...fraction].map((ch) => HAN_DIGITS[ch] ?? ch).join('');
  return total + section + digit + (decimals ? Number(`0.${decimals}`) : 0);
}
