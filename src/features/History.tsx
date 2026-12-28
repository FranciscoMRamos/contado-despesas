import { ListChecks, Search, Trash2, X } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { deleteExpenses, restoreExpenses } from '../data/repository';
import { filterByCategories, sum } from '../domain/stats';
import { fold } from '../domain/text';
import type { ValuedExpense } from '../domain/types';
import type { Key } from '../i18n';
import { BACK_EVENT } from '../platform/android';
import { useApp } from '../state';
import { CategoryFilter, DateField, ExpenseRow, Modal } from '../ui/components';

const SORTS = ['dateDesc', 'dateAsc', 'amountDesc', 'amountAsc'] as const;
type Sort = (typeof SORTS)[number];
const PAGE = 100;

export function History({ onOpen }: { onOpen: (e: ValuedExpense) => void }) {
  const { expenses, i18n, today, showToast } = useApp();
  const { t } = i18n;
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sort, setSort] = useState<Sort>('dateDesc');
  const [shown, setShown] = useState(PAGE);
  /** Despesas marcadas para eliminar; `null` fora do modo de seleção. */
  const [marked, setMarked] = useState<ReadonlySet<string> | null>(null);
  const [confirming, setConfirming] = useState(false);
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

  // Só conta o que os filtros mostram, para nunca eliminar uma despesa que não se está a ver.
  const chosen = marked ? results.filter((e) => marked.has(e.id)) : [];
  const allMarked = results.length > 0 && chosen.length === results.length;
  const selecting = marked !== null;
  useEffect(() => {
    if (!selecting) return;
    const leave = (e: Event) => { e.preventDefault(); setMarked(null); };
    window.addEventListener(BACK_EVENT, leave);
    return () => window.removeEventListener(BACK_EVENT, leave);
  }, [selecting]);

  const toggle = (e: ValuedExpense) => {
    const next = new Set(marked);
    if (!next.delete(e.id)) next.add(e.id);
    setMarked(next);
  };
  const remove = async () => {
    setConfirming(false);
    try {
      await deleteExpenses(chosen.map((e) => e.id));
      setMarked(null);
      showToast({ text: t(chosen.length === 1 ? 'form.deleted' : 'set.deletedAll'), undo: () => restoreExpenses(chosen) });
    } catch (e) {
      console.error(e);
      showToast({ text: t('err.save') });
    }
  };
  const row = (e: ValuedExpense, showDate?: boolean) => (
    <ExpenseRow key={e.id} expense={e} showDate={showDate} selected={marked?.has(e.id)} onOpen={marked ? toggle : onOpen} onHold={marked ? undefined : toggle} />
  );

  return (
    <div className={marked ? 'page is-selecting' : 'page'}>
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
        {results.length > 0 && !marked && (
          <button type="button" className="link" onClick={() => setMarked(new Set())}><ListChecks size={18} />{t('hist.select')}</button>
        )}
      </div>

      {results.length === 0 ? (
        <section className="card empty"><p>{expenses.length ? t('hist.none') : t('hist.empty')}</p></section>
      ) : byDay ? (
        groups.map(([day, list]) => (
          <section key={day} className="day">
            <h2>{i18n.dayHeading(day, today)}<small>{i18n.date(day)}</small></h2>
            <ul className="card expense-list">{list!.map((e) => row(e))}</ul>
          </section>
        ))
      ) : (
        <ul className="card expense-list">{visible.map((e) => row(e, true))}</ul>
      )}
      {results.length > shown && <button type="button" className="button quiet more" onClick={() => setShown(shown + PAGE * 2)}>{t('hist.more')}</button>}

      {marked && (
        <div className="select-bar" role="toolbar" aria-label={t('hist.select')}>
          <button type="button" className="icon-button" onClick={() => setMarked(null)} aria-label={t('common.cancel')}><X size={20} /></button>
          <span aria-live="polite"><strong>{i18n.expenses(chosen.length)}</strong><small>{i18n.money(sum(chosen))}</small></span>
          <button type="button" className="chip" aria-label={t('hist.selectAll')} aria-pressed={allMarked} disabled={!results.length} onClick={() => setMarked(new Set(allMarked ? [] : results.map((e) => e.id)))}><ListChecks size={18} />{t('common.all')}</button>
          <button type="button" className="button danger" disabled={!chosen.length} onClick={() => setConfirming(true)}><Trash2 size={18} /><span>{t('common.delete')}</span></button>
        </div>
      )}
      {confirming && (
        <Modal title={t('hist.deleteTitle', { n: i18n.expenses(chosen.length) })} onClose={() => setConfirming(false)}>
          <div className="form">
            <p>{t('hist.deleteBody', { amount: i18n.money(sum(chosen)) })}</p>
            <div className="form-actions">
              <button type="button" className="button quiet" onClick={() => setConfirming(false)}>{t('common.cancel')}</button>
              <button type="button" className="button danger-solid" onClick={() => void remove()}>{t('common.delete')}</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
