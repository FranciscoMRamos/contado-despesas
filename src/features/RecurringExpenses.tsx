import { ChevronRight, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { nextDate } from '../data/repository';
import type { Recurring } from '../domain/types';
import { href } from '../router';
import { useApp } from '../state';
import { CategoryBadge, Modal } from '../ui/components';
import { ExpenseForm } from './ExpenseForm';

export function RecurringExpenses() {
  const { recurring, categoryOf, i18n } = useApp();
  const { t } = i18n;
  const [editing, setEditing] = useState<Recurring | null>(null);
  const rows = useMemo(
    () => recurring.map((rule) => ({ rule, next: nextDate(rule) })).sort((a, b) => a.next.localeCompare(b.next)),
    [recurring],
  );

  return (
    <div className="page page-narrow">
      <header className="page-head">
        <h1>{t('auto.title')}</h1>
        <a className="button primary" href={href('add')}><Plus size={18} />{t('form.new')}</a>
      </header>
      {rows.length === 0 ? (
        <section className="card empty"><p>{t('auto.empty')}</p></section>
      ) : (
        <ul className="card expense-list">
          {rows.map(({ rule, next }) => (
            <li key={rule.id}>
              <button type="button" className="expense" onClick={() => setEditing(rule)}>
                <CategoryBadge category={categoryOf(rule.categoryId)} />
                <span className="expense-main">
                  <strong>{rule.description}</strong>
                  <small>{t(`auto.${rule.every}`)}</small>
                  <small>{t('auto.next', { date: i18n.date(next) })}</small>
                </span>
                <span className="expense-amount">{i18n.money(rule.amount, rule.currency)}</span>
                <ChevronRight size={18} className="muted" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <Modal title={t('auto.edit')} onClose={() => setEditing(null)}>
          <p className="muted modal-hint">{t('auto.editHint')}</p>
          <ExpenseForm rule={editing} onDone={() => setEditing(null)} />
        </Modal>
      )}
    </div>
  );
}
