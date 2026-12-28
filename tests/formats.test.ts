import 'fake-indexeddb/auto';
import { expect, it } from 'vitest';
import { db } from '../src/data/db';
import { adoptCurrency, loadSettings, updateSettings } from '../src/data/repository';
import { DATE_FORMATS, datePattern, NUMBER_FORMATS, numberSample } from '../src/domain/formats';
import { parseMoney } from '../src/domain/money';
import { createI18n } from '../src/i18n';
import { LANGS } from '../src/i18n/languages';

const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, ' ');

it('por omissão os valores usam 100.000,89 em todos os idiomas', () => {
  for (const lang of LANGS) expect(createI18n(lang).money(10_000_089), lang).toContain('100.000,89');
  expect(plain(createI18n('pt').money(10_000_089))).toBe('100.000,89 €');
  expect(createI18n('en').money(10_000_089)).toBe('€100.000,89');
});

it('cada formato de valores é lido de volta pelo formulário', () => {
  for (const number of NUMBER_FORMATS) {
    const text = createI18n('pt', 'EUR', { date: 'auto', number }).money(10_000_089);
    expect(plain(text)).toBe(`${numberSample(number)} €`);
    expect(parseMoney(text)).toBe(10_000_089);
  }
});

it('escreve a data em cada formato', () => {
  const dates = DATE_FORMATS.map((date) => createI18n('pt', 'EUR', { date, number: '.,' }).date('2026-12-05'));
  expect(dates).toEqual(['05/12/2026', '05-12-2026', '05.12.2026', '12/05/2026', '12-05-2026', '2026-12-05', '2026/12/05']);
  expect(datePattern('m-d-y', 'DD MM AAAA')).toBe('MM-DD-AAAA');
});

it('sem escolha, a data segue o idioma', () => {
  const day = (lang: 'pt' | 'en' | 'de' | 'ja') => createI18n(lang).date('2026-12-05');
  expect([day('pt'), day('en'), day('de'), day('ja')]).toEqual(['05/12/2026', '05/12/2026', '05.12.2026', '2026/12/05']);
});

it('nos intervalos o ano aparece uma só vez, no lado certo', () => {
  const range = (date: (typeof DATE_FORMATS)[number], from: string) => createI18n('pt', 'EUR', { date, number: '.,' }).range(from, '2026-12-07');
  expect(range('d-m-y', '2026-12-01')).toBe('01-12 – 07-12-2026');
  expect(range('y-m-d', '2026-12-01')).toBe('2026-12-01 – 12-07');
  expect(range('m/d/y', '2025-12-29')).toBe('12/29/2025 – 12/07/2026');
  expect(createI18n('de').range('2026-12-01', '2026-12-07')).toBe('01.12. – 07.12.2026');
});

it('fechar o tutorial não conta como escolher a moeda', async () => {
  await db.meta.clear();
  await updateSettings({ tutorialSeen: true });
  await adoptCurrency('USD');
  expect(await loadSettings()).toMatchObject({ tutorialSeen: true, currency: 'USD', numberFormat: '.,', dateFormat: 'auto' });
});
