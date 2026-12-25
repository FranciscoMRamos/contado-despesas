import { DEFAULT_CATEGORY_KEYS, type Category, type ValuedExpense } from '../src/domain/types';

let n = 0;
export const expense = (date: string, amount: number, over: Partial<ValuedExpense> = {}): ValuedExpense => ({
  id: `e${++n}`, amount, value: amount, currency: 'EUR', date, description: 'Teste', categoryId: 'cat-home', notes: '',
  createdAt: n, updatedAt: n, ...over,
});

export const PT_LABELS = ['Compras', 'Alimentação', 'Restaurantes', 'Casa', 'Contas e serviços', 'Transportes', 'Saúde', 'Lazer', 'Viagens', 'Investimentos', 'Subscrições', 'Outros'];
export const categories = (labels: readonly string[] = PT_LABELS) =>
  DEFAULT_CATEGORY_KEYS.map((key, order): Category & { label: string } => ({
    id: `cat-${key}`, key, name: null, color: 'blue', icon: 'tag', order, updatedAt: 0, label: labels[order]!,
  }));
