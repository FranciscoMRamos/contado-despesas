/** Valor inteiro na unidade mínima da sua moeda (cêntimos; ienes, que não têm). Nunca guardar valores em vírgula flutuante. */
export type Cents = number;

/** Data civil no formato AAAA-MM-DD, sem hora nem fuso horário. */
export type DayKey = string;

export type Repeat = 'week' | 'month' | 'year';

export interface Expense {
  id: string;
  /** Valor tal como foi pago, na moeda `currency`. */
  amount: Cents;
  /** Código ISO 4217. */
  currency: string;
  description: string;
  categoryId: string;
  date: DayKey;
  notes: string;
  /** Instantes em ms; `updatedAt` permite uma futura sincronização entre dispositivos. */
  createdAt: number;
  updatedAt: number;
  /** Despesa de demonstração, que a app criava até à versão 1.3; ainda pode existir em dispositivos e cópias. */
  demo?: boolean;
  /** Regra que a criou, se for uma despesa automática. */
  recurringId?: string;
}

/** Despesa com o valor na moeda principal. É calculado ao ler e nunca se guarda. */
export interface ValuedExpense extends Expense {
  value: Cents;
  /** Só nas despesas noutra moeda: o dia da taxa usada e se é a da própria data. */
  rate?: { day: DayKey; exact: boolean };
}

/** Regra que cria uma despesa igual todas as semanas, meses ou anos. */
export interface Recurring {
  id: string;
  amount: Cents;
  currency: string;
  description: string;
  categoryId: string;
  notes: string;
  every: Repeat;
  /** Data de que partem as repetições; fixa o dia do mês (31 passa a 28 ou 30 quando preciso). */
  start: DayKey;
  /** Repetições até este dia, inclusive, já foram tratadas e não voltam a ser criadas. */
  doneUntil: DayKey;
  createdAt: number;
  updatedAt: number;
}

export interface Category {
  id: string;
  /** Só nas categorias iniciais: enquanto `name` for null, o nome segue o idioma da app. */
  key: DefaultCategoryKey | null;
  name: string | null;
  color: ColorId;
  icon: string;
  order: number;
  /** Quanto o utilizador quer gastar, no máximo, por mês civil. Sem valor = sem limite. */
  limit?: Cents;
  /** Moeda do limite: a principal quando foi definido. Sem valor = euros. */
  limitCurrency?: string;
  updatedAt: number;
}

export const DEFAULT_CATEGORY_KEYS = [
  'shopping', 'groceries', 'restaurants', 'home', 'bills', 'transport',
  'health', 'leisure', 'travel', 'investments', 'subscriptions', 'other',
] as const;
export type DefaultCategoryKey = (typeof DEFAULT_CATEGORY_KEYS)[number];

export const COLOR_IDS = [
  'blue', 'orange', 'aqua', 'yellow', 'magenta', 'green', 'violet', 'red',
  'sky', 'lime', 'brown', 'plum', 'teal', 'rose', 'indigo', 'slate',
] as const;
export type ColorId = (typeof COLOR_IDS)[number];
