import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { beforeEach, expect, it } from 'vitest';
import { toCsv } from '../src/data/csv';
import { db, ensureSeeded } from '../src/data/db';
import { deleteCategory, importSheet, loadConverter, loadSettings, planImport, saveCategory, saveExpense, updateSettings } from '../src/data/repository';
import { categoryKeyOf, readSheet, type Sheet } from '../src/data/sheet';
import { DEFAULT_CATEGORY_KEYS } from '../src/domain/types';
import { createI18n, DICTIONARIES } from '../src/i18n';
import { LANGS, type Lang } from '../src/i18n/languages';

const bytes = (s: string) => new TextEncoder().encode(s).buffer as ArrayBuffer;
const read = (s: string, { lang = 'pt' as Lang, currency = 'EUR', monthFirst = false } = {}) => readSheet(bytes(s), lang, { currency, monthFirst });
const add = (id: string, over = {}) =>
  saveExpense({ id, amount: 1250, currency: 'EUR', description: 'Café', categoryId: 'cat-restaurants', date: '2026-12-03', notes: '', ...over });

/** O mesmo que o botão "Exportar para Excel" faz. */
async function exported(lang: Lang = 'pt'): Promise<string> {
  const { currency } = await loadSettings();
  const { t } = createI18n(lang, currency);
  const { value } = await loadConverter();
  const categories = await db.categories.toArray();
  const name = (id: string) => { const c = categories.find((x) => x.id === id)!; return c.name ?? t(`cat.${c.key!}`); };
  return toCsv([t('form.date'), t('form.description'), t('form.category'), `${t('form.amount')} (${currency})`, t('cur.paid'), t('cur.one'), t('form.notes')],
    (await db.expenses.toArray()).map(value), currency, name);
}
const reset = async () => {
  await db.delete();
  await db.open();
  await ensureSeeded();
};
const contents = async () => {
  const names = new Map((await db.categories.toArray()).map((c) => [c.id, c.name ?? c.key]));
  return (await db.expenses.toArray()).map((e) => [e.date, e.amount, e.currency, e.description, names.get(e.categoryId), e.notes].join('|')).sort();
};

beforeEach(reset);

it('os títulos e as categorias de todos os idiomas não se confundem entre si', () => {
  for (const lang of LANGS) for (const k of DEFAULT_CATEGORY_KEYS) expect(categoryKeyOf(DICTIONARIES[lang][`cat.${k}`]), `${lang} ${k}`).toBe(k);
});

it.each(LANGS)('o que se exporta em %s passa inteiro para outro dispositivo', async (lang) => {
  await saveCategory({ id: 'x', key: null, name: 'Animais', color: 'teal', icon: 'dog', order: 20, updatedAt: 0 });
  await updateSettings({ currency: 'USD' });
  await add('a');
  await add('b'); // dois cafés iguais no mesmo dia são duas despesas
  await add('c', { amount: 1500, currency: 'JPY', description: '=1+1; "aspas"', notes: 'linha 1\nlinha 2', categoryId: 'x' });
  await add('d', { amount: 1250, currency: 'KWD', date: '2026-12-31', categoryId: 'cat-home' });
  await add('e', { amount: 123456789 });
  const file = await exported(lang);
  const before = await contents();

  expect((await planImport(await read(file))).expenses).toHaveLength(0); // no mesmo dispositivo não há nada de novo
  await reset();
  const sheet = await read(file);
  expect(sheet.skipped).toEqual([]);
  expect(await importSheet(sheet)).toBe(5);
  expect(await contents()).toEqual(before);
  expect((await loadSettings()).currency).toBe('USD');
  expect(await importSheet(sheet)).toBe(0);
  expect(await db.expenses.count()).toBe(5);
});

const simple = (s: Sheet) => s.rows.map((r) => [r.date, r.description, r.amount, r.currency]);

it('lê os ficheiros da versão 1.3 e os que o Excel grava em CSV', async () => {
  const old = '\uFEFFData;Descrição;Categoria;Valor (EUR);Valor pago;Moeda;Notas (opcional)\r\n03/12/2026;Café;Restaurantes;1;1;EUR;';
  expect(simple(await read(old))).toEqual([['2026-12-03', 'Café', 100, 'EUR']]);
  // Codificação antiga do Windows.
  const ansi = Uint8Array.from([...old.slice(1)].map((c) => c.charCodeAt(0))).buffer as ArrayBuffer;
  expect(simple(await readSheet(ansi, 'pt', { currency: 'EUR', monthFirst: false }))).toEqual([['2026-12-03', 'Café', 100, 'EUR']]);
  // Vírgulas e mês primeiro: o dia 25 da segunda linha esclarece a primeira.
  const us = 'Date,Description,Category,Amount (EUR),Amount paid,Currency,Notes (optional)\n12/3/2026,Rent,Home,"1,250.50",1250.5,EUR,\n12/25/2026,Gift,Other,5,5,EUR,\n';
  expect(simple(await read(us))).toEqual([['2026-12-03', 'Rent', 125050, 'EUR'], ['2026-12-25', 'Gift', 500, 'EUR']]);
  const doubt = 'Date,Description,Amount\n12/3/2026,Rent,5';
  expect((await read(doubt)).rows[0]!.date).toBe('2026-03-12');
  expect((await read(doubt, { monthFirst: true, currency: 'JPY' })).rows[0]).toMatchObject({ date: '2026-12-03', amount: 5, currency: 'JPY' });
});

it('diz que linhas não conseguiu ler e aceita linhas acrescentadas à mão', async () => {
  const sheet = await read([
    'Data;Descrição;Categoria;Valor (EUR);Valor pago;Moeda;Notas (opcional)',
    '2026-12-01;À mão;;7,5;;;', '2023-12-31;Antiga;Casa;1;1;EUR;', ';;;;;;', '2026-02-31;Data errada;Casa;1;1;EUR;',
    '2026-12-01;;Casa;1;1;EUR;', '2026-12-01;Negativo;Casa;-1;-1;EUR;', '2026-12-01;Moeda errada;Casa;1;1;XXX;', '2026-12-01;Barco;Vela;1;1;EUR;',
  ].join('\n'));
  expect(sheet.skipped).toEqual([3, 5, 6, 7, 8]);
  await deleteCategory('cat-home', 'cat-other');
  const plan = await planImport(sheet);
  expect(plan.expenses.map((e) => [e.description, e.amount])).toEqual([['À mão', 750], ['Barco', 100]]);
  expect(plan.expenses[0]!.categoryId).toBe('cat-other');
  expect(plan.categories.map((c) => c.name)).toEqual(['Vela']);
});

it('recusa um ficheiro que não tem despesas', async () => {
  await expect(read('{"app":"contado"}')).rejects.toThrow();
  await expect(read('')).rejects.toThrow();
  await expect(read('Nome;Idade\nAna;30')).rejects.toThrow();
});

// tests/fixtures: a mesma exportação aberta e guardada numa folha de cálculo.
it.each(['guardado.xlsx', 'partido-em-virgulas.xlsx'])('lê %s', async (name) => {
  const file = readFileSync(new URL(`./fixtures/${name}`, import.meta.url));
  const sheet = await readSheet(new Uint8Array(file).buffer as ArrayBuffer, 'pt', { currency: 'EUR', monthFirst: false });
  expect(sheet.skipped).toEqual([]);
  expect(simple(sheet)).toEqual([
    ['2026-12-25', 'Hotel', 125050, 'USD'], ['2026-12-03', 'Café', 1250, 'EUR'], ['2026-12-03', '=1+1', 1500, 'JPY'], ['2024-01-01', 'Renda, casa', 65000, 'EUR'],
  ]);
  expect(sheet.rows[0]!.notes).toBe('3 noites; "vista mar"');
});
