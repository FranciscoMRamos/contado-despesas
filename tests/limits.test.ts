import 'fake-indexeddb/auto';
import { beforeEach, expect, it } from 'vitest';
import { createBackup, mergeBackup, parseBackup } from '../src/data/backup';
import { db, ensureSeeded } from '../src/data/db';
import { checkLimits, deleteCategory, deleteExpense, saveExpense, setCategoryLimit } from '../src/data/repository';
import { limitStatus } from '../src/domain/limits';
import { DICTIONARIES } from '../src/i18n';
import { LANGS } from '../src/i18n/languages';

const TODAY = '2026-12-24';
const spend = (id: string, amount: number, date = TODAY, categoryId = 'cat-restaurants') =>
  saveExpense({ id, amount, currency: 'EUR', description: id, categoryId, date, notes: '' });
const check = async (today = TODAY) => (await checkLimits(today)).map((c) => [c.categoryId, c.level, c.raised]);

beforeEach(async () => {
  await db.delete();
  await db.open();
  await ensureSeeded();
  await setCategoryLimit('cat-restaurants', 10_000);
});

it('os níveis mudam exatamente aos 80%, no limite e acima dele', () => {
  expect([0, 7999, 8000, 9999, 10_000, 10_001].map((v) => limitStatus(v, 10_000).level)).toEqual([0, 0, 1, 1, 2, 3]);
  expect(limitStatus(12_050, 10_000).left).toBe(-2050);
});

it('avisa uma só vez por nível, mesmo com verificações simultâneas', async () => {
  await spend('a', 7999);
  expect(await check()).toEqual([]);
  await spend('b', 1);
  expect((await Promise.all([check(), check()])).flat()).toEqual([['cat-restaurants', 1, true]]);
  await spend('c', 500);
  expect(await check()).toEqual([]);
  await spend('d', 5000);
  expect(await check()).toEqual([['cat-restaurants', 3, true]]);
});

it('só conta a própria categoria e o mês atual', async () => {
  await spend('a', 50_000, '2026-11-30');
  await spend('b', 50_000, '2027-01-01');
  await spend('c', 50_000, TODAY, 'cat-home');
  expect(await check()).toEqual([]);
  await spend('d', 5000, '2026-12-01');
  await spend('e', 5001, '2026-12-31');
  expect(await check()).toEqual([['cat-restaurants', 3, true]]);
});

it('anular a despesa retira o aviso e voltar a passar avisa de novo', async () => {
  await spend('a', 9000);
  await check();
  await deleteExpense('a');
  expect(await check()).toEqual([['cat-restaurants', 0, false]]);
  await spend('b', 9000);
  expect(await check()).toEqual([['cat-restaurants', 1, true]]);
});

it('num mês novo recomeça do zero e volta a avisar', async () => {
  await spend('a', 11_000);
  await check();
  expect(await check('2027-01-01')).toEqual([['cat-restaurants', 0, false]]);
  await spend('b', 11_000, '2027-01-02');
  expect(await check('2027-01-02')).toEqual([['cat-restaurants', 3, true]]);
});

it('retirar o limite ou eliminar a categoria limpa o aviso', async () => {
  await spend('a', 11_000);
  await check();
  await setCategoryLimit('cat-restaurants', null);
  expect('limit' in (await db.categories.get('cat-restaurants'))!).toBe(false);
  expect(await check()).toEqual([['cat-restaurants', 0, false]]);
  await setCategoryLimit('cat-restaurants', 10_000);
  await deleteCategory('cat-restaurants', 'cat-other');
  expect(await check()).toEqual([]);
});

it('a cópia de segurança leva os limites e recusa valores inválidos', async () => {
  const text = JSON.stringify(await createBackup());
  await db.delete();
  await db.open();
  await ensureSeeded();
  await mergeBackup(parseBackup(text));
  expect((await db.categories.get('cat-restaurants'))?.limit).toBe(10_000);
  expect(() => parseBackup(text.replace('"limit":10000', '"limit":-1'))).toThrow();
});

it('os textos dos limites usam os mesmos valores em todos os idiomas', () => {
  const slots = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
  for (const lang of LANGS) {
    for (const [key, text] of Object.entries(DICTIONARIES.pt)) {
      if (key.startsWith('limit.')) expect(slots(DICTIONARIES[lang][key as keyof typeof DICTIONARIES.pt]), `${lang} ${key}`).toEqual(slots(text));
    }
  }
});
