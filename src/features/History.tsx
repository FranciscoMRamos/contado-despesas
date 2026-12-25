import { Search, X } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { filterByCategories, sum } from '../domain/stats';
import { fold } from '../domain/text';
import type { ValuedExpense } from '../domain/types';
import type { Key } from '../i18n';
import { useApp } from '../state';
import { CategoryFilter, DateField, ExpenseRow } from '../ui/components';

const SORTS = ['dateDesc', 'dateAsc', 'amountDesc', 'amountAsc'] as const;
type Sort = (typeof SORTS)[number];
const PAGE = 100;

export function History({ onOpen }: { onOpen: (e: ValuedExpense) => void }) {
  const { expenses, i18n, today } = useApp();
  const { t } = i18n;
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sort, setSort] = useState<Sort>('dateDesc');
  const [shown, setShown] = useState(PAGE);
  const needle = fold(useDeferredValue(query));

  const results = useMemo(() => {
    const list = filterByCategories(expenses, selected).filter(
      (e) => (!needle || fold(e.description).includes(needle)) && (!from || e.date >= from) && (!to || e.date <= to),
    );
    // `expenses` já vem da mais recente para a mais antiga e a ordenação é estável.
    if (sort === 'dateAsc') return [...list].reverse();
    if (sort === 'amountDesc') return [...list].sort((a, b) => b.value - a.value);
    if (sort === 'amountAsc') return [...list].sort((a, b) => a.value - b.value);
    return [...list];
  }, [expenses, selected, needle, from, to, sort]);

  const filtered = !!needle || selected.size > 0 || !!from || !!to;
  const visible = results.slice(0, shown);
  const byDay = sort === 'dateDesc' || sort === 'dateAsc';
  const groups = byDay ? Object.entries(Object.groupBy(visible, (e) => e.date)) : [];
  const change = <T,>(set: (v: T) => void) => (v: T) => { set(v); setShown(PAGE); };

  return (
    <div className="page">
      <h1>{t('nav.history')}</h1>
      <div className="filters">
        <div className="search">
          <Search size={19} aria-hidden />
          <input type="search" className="input" value={query} placeholder={t('hist.search')} aria-label={t('hist.search')} onChange={(e) => change(setQuery)(e.target.value)} />
        </div>
        <CategoryFilter selected={selected} onChange={change<ReadonlySet<string>>(setSelected)} />
        <div className="filter-row">
          <DateField label={t('hist.from')} value={from} max={to || undefined} onChange={change(setFrom)} placeholder={t('hist.anyDate')} />
          <DateField label={t('hist.to')} value={to} min={from || undefined} onChange={change(setTo)} placeholder={t('hist.anyDate')} />
          <label className="field">
            <span className="field-label">{t('hist.sort')}</span>
            <select className="input" value={sort} onChange={(e) => change(setSort)(e.target.value as Sort)}>
              {SORTS.map((s) => <option key={s} value={s}>{t(`hist.${s}` as Key)}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="result-summary">
        <span>{i18n.expenses(results.length)}</span>
        <strong>{i18n.money(sum(results))}</strong>
        {filtered && (
          <button type="button" className="link" onClick={() => { setQuery(''); setSelected(new Set()); setFrom(''); setTo(''); }}>
            <X size={16} />{t('hist.clear')}
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <section className="card empty"><p>{expenses.length ? t('hist.none') : t('hist.empty')}</p></section>
      ) : byDay ? (
        groups.map(([day, list]) => (
          <section key={day} className="day">
            <h2>{i18n.dayHeading(day, today)}<small>{i18n.date(day)}</small></h2>
            <ul className="card expense-list">{list!.map((e) => <ExpenseRow key={e.id} expense={e} onOpen={onOpen} />)}</ul>
          </section>
        ))
      ) : (
        <ul className="card expense-list">{visible.map((e) => <ExpenseRow key={e.id} expense={e} onOpen={onOpen} showDate />)}</ul>
      )}
      {results.length > shown && <button type="button" className="button quiet more" onClick={() => setShown(shown + PAGE * 2)}>{t('hist.more')}</button>}
    </div>
  );
}
