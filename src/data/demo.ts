import { BASE } from '../domain/currencies';
import { addDays, FIRST_DAY, parts, todayKey } from '../domain/dates';
import type { DefaultCategoryKey, Expense } from '../domain/types';
import { db } from './db';
import { loadConverter } from './repository';

/** [categoria, nome, valor em euros, de quantos em quantos dias] */
const PATTERNS: [DefaultCategoryKey, string, number, number][] = [
  ['home', 'Renda', 650, 30], ['bills', 'Eletricidade', 58, 30], ['bills', 'Água', 21, 30],
  ['bills', 'Internet', 34.99, 30], ['groceries', 'Supermercado', 47, 5], ['groceries', 'Padaria', 4.2, 3],
  ['restaurants', 'Almoço', 11.5, 4], ['restaurants', 'Jantar com amigos', 28, 13], ['transport', 'Gasóleo', 52, 16],
  ['transport', 'Portagens', 7.6, 12], ['subscriptions', 'Netflix', 11.99, 30], ['subscriptions', 'Ginásio', 29.9, 30],
  ['health', 'Farmácia', 16, 24], ['leisure', 'Cinema', 14, 19], ['shopping', 'Roupa', 62, 33],
  ['investments', 'ETF mundial', 150, 30], ['travel', 'Fim de semana fora', 185, 95], ['other', 'Presente', 25, 41],
];

/** Cerca de 14 meses de despesas inventadas, todas marcadas para se removerem de uma vez. */
export async function loadDemo(): Promise<void> {
  const today = todayKey();
  const now = Date.now();
  const converter = await loadConverter();
  const currency = converter.main;
  const available = await db.categories.toArray();
  const fallback = available[0]!.id;
  const rows: Expense[] = [];
  PATTERNS.forEach(([key, description, euros, every], p) => {
    const categoryId = available.find((c) => c.key === key)?.id ?? fallback;
    for (let day = (p * 5) % every, i = 0; day < 425; day += every, i++) {
      const date = addDays(today, -day);
      const wobble = every === 30 && key !== 'bills' ? 1 : 0.8 + ((i * 37 + p * 11 + parts(date).month * 5) % 41) / 100;
      if (date < FIRST_DAY) continue;
      rows.push({
        id: `demo-${p}-${i}`, amount: Math.max(1, converter.now(Math.round(euros * wobble * 100), BASE, currency)), currency, description, categoryId, date,
        notes: '', createdAt: now - day * 1000, updatedAt: now, demo: true,
      });
    }
  });
  await db.expenses.bulkPut(rows);
}

export const removeDemo = () => db.expenses.filter((e) => e.demo === true).delete();
