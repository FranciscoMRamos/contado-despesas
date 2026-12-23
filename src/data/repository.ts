import type { Category, DayKey, Expense } from '../domain/types';
import { fold } from '../domain/text';
import { db, DEFAULT_SETTINGS, type Settings } from './db';

/*
 * Única porta de escrita da app. Para sincronizar entre dispositivos no futuro,
 * basta acrescentar aqui o envio das alterações.
 */

export const newId = (): string => {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
};

export type ExpenseInput = Pick<Expense, 'id' | 'amount' | 'description' | 'categoryId' | 'date' | 'notes'>;

/** Cria ou atualiza pelo `id`, por isso gravar duas vezes nunca duplica a despesa. */
export const saveExpense = (input: ExpenseInput) =>
  db.transaction('rw', db.expenses, async () => {
    const now = Date.now();
    const existing = await db.expenses.get(input.id);
    await db.expenses.put({
      ...input,
      description: input.description.trim(),
      notes: input.notes.trim(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    });
  });

export const deleteExpense = (id: string) => db.expenses.delete(id);
export const restoreExpense = (e: Expense) => db.expenses.put(e);

/** Outra despesa com a mesma data, valor e nome: provável repetição. */
export const findTwin = (list: readonly Expense[], e: { id: string; amount: number; description: string; date: DayKey }) =>
  list.find((x) => x.id !== e.id && x.date === e.date && x.amount === e.amount && fold(x.description) === fold(e.description));

export const saveCategory = (c: Category) => db.categories.put({ ...c, updatedAt: Date.now() });

/** Elimina a categoria e passa as suas despesas para outra, para nenhuma ficar órfã. */
export const deleteCategory = (id: string, moveTo: string) =>
  db.transaction('rw', db.categories, db.expenses, async () => {
    if (id === moveTo || !(await db.categories.get(moveTo))) throw new Error('invalid target category');
    await db.expenses.where('categoryId').equals(id).modify({ categoryId: moveTo, updatedAt: Date.now() });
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

export const deleteAllExpenses = () => db.expenses.clear();
