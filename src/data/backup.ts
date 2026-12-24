import { isValidDay } from '../domain/dates';
import { MAX_AMOUNT } from '../domain/money';
import { COLOR_IDS, DEFAULT_CATEGORY_KEYS, type Category, type Expense, type Recurring } from '../domain/types';
import { db } from './db';

export interface Backup {
  app: 'contado';
  version: 1;
  exportedAt: string;
  expenses: Expense[];
  categories: Category[];
  /** Não existe nas cópias feitas antes da versão 1.1. */
  recurring: Recurring[];
}

export async function createBackup(): Promise<Backup> {
  const [expenses, categories, recurring] = await db.transaction('r', db.expenses, db.categories, db.recurring, () =>
    Promise.all([db.expenses.toArray(), db.categories.toArray(), db.recurring.toArray()]),
  );
  return { app: 'contado', version: 1, exportedAt: new Date().toISOString(), expenses, categories, recurring };
}

const str = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max;
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const isContent = (e: Expense | Recurring): boolean =>
  !!e && str(e.id, 200) && e.id !== '' && Number.isSafeInteger(e.amount) && e.amount > 0 && e.amount <= MAX_AMOUNT &&
  str(e.description, 500) && str(e.categoryId, 100) && str(e.notes, 5000) && num(e.createdAt) && num(e.updatedAt);

const isExpense = (e: Expense): boolean =>
  isContent(e) && isValidDay(e.date) && (e.recurringId === undefined || str(e.recurringId, 200));

const isRecurring = (r: Recurring): boolean =>
  isContent(r) && ['week', 'month', 'year'].includes(r.every) && isValidDay(r.start) && isValidDay(r.doneUntil);

const isCategory = (c: Category): boolean =>
  !!c && str(c.id, 100) && c.id !== '' && (c.key === null || DEFAULT_CATEGORY_KEYS.includes(c.key)) &&
  (c.name === null ? c.key !== null : str(c.name, 100)) && COLOR_IDS.includes(c.color) && str(c.icon, 50) && num(c.order) && num(c.updatedAt) &&
  (c.limit === undefined || (Number.isSafeInteger(c.limit) && c.limit > 0 && c.limit <= MAX_AMOUNT));

export function parseBackup(text: string): Backup {
  const raw = JSON.parse(text) as Backup;
  const b: Backup = { ...raw, recurring: raw?.recurring ?? [] };
  const ok = b?.app === 'contado' && b.version === 1 && Array.isArray(b.expenses) && Array.isArray(b.categories) && Array.isArray(b.recurring) &&
    b.expenses.every(isExpense) && b.recurring.every(isRecurring) && b.categories.every(isCategory);
  if (!ok) throw new Error('invalid backup');
  const known = new Set(b.categories.map((c) => c.id));
  if (![...b.expenses, ...b.recurring].every((e) => known.has(e.categoryId))) throw new Error('invalid backup');
  return b;
}

/**
 * Junta a cópia aos dados atuais sem apagar nada: o mesmo `id` nunca fica
 * repetido e, em caso de conflito, vence a versão alterada mais recentemente.
 */
export const mergeBackup = (b: Backup): Promise<number> =>
  db.transaction('rw', db.expenses, db.categories, db.recurring, db.meta, async () => {
    const newer = <T extends { id: string; updatedAt: number }>(incoming: T[], current: (T | undefined)[]) =>
      incoming.filter((x, i) => !current[i] || x.updatedAt > current[i]!.updatedAt);
    const expenses = newer(b.expenses, await db.expenses.bulkGet(b.expenses.map((e) => e.id)));
    // Uma categoria inicial eliminada só regressa se alguma despesa ou regra importada precisar dela.
    const current = await db.categories.bulkGet(b.categories.map((c) => c.id));
    const used = new Set([...b.expenses, ...b.recurring].map((e) => e.categoryId));
    const categories = newer(b.categories, current).filter(
      (c) => used.has(c.id) || c.updatedAt > 0,
    );
    await db.categories.bulkPut(categories);
    await db.expenses.bulkPut(expenses);
    await db.recurring.bulkPut(newer(b.recurring, await db.recurring.bulkGet(b.recurring.map((r) => r.id))));
    await db.meta.put({ key: 'seeded', value: true });
    return expenses.length;
  });
