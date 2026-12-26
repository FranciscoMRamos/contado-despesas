import { digitsOf } from '../domain/currencies';
import { centsToInput } from '../domain/money';
import type { ValuedExpense } from '../domain/types';

/**
 * CSV com ";" e BOM, o formato que o Excel europeu abre sem perguntas.
 * Colunas: data, descrição, categoria, valor na moeda principal, valor pago, moeda e notas.
 * As datas vão em AAAA-MM-DD: o Excel mostra-as no formato de cada país e a importação nunca troca o dia com o mês.
 */
export function toCsv(header: string[], expenses: readonly ValuedExpense[], main: string, categoryName: (id: string) => string): string {
  const cell = (v: string) => {
    // Um texto começado por = + - @ seria executado como fórmula na folha de cálculo.
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
    return /[";\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
  };
  const rows = expenses.map((e) => [e.date, e.description, categoryName(e.categoryId), centsToInput(e.value, ',', digitsOf(main)), centsToInput(e.amount, ',', digitsOf(e.currency)), e.currency, e.notes]);
  return `\uFEFF${[header, ...rows].map((r) => r.map(cell).join(';')).join('\r\n')}`;
}

/** Lê um CSV, com aspas e quebras de linha dentro das células. */
export function parseCsv(text: string, separator: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === separator) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      rows.push([...row, cell]);
      row = [];
      cell = '';
    } else cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows;
}
