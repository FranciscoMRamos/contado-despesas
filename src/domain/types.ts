/** Valor em cêntimos (inteiro). Nunca guardar euros em vírgula flutuante. */
export type Cents = number;

/** Data civil no formato AAAA-MM-DD, sem hora nem fuso horário. */
export type DayKey = string;

export type Repeat = 'week' | 'month' | 'year';

export interface Expense {
  id: string;
  amount: Cents;
  description: string;
  categoryId: string;
  date: DayKey;
  notes: string;
  /** Instantes em ms; `updatedAt` permite uma futura sincronização entre dispositivos. */
  createdAt: number;
  updatedAt: number;
  /** Marcada quando pertence aos dados de demonstração. */
  demo?: boolean;
  /** Regra que a criou, se for uma despesa automática. */
  recurringId?: string;
}

/** Regra que cria uma despesa igual todas as semanas, meses ou anos. */
export interface Recurring {
  id: string;
  amount: Cents;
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
