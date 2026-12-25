import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { beforeEach, expect, it, vi } from 'vitest';
import { createBackup, mergeBackup, parseBackup } from '../src/data/backup';
import { toCsv } from '../src/data/csv';
import { db, defaultCategories, ensureSeeded } from '../src/data/db';
import { INITIAL_RATES } from '../src/data/initialRates';
import { retryFailedRates, syncRates } from '../src/data/rates';
import { fetchDays, fetchLatest } from '../src/data/ratesSource';
import { checkLimits, createDueExpenses, loadConverter, loadSettings, restoreExpense, saveDayRates, saveExpense, saveLatestRates, setCategoryLimit, setMainCurrency } from '../src/data/repository';
import { CURRENCIES, digitsOf } from '../src/domain/currencies';
import { centsToInput, parseMoney } from '../src/domain/money';
import { createConverter, missingRates, roundNicely, type RateDay } from '../src/domain/rates';
import { createI18n } from '../src/i18n';
import { LANGS } from '../src/i18n/languages';
import { expense } from './helpers';

const TODAY = '2026-12-25';
const day = (d: string, rates: Record<string, number>): RateDay => ({ day: d, rates });
const INITIAL = day('2026-12-01', { USD: 2, JPY: 200, KWD: 0.5 });
const spend = (id: string, amount: number, currency: string, date = TODAY) =>
  saveExpense({ id, amount, currency, description: id, categoryId: 'cat-restaurants', date, notes: '' });
const values = async () => {
  const c = await loadConverter();
  return Object.fromEntries((await db.expenses.toArray()).map((e) => [e.id, c.value(e).value]));
};

/** Imita as duas fontes. `rows` são as taxas do Frankfurter; `files` os ficheiros da currency-api. */
function sources(rows: { date: string; quote: string; rate: number }[] | null, files: Record<string, Record<string, number>> = {}) {
  return vi.fn(async (url: string) => {
    if (url.includes('frankfurter')) {
      if (!rows) throw new TypeError('sem rede');
      const p = new URL(url).searchParams;
      const quotes = p.get('quotes')?.split(',');
      const from = p.get('from') ?? rows.map((r) => r.date).sort().at(-1)!;
      return rows.filter((r) => r.date >= from && r.date <= (p.get('to') ?? '9999') && (!quotes || quotes.includes(r.quote))).map((r) => ({ base: 'EUR', ...r }));
    }
    const version = /currency-api@([\d.]+)\//.exec(url)![1]!;
    if (!files[version]) throw new Error(`404 ${url}`);
    return { date: version, eur: files[version] };
  });
}
const offline = async () => { throw new TypeError('sem rede'); };

beforeEach(async () => {
  await db.delete();
  await db.open();
  await ensureSeeded();
  retryFailedRates();
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

it('converte com as casas decimais de cada moeda', () => {
  const c = createConverter('EUR', [], undefined, INITIAL);
  expect(c.at(1000, 'USD', 'EUR', '2026-12-01').value).toBe(500);
  expect(c.at(1000, 'JPY', 'EUR', '2026-12-01').value).toBe(500);
  expect(c.at(1000, 'KWD', 'EUR', '2026-12-01').value).toBe(200);
  expect(c.at(500, 'EUR', 'JPY', '2026-12-01').value).toBe(1000);
  expect(c.at(1000, 'USD', 'KWD', '2026-12-01').value).toBe(2500);
  expect(c.at(1234, 'USD', 'USD', '2026-12-01')).toEqual({ value: 1234, day: '', exact: true });
});

it('usa a taxa do próprio dia e, se faltar, a do dia mais próximo, marcada como provisória', () => {
  const c = createConverter('EUR', [day('2026-06-01', { USD: 1 }), day('2026-06-20', { JPY: 100 })], day(TODAY, { USD: 4, JPY: 400 }), INITIAL);
  expect(c.at(1000, 'USD', 'EUR', '2026-06-01')).toEqual({ value: 1000, day: '2026-06-01', exact: true });
  expect(c.at(1000, 'USD', 'EUR', '2026-06-20')).toEqual({ value: 1000, day: '2026-06-01', exact: false });
  expect(c.at(1000, 'USD', 'EUR', '2027-01-10')).toEqual({ value: 250, day: TODAY, exact: false });
  expect(c.now(1000, 'USD', 'EUR')).toBe(250);
});

it('lê e escreve valores com 0, 2 e 3 casas decimais', () => {
  expect([parseMoney('1.500', 0), parseMoney('1500,00', 0), parseMoney('12,5', 0), parseMoney('R$', 2)]).toEqual([1500, 1500, null, null]);
  expect([parseMoney('1,250', 3), parseMoney('1.234,5', 3), parseMoney('$12.50')]).toEqual([1250, 1234500, 1250]);
  for (const [c, d] of [[1500, 0], [1505, 2], [1005, 3], [12, 3]] as const) expect(parseMoney(centsToInput(c, ',', d), d)).toBe(c);
  expect([roundNicely(21406, 'USD'), roundNicely(1173480, 'JPY'), roundNicely(90, 'EUR')]).toEqual([21400, 1170000, 90]);
});

it('todas as moedas têm nome nos 9 idiomas, símbolo e taxa inicial', () => {
  expect(new Set(CURRENCIES).size).toBe(CURRENCIES.length);
  expect(CURRENCIES.length).toBeGreaterThan(150);
  for (const code of CURRENCIES) if (code !== 'EUR') expect(INITIAL_RATES.rates[code], code).toBeGreaterThan(0);
  for (const lang of LANGS) {
    const i18n = createI18n(lang);
    for (const code of CURRENCIES) {
      expect(i18n.currencyName(code), `${lang} ${code}`).not.toBe(code);
      expect(i18n.currencySymbol(code)).toBeTruthy();
    }
  }
  const pt = createI18n('pt', 'JPY');
  expect(pt.money(1500)).toMatch(/^1[\s\u00a0.]500/);
  expect(pt.money(1500, 'EUR').replace(/\s/g, ' ')).toBe('15,00 €');
  expect(digitsOf('KWD')).toBe(3);
});

it('ao fim de semana usa a última taxa publicada e só pede o que falta', async () => {
  const get = sources([{ date: '2026-10-09', quote: 'USD', rate: 1.1 }, { date: '2026-10-12', quote: 'USD', rate: 1.2 }]);
  const got = await fetchDays(new Map([['2026-10-11', new Set(['USD'])], ['2026-10-12', new Set(['USD'])]]), get);
  expect(got).toEqual([day('2026-10-11', { USD: 1.1 }), day('2026-10-12', { USD: 1.2 })]);
  expect(get).toHaveBeenCalledTimes(1);
  expect(get.mock.calls[0]![0]).toContain('quotes=USD');
});

it('se a primeira fonte falhar usa a segunda, recuando quando falta o ficheiro do dia', async () => {
  const get = sources(null, { '2025.12.9': { usd: 1.5, brl: -3 } });
  expect(await fetchDays(new Map([['2025-12-10', new Set(['USD', 'BRL'])]]), get)).toEqual([day('2025-12-10', { USD: 1.5 })]);
  // Antes de março de 2024 a segunda fonte não tem dados.
  expect(await fetchDays(new Map([['2024-01-10', new Set(['USD'])]]), get)).toEqual([]);
});

it('completa com a segunda fonte as moedas que a primeira não tem', async () => {
  const get = sources([{ date: TODAY, quote: 'USD', rate: 1.1 }, { date: TODAY, quote: 'XAU', rate: 1 }], { '2026.12.25': { usd: 9, aoa: 988 } });
  expect(await fetchLatest(TODAY, get)).toEqual(day(TODAY, { USD: 1.1, AOA: 988 }));
  await expect(fetchLatest(TODAY, offline)).rejects.toThrow();
});

it('uma despesa registada offline acerta-se quando há internet e depois não muda mais', async () => {
  await saveLatestRates(day('2026-12-20', { USD: 2 }));
  await spend('a', 1000, 'USD', '2026-12-21');
  await syncRates(TODAY, [], offline);
  expect(await values()).toEqual({ a: 500 });
  expect(missingRates(await db.expenses.toArray(), 'EUR', await db.rates.toArray(), TODAY).size).toBe(1);

  retryFailedRates();
  const rows = [{ date: '2026-12-21', quote: 'USD', rate: 4 }, { date: TODAY, quote: 'USD', rate: 5 }];
  await syncRates(TODAY, [], sources(rows));
  expect(await values()).toEqual({ a: 250 });
  expect((await loadConverter()).latestDay).toBe(TODAY);

  // Outro pedido ou outra cópia com uma taxa diferente não altera o que já estava fixado.
  await saveDayRates([day('2026-12-21', { USD: 1 })]);
  expect(await values()).toEqual({ a: 250 });
  const again = sources(rows);
  await syncRates(TODAY, [], again);
  expect(again).not.toHaveBeenCalled();
});

it('as despesas de hoje aproveitam as taxas de hoje sem outro pedido', async () => {
  await spend('a', 1000, 'USD');
  const get = sources([{ date: TODAY, quote: 'USD', rate: 2 }], { '2026.12.25': {} });
  await syncRates(TODAY, [], get);
  expect((await db.rates.get(TODAY))?.rates).toEqual({ USD: 2 });
  expect(get.mock.calls.filter(([u]) => u.includes('from='))).toEqual([]);
});

it('mudar a moeda principal não toca nas despesas e converte os limites', async () => {
  await saveLatestRates(day(TODAY, { USD: 2, JPY: 200 }));
  await saveDayRates([day(TODAY, { USD: 2, JPY: 200 })]);
  await spend('a', 1000, 'EUR');
  await spend('b', 1000, 'USD');
  await setCategoryLimit('cat-restaurants', 1400);
  expect((await checkLimits(TODAY))[0]).toMatchObject({ spent: 1500, limit: 1400, level: 3 });
  await setMainCurrency('JPY');
  expect(await values()).toEqual({ a: 2000, b: 1000 });
  expect(await db.categories.get('cat-restaurants')).toMatchObject({ limit: 2800, limitCurrency: 'JPY' });
  expect((await db.expenses.toArray()).map((e) => [e.amount, e.currency])).toEqual([[1000, 'EUR'], [1000, 'USD']]);
  expect(await checkLimits(TODAY)).toEqual([]);
});

it('os valores calculados nunca são guardados', async () => {
  await spend('a', 1000, 'USD');
  const valued = (await loadConverter()).value((await db.expenses.get('a'))!);
  expect(valued.rate).toBeTruthy();
  await restoreExpense(valued);
  expect(await db.expenses.get('a')).not.toHaveProperty('value');
  expect(await db.expenses.get('a')).not.toHaveProperty('rate');
});

it('as despesas automáticas mantêm a moeda', async () => {
  await saveExpense({ id: 'a', amount: 999, currency: 'USD', description: 'x', categoryId: 'cat-other', date: '2026-12-01', notes: '' }, { every: 'month', today: TODAY });
  await createDueExpenses('2027-01-02');
  expect((await db.expenses.get('r-a:2027-01-01'))?.currency).toBe('USD');
});

it('a cópia leva moedas e taxas; as antigas são lidas em euros', async () => {
  await saveDayRates([day(TODAY, { USD: 3 })]);
  await spend('a', 900, 'USD');
  await setMainCurrency('USD');
  await setMainCurrency('EUR');
  const text = JSON.stringify(await createBackup());
  await db.delete();
  await db.open();
  await ensureSeeded();
  await mergeBackup(parseBackup(text));
  expect(await values()).toEqual({ a: 300 });
  expect(() => parseBackup(text.replace('"currency":"USD"', '"currency":"XXX"'))).toThrow();
  expect(() => parseBackup(text.replace('{"USD":3}', '{"USD":0}'))).toThrow();

  const { rates: _r, currency: _c, ...old } = JSON.parse(text);
  delete old.expenses[0].currency;
  expect(parseBackup(JSON.stringify({ ...old, version: 1 })).expenses[0]!.currency).toBe('EUR');
  expect(() => parseBackup(JSON.stringify({ ...old, version: 2 }))).toThrow();
});

it('num telemóvel novo a moeda principal vem da cópia; num já em uso, não', async () => {
  await setMainCurrency('BRL');
  await spend('a', 900, 'BRL');
  const backup = parseBackup(JSON.stringify(await createBackup()));
  await db.delete();
  await db.open();
  await mergeBackup(backup);
  expect((await loadSettings()).currency).toBe('BRL');
  await setMainCurrency('GBP');
  await mergeBackup(backup);
  expect((await loadSettings()).currency).toBe('GBP');
});

it('quem vem da versão 1.2 fica com tudo em euros', async () => {
  await db.delete();
  const old = new Dexie('contado');
  old.version(1).stores({ expenses: 'id, date, categoryId', categories: 'id, order', meta: 'key' });
  old.version(2).stores({ recurring: 'id, categoryId' });
  const { currency: _, value: _v, ...row } = expense(TODAY, 1250, { id: 'a' });
  await old.table('expenses').put(row);
  await old.table('recurring').put({ ...row, id: 'r', every: 'month', start: TODAY, doneUntil: TODAY });
  await old.table('categories').bulkPut(defaultCategories().map((c) => ({ ...c, limit: 1000 })));
  old.close();
  await db.open();
  expect([(await db.expenses.get('a'))?.currency, (await db.recurring.get('r'))?.currency]).toEqual(['EUR', 'EUR']);
  expect((await checkLimits(TODAY))[0]).toMatchObject({ spent: 1250, limit: 1000 });
});

it('o CSV traz o valor na moeda principal e o que foi pago', () => {
  const e = createConverter('EUR', [], undefined, INITIAL).value(expense('2026-12-01', 1000, { currency: 'JPY' }));
  expect(toCsv(['x'], [e], 'EUR', () => 'Casa', (d) => d).split('\r\n')[1]).toBe('2026-12-01;Teste;Casa;5;1000;JPY;');
});
