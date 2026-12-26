import { digitsOf, isCurrency, toMinor } from '../domain/currencies';
import { FIRST_DAY, isValidDay, makeDay } from '../domain/dates';
import { MAX_AMOUNT, parseMoney } from '../domain/money';
import { fold } from '../domain/text';
import { DEFAULT_CATEGORY_KEYS, type Cents, type DayKey, type DefaultCategoryKey } from '../domain/types';
import { DICTIONARIES } from '../i18n';
import type { Lang } from '../i18n/languages';
import type { Key } from '../i18n/locales/pt';
import { parseCsv } from './csv';

/*
 * Lê as despesas de um ficheiro exportado para Excel, tal como saiu da app ou depois de
 * guardado no Excel, que pode mudar o separador, a codificação e o formato das datas.
 * As colunas reconhecem-se pelo título, em qualquer idioma da app e por qualquer ordem.
 */

export type Cell = string | number | boolean | Date | null | undefined;

export interface SheetRow {
  date: DayKey;
  description: string;
  /** Nome da categoria como está no ficheiro; vazio se não tiver. */
  category: string;
  amount: Cents;
  currency: string;
  notes: string;
}

export interface Sheet {
  rows: SheetRow[];
  /** Números das linhas, como no Excel, sem data, nome ou valor válidos. */
  skipped: number[];
  /** Moeda principal de quem exportou, tirada do título "Valor (EUR)". */
  main?: string;
}

type Column = 'date' | 'description' | 'category' | 'value' | 'paid' | 'currency' | 'notes';
const COLUMNS: Record<Column, Key> = {
  date: 'form.date', description: 'form.description', category: 'form.category', value: 'form.amount',
  paid: 'cur.paid', currency: 'cur.one', notes: 'form.notes',
};
const LANG_DICTIONARIES = Object.values(DICTIONARIES);

/** Título sem o que está entre parênteses: "Notas (opcional)" → "notas". */
const title = (s: string) => fold(s.replace(/[(（].*$/, ''));
const TITLES = new Map((Object.keys(COLUMNS) as Column[]).flatMap((c) => LANG_DICTIONARIES.map((d) => [title(d[COLUMNS[c]]), c] as const)));
const CATEGORY_NAMES = new Map(DEFAULT_CATEGORY_KEYS.flatMap((k) => LANG_DICTIONARIES.map((d) => [fold(d[`cat.${k}`]), k] as const)));

/** Categoria inicial com este nome, em qualquer idioma da app. */
export const categoryKeyOf = (name: string): DefaultCategoryKey | undefined => CATEGORY_NAMES.get(fold(name));

const text = (v: Cell): string => {
  const s = v == null || v instanceof Date ? '' : String(v).trim();
  // A exportação protege com ' os textos que o Excel leria como fórmulas.
  return /^'[=+\-@]/.test(s) ? s.slice(1) : s;
};

function money(v: Cell, currency: string): Cents | null {
  const cents = typeof v === 'number' ? toMinor(v, currency) : parseMoney(text(v), digitsOf(currency));
  return cents && cents > 0 && cents <= MAX_AMOUNT ? cents : null;
}

const SHORT_DATE = /^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4}|\d{2})$/;

function day(v: Cell, monthFirst: boolean): DayKey | null {
  let ymd: [number, number, number] | null = null;
  if (v instanceof Date) ymd = [v.getUTCFullYear(), v.getUTCMonth() + 1, v.getUTCDate()];
  // Número de série do Excel, quando a coluna perdeu o formato de data.
  else if (typeof v === 'number') ymd = [1899, 12, 30 + Math.floor(v)];
  else {
    const s = text(v);
    const iso = /^(\d{4})[/.\-](\d{1,2})[/.\-](\d{1,2})$/.exec(s);
    const short = SHORT_DATE.exec(s);
    if (iso) ymd = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
    else if (short) {
      const [a, b, y] = [Number(short[1]), Number(short[2]), Number(short[3])];
      ymd = [y < 100 ? 2000 + y : y, ...(monthFirst ? [a, b] as const : [b, a] as const)];
    }
    if (ymd && (ymd[1] < 1 || ymd[1] > 12 || ymd[2] < 1 || ymd[2] > 31)) return null;
  }
  if (!ymd) return null;
  const key = makeDay(...ymd);
  // makeDay passa 31/02 para março; num texto, isso é uma data errada.
  if (typeof v === 'string' && Number(key.slice(8)) !== ymd[2]) return null;
  return isValidDay(key) && key >= FIRST_DAY ? key : null;
}

const findHeader = (grid: readonly Cell[][]) => {
  for (let index = 0; index < Math.min(grid.length, 20); index++) {
    const at = new Map<Column, number>();
    grid[index]!.forEach((v, i) => {
      const column = TITLES.get(title(text(v)));
      if (column && !at.has(column)) at.set(column, i);
    });
    if (at.has('date') && at.has('description') && (at.has('value') || at.has('paid'))) return { index, at };
  }
  return null;
};

/**
 * Num Excel que separa por vírgulas, o ficheiro da app abre com cada linha partida
 * nas vírgulas dos valores. Volta a juntá-la e separa-a por ";".
 */
const rejoin = (grid: readonly Cell[][]): Cell[][] =>
  parseCsv(grid.map((r) => r.map((v) => (v instanceof Date ? '' : String(v ?? ''))).join(',').replace(/,+$/, '')).join('\n'), ';');

export interface ReadOptions {
  /** Moeda principal deste dispositivo, para os ficheiros que não dizem a moeda. */
  currency: string;
  /** O dispositivo escreve o mês antes do dia (Estados Unidos); só decide quando o ficheiro deixa dúvidas. */
  monthFirst: boolean;
}

/** `null` se a folha não tiver as colunas das despesas. */
export function readGrid(source: readonly Cell[][], { currency: fallback, monthFirst }: ReadOptions): Sheet | null {
  let grid = source;
  let header = findHeader(grid);
  if (!header) {
    grid = rejoin(source);
    header = findHeader(grid);
  }
  if (!header) return null;
  const { at, index } = header;
  const get = (row: readonly Cell[], c: Column): Cell => (at.has(c) ? row[at.get(c)!] : undefined);
  const code = /[(（]\s*([A-Z]{3})\s*[)）]/.exec(text(get(grid[index]!, 'value')))?.[1];
  const main = isCurrency(code) ? code : undefined;

  // Basta uma data com o dia acima de 12 para se saber a ordem do ficheiro inteiro.
  const body = grid.slice(index + 1);
  const dates = body.map((r) => SHORT_DATE.exec(text(get(r, 'date'))));
  const swapped = dates.some((m) => m && Number(m[2]) > 12) || (monthFirst && !dates.some((m) => m && Number(m[1]) > 12));

  const rows: SheetRow[] = [];
  const skipped: number[] = [];
  body.forEach((r, i) => {
    if (r.every((v) => v instanceof Date ? false : text(v) === '')) return;
    const date = day(get(r, 'date'), swapped);
    const description = text(get(r, 'description')).slice(0, 500);
    const written = text(get(r, 'currency')).toUpperCase();
    // Sem valor pago (uma linha acrescentada à mão), conta o valor na moeda principal.
    const paid = text(get(r, 'paid')) !== '';
    const currency = paid && written ? written : main ?? (written || fallback);
    const amount = isCurrency(currency) ? money(get(r, paid ? 'paid' : 'value'), currency) : null;
    if (!date || !description || !amount) return void skipped.push(index + i + 2);
    rows.push({ date, description, category: text(get(r, 'category')).slice(0, 40).trim(), amount, currency, notes: text(get(r, 'notes')).slice(0, 5000) });
  });
  return { rows, skipped, main };
}

/** O Excel grava "CSV" sem UTF-8, na codificação do Windows de cada região. */
const LEGACY: Partial<Record<Lang, string>> = { ru: 'windows-1251', ja: 'shift_jis', zh: 'gbk' };

export function decodeText(bytes: Uint8Array, lang: Lang): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder(LEGACY[lang] ?? 'windows-1252').decode(bytes);
  }
}

/** Lê um .xlsx ou .csv. Falha se o ficheiro não tiver despesas reconhecíveis. */
export async function readSheet(data: ArrayBuffer, lang: Lang, options: ReadOptions): Promise<Sheet> {
  const bytes = new Uint8Array(data);
  let sheet: Sheet | null = null;
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
    // Só se carrega quando é preciso.
    const { default: readXlsx } = await import('read-excel-file/universal-single-thread');
    for (const s of await readXlsx(data, { trim: false })) {
      sheet = readGrid(s.data as Cell[][], options);
      if (sheet) break;
    }
  } else {
    const content = decodeText(bytes, lang);
    for (const separator of [';', '\t', ',']) {
      sheet = readGrid(parseCsv(content, separator), options);
      if (sheet) break;
    }
  }
  if (!sheet || (!sheet.rows.length && !sheet.skipped.length)) throw new Error('no expenses in file');
  return sheet;
}
