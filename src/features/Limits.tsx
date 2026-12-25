import { Plus } from 'lucide-react';
import { useState } from 'react';
import { monthLimitStatus, NEAR_PERCENT } from '../domain/limits';
import { useApp } from '../state';
import { CategoryBadge } from '../ui/components';
import { LimitEditor } from './LimitEditor';
import { LimitRow } from './LimitRow';

export function Limits() {
  const { categories, expenses, today, i18n } = useApp();
  const { t } = i18n;
  const [editing, setEditing] = useState<string | null>(null);
  const category = categories.find((c) => c.id === editing);
  const limited = categories.filter((c) => c.limit);
  const free = categories.filter((c) => !c.limit);

  return (
    <div className="page page-narrow">
      <h1>{t('limit.title')}</h1>
      <p className="muted">{t('limit.hint', { percent: i18n.percent(NEAR_PERCENT / 100) })}</p>
      {limited.length > 0 && (
        <ul className="card limit-list">
          {limited.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => setEditing(c.id)}><LimitRow category={c} status={monthLimitStatus(expenses, c.id, c.limit!, today)} /></button>
            </li>
          ))}
        </ul>
      )}
      {free.length > 0 && (
        <ul className="card expense-list">
          {free.map((c) => (
            <li key={c.id}>
              <button type="button" className="expense" onClick={() => setEditing(c.id)}>
                <CategoryBadge category={c} />
                <span className="expense-main"><strong>{c.label}</strong><small>{t('limit.none')}</small></span>
                <Plus size={18} className="muted" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {category && <LimitEditor category={category} onClose={() => setEditing(null)} />}
    </div>
  );
}
