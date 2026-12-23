/** Valor em cêntimos (inteiro). Nunca guardar euros em vírgula flutuante. */
export type Cents = number;

/** Data civil no formato AAAA-MM-DD, sem hora nem fuso horário. */
export type DayKey = string;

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
}

export interface Category {
  id: string;
  /** Só nas categorias iniciais: enquanto `name` for null, o nome segue o idioma da app. */
  key: DefaultCategoryKey | null;
  name: string | null;
  color: ColorId;
  icon: string;
  order: number;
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
