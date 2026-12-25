import { BASE, CURRENCIES } from '../domain/currencies';
import { addDays, daysBetween, parts } from '../domain/dates';
import type { RateDay } from '../domain/rates';
import type { DayKey } from '../domain/types';

/*
 * Duas fontes gratuitas, sem chave nem registo. Só recebem datas e códigos de moedas,
 * nunca valores nem nomes de despesas.
 * 1. Frankfurter: médias publicadas por bancos centrais, com histórico longo.
 * 2. currency-api: um ficheiro por dia desde 02/03/2024; serve de reserva e completa o que faltar.
 */
const FRANKFURTER = 'https://api.frankfurter.dev/v2/rates';
const CURRENCY_API = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api';
const CURRENCY_API_START: DayKey = '2024-03-02';

/** Ao fim de semana e nos feriados vale a última taxa publicada, até estes dias antes. */
const CARRY_DAYS = 10;
/** Dias seguidos com um intervalo maior do que este são pedidos à parte. */
const GROUP_GAP = 60;

export type Fetch = (url: string) => Promise<unknown>;
export const fetchJson: Fetch = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(15_000), referrerPolicy: 'no-referrer' });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
};

const valid = (rate: unknown): rate is number => typeof rate === 'number' && Number.isFinite(rate) && rate > 0;

interface Row { date: DayKey; quote: string; rate: number }
async function frankfurter(params: Record<string, string>, get: Fetch): Promise<Row[]> {
  const rows = await get(`${FRANKFURTER}?${new URLSearchParams({ base: BASE, ...params })}`);
  if (!Array.isArray(rows)) throw new Error('resposta inesperada');
  return (rows as Row[]).filter((r) => typeof r?.date === 'string' && typeof r.quote === 'string' && valid(r.rate));
}

/** Ficheiro do dia ou, se não existir, o de um dos dias anteriores. */
async function currencyApi(day: DayKey, codes: Iterable<string>, get: Fetch): Promise<Record<string, number>> {
  for (let back = 0; back <= 3; back++) {
    const d = addDays(day, -back);
    if (d < CURRENCY_API_START) break;
    const { year, month, day: n } = parts(d);
    try {
      const file = (await get(`${CURRENCY_API}@${year}.${month}.${n}/v1/currencies/eur.min.json`)) as { eur?: Record<string, unknown> };
      return Object.fromEntries([...codes].flatMap((c) => {
        const rate = file.eur?.[c.toLowerCase()];
        return valid(rate) ? [[c, rate]] : [];
      }));
    } catch (e) {
      // Só um ficheiro em falta justifica tentar o dia anterior.
      if (!(e instanceof Error) || !e.message.startsWith('404')) throw e;
    }
  }
  return {};
}

/** Taxas mais recentes de todas as moedas. */
export async function fetchLatest(today: DayKey, get: Fetch = fetchJson): Promise<RateDay> {
  const wanted = CURRENCIES.filter((c) => c !== BASE);
  const rates: Record<string, number> = {};
  try {
    for (const r of await frankfurter({}, get)) if (wanted.includes(r.quote)) rates[r.quote] = r.rate;
  } catch (e) {
    console.warn('Frankfurter', e);
  }
  const missing = wanted.filter((c) => !rates[c]);
  if (missing.length) {
    const extra = await currencyApi(today, missing, get).catch((e) => {
      console.warn('currency-api', e);
      return {};
    });
    Object.assign(rates, extra);
  }
  if (!Object.keys(rates).length) throw new Error('sem taxas');
  return { day: today, rates };
}

/** Taxas dos dias pedidos. Devolve o que conseguir; o que faltar tenta-se noutra altura. */
export async function fetchDays(needs: ReadonlyMap<DayKey, ReadonlySet<string>>, get: Fetch = fetchJson): Promise<RateDay[]> {
  const found = new Map<DayKey, Record<string, number>>([...needs.keys()].map((d) => [d, {}]));
  const groups: DayKey[][] = [];
  for (const day of [...needs.keys()].sort()) {
    const last = groups.at(-1);
    if (last && daysBetween(last.at(-1)!, day) <= GROUP_GAP) last.push(day);
    else groups.push([day]);
  }
  for (const days of groups) {
    const quotes = [...new Set(days.flatMap((d) => [...needs.get(d)!]))].sort();
    try {
      const rows = await frankfurter({ from: addDays(days[0]!, -CARRY_DAYS), to: days.at(-1)!, quotes: quotes.join(',') }, get);
      rows.sort((a, b) => a.date.localeCompare(b.date));
      for (const day of days) {
        const oldest = addDays(day, -CARRY_DAYS);
        for (const r of rows) {
          if (r.date > day) break;
          if (r.date >= oldest && needs.get(day)!.has(r.quote)) found.get(day)![r.quote] = r.rate;
        }
      }
    } catch (e) {
      console.warn('Frankfurter', e);
    }
  }

  // Reserva: um ficheiro por dia, quatro de cada vez, a começar pelos dias mais recentes.
  const queue = [...needs].sort(([a], [b]) => b.localeCompare(a)).flatMap(([day, codes]) => {
    const left = [...codes].filter((c) => !found.get(day)![c]);
    return left.length ? [{ day, left }] : [];
  });
  const worker = async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      try {
        Object.assign(found.get(job.day)!, await currencyApi(job.day, job.left, get));
      } catch (e) {
        // Sem ligação não vale a pena insistir nos restantes.
        console.warn('currency-api', e);
        queue.length = 0;
      }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  return [...found].filter(([, rates]) => Object.keys(rates).length).map(([day, rates]) => ({ day, rates }));
}
