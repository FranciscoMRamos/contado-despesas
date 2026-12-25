import { periodOf } from './periods';
import { filterByCategories, inRange, sum } from './stats';
import type { Cents, DayKey, ValuedExpense } from './types';

/** 0 = à vontade, 1 = perto do limite, 2 = no limite, 3 = ultrapassado. */
export type LimitLevel = 0 | 1 | 2 | 3;

/** A partir desta percentagem do limite a app começa a avisar. */
export const NEAR_PERCENT = 80;

export interface LimitStatus {
  spent: Cents;
  limit: Cents;
  /** Quanto falta para o limite; negativo depois de ultrapassado. */
  left: Cents;
  level: LimitLevel;
}

export function limitStatus(spent: Cents, limit: Cents): LimitStatus {
  const level = spent > limit ? 3 : spent === limit ? 2 : spent * 100 >= limit * NEAR_PERCENT ? 1 : 0;
  return { spent, limit, left: limit - spent, level };
}

/** Situação do limite no mês civil que contém `day`. */
export function monthLimitStatus(all: readonly ValuedExpense[], categoryId: string, limit: Cents, day: DayKey): LimitStatus {
  const month = periodOf('month', day);
  return limitStatus(sum(filterByCategories(inRange(all, month.start, month.end), new Set([categoryId]))), limit);
}
