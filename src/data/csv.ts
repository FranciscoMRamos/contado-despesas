import { digitsOf } from '../domain/currencies';
import { centsToInput } from '../domain/money';
import type { ValuedExpense } from '../domain/types';

/**
 * CSV com ";" e BOM, o formato que o Excel europeu abre sem perguntas.
 * Colunas: data, descrição, categoria, valor na moeda principal, valor pago, moeda e notas.
 */
export function toCsv(header: string[], expenses: readonly ValuedExpense[], main: string, categoryName: (id: string) => string, date: (d: string) => string): string {
  const cell = (v: string) => {
    // Um texto começado por = + - @ seria executado como fórmula na folha de cálculo.
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
    return /[";\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
  };
  const rows = expenses.map((e) => [date(e.date), e.description, categoryName(e.categoryId), centsToInput(e.value, ',', digitsOf(main)), centsToInput(e.amount, ',', digitsOf(e.currency)), e.currency, e.notes]);
  return `\uFEFF${[header, ...rows].map((r) => r.map(cell).join(';')).join('\r\n')}`;
}
