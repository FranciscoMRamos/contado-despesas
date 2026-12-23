import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, isValidDay, todayKey, weekday } from '../src/domain/dates';
import { bucketsOf, nextPeriod, periodOf, previousPeriod } from '../src/domain/periods';
import { computeStats, filterByCategories, sum } from '../src/domain/stats';
import { expense } from './helpers';

const range = (p: { start: string; end: string }) => [p.start, p.end];

describe('períodos', () => {
  it('semana de segunda a domingo, mesmo a atravessar o ano', () => {
    expect(range(periodOf('week', '2026-12-23'))).toEqual(['2026-12-21', '2026-12-27']);
    expect(range(periodOf('week', '2027-01-01'))).toEqual(['2026-12-28', '2027-01-03']);
  });
  it('trimestres e semestres civis', () => {
    expect(range(periodOf('quarter', '2026-03-31'))).toEqual(['2026-01-01', '2026-03-31']);
    expect(range(periodOf('quarter', '2026-04-01'))).toEqual(['2026-04-01', '2026-06-30']);
    expect(range(periodOf('quarter', '2026-09-30'))).toEqual(['2026-07-01', '2026-09-30']);
    expect(range(periodOf('quarter', '2026-12-31'))).toEqual(['2026-10-01', '2026-12-31']);
    expect(range(periodOf('semester', '2026-06-30'))).toEqual(['2026-01-01', '2026-06-30']);
    expect(range(periodOf('semester', '2026-07-01'))).toEqual(['2026-07-01', '2026-12-31']);
  });
  it('ano civil segue a data atual', () => {
    expect(range(periodOf('year', todayKey(new Date(2026, 6, 15))))).toEqual(['2026-01-01', '2026-12-31']);
    expect(range(periodOf('year', todayKey(new Date(2027, 0, 1, 0, 1))))).toEqual(['2027-01-01', '2027-12-31']);
    expect(range(periodOf('year', todayKey(new Date(2026, 11, 31, 23, 59))))).toEqual(['2026-01-01', '2026-12-31']);
  });
  it('navegação e anos bissextos', () => {
    expect(range(previousPeriod(periodOf('month', '2028-03-31')))).toEqual(['2028-02-01', '2028-02-29']);
    expect(nextPeriod(periodOf('month', '2026-12-01')).start).toBe('2027-01-01');
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
    expect(daysBetween('2026-01-01', '2026-12-31')).toBe(364);
    expect(weekday('2026-12-27')).toBe(6);
    expect(isValidDay('2026-02-30')).toBe(false);
  });
  it('as barras cobrem o período todo, sem falhas nem sobreposições', () => {
    for (const kind of ['week', 'month', 'quarter', 'semester', 'year'] as const) {
      const p = periodOf(kind, '2026-05-10');
      const b = bucketsOf(p);
      expect(b[0]!.start).toBe(p.start);
      expect(b.at(-1)!.end).toBe(p.end);
      b.slice(1).forEach((x, i) => expect(x.start).toBe(addDays(b[i]!.end, 1)));
    }
    expect(bucketsOf(periodOf('year', '2026-01-01'))).toHaveLength(12);
  });
});

describe('estatísticas', () => {
  const today = '2026-12-23';
  const list = [
    expense('2025-12-31', 99_999),
    expense('2026-01-01', 1_000),
    expense('2026-11-10', 5_000),
    expense('2026-11-28', 7_000),
    expense('2026-12-01', 60_000),
    expense('2026-12-23', 1_010, { categoryId: 'cat-groceries' }),
    expense('2026-12-30', 2_000, { categoryId: 'cat-groceries' }),
    expense('2027-01-01', 88_888),
  ];
  it('nunca mistura anos', () => {
    const s = computeStats(list, periodOf('year', today), today);
    expect(s.total).toBe(76_010);
    expect(s.count).toBe(6);
    expect(sum(computeStats(list, periodOf('year', '2025-05-05'), today).expenses)).toBe(99_999);
  });
  it('mês em curso: média e comparação só com os dias decorridos', () => {
    const s = computeStats(list, periodOf('month', today), today);
    expect(s.total).toBe(63_010);
    expect(s.averageDays).toBe(23);
    expect(s.averagePerDay).toBe(Math.round(61_010 / 23));
    expect(s.comparison).toMatchObject({ start: '2026-11-01', end: '2026-11-23', partial: true, current: 61_010, previous: 5_000 });
    expect(s.cumulative).toHaveLength(23);
    expect(s.cumulative.at(-1)).toBe(61_010);
    expect(s.previousCumulative).toHaveLength(30);
    expect(s.previousCumulative.at(-1)).toBe(12_000);
  });
  it('período terminado compara com o anterior completo', () => {
    const s = computeStats(list, periodOf('month', '2026-11-05'), today);
    expect(s.averageDays).toBe(30);
    expect(s.comparison).toMatchObject({ partial: false, start: '2026-10-01', end: '2026-10-31', previous: 0, ratio: null });
  });
  it('a soma das barras e das categorias é igual ao total', () => {
    for (const kind of ['week', 'month', 'quarter', 'semester', 'year'] as const) {
      const s = computeStats(list, periodOf(kind, today), today);
      expect(s.buckets.reduce((a, b) => a + b.total, 0)).toBe(s.total);
      expect(s.byCategory.reduce((a, b) => a + b.total, 0)).toBe(s.total);
    }
  });
  it('filtra por uma ou várias categorias', () => {
    expect(filterByCategories(list, new Set())).toHaveLength(8);
    expect(sum(filterByCategories(list, new Set(['cat-groceries'])))).toBe(3_010);
    expect(filterByCategories(list, new Set(['cat-groceries', 'cat-home']))).toHaveLength(8);
  });
});
