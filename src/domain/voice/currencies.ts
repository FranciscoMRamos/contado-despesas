import type { Lang } from '../../i18n/languages';
import { CURRENCIES, isCurrency } from '../currencies';
import { fold } from '../text';
import type { Token } from './tokens';

/*
 * Os nomes falados vêm do próprio Intl ("dólares canadianos", "Swiss francs"), por isso
 * cobrem todas as moedas nos 9 idiomas. Quando só se diz "dólares" ou "$", que servem
 * para várias moedas, vale a moeda principal se for uma delas; senão, a mais usada.
 */
const COMMON = 'EUR USD GBP JPY CNY CHF BRL INR MXN KRW TRY RUB SEK CZK AED RSD MAD'.split(' ');

/** O Intl conhece variantes que mudam os nomes: "dólares americanos" (pt-BR) e "dólares dos Estados Unidos" (pt-PT). */
const LOCALES: Record<Lang, string[]> = {
  pt: ['pt-PT', 'pt-BR'], en: ['en-GB', 'en-US'], es: ['es-ES', 'es-MX'], it: ['it-IT'], de: ['de-DE'], fr: ['fr-FR'], ru: ['ru-RU'], zh: ['zh-CN'], ja: ['ja-JP'],
};

/** Formas correntes que o Intl não traz. */
const EXTRA: Record<Lang, [string, string][]> = {
  pt: [], de: [['amerikanische Dollar', 'USD'], ['kanadische Dollar', 'CAD']],
  en: [['American dollar', 'USD'], ['American dollars', 'USD'], ['pounds sterling', 'GBP']],
  es: [['dólar americano', 'USD'], ['dólares americanos', 'USD']],
  it: [['dollaro americano', 'USD'], ['dollari americani', 'USD']],
  fr: [['dollar américain', 'USD'], ['dollars américains', 'USD']],
  ru: [['американский доллар', 'USD'], ['американских доллара', 'USD'], ['американских долларов', 'USD']],
  zh: [['美金', 'USD'], ['日圆', 'JPY'], ['日币', 'JPY'], ['韩币', 'KRW'], ['港币', 'HKD'], ['港元', 'HKD'], ['台币', 'TWD'], ['卢布', 'RUB'], ['法郎', 'CHF']],
  ja: [['ドル', 'USD'], ['ポンド', 'GBP'], ['ウォン', 'KRW'], ['フラン', 'CHF'], ['元', 'CNY'], ['ペソ', 'MXN'], ['レアル', 'BRL'], ['ルピー', 'INR']],
};

/** Em russo o adjetivo pode vir antes ou depois, por isso reconhece-se o nome pela raiz. */
const RU_NOUN = /^(доллар|фунт|иен|юан|франк|реал|крон|злот|руб|песо|рупи|дирхам|динар|лир|вон|шекел|гривн|тенге|бат|рэнд|форинт|ле[йяи]|кванз|эскудо)/;
/** Palavras que também são outra coisa: "2 livres" são livros em francês. Só contam na moeda principal. */
const AMBIGUOUS = new Set(['livre', 'livres']);

export interface CurrencyWords {
  /** Nomes completos, dos mais longos para os mais curtos. */
  phrases: { words: string[]; code: string }[];
  /** "dólares", "$" → moedas possíveis. */
  groups: Map<string, string[]>;
}

const cache = new Map<Lang, CurrencyWords>();
export function currencyWords(lang: Lang): CurrencyWords {
  const known = cache.get(lang);
  if (known) return known;
  const phrases = new Map<string, string>();
  const groups = new Map<string, string[]>();
  const group = (word: string | undefined, code: string) => {
    if (!word || word.length < 2 && !/\p{Sc}/u.test(word)) return;
    const list = groups.get(word) ?? [];
    if (!list.includes(code)) list.push(code);
    groups.set(word, list);
  };
  const text = (locale: string, code: string, currencyDisplay: 'name' | 'symbol' | 'narrowSymbol', n: number) =>
    fold(new Intl.NumberFormat(locale, { style: 'currency', currency: code, currencyDisplay, maximumFractionDigits: 0, minimumFractionDigits: 0 })
      .formatToParts(n).find((p) => p.type === 'currency')?.value ?? '');

  for (const code of CURRENCIES) {
    for (const locale of LOCALES[lang]) {
      for (const n of [1, 2, 5]) {
        const name = text(locale, code, 'name', n);
        phrases.set(name, code);
        const words = name.split(' ');
        group(lang === 'ru' ? words.find((w) => RU_NOUN.test(w)) : lang === 'en' || lang === 'de' ? words.at(-1)!.split('-').at(-1) : words[0], code);
      }
    }
    for (const locale of [...LOCALES[lang], 'en-GB']) {
      for (const symbol of [text(locale, code, 'narrowSymbol', 1), text(locale, code, 'symbol', 1)]) {
        // Símbolos feitos só de letras confundem-se com unidades ("10 km", "5 l"); ficam os mais conhecidos.
        if (/\p{Sc}/u.test(symbol) || ['kr', 'zł', 'kc'].includes(symbol)) group(symbol, code);
      }
    }
  }
  for (const [name, code] of EXTRA[lang]) phrases.set(fold(name), code);
  const out: CurrencyWords = {
    phrases: [...phrases].map(([name, code]) => ({ words: name.split(' '), code })).sort((a, b) => b.words.length - a.words.length || b.words[0]!.length - a.words[0]!.length),
    groups,
  };
  cache.set(lang, out);
  return out;
}

export function pickCurrency(codes: readonly string[], main: string): string {
  if (codes.includes(main)) return main;
  return COMMON.find((c) => codes.includes(c)) ?? codes[0]!;
}

/** Moeda escrita em `tokens` a partir de `i`, com o número de palavras que ocupa. */
export function currencyAt(tokens: readonly Token[], i: number, words: CurrencyWords, main: string): { code: string; length: number } | null {
  const token = tokens[i];
  if (!token) return null;
  const phrase = words.phrases.find((p) => p.words.every((w, j) => tokens[i + j]?.key === w));
  if (phrase && (phrase.words.length > 1 || !words.groups.has(token.key))) return { code: phrase.code, length: phrase.words.length };
  // Os códigos só contam em maiúsculas: "TRY", "ALL" e "TOP" também são palavras.
  if (isCurrency(token.text)) return { code: token.text, length: 1 };
  const codes = words.groups.get(token.key);
  if (!codes || (AMBIGUOUS.has(token.key) && !codes.includes(main))) return null;
  return { code: pickCurrency(codes, main), length: 1 };
}

/** Antes do número só se aceitam símbolos e códigos: "$ 50", "USD 50". */
export function prefixAt(tokens: readonly Token[], i: number, words: CurrencyWords, main: string): string | null {
  const token = tokens[i];
  if (!token || !(isCurrency(token.text) || /\p{Sc}/u.test(token.key))) return null;
  return currencyAt(tokens, i, words, main)?.code ?? null;
}
