// Gera src/domain/currencyData.ts com o Intl completo do Node: `node scripts/currency-data.mjs`.
// O WebView do Android só traz os nomes das moedas mais comuns, por isso vão dentro da app.
import { readFileSync, writeFileSync } from 'node:fs';

const LOCALES = {
  pt: ['pt-PT', 'pt-BR'], en: ['en-GB', 'en-US'], es: ['es-ES', 'es-MX'], it: ['it-IT'], de: ['de-DE'], fr: ['fr-FR'], ru: ['ru-RU'], zh: ['zh-CN'], ja: ['ja-JP'],
};
const source = readFileSync(new URL('../src/domain/currencies.ts', import.meta.url), 'utf8');
const codes = /CURRENCIES[^=]*= \[([^\]]*)\]/.exec(source)[1].match(/[A-Z]{3}/g);
const unique = (list) => [...new Set(list)];
const label = (locale, code, currencyDisplay, n) =>
  new Intl.NumberFormat(locale, { style: 'currency', currency: code, currencyDisplay, maximumFractionDigits: 0, minimumFractionDigits: 0 })
    .formatToParts(n).find((p) => p.type === 'currency').value;

const table = (value) => `{\n${codes.map((c) => `  ${c}: ${JSON.stringify(value(c))},`).join('\n')}\n}`;
const perLang = (value) => `{\n${Object.keys(LOCALES).map((l) => `  ${l}: ${JSON.stringify(codes.map((c) => value(l, c)).join(';'))},`).join('\n')}\n}`;
const names = perLang((l, c) => new Intl.DisplayNames(LOCALES[l][0], { type: 'currency' }).of(c));
const spoken = perLang((l, c) => unique(LOCALES[l].flatMap((loc) => [1, 2, 5].map((n) => label(loc, c, 'name', n)))).join('|'));
const symbols = table((c) => {
  const narrow = label('en-GB', c, 'narrowSymbol', 1);
  const all = Object.values(LOCALES).flat().flatMap((l) => [label(l, c, 'narrowSymbol', 1), label(l, c, 'symbol', 1)]);
  return unique([narrow, ...all.filter((s) => /\p{Sc}/u.test(s))]);
});

writeFileSync(new URL('../src/domain/currencyData.ts', import.meta.url), `// Gerado por scripts/currency-data.mjs. Não editar à mão.
import type { Lang } from '../i18n/languages';

/** Nomes pela ordem de CURRENCIES, separados por ";". */
export const NAMES: Record<Lang, string> = ${names};

/** Formas faladas (singular e plurais) pela mesma ordem; cada moeda separa as suas com "|". */
export const SPOKEN: Record<Lang, string> = ${spoken};

/** O primeiro é o símbolo curto; os outros servem para reconhecer o que foi dito ou escrito. */
export const SYMBOLS: Record<string, string[]> = ${symbols};
`);
