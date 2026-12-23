import type { Lang } from '../../i18n/languages';
import { addDays } from '../dates';
import { MAX_AMOUNT, parseMoney } from '../money';
import { fold } from '../text';
import type { Cents, DayKey, Expense } from '../types';
import { CJK, LEXICONS, type Lexicon } from './lexicons';
import { suggestCategory, type NamedCategory } from './suggest';

export interface VoiceDraft {
  amount: Cents | null;
  description: string;
  categoryId: string | null;
  date: DayKey;
}

interface Context {
  lang: Lang;
  today: DayKey;
  categories: readonly NamedCategory[];
  history: readonly Expense[];
}

/** Transforma uma frase como "Adiciona uma despesa de 50 euros para gasóleo" numa despesa por confirmar. */
export function parseVoice(transcript: string, ctx: Context): VoiceDraft {
  const raw =
    ctx.lang === 'zh' || ctx.lang === 'ja'
      ? parseCjk(transcript, ctx.lang, ctx.categories)
      : parseWords(transcript, prepared(ctx.lang), ctx.categories);
  const explicit = ctx.categories.find((c) => c.id === raw.categoryId);
  const description = capitalise(raw.description) || explicit?.label || '';
  const amount = raw.amount && raw.amount <= MAX_AMOUNT ? raw.amount : null;
  return {
    amount,
    description,
    categoryId: raw.categoryId ?? suggestCategory(description, ctx.lang, ctx.categories, ctx.history),
    date: addDays(ctx.today, raw.dayOffset),
  };
}

interface Raw {
  amount: Cents | null;
  description: string;
  categoryId: string | null;
  dayOffset: number;
}

const capitalise = (s: string) => (s ? s[0]!.toLocaleUpperCase() + s.slice(1) : s);

/* ---------- Idiomas com palavras separadas por espaços ---------- */

interface Prepared {
  value: Map<string, number>;
  hundred: Set<string>; thousand: Set<string>; and: Set<string>; point: Set<string>; half: Set<string>;
  euro: Set<string>; cent: Set<string>; category: Set<string>; noise: Set<string>;
  days: { words: string[]; offset: number }[];
  pieces: string[] | null;
}

const cache = new Map<Lang, Prepared>();
function prepared(lang: Exclude<Lang, 'zh' | 'ja'>): Prepared {
  let p = cache.get(lang);
  if (!p) {
    const l: Lexicon = LEXICONS[lang];
    const set = (a: string[]) => new Set(a.map(fold));
    const value = new Map(Object.entries(l.numbers).map(([k, v]) => [fold(k), v]));
    p = {
      value, hundred: set(l.hundred), thousand: set(l.thousand), and: set(l.and), point: set(l.point),
      half: set(l.half), euro: set(l.euro), cent: set(l.cent), category: set(l.category), noise: set(l.noise),
      days: Object.entries(l.days)
        .map(([k, offset]) => ({ words: fold(k).split(' '), offset }))
        .sort((a, b) => b.words.length - a.words.length),
      pieces: l.compound
        ? [...value.keys(), ...set(l.hundred), ...set(l.thousand), ...(lang === 'de' ? ['und'] : [])].sort((a, b) => b.length - a.length)
        : null,
    };
    cache.set(lang, p);
  }
  return p;
}

interface Token { text: string; key: string }

const tokenize = (s: string): Token[] =>
  s
    .replace(/[\u00a0\u202f]/g, ' ')
    .replace(/’/g, "'")
    .replace(/(\d)\s*€\s*(\d{2})\b/g, '$1,$2 €')
    .replace(/€/g, ' € ')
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

interface NumberSpan { from: number; to: number; cents: Cents; decimals: boolean; article: boolean }

function readNumber(tokens: Token[], from: number, p: Prepared): NumberSpan | null {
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

function findAmount(tokens: Token[], p: Prepared): { from: number; to: number; cents: Cents } | null {
  const spans: NumberSpan[] = [];
  for (let i = 0; i < tokens.length; ) {
    const span = readNumber(tokens, i, p);
    if (span) spans.push(span);
    i = span ? span.to : i + 1;
  }
  const at = (i: number) => tokens[i]?.key ?? '';

  for (const s of spans) {
    let { from, to, cents } = s;
    if (p.euro.has(at(to))) to += 1;
    else if (p.euro.has(at(from - 1))) return { from: from - 1, to, cents };
    else continue;
    // Cêntimos depois da moeda: "12 euros e 30", "12 euros e meio".
    const joined = p.and.has(at(to)) ? to + 1 : to;
    if (p.half.has(at(joined))) return { from, to: joined + 1, cents: cents + 50 };
    const tail = readNumber(tokens, joined, p);
    if (tail && !tail.decimals && tail.cents < 100_00 && cents % 100 === 0) {
      const after = at(tail.to);
      if (p.cent.has(after)) return { from, to: tail.to + 1, cents: cents + tail.cents / 100 };
      if (!tail.article && joined > to && (!after || p.noise.has(after)))
        return { from, to: tail.to, cents: cents + tail.cents / 100 };
    }
    return { from, to, cents };
  }
  for (const s of spans) {
    if (p.cent.has(at(s.to))) return { from: s.from, to: s.to + 1, cents: Math.round(s.cents / 100) };
  }
  const plain = spans.filter((s) => !s.article);
  return plain.find((s) => s.decimals) ?? plain.sort((a, b) => b.cents - a.cents)[0] ?? null;
}

function parseWords(transcript: string, p: Prepared, categories: readonly NamedCategory[]): Raw {
  let tokens = tokenize(transcript);
  const isNoise = (t: Token | undefined) => !!t && p.noise.has(t.key);

  let dayOffset = 0;
  for (const { words, offset } of p.days) {
    const i = tokens.findIndex((_, k) => words.every((word, j) => tokens[k + j]?.key === word));
    if (i >= 0) {
      dayOffset = offset;
      tokens = [...tokens.slice(0, i), ...tokens.slice(i + words.length)];
      break;
    }
  }

  let categoryId: string | null = null;
  const c = tokens.findIndex((t) => p.category.has(t.key));
  if (c >= 0) {
    const names = categories
      .map((cat) => ({ id: cat.id, words: fold(cat.label).split(' ') }))
      .sort((a, b) => b.words.length - a.words.length);
    for (const start of [c + 1, c + 2]) {
      const hit = names.find(({ words }) => words.every((word, j) => tokens[start + j]?.key === word));
      if (hit) {
        categoryId = hit.id;
        let from = c;
        while (isNoise(tokens[from - 1])) from--;
        tokens = [...tokens.slice(0, from), ...tokens.slice(start + hit.words.length)];
        break;
      }
    }
  }

  const amount = findAmount(tokens, p);
  const left = amount ? tokens.slice(0, amount.from) : tokens;
  let right = amount ? tokens.slice(amount.to) : [];
  while (isNoise(left[0])) left.shift();
  while (isNoise(left.at(-1))) left.pop();
  if (!left.length) while (isNoise(right[0])) right = right.slice(1);
  while (isNoise(right.at(-1))) right = right.slice(0, -1);

  return {
    amount: amount?.cents ?? null,
    description: [...left, ...right].map((t) => t.text).join(' '),
    categoryId,
    dayOffset,
  };
}

/* ---------- Chinês e japonês ---------- */

const HAN_DIGITS: Record<string, number> = {
  零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9,
};
const HAN_UNITS: Record<string, number> = { 十: 10, 百: 100, 千: 1000 };

function hanToNumber(s: string): number {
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

function parseCjk(transcript: string, lang: 'zh' | 'ja', categories: readonly NamedCategory[]): Raw {
  const lex = CJK[lang];
  let text = transcript.normalize('NFKC').replace(/[\s。!?,,]+(?!\d)/g, ' ').trim();
  let dayOffset = 0;
  for (const [word, offset] of Object.entries(lex.days).sort((a, b) => b[0].length - a[0].length)) {
    if (text.includes(word)) {
      dayOffset = offset;
      text = text.replace(word, ' ');
      break;
    }
  }

  let categoryId: string | null = null;
  const marker = new RegExp(lex.category).exec(text);
  if (marker) {
    const after = text.slice(marker.index + marker[0].length).trimStart();
    const hit = categories.filter((c) => after.startsWith(c.label)).sort((a, b) => b.label.length - a.label.length)[0];
    if (hit) {
      categoryId = hit.id;
      text = `${text.slice(0, marker.index)} ${after.slice(hit.label.length)}`;
    }
  }

  const num = '(\\d[\\d,]*(?:\\.\\d{1,2})?|[零〇一二两兩三四五六七八九十百千万萬点點]+)';
  let amount: Cents | null = null;
  const match =
    new RegExp(`${num}\\s*(?:${lex.euro})(?:\\s*${num}\\s*(?:${lex.cent}))?`).exec(text) ??
    /()(?:€\s*)?(\d[\d,]*(?:\.\d{1,2})?)/.exec(text);
  if (match) {
    amount = Math.round(hanToNumber(match[1] || match[2] || '') * 100);
    if (match[1] && match[2]) amount += Math.round(hanToNumber(match[2]));
    text = `${text.slice(0, match.index)} ${text.slice(match.index + match[0].length)}`;
  }

  const noise = [...lex.noise].sort((a, b) => b.length - a.length);
  const strip = (s: string): string => {
    const t = s.trim();
    const edge = noise.find((n) => t.startsWith(n)) ?? '';
    if (edge) return strip(t.slice(edge.length));
    const end = noise.find((n) => t.endsWith(n)) ?? '';
    return end ? strip(t.slice(0, -end.length)) : t;
  };
  return { amount, description: text.split(' ').map(strip).filter(Boolean).join(' '), categoryId, dayOffset };
}
