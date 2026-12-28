import 'fake-indexeddb/auto';
import { beforeEach, expect, it } from 'vitest';
import { createBackup, mergeBackup, parseBackup } from '../src/data/backup';
import { db, ensureSeeded } from '../src/data/db';
import { deleteCategory, deleteExpenses, findTwin, loadSettings, removeDemo, restoreExpenses, saveCategory, saveExpense, updateSettings } from '../src/data/repository';

const input = (id: string, over = {}) => ({ id, amount: 5000, currency: 'EUR', description: ' Gasóleo ', categoryId: 'cat-transport', date: '2026-12-23', notes: '', ...over });

beforeEach(async () => {
  await db.delete();
  await db.open();
  await ensureSeeded();
});

it('cria 12 categorias uma só vez e não ressuscita as eliminadas', async () => {
  expect(await db.categories.count()).toBe(12);
  await deleteCategory('cat-travel', 'cat-other');
  await Promise.all([ensureSeeded(), ensureSeeded()]);
  expect(await db.categories.count()).toBe(11);
});

it('gravar duas vezes a mesma despesa não a duplica', async () => {
  await Promise.all([saveExpense(input('a')), saveExpense(input('a'))]);
  expect(await db.expenses.count()).toBe(1);
  const before = (await db.expenses.get('a'))!;
  await saveExpense(input('a', { amount: 1 }));
  const after = (await db.expenses.get('a'))!;
  expect([after.amount, after.description, after.createdAt]).toEqual([1, 'Gasóleo', before.createdAt]);
  expect(findTwin([after], input('b', { amount: 1, description: 'gasoleo' }))).toBeTruthy();
  expect(findTwin([after], input('a', { amount: 1 }))).toBeUndefined();
});

it('os dados sobrevivem a fechar e reabrir', async () => {
  await saveExpense(input('a', { date: '2019-01-01' }));
  await updateSettings({ language: 'ja' });
  db.close();
  await db.open();
  expect((await db.expenses.get('a'))?.date).toBe('2019-01-01');
  expect((await loadSettings()).language).toBe('ja');
});

it('eliminar uma categoria muda as despesas de sítio', async () => {
  await saveExpense(input('a'));
  await deleteCategory('cat-transport', 'cat-other');
  expect((await db.expenses.get('a'))?.categoryId).toBe('cat-other');
  await expect(deleteCategory('cat-other', 'cat-other')).rejects.toThrow();
});

it('a cópia de segurança restaura tudo e importar duas vezes não duplica', async () => {
  await saveExpense(input('a'));
  await saveCategory({ id: 'x', key: null, name: 'Animais', color: 'teal', icon: 'dog', order: 20, updatedAt: 0 });
  const text = JSON.stringify(await createBackup());
  await db.expenses.clear();
  await db.categories.delete('x');
  expect(await mergeBackup(parseBackup(text))).toBe(1);
  expect(await mergeBackup(parseBackup(text))).toBe(0);
  expect(await db.expenses.count()).toBe(1);
  expect((await db.categories.get('x'))?.name).toBe('Animais');
  expect(() => parseBackup('{"app":"outra"}')).toThrow();
  expect(() => parseBackup(text.replace('5000', '-5'))).toThrow();
});

it('os dados de demonstração saem sem tocar nos reais', async () => {
  await saveExpense(input('a'));
  const real = (await db.expenses.get('a'))!;
  await db.expenses.bulkPut([0, 1, 2].map((i) => ({ ...real, id: `demo-0-${i}`, demo: true })));
  await removeDemo();
  expect((await db.expenses.toArray()).map((e) => e.id)).toEqual(['a']);
});

it('elimina só as despesas escolhidas e repõe-nas iguais', async () => {
  for (const id of ['a', 'b', 'c']) await saveExpense(input(id));
  const before = await db.expenses.bulkGet(['a', 'c']);
  await deleteExpenses(['a', 'c']);
  expect((await db.expenses.toArray()).map((e) => e.id)).toEqual(['b']);
  await restoreExpenses(before.map((e) => ({ ...e!, value: 1, rate: { day: '2026-12-23', exact: true } })));
  expect(await db.expenses.bulkGet(['a', 'c'])).toEqual(before);
});
