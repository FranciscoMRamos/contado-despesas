import type { DayKey } from './types';

/*
 * Toda a aritmética de datas usa UTC internamente sobre datas civis,
 * por isso as mudanças de hora nunca deslocam uma despesa de dia.
 */
/** A app só aceita e mostra despesas a partir daqui. */
export const FIRST_DAY: DayKey = '2024-01-01';

const DAY_MS = 86_400_000;
const pad = (n: number, size = 2) => String(n).padStart(size, '0');

export const makeDay = (year: number, month: number, day: number): DayKey => {
  const d = new Date(Date.UTC(2000, 0, 1));
  d.setUTCFullYear(year, month - 1, day);
  return `${pad(d.getUTCFullYear(), 4)}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
};

export const parts = (day: DayKey) => ({
  year: Number(day.slice(0, 4)),
  month: Number(day.slice(5, 7)),
  day: Number(day.slice(8, 10)),
});

export const toUTC = (day: DayKey): Date => {
  const p = parts(day);
  return new Date(Date.UTC(p.year, p.month - 1, p.day));
};

/** O dia de hoje segundo o relógio do dispositivo. */
export const todayKey = (now: Date = new Date()): DayKey =>
  makeDay(now.getFullYear(), now.getMonth() + 1, now.getDate());

export const addDays = (day: DayKey, n: number): DayKey => {
  const p = parts(day);
  return makeDay(p.year, p.month, p.day + n);
};

/** Mesmo dia `n` meses depois; se não existir (31 de fevereiro), o último dia do mês. */
export const addMonths = (day: DayKey, n: number): DayKey => {
  const p = parts(day);
  const last = parts(makeDay(p.year, p.month + n + 1, 0)).day;
  return makeDay(p.year, p.month + n, Math.min(p.day, last));
};

/** Dias de `a` até `b` (0 se forem iguais). */
export const daysBetween = (a: DayKey, b: DayKey): number =>
  Math.round((toUTC(b).getTime() - toUTC(a).getTime()) / DAY_MS);

/** 0 = segunda-feira … 6 = domingo. */
export const weekday = (day: DayKey): number => (toUTC(day).getUTCDay() + 6) % 7;

export const isValidDay = (value: unknown): value is DayKey => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const p = parts(value);
  return makeDay(p.year, p.month, p.day) === value;
};
