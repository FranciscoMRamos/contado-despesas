import { BASE } from '../domain/currencies';
import { missingRates, rateIn } from '../domain/rates';
import type { DayKey, Expense } from '../domain/types';
import { db } from './db';
import { loadLatestRates, loadSettings, saveDayRates, saveLatestRates } from './repository';
import { fetchDays, fetchJson, fetchLatest, type Fetch } from './ratesSource';

type Dated = Pick<Expense, 'date' | 'currency'>;

/** O que já falhou nesta sessão, para não repetir pedidos inúteis a cada alteração. */
const failed = new Set<string>();
export const retryFailedRates = () => failed.clear();

async function run(today: DayKey, extra: readonly Dated[], get: Fetch): Promise<void> {
  if ((await loadLatestRates())?.day !== today && !failed.has(today)) {
    await fetchLatest(today, get).then(saveLatestRates, (e) => {
      failed.add(today);
      console.warn('câmbios', e);
    });
  }
  const { currency: main } = await loadSettings();
  const needs = missingRates([...(await db.expenses.toArray()), ...extra], main, await db.rates.toArray(), today);

  // As taxas mais recentes já servem as despesas do dia a que pertencem, sem novo pedido.
  const latest = await loadLatestRates();
  const own = latest && needs.get(latest.day);
  if (latest && own) {
    const ready = [...own].filter((c) => c !== BASE && rateIn(latest, c));
    if (ready.length) await saveDayRates([{ day: latest.day, rates: Object.fromEntries(ready.map((c) => [c, latest.rates[c]!])) }]);
    for (const c of ready) own.delete(c);
    if (!own.size) needs.delete(latest.day);
  }

  for (const [day, codes] of needs) {
    for (const c of codes) if (failed.has(day + c)) codes.delete(c);
    if (!codes.size) needs.delete(day);
  }
  if (!needs.size) return;
  const got = await fetchDays(needs, get);
  await saveDayRates(got);
  const byDay = new Map(got.map((r) => [r.day, r.rates]));
  for (const [day, codes] of needs) for (const c of codes) if (!byDay.get(day)?.[c]) failed.add(day + c);
}

let queue: Promise<void> = Promise.resolve();
/** Obtém as taxas de hoje e as que faltam às despesas. Uma chamada de cada vez; nunca falha. */
export function syncRates(today: DayKey, extra: readonly Dated[] = [], get: Fetch = fetchJson): Promise<void> {
  queue = queue.then(() => run(today, extra, get)).catch((e) => console.error('câmbios', e));
  return queue;
}
