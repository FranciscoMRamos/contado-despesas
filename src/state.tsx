import { SystemBars, SystemBarsStyle } from '@capacitor/core';
import { useLiveQuery } from 'dexie-react-hooks';
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { db, DEFAULT_SETTINGS, type Settings } from './data/db';
import { checkLimits, createDueExpenses, loadSettings, type LimitChange } from './data/repository';
import { periodOf } from './domain/periods';
import { todayKey } from './domain/dates';
import { inRange, sum } from './domain/stats';
import type { DayKey, Expense, Recurring } from './domain/types';
import type { NamedCategory } from './domain/voice/suggest';
import { createI18n, type I18n } from './i18n';
import { detectLanguage, LANGS, type Lang } from './i18n/languages';
import { isAndroid, Theme, Widget } from './platform/native';
import { dismissLimit, notifyLimit } from './platform/notify';
import { scheduleSnapshot } from './platform/snapshot';

export interface Toast { text: string; undo?: () => Promise<unknown> }

interface AppState {
  /** Todas as despesas, das mais recentes para as mais antigas. */
  expenses: readonly Expense[];
  categories: readonly NamedCategory[];
  /** Regras das despesas automáticas. */
  recurring: readonly Recurring[];
  categoryOf: (id: string) => NamedCategory;
  settings: Settings;
  today: DayKey;
  i18n: I18n;
  deviceLang: Lang;
  toast: Toast | null;
  showToast: (toast: Toast | null) => void;
  /** Limites que acabaram de ficar perto ou acima, para o aviso no topo do ecrã. */
  limitAlerts: readonly LimitChange[];
  clearLimitAlerts: () => void;
}

const Context = createContext<AppState | null>(null);
export const useApp = (): AppState => {
  const state = use(Context);
  if (!state) throw new Error('useApp fora de AppProvider');
  return state;
};

/** O dia atual; muda sozinho à meia-noite e quando a app volta ao primeiro plano. */
function useToday(): DayKey {
  const [today, setToday] = useState(() => todayKey());
  useEffect(() => {
    const check = () => setToday(todayKey());
    const timer = setInterval(check, 30_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
  return today;
}

function useDeviceLanguage(): Lang {
  const [lang, setLang] = useState(() => detectLanguage(navigator.languages));
  useEffect(() => {
    const update = () => setLang(detectLanguage(navigator.languages));
    window.addEventListener('languagechange', update);
    return () => window.removeEventListener('languagechange', update);
  }, []);
  return lang;
}

const byNewest = (a: Expense, b: Expense) =>
  b.date < a.date ? -1 : b.date > a.date ? 1 : b.createdAt - a.createdAt;

export function AppProvider({ children }: { children: ReactNode }) {
  const expenses = useLiveQuery(async () => (await db.expenses.toArray()).sort(byNewest));
  const rawCategories = useLiveQuery(() => db.categories.orderBy('order').toArray());
  const recurring = useLiveQuery(() => db.recurring.toArray());
  const settings = useLiveQuery(loadSettings);
  const today = useToday();
  const deviceLang = useDeviceLanguage();
  const [toast, setToast] = useState<Toast | null>(null);
  const [limitAlerts, setLimitAlerts] = useState<readonly LimitChange[]>([]);
  const clearLimitAlerts = useCallback(() => setLimitAlerts([]), []);

  const chosen = settings?.language ?? DEFAULT_SETTINGS.language;
  const lang = LANGS.find((l) => l === chosen) ?? deviceLang;
  const i18n = useMemo(() => createI18n(lang), [lang]);

  const categories = useMemo(
    () => rawCategories?.map((c): NamedCategory => ({ ...c, label: c.name ?? i18n.t(`cat.${c.key ?? 'other'}`) })),
    [rawCategories, i18n],
  );
  const categoryOf = useCallback(
    (id: string): NamedCategory =>
      categories?.find((c) => c.id === id) ??
      { id, key: 'other', name: null, label: i18n.t('cat.other'), color: 'slate', icon: 'shapes', order: 999, updatedAt: 0 },
    [categories, i18n],
  );

  useEffect(() => {
    document.documentElement.lang = i18n.locale;
  }, [i18n]);

  const theme = settings?.theme ?? 'auto';
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'auto' && media.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      const color = dark ? '#0e131d' : '#f3f5fa';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
      if (isAndroid) {
        void SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light });
        void Theme.setBackground({ color });
      }
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);

  // Ao abrir, ao mudar o dia e ao alterar uma regra: criar as despesas automáticas em falta.
  const latestI18n = useRef(i18n);
  latestI18n.current = i18n;
  const latestCategoryOf = useRef(categoryOf);
  latestCategoryOf.current = categoryOf;
  useEffect(() => {
    if (!recurring?.some((r) => r.doneUntil < today)) return;
    createDueExpenses(today)
      .then((n) => {
        if (n > 0) setToast({ text: latestI18n.current.t('auto.created', { n: latestI18n.current.expenses(n) }) });
      })
      .catch((e) => console.error('despesas automáticas', e));
  }, [recurring, today]);

  // Depois de cada alteração às despesas ou aos limites: avisar uma vez por cada nível atingido.
  useEffect(() => {
    if (!expenses || !rawCategories) return;
    checkLimits(today)
      .then((changes) => {
        if (!changes.length) return;
        const changed = new Set(changes.map((c) => c.categoryId));
        setLimitAlerts((old) => [...old.filter((a) => !changed.has(a.categoryId)), ...changes.filter((c) => c.raised)]);
        for (const c of changes) {
          if (c.raised) notifyLimit(c, latestCategoryOf.current(c.categoryId).label, latestI18n.current);
          else dismissLimit(c.categoryId);
        }
      })
      .catch((e) => console.error('limites', e));
  }, [expenses, rawCategories, today]);

  // Depois de cada alteração: atualizar a cópia de recuperação e o widget.
  useEffect(() => {
    if (!expenses || !rawCategories || !recurring) return;
    scheduleSnapshot();
    if (!isAndroid) return;
    const month = periodOf('month', today);
    void Widget.update({
      month: today.slice(0, 7),
      total: i18n.money(sum(inRange(expenses, month.start, month.end))),
      empty: i18n.money(0),
      label: i18n.t('dash.month', { month: i18n.month(today) }),
      emptyLabel: i18n.t('stats.total'),
    }).catch((e) => console.error('widget', e));
  }, [expenses, rawCategories, recurring, today, i18n]);

  const state = useMemo(
    () =>
      expenses && categories && recurring && settings
        ? { expenses, categories, recurring, categoryOf, settings, today, i18n, deviceLang, toast, showToast: setToast, limitAlerts, clearLimitAlerts }
        : null,
    [expenses, categories, recurring, categoryOf, settings, today, i18n, deviceLang, toast, limitAlerts, clearLimitAlerts],
  );
  return state && <Context value={state}>{children}</Context>;
}
