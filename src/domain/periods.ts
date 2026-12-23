import { addDays, daysBetween, makeDay, parts, weekday } from './dates';
import type { DayKey } from './types';

export const PERIOD_KINDS = ['week', 'month', 'quarter', 'semester', 'year'] as const;
export type PeriodKind = (typeof PERIOD_KINDS)[number];

/** Intervalo fechado: `start` e `end` pertencem ambos ao período. */
export interface Period {
  kind: PeriodKind;
  start: DayKey;
  end: DayKey;
  year: number;
  /** Mês (1-12), trimestre (1-4) ou semestre (1-2); 0 na semana e no ano. */
  index: number;
}

const MONTHS_IN: Record<Exclude<PeriodKind, 'week'>, number> = {
  month: 1, quarter: 3, semester: 6, year: 12,
};

/** O período civil que contém `day`. Semanas de segunda a domingo; ano de janeiro a dezembro. */
export function periodOf(kind: PeriodKind, day: DayKey): Period {
  if (kind === 'week') {
    const start = addDays(day, -weekday(day));
    return { kind, start, end: addDays(start, 6), year: parts(start).year, index: 0 };
  }
  const { year, month } = parts(day);
  const size = MONTHS_IN[kind];
  const slot = Math.floor((month - 1) / size);
  const first = slot * size + 1;
  return {
    kind,
    start: makeDay(year, first, 1),
    end: makeDay(year, first + size, 0),
    year,
    index: kind === 'year' ? 0 : slot + 1,
  };
}

export const previousPeriod = (p: Period): Period => periodOf(p.kind, addDays(p.start, -1));
export const nextPeriod = (p: Period): Period => periodOf(p.kind, addDays(p.end, 1));
export const contains = (p: { start: DayKey; end: DayKey }, day: DayKey): boolean =>
  day >= p.start && day <= p.end;
export const lengthInDays = (p: { start: DayKey; end: DayKey }): number =>
  daysBetween(p.start, p.end) + 1;

export interface Bucket {
  start: DayKey;
  end: DayKey;
  unit: 'day' | 'week' | 'month';
}

/** Divide o período nas barras do gráfico de evolução, sem sair dos seus limites. */
export function bucketsOf(p: Period): Bucket[] {
  const out: Bucket[] = [];
  const unit = p.kind === 'week' || p.kind === 'month' ? 'day' : p.kind === 'quarter' ? 'week' : 'month';
  let start = p.start;
  while (start <= p.end) {
    const natural = unit === 'day' ? start : periodOf(unit, start).end;
    const end = natural < p.end ? natural : p.end;
    out.push({ start, end, unit });
    start = addDays(end, 1);
  }
  return out;
}
