import { BASE, unitOf } from './currencies';
import { daysBetween } from './dates';
import type { Category, Cents, DayKey, Expense, ValuedExpense } from './types';

/** Taxas de um dia, em unidades de cada moeda por 1 EUR. Pode ter só algumas moedas. */
export interface RateDay {
  day: DayKey;
  rates: Record<string, number>;
}

export const rateIn = (r: RateDay, code: string): number | undefined => (code === BASE ? 1 : r.rates[code]);

export interface Conversion {
  value: Cents;
  /** Dia da taxa usada. */
  day: DayKey;
  /** Falso enquanto a taxa do próprio dia não tiver sido obtida: o valor ainda pode mudar. */
  exact: boolean;
}

export interface Converter {
  main: string;
  /** Dia das taxas mais recentes. */
  latestDay: DayKey;
  /** Converte com a taxa do dia pedido ou, se faltar, com a do dia mais próximo. */
  at(amount: Cents, from: string, to: string, day: DayKey): Conversion;
  /** Converte com as taxas mais recentes. */
  now(amount: Cents, from: string, to: string): Cents;
  value(e: Expense): ValuedExpense;
  /** Limite de uma categoria na moeda principal. */
  limit(c: Pick<Category, 'limit' | 'limitCurrency'>): Cents | undefined;
}

const NONE: Omit<Conversion, 'value'> = { day: '', exact: true };

/** `days` são as taxas guardadas para os dias das despesas; `latest` e `initial` têm todas as moedas. */
export function createConverter(main: string, days: readonly RateDay[], latest: RateDay | undefined, initial: RateDay): Converter {
  const byDay = new Map(days.map((d) => [d.day, d]));
  const recent = latest && latest.day >= initial.day ? latest : initial;
  const others = latest ? [...days, latest, initial] : [...days, initial];
  const factor = (r: RateDay, from: string, to: string): number | null => {
    const a = rateIn(r, from);
    const b = rateIn(r, to);
    return a && b ? b / a : null;
  };
  const cache = new Map<string, { factor: number; day: DayKey; exact: boolean }>();

  const find = (from: string, to: string, day: DayKey) => {
    const key = `${from}${to}${day}`;
    let hit = cache.get(key);
    if (hit) return hit;
    const own = byDay.get(day);
    const exact = own && factor(own, from, to);
    if (exact) hit = { factor: exact, day, exact: true };
    else {
      let best = Infinity;
      for (const r of others) {
        const distance = Math.abs(daysBetween(r.day, day));
        const f = distance < best ? factor(r, from, to) : null;
        if (f) {
          best = distance;
          hit = { factor: f, day: r.day, exact: false };
        }
      }
    }
    if (!hit) throw new Error(`sem taxa para ${from}/${to}`);
    cache.set(key, hit);
    return hit;
  };
  const scale = (amount: Cents, from: string, to: string, f: number) => Math.round((amount / unitOf(from)) * f * unitOf(to));

  const at: Converter['at'] = (amount, from, to, day) => {
    if (from === to) return { value: amount, ...NONE };
    const r = find(from, to, day);
    return { value: scale(amount, from, to, r.factor), day: r.day, exact: r.exact };
  };
  const now: Converter['now'] = (amount, from, to) => {
    if (from === to) return amount;
    const f = factor(recent, from, to) ?? find(from, to, recent.day).factor;
    return scale(amount, from, to, f);
  };
  return {
    main,
    latestDay: recent.day,
    at,
    now,
    value(e) {
      if (e.currency === main) return { ...e, value: e.amount };
      const { value, day, exact } = at(e.amount, e.currency, main, e.date);
      return { ...e, value, rate: { day, exact } };
    },
    limit: (c) => (c.limit ? Math.max(1, now(c.limit, c.limitCurrency ?? BASE, main)) : undefined),
  };
}

/** Arredonda um valor convertido para um número fácil de ler: 214,06 passa a 214 e 1 173 480 a 1 170 000. */
export function roundNicely(amount: Cents, currency: string): Cents {
  const unit = unitOf(currency);
  const units = amount / unit;
  const step = 10 ** Math.max(0, Math.floor(Math.log10(units)) - 2);
  return units < 1 ? amount : Math.round(units / step) * step * unit;
}

/** Que moedas faltam em cada dia para todas as despesas terem a taxa da sua data. */
export function missingRates(expenses: readonly Pick<Expense, 'date' | 'currency'>[], main: string, days: readonly RateDay[], today: DayKey): Map<DayKey, Set<string>> {
  const byDay = new Map(days.map((d) => [d.day, d]));
  const out = new Map<DayKey, Set<string>>();
  for (const { date, currency } of expenses) {
    if (currency === main || date > today) continue;
    const own = byDay.get(date);
    for (const code of [currency, main]) {
      if (code === BASE || own?.rates[code]) continue;
      if (!out.has(date)) out.set(date, new Set());
      out.get(date)!.add(code);
    }
  }
  return out;
}
