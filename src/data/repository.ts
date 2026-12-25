import { monthLimitStatus, type LimitLevel, type LimitStatus } from '../domain/limits';
import { periodOf } from '../domain/periods';
import { createConverter, roundNicely, type Converter, type RateDay } from '../domain/rates';
import { nextOccurrence, occurrencesBetween } from '../domain/recurring';
import type { Category, Cents, DayKey, Expense, Recurring, Repeat, ValuedExpense } from '../domain/types';
import { fold } from '../domain/text';
import { db, DEFAULT_SETTINGS, type Settings } from './db';
import { INITIAL_RATES } from './initialRates';

/*
 * Única porta de escrita da app. Para sincronizar entre dispositivos no futuro,
 * basta acrescentar aqui o envio das alterações.
 */

export const newId = (): string => {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
};

export type ExpenseInput = Pick<Expense, 'id' | 'amount' | 'currency' | 'description' | 'categoryId' | 'date' | 'notes'>;

/**
 * Cria ou atualiza pelo `id`, por isso gravar duas vezes nunca duplica a despesa.
 * Com `repeat`, cria também a regra das próximas repetições.
 */
export const saveExpense = (input: ExpenseInput, repeat?: { every: Repeat; today: DayKey }) =>
  db.transaction('rw', db.expenses, db.recurring, async () => {
    const now = Date.now();
    const existing = await db.expenses.get(input.id);
    const row: Expense = {
      ...input,
      description: input.description.trim(),
      notes: input.notes.trim(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    if (existing?.recurringId) row.recurringId = existing.recurringId;
    if (repeat) {
      const { id, date, ...content } = row;
      row.recurringId = `r-${id}`;
      // Só as datas futuras são automáticas: as passadas podem já ter sido registadas à mão.
      const doneUntil = date > repeat.today ? date : repeat.today;
      await db.recurring.put({
        id: row.recurringId, amount: content.amount, currency: content.currency, description: content.description, categoryId: content.categoryId,
        notes: content.notes, every: repeat.every, start: date, doneUntil, createdAt: now, updatedAt: now,
      });
    }
    await db.expenses.put(row);
  });

export const deleteExpense = (id: string) => db.expenses.delete(id);

/** Anula o registo de uma despesa nova e da regra criada com ela. */
export const undoNewExpense = (id: string) =>
  db.transaction('rw', db.expenses, db.recurring, async () => {
    await db.expenses.delete(id);
    await db.recurring.delete(`r-${id}`);
  });

/** Altera as próximas repetições; as despesas já criadas ficam como estão. */
export const saveRecurring = (rule: Recurring) =>
  db.recurring.put({ ...rule, description: rule.description.trim(), notes: rule.notes.trim(), updatedAt: Date.now() });
export const deleteRecurring = (id: string) => db.recurring.delete(id);
export const nextDate = (rule: Recurring): DayKey => nextOccurrence(rule, rule.doneUntil);

/**
 * Cria as despesas automáticas que já deviam existir e devolve quantas criou.
 * O id junta a regra e a data, por isso correr outra vez nunca as repete.
 */
export const createDueExpenses = (today: DayKey): Promise<number> =>
  db.transaction('rw', db.expenses, db.recurring, async () => {
    let created = 0;
    for (const rule of await db.recurring.toArray()) {
      if (rule.doneUntil >= today) continue;
      for (const date of occurrencesBetween(rule, rule.doneUntil, today)) {
        const now = Date.now();
        const row: Expense = {
          id: `${rule.id}:${date}`, amount: rule.amount, currency: rule.currency, description: rule.description, categoryId: rule.categoryId,
          notes: rule.notes, date, createdAt: now, updatedAt: now, recurringId: rule.id,
        };
        const sameDay = await db.expenses.where('date').equals(date).toArray();
        if (sameDay.some((e) => e.id === row.id) || findTwin(sameDay, row)) continue;
        await db.expenses.add(row);
        created++;
      }
      await db.recurring.update(rule.id, { doneUntil: today });
    }
    return created;
  });

/** Repõe uma despesa sem os campos calculados, que nunca se guardam. */
export const restoreExpense = (e: Expense) => {
  const row: Partial<ValuedExpense> = { ...e };
  delete row.value;
  delete row.rate;
  return db.expenses.put(row as Expense);
};

/** Outra despesa com a mesma data, valor e nome: provável repetição. */
export const findTwin = (list: readonly Expense[], e: { id: string; amount: number; currency: string; description: string; date: DayKey }) =>
  list.find((x) => x.id !== e.id && x.date === e.date && x.amount === e.amount && x.currency === e.currency && fold(x.description) === fold(e.description));

export const saveCategory = (c: Category) => db.categories.put({ ...c, updatedAt: Date.now() });

/** Define o limite mensal de uma categoria, na moeda principal; `null` retira-o. */
export const setCategoryLimit = (id: string, limit: Cents | null) =>
  db.transaction('rw', db.categories, db.meta, async () => {
    const { currency } = await loadSettings();
    await db.categories.update(id, { limit: limit ?? undefined, limitCurrency: limit ? currency : undefined, updatedAt: Date.now() });
  });

export interface LimitChange extends LimitStatus {
  categoryId: string;
  /** Verdadeiro se subiu de nível e merece um aviso; falso se o aviso anterior deixou de fazer sentido. */
  raised: boolean;
}

/**
 * Compara cada limite com o que já se gastou este mês e devolve só o que mudou desde
 * a última vez, para cada aviso aparecer uma única vez por mês e por nível.
 */
export const checkLimits = (today: DayKey): Promise<LimitChange[]> =>
  db.transaction('rw', db.expenses, db.categories, db.rates, db.meta, async () => {
    const converter = await loadConverter();
    const month = periodOf('month', today);
    const saved = (await db.meta.get('limitLevels'))?.value as { month: DayKey; levels: Record<string, LimitLevel> } | undefined;
    const before = saved?.levels ?? {};
    const expenses = (await db.expenses.where('date').between(month.start, month.end, true, true).toArray()).map(converter.value);
    const levels: Record<string, LimitLevel> = {};
    const changes: LimitChange[] = [];
    for (const category of await db.categories.toArray()) {
      const { id } = category;
      const limit = converter.limit(category);
      // Sem limite conta como nível 0, para um aviso antigo desaparecer.
      const status = limit ? monthLimitStatus(expenses, id, limit, today) : { spent: 0, limit: 0, left: 0, level: 0 as const };
      const known = before[id] ?? 0;
      const base = saved?.month === month.start ? known : 0;
      if (status.level) levels[id] = status.level;
      if (status.level > base) changes.push({ ...status, categoryId: id, raised: true });
      else if (status.level < known) changes.push({ ...status, categoryId: id, raised: false });
    }
    if (changes.length || saved?.month !== month.start) await db.meta.put({ key: 'limitLevels', value: { month: month.start, levels } });
    return changes;
  });

/** Elimina a categoria e passa as suas despesas para outra, para nenhuma ficar órfã. */
export const deleteCategory = (id: string, moveTo: string) =>
  db.transaction('rw', db.categories, db.expenses, db.recurring, async () => {
    if (id === moveTo || !(await db.categories.get(moveTo))) throw new Error('invalid target category');
    await db.expenses.where('categoryId').equals(id).modify({ categoryId: moveTo, updatedAt: Date.now() });
    await db.recurring.where('categoryId').equals(id).modify({ categoryId: moveTo, updatedAt: Date.now() });
    await db.categories.delete(id);
  });

export const loadSettings = async (): Promise<Settings> => ({
  ...DEFAULT_SETTINGS,
  ...((await db.meta.get('settings'))?.value as Partial<Settings> | undefined),
});

export const updateSettings = (patch: Partial<Settings>) =>
  db.transaction('rw', db.meta, async () => {
    await db.meta.put({ key: 'settings', value: { ...(await loadSettings()), ...patch } });
  });

export const loadLatestRates = async (): Promise<RateDay | undefined> =>
  (await db.meta.get('latestRates'))?.value as RateDay | undefined;
export const saveLatestRates = (rates: RateDay) => db.meta.put({ key: 'latestRates', value: rates });

/** Junta taxas às guardadas. Uma taxa já fixada para um dia nunca muda, para os totais antigos não oscilarem. */
export const saveDayRates = (rows: readonly RateDay[]) =>
  db.transaction('rw', db.rates, async () => {
    const current = await db.rates.bulkGet(rows.map((r) => r.day));
    await db.rates.bulkPut(rows.map((r, i) => ({ day: r.day, rates: { ...r.rates, ...current[i]?.rates } })));
  });

export const loadConverter = async (): Promise<Converter> => {
  const [{ currency }, days, latest] = await Promise.all([loadSettings(), db.rates.toArray(), loadLatestRates()]);
  return createConverter(currency, days, latest, INITIAL_RATES);
};

/**
 * Muda a moeda principal. As despesas ficam como foram pagas e só os totais mudam;
 * os limites passam para a nova moeda, arredondados.
 */
export const setMainCurrency = (currency: string) =>
  db.transaction('rw', db.categories, db.rates, db.meta, async () => {
    const converter = await loadConverter();
    if (converter.main === currency) return;
    const now = Date.now();
    await db.categories.filter((c) => !!c.limit).modify((c) => {
      const from = c.limitCurrency ?? DEFAULT_SETTINGS.currency;
      if (from === currency) return;
      c.limit = Math.max(1, roundNicely(converter.now(c.limit!, from, currency), currency));
      c.limitCurrency = currency;
      c.updatedAt = now;
    });
    await updateSettings({ currency });
  });

export const deleteAllExpenses = () => db.expenses.clear();
