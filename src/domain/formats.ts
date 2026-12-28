import type { DayKey } from './types';

/** Ordem e separador das datas numéricas; `d`, `m` e `y` são o dia, o mês e o ano. */
export const DATE_FORMATS = ['d/m/y', 'd-m-y', 'd.m.y', 'm/d/y', 'm-d-y', 'y-m-d', 'y/m/d'] as const;
export type DateFormat = (typeof DATE_FORMATS)[number];

/** Separador dos milhares seguido do das casas decimais. */
export const NUMBER_FORMATS = ['.,', ' ,', ',.', ' .', '’.'] as const;
export type NumberFormat = (typeof NUMBER_FORMATS)[number];

/** Um valor de exemplo neste formato: "100.000,89". */
export const numberSample = (f: NumberFormat): string => `100${f[0]}000${f[1]}89`;

export function formatDay(day: DayKey, format: DateFormat, withYear = true): string {
  const [y, m, d] = day.split('-') as [string, string, string];
  const values: Record<string, string> = { d, m, y };
  return format.split(format[1]!).filter((k) => withYear || k !== 'y').map((k) => values[k]).join(format[1]);
}

/** O formato escrito com as letras de cada idioma (`letters` = "DD MM AAAA"): "DD-MM-AAAA". */
export const datePattern = (format: DateFormat, letters: string): string => {
  const [d, m, y] = letters.split(' ');
  return format.replace(/[dmy]/g, (k) => ({ d, m, y })[k] ?? k);
};
