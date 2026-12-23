import { centsToInput } from '../domain/money';
import type { Expense } from '../domain/types';

/** CSV com ";" e BOM, o formato que o Excel europeu abre sem perguntas. */
export function toCsv(header: string[], expenses: readonly Expense[], categoryName: (id: string) => string, date: (d: string) => string): string {
  const cell = (v: string) => {
    // Um texto começado por = + - @ seria executado como fórmula na folha de cálculo.
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
    return /[";\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
  };
  const rows = expenses.map((e) => [date(e.date), e.description, categoryName(e.categoryId), centsToInput(e.amount), e.notes]);
  return `\uFEFF${[header, ...rows].map((r) => r.map(cell).join(';')).join('\r\n')}`;
}
