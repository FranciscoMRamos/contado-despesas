import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { beforeEach, expect, it } from 'vitest';
import { createBackup, mergeBackup, parseBackup } from '../src/data/backup';
import { db, defaultCategories, ensureSeeded } from '../src/data/db';
import { createDueExpenses, deleteCategory, deleteExpense, deleteRecurring, nextDate, saveExpense, undoNewExpense } from '../src/data/repository';
import { addMonths } from '../src/domain/dates';
import { occurrencesBetween } from '../src/domain/recurring';

const rent = (over = {}) => ({ id: 'a', amount: 60_000, currency: 'EUR', description: 'Renda', categoryId: 'cat-home', date: '2026-12-01', notes: '', ...over });
const dates = async () => (await db.expenses.orderBy('date').toArray()).map((e) => e.date);

beforeEach(async () => {
  await db.delete();
  await db.open();
  await ensureSeeded();
});

it('o dia 31 volta a ser 31 depois de um mês curto', () => {
  expect(occurrencesBetween({ start: '2027-01-31', every: 'month' }, '2027-01-31', '2027-05-31')).toEqual(['2027-02-28', '2027-03-31', '2027-04-30', '2027-05-31']);
  expect(occurrencesBetween({ start: '2028-02-29', every: 'year' }, '2028-02-29', '2032-03-01')).toEqual(['2029-02-28', '2030-02-28', '2031-02-28', '2032-02-29']);
  expect(occurrencesBetween({ start: '2026-12-24', every: 'week' }, '2026-12-24', '2027-01-08')).toEqual(['2026-12-31', '2027-01-07']);
  expect(addMonths('2026-01-31', -2)).toBe('2025-11-30');
});

it('cria só as datas futuras, na altura certa e sem repetir', async () => {
  await saveExpense(rent({ date: '2026-10-01' }), { every: 'month', today: '2026-12-24' });
  expect(await createDueExpenses('2026-12-24')).toBe(0);
  expect(await dates()).toEqual(['2026-10-01']);
  expect(nextDate((await db.recurring.toArray())[0]!)).toBe('2027-01-01');
  expect(await Promise.all([createDueExpenses('2027-03-02'), createDueExpenses('2027-03-02')])).toEqual([3, 0]);
  expect(await dates()).toEqual(['2026-10-01', '2027-01-01', '2027-02-01', '2027-03-01']);
});

it('uma despesa automática eliminada não volta e parar a regra não apaga nada', async () => {
  await saveExpense(rent(), { every: 'month', today: '2026-12-24' });
  await createDueExpenses('2027-01-02');
  await deleteExpense('r-a:2027-01-01');
  await createDueExpenses('2027-01-03');
  expect(await dates()).toEqual(['2026-12-01']);
  await deleteRecurring('r-a');
  expect(await createDueExpenses('2028-01-01')).toBe(0);
  expect(await dates()).toEqual(['2026-12-01']);
});

it('não repete o que o utilizador já registou à mão', async () => {
  await saveExpense(rent(), { every: 'month', today: '2026-12-24' });
  await saveExpense(rent({ id: 'b', date: '2027-01-01' }));
  expect(await createDueExpenses('2027-01-05')).toBe(0);
});

it('anular, mudar de categoria e editar mantêm tudo coerente', async () => {
  await saveExpense(rent(), { every: 'month', today: '2026-12-24' });
  await saveExpense(rent({ amount: 1 }));
  expect((await db.expenses.get('a'))?.recurringId).toBe('r-a');
  await deleteCategory('cat-home', 'cat-other');
  expect((await db.recurring.get('r-a'))?.categoryId).toBe('cat-other');
  await undoNewExpense('a');
  expect([await db.expenses.count(), await db.recurring.count()]).toEqual([0, 0]);
});

it('a cópia de segurança leva as regras e aceita cópias da versão 1.0', async () => {
  await saveExpense(rent(), { every: 'month', today: '2026-12-24' });
  const backup = await createBackup();
  await db.recurring.clear();
  await db.expenses.clear();
  await mergeBackup(parseBackup(JSON.stringify(backup)));
  expect(await db.recurring.count()).toBe(1);
  const { recurring: _, ...old } = backup;
  expect(parseBackup(JSON.stringify(old)).recurring).toEqual([]);
});

it('quem vem da versão 1.0 mantém as despesas', async () => {
  await db.delete();
  const old = new Dexie('contado');
  old.version(1).stores({ expenses: 'id, date, categoryId', categories: 'id, order', meta: 'key' });
  await old.table('expenses').put({ ...rent(), createdAt: 1, updatedAt: 1 });
  await old.table('categories').bulkPut(defaultCategories());
  old.close();
  await db.open();
  expect(await dates()).toEqual(['2026-12-01']);
  expect(await db.recurring.count()).toBe(0);
});
