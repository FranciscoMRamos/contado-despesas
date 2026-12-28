import Dexie, { type EntityTable } from 'dexie';
import { BASE } from '../domain/currencies';
import type { DateFormat, NumberFormat } from '../domain/formats';
import type { RateDay } from '../domain/rates';
import { DEFAULT_CATEGORY_KEYS, type Category, type ColorId, type DefaultCategoryKey, type Expense, type Recurring } from '../domain/types';

export interface Settings {
  /** "auto" segue o idioma do dispositivo. */
  language: string;
  theme: 'auto' | 'light' | 'dark';
  /** Guarda logo as despesas ditadas quando o valor e o nome foram reconhecidos. */
  voiceAutoSave: boolean;
  /** Moeda principal: a dos totais, das estatísticas e dos limites. */
  currency: string;
  /** "auto" segue o idioma da app. */
  dateFormat: DateFormat | 'auto';
  numberFormat: NumberFormat;
  /** O tutorial já foi visto ou saltado. */
  tutorialSeen: boolean;
}
export const DEFAULT_SETTINGS: Settings = {
  language: 'auto', theme: 'auto', voiceAutoSave: false, currency: BASE, dateFormat: 'auto', numberFormat: '.,', tutorialSeen: false,
};

interface MetaRow { key: string; value: unknown }

class ContadoDB extends Dexie {
  expenses!: EntityTable<Expense, 'id'>;
  categories!: EntityTable<Category, 'id'>;
  recurring!: EntityTable<Recurring, 'id'>;
  /** Taxas de câmbio dos dias que têm despesas noutra moeda. */
  rates!: EntityTable<RateDay, 'day'>;
  meta!: EntityTable<MetaRow, 'key'>;

  constructor() {
    super('contado');
    // Para mudar a estrutura, acrescentar uma version() nova; nunca alterar as anteriores.
    this.version(1).stores({
      expenses: 'id, date, categoryId',
      categories: 'id, order',
      meta: 'key',
    });
    // 1.1: despesas automáticas.
    this.version(2).stores({ recurring: 'id, categoryId' });
    // 1.3: moedas. Até aqui, todos os valores eram em euros.
    this.version(3).stores({ rates: 'day' }).upgrade(async (tx) => {
      for (const name of ['expenses', 'recurring']) await tx.table(name).toCollection().modify({ currency: BASE });
    });
  }
}
export const db = new ContadoDB();

const DEFAULTS: Record<DefaultCategoryKey, [ColorId, string]> = {
  shopping: ['magenta', 'shopping-bag'],
  groceries: ['green', 'shopping-cart'],
  restaurants: ['orange', 'utensils'],
  home: ['blue', 'house'],
  bills: ['yellow', 'receipt'],
  transport: ['aqua', 'fuel'],
  health: ['red', 'heart-pulse'],
  leisure: ['violet', 'clapperboard'],
  travel: ['sky', 'plane'],
  investments: ['lime', 'trending-up'],
  subscriptions: ['indigo', 'repeat'],
  other: ['slate', 'shapes'],
};

export const defaultCategories = (): Category[] =>
  DEFAULT_CATEGORY_KEYS.map((key, order) => ({
    id: `cat-${key}`, key, name: null, color: DEFAULTS[key][0], icon: DEFAULTS[key][1], order, updatedAt: 0,
  }));

/** Cria as categorias iniciais uma única vez; as que forem eliminadas não voltam. */
export const ensureSeeded = () =>
  db.transaction('rw', db.categories, db.meta, async () => {
    if (await db.meta.get('seeded')) return;
    await db.categories.bulkPut(defaultCategories());
    await db.meta.put({ key: 'seeded', value: true });
  });
