import { addDays, addMonths } from './dates';
import type { DayKey, Recurring, Repeat } from './types';

const occurrence = (start: DayKey, every: Repeat, n: number): DayKey =>
  every === 'week' ? addDays(start, 7 * n) : addMonths(start, every === 'month' ? n : 12 * n);

/** Datas da regra depois de `after` e até `until`, inclusive. Parte sempre de `start`, por isso o dia 31 não se perde. */
export function occurrencesBetween(rule: Pick<Recurring, 'start' | 'every'>, after: DayKey, until: DayKey): DayKey[] {
  const out: DayKey[] = [];
  for (let n = 0; ; n++) {
    const date = occurrence(rule.start, rule.every, n);
    if (date > until) return out;
    if (date > after) out.push(date);
  }
}

/** Primeira data da regra depois de `after`. */
export function nextOccurrence(rule: Pick<Recurring, 'start' | 'every'>, after: DayKey): DayKey {
  for (let n = 0; ; n++) {
    const date = occurrence(rule.start, rule.every, n);
    if (date > after) return date;
  }
}
