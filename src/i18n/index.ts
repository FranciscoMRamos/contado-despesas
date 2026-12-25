import { LANGUAGES, type Lang } from './languages';
import { pt, type Dictionary, type Key } from './locales/pt';
import { en } from './locales/en';
import { es } from './locales/es';
import { it } from './locales/it';
import { de } from './locales/de';
import { fr } from './locales/fr';
import { ru } from './locales/ru';
import { zh } from './locales/zh';
import { ja } from './locales/ja';
import { BASE, CURRENCIES, digitsOf, unitOf } from '../domain/currencies';
import { NAMES, SYMBOLS } from '../domain/currencyData';
import { addDays, toUTC } from '../domain/dates';
import { periodOf, type Period } from '../domain/periods';
import type { Cents, DayKey } from '../domain/types';

export const DICTIONARIES: Record<Lang, Dictionary> = { pt, en, es, it, de, fr, ru, zh, ja };

export type { Key };
export type I18n = ReturnType<typeof createI18n>;

/** Textos e formatos (moeda, datas, números) de um idioma. `main` é a moeda principal. */
export function createI18n(lang: Lang, main: string = BASE) {
  const dict = DICTIONARIES[lang];
  const { locale } = LANGUAGES[lang];
  const t = (key: Key, vars: Record<string, string | number> = {}): string =>
    dict[key].replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ''));

  const date = (options: Intl.DateTimeFormatOptions) => {
    const f = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options });
    return (d: DayKey) => f.format(toUTC(d));
  };
  const formats = new Map<string, Intl.NumberFormat>();
  const format = (code: string, kind: 'full' | 'round' | 'compact') => {
    const key = code + kind;
    let f = formats.get(key);
    if (!f) {
      const digits = kind === 'full' ? digitsOf(code) : 0;
      f = new Intl.NumberFormat(locale, {
        style: 'currency', currency: code, useGrouping: 'always' as never, minimumFractionDigits: digits, maximumFractionDigits: digits,
        ...(kind === 'compact' && { notation: 'compact', maximumFractionDigits: 1 }),
      });
      formats.set(key, f);
    }
    return f;
  };
  // Os nomes vêm com a app: o Intl do WebView do Android só conhece os das moedas mais comuns.
  const names = NAMES[lang].split(';');
  const unit = unitOf(main);
  const rate = new Intl.NumberFormat(locale, { maximumSignificantDigits: 5 });
  const count = new Intl.NumberFormat(locale);
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 });
  const plural = new Intl.PluralRules(locale);

  // Em português, espanhol, italiano e francês o formato longo dá DD/MM/AAAA.
  const short = date({ day: '2-digit', month: '2-digit', year: 'numeric' });
  const dayMonth = date({ day: '2-digit', month: '2-digit' });
  const month = date({ month: 'long' });
  const monthShort = date({ month: 'short' });
  const monthYear = date({ month: 'long', year: 'numeric' });
  const weekdayShort = date({ weekday: 'short' });
  const longDay = date({ weekday: 'long', day: 'numeric', month: 'long' });
  const capital = (s: string) => s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);

  const range = (start: DayKey, end: DayKey): string => {
    if (start === end) return short(start);
    return start.slice(0, 4) === end.slice(0, 4) ? `${dayMonth(start)} – ${short(end)}` : `${short(start)} – ${short(end)}`;
  };

  return {
    lang,
    locale,
    t,
    /** Na moeda principal, se não se disser outra. A partir de um milhão, sem cêntimos, para caber nos ecrãs. */
    money: (c: Cents, code = main) => format(code, Math.abs(c) >= 1_000_000 * unitOf(code) ? 'round' : 'full').format(c / unitOf(code)),
    /** Para eixos: sem cêntimos, abreviado a partir de 10 000. */
    moneyAxis: (c: Cents) => format(main, Math.abs(c) >= 10_000 * unit ? 'compact' : 'round').format(c / unit),
    currencyName: (code: string) => capital(names[CURRENCIES.indexOf(code)] ?? code),
    currencySymbol: (code: string) => SYMBOLS[code]?.[0] ?? code,
    rate: (n: number) => rate.format(n),
    number: (n: number) => count.format(n),
    percent: (r: number) => percent.format(r),
    decimal: (1.5).toLocaleString(locale).charAt(1),
    expenses: (n: number) => {
      const rule = plural.select(n);
      const form = rule === 'one' || rule === 'few' || rule === 'many' ? rule : 'other';
      return t(`common.expenses.${form}`, { n: count.format(n) });
    },
    date: short,
    dayMonth,
    month,
    monthShort: (d: DayKey) => capital(monthShort(d).replace('.', '')),
    weekdayShort: (d: DayKey) => capital(weekdayShort(d).replace('.', '')),
    dayHeading: (d: DayKey, today: DayKey) =>
      d === today ? t('common.today')
        : d === addDays(today, -1) ? t('common.yesterday')
          : d.slice(0, 4) === today.slice(0, 4) ? capital(longDay(d)) : short(d),
    range,
    period: (p: Period): string => {
      switch (p.kind) {
        case 'week': return range(p.start, p.end);
        case 'month': return capital(monthYear(p.start));
        case 'quarter': return t('stats.quarterN', { n: p.index, year: p.year });
        case 'semester': return t('stats.semesterN', { n: p.index, year: p.year });
        case 'year': return String(p.year);
      }
    },
    /** O intervalo comparado: o nome do período se estiver completo, as datas se for parcial. */
    comparisonRange(kind: Period['kind'], start: DayKey, end: DayKey): string {
      const p = periodOf(kind, start);
      if (p.end !== end) return range(start, end);
      return kind === 'month' ? monthYear(start) : this.period(p);
    },
  };
}
