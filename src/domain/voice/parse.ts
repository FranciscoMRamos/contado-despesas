import type { Lang } from '../../i18n/languages';
import { BASE, CURRENCIES, digitsOf } from '../currencies';
import { MAX_AMOUNT } from '../money';
import { fold } from '../text';
import type { Cents, DayKey, Expense } from '../types';
import { findDate, findDateCjk, resolveDate, type DateHint, type Repeat } from './dates';
import { currencyAt, currencyWords, pickCurrency, prefixAt } from './currencies';
import { CJK } from './lexicons';
import { suggestCategory, type NamedCategory } from './suggest';
import { hanToNumber, prepared, readNumber, type NumberSpan, type Prepared, type Token } from './tokens';

export interface VoiceDraft {
  amount: Cents | null;
  /** A moeda dita ou, se não foi dita, a principal. */
  currency: string;
  description: string;
  categoryId: string | null;
  date: DayKey;
  /** Preenchido quando a frase pede repetição ("todos os meses"). */
  repeat: Repeat | null;
}

interface Context {
  lang: Lang;
  today: DayKey;
  /** Moeda principal. */
  currency: string;
  categories: readonly NamedCategory[];
  history: readonly Expense[];
}

/** Transforma uma frase como "Adiciona uma despesa de 50 euros para gasóleo" numa despesa por confirmar. */
export function parseVoice(spoken: string, ctx: Context): VoiceDraft {
  const transcript = spoken.replace(/[“”„「」]/g, ' ').trim();
  const raw =
    ctx.lang === 'zh' || ctx.lang === 'ja'
      ? parseCjk(transcript, ctx.lang, ctx.categories, ctx.currency)
      : parseWords(transcript, ctx.lang, ctx.categories, ctx.currency);
  const explicit = ctx.categories.find((c) => c.id === raw.categoryId);
  const description = capitalise(raw.description) || explicit?.label || '';
  const currency = raw.currency ?? ctx.currency;
  // A frase é lida em centésimos; o ien não os tem e o dinar do Kuwait tem milésimos.
  const minor = Math.round((raw.amount ?? 0) * 10 ** (digitsOf(currency) - 2));
  const amount = minor && minor <= MAX_AMOUNT ? minor : null;
  return {
    amount,
    currency,
    description,
    categoryId: raw.categoryId ?? suggestCategory(description, ctx.lang, ctx.categories, ctx.history),
    date: resolveDate(raw.when, ctx.today),
    repeat: raw.when.repeat,
  };
}

interface Raw {
  /** Em centésimos da moeda. */
  amount: Cents | null;
  currency: string | null;
  description: string;
  categoryId: string | null;
  when: DateHint;
}

const capitalise = (s: string) => (s ? s[0]!.toLocaleUpperCase() + s.slice(1) : s);

/* ---------- Idiomas com palavras separadas por espaços ---------- */

interface Amount { from: number; to: number; cents: Cents; currency: string | null }

function findAmount(tokens: Token[], p: Prepared, lang: Lang, main: string): Amount | null {
  const spans: NumberSpan[] = [];
  for (let i = 0; i < tokens.length; ) {
    const span = readNumber(tokens, i, p);
    if (span) spans.push(span);
    i = span ? span.to : i + 1;
  }
  const at = (i: number) => tokens[i]?.key ?? '';

  const words = currencyWords(lang);
  const marked = spans.flatMap((s) => {
    const after = p.euro.has(at(s.to)) ? { code: BASE, length: 1 } : currencyAt(tokens, s.to, words, main);
    if (after) return [{ s, code: after.code, to: s.to + after.length, before: false }];
    const code = p.euro.has(at(s.from - 1)) ? BASE : prefixAt(tokens, s.from - 1, words, main);
    return code ? [{ s, code, to: s.to, before: true }] : [];
  });
  // "a real dinner for 20 euros": a moeda principal ganha e "um/a" antes de outra moeda fica para o fim.
  const chosen = marked.find((m) => m.code === main) ?? marked.find((m) => m.code === BASE) ?? marked.find((m) => !m.s.article) ?? marked[0];
  if (chosen) {
    const { code: currency, to, before } = chosen;
    const { from, cents } = chosen.s;
    if (before) return { from: from - 1, to, cents, currency };
    // Cêntimos depois da moeda: "12 euros e 30", "12 euros e meio".
    const joined = p.and.has(at(to)) ? to + 1 : to;
    if (p.half.has(at(joined))) return { from, to: joined + 1, cents: cents + 50, currency };
    const tail = readNumber(tokens, joined, p);
    if (tail && !tail.decimals && tail.cents < 100_00 && cents % 100 === 0) {
      const after = at(tail.to);
      if (p.cent.has(after)) return { from, to: tail.to + 1, cents: cents + tail.cents / 100, currency };
      if (!tail.article && joined > to && (!after || p.noise.has(after)))
        return { from, to: tail.to, cents: cents + tail.cents / 100, currency };
    }
    return { from, to, cents, currency };
  }
  for (const s of spans) {
    if (p.cent.has(at(s.to))) return { from: s.from, to: s.to + 1, cents: Math.round(s.cents / 100), currency: null };
  }
  const plain = spans.filter((s) => !s.article);
  const best = plain.find((s) => s.decimals) ?? plain.sort((a, b) => b.cents - a.cents)[0];
  return best ? { ...best, currency: null } : null;
}

function parseWords(transcript: string, lang: Exclude<Lang, 'zh' | 'ja'>, categories: readonly NamedCategory[], main: string): Raw {
  const p = prepared(lang);
  // A data sai primeiro, para o dia não ser confundido com o valor.
  const { hint, tokens: rest } = findDate(transcript, lang);
  let tokens = rest;
  const isNoise = (t: Token | undefined) => !!t && p.noise.has(t.key);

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

  const amount = findAmount(tokens, p, lang, main);
  const left = amount ? tokens.slice(0, amount.from) : tokens;
  let right = amount ? tokens.slice(amount.to) : [];
  while (isNoise(left[0])) left.shift();
  while (isNoise(left.at(-1))) left.pop();
  if (!left.length) while (isNoise(right[0])) right = right.slice(1);
  while (isNoise(right.at(-1))) right = right.slice(0, -1);

  return {
    amount: amount?.cents ?? null,
    currency: amount?.currency ?? null,
    description: [...left, ...right].map((t) => t.text).join(' '),
    categoryId,
    when: hint,
  };
}

/* ---------- Chinês e japonês ---------- */

const escape = (s: string) => s.replace(/[$.]/g, '\\$&');

function parseCjk(transcript: string, lang: 'zh' | 'ja', categories: readonly NamedCategory[], main: string): Raw {
  const lex = CJK[lang];
  const found = findDateCjk(transcript.normalize('NFKC').replace(/[\s。!?,,]+(?!\d)/g, ' ').trim(), lang);
  let text = found.text;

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
  const { phrases, groups } = currencyWords(lang);
  // Nomes das moedas, dos mais longos para os mais curtos; "元" sozinho é a moeda principal em chinês.
  const names = new Map<string, string>([
    ...phrases.flatMap(({ words, code }): [string, string][] => [[words.join(' '), code], [words.join(''), code]]),
    ...[...groups].filter(([k]) => /\p{Sc}/u.test(k)).map(([k, codes]): [string, string] => [k, pickCurrency(lang === 'zh' && codes.includes('CNY') && main !== 'JPY' ? ['CNY'] : codes, main)]),
  ]);
  const listed = [...names.keys()].sort((a, b) => b.length - a.length).map(escape).join('|');
  const codeOf = (name: string): string | null => {
    const key = fold(name);
    if (new RegExp(`^(?:${lex.euro})$`).test(key)) return BASE;
    return names.get(key) ?? CURRENCIES.find((c) => c === name.toUpperCase()) ?? null;
  };
  const unit = `(${lex.euro}|${listed}|${CURRENCIES.join('|')}${lex.own && `|${lex.own}`})`;
  let amount: Cents | null = null;
  let currency: string | null = null;
  const after = new RegExp(`${num}\\s*${unit}(?:\\s*${num}\\s*(?:${lex.cent}))?`, 'i').exec(text);
  const before = after ? null : new RegExp(`${unit}\\s*(\\d[\\d,]*(?:\\.\\d{1,2})?)`, 'i').exec(text);
  const match = after ?? before ?? /(\d[\d,]*(?:\.\d{1,2})?)/.exec(text);
  if (match) {
    amount = Math.round(hanToNumber((before ? match[2] : match[1]) ?? '') * 100);
    currency = codeOf((before ? match[1] : after ? match[2] : '') ?? '');
    if (after?.[3]) amount += Math.round(hanToNumber(after[3]));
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
  return { amount, currency, description: text.split(' ').map(strip).filter(Boolean).join(' '), categoryId, when: found.hint };
}
