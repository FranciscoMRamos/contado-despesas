import { addDays, daysBetween } from './dates';
import { bucketsOf, contains, lengthInDays, previousPeriod, type Bucket, type Period } from './periods';
import type { Cents, DayKey, Expense, ValuedExpense } from './types';

export const sum = (list: readonly ValuedExpense[]): Cents => list.reduce((acc, e) => acc + e.value, 0);

export const inRange = <T extends Expense>(list: readonly T[], start: DayKey, end: DayKey): T[] =>
  list.filter((e) => e.date >= start && e.date <= end);

/** Conjunto vazio significa "todas as categorias". */
export const filterByCategories = <T extends Expense>(list: readonly T[], ids: ReadonlySet<string>): readonly T[] =>
  ids.size === 0 ? list : list.filter((e) => ids.has(e.categoryId));

export interface CategoryTotal {
  categoryId: string;
  total: Cents;
  count: number;
  /** Fração do total, entre 0 e 1. */
  share: number;
}

export function totalsByCategory(list: readonly ValuedExpense[]): CategoryTotal[] {
  const map = new Map<string, { total: Cents; count: number }>();
  for (const e of list) {
    const row = map.get(e.categoryId) ?? { total: 0, count: 0 };
    row.total += e.value;
    row.count += 1;
    map.set(e.categoryId, row);
  }
  const total = sum(list);
  return [...map]
    .map(([categoryId, r]) => ({ categoryId, ...r, share: total ? r.total / total : 0 }))
    .sort((a, b) => b.total - a.total || a.categoryId.localeCompare(b.categoryId));
}

export interface Comparison {
  /** Intervalo do período anterior que foi comparado. */
  start: DayKey;
  end: DayKey;
  /** Verdadeiro se o período ainda decorre e só se compararam os dias já passados. */
  partial: boolean;
  current: Cents;
  previous: Cents;
  delta: Cents;
  /** null quando o período anterior não tem despesas. */
  ratio: number | null;
}

export interface PeriodStats {
  period: Period;
  expenses: ValuedExpense[];
  total: Cents;
  count: number;
  averagePerDay: Cents;
  /** Dias usados na média: os decorridos, se o período ainda não acabou. */
  averageDays: number;
  byCategory: CategoryTotal[];
  buckets: (Bucket & { total: Cents })[];
  comparison: Comparison;
  /** Totais acumulados por dia; a linha atual para no dia de hoje. */
  cumulative: Cents[];
  previousCumulative: Cents[];
}

function cumulativeByDay(list: readonly ValuedExpense[], start: DayKey, days: number): Cents[] {
  const perDay = new Array<Cents>(days).fill(0);
  for (const e of list) {
    const i = daysBetween(start, e.date);
    if (i >= 0 && i < days) perDay[i]! += e.value;
  }
  let acc = 0;
  return perDay.map((v) => (acc += v));
}

export function computeStats(all: readonly ValuedExpense[], period: Period, today: DayKey): PeriodStats {
  const expenses = inRange(all, period.start, period.end);
  const total = sum(expenses);
  const running = contains(period, today);

  // Num período em curso, a média e a comparação usam só os dias já decorridos.
  const cutoff = running ? today : period.end;
  const soFar = running ? inRange(expenses, period.start, cutoff) : expenses;
  const soFarTotal = sum(soFar);
  const averageDays = daysBetween(period.start, cutoff) + 1;

  const prev = previousPeriod(period);
  const sameDay = addDays(prev.start, averageDays - 1);
  const prevEnd = running && sameDay < prev.end ? sameDay : prev.end;
  const prevExpenses = inRange(all, prev.start, prev.end);
  const previous = sum(inRange(prevExpenses, prev.start, prevEnd));

  return {
    period,
    expenses,
    total,
    count: expenses.length,
    averagePerDay: Math.round(soFarTotal / averageDays),
    averageDays,
    byCategory: totalsByCategory(expenses),
    buckets: bucketsOf(period).map((b) => ({ ...b, total: sum(inRange(expenses, b.start, b.end)) })),
    comparison: {
      start: prev.start,
      end: prevEnd,
      partial: prevEnd !== prev.end,
      current: soFarTotal,
      previous,
      delta: soFarTotal - previous,
      ratio: previous ? (soFarTotal - previous) / previous : null,
    },
    cumulative: cumulativeByDay(soFar, period.start, averageDays),
    previousCumulative: cumulativeByDay(prevExpenses, prev.start, lengthInDays(prev)),
  };
}
