import { Gauge } from 'lucide-react';
import { useState } from 'react';
import { monthLimitStatus } from '../domain/limits';
import { bucketsOf, contains, periodOf, type Period } from '../domain/periods';
import type { NamedCategory } from '../domain/voice/suggest';
import { useApp } from '../state';
import { LimitEditor } from './LimitEditor';
import { LimitRow } from './LimitRow';

/** Limites das categorias escolhidas no filtro das estatísticas. */
export function StatsLimits({ categories, period }: { categories: readonly NamedCategory[]; period: Period }) {
  const { expenses, today, i18n } = useApp();
  const { t } = i18n;
  const [editing, setEditing] = useState(false);
  const limited = categories.filter((c) => c.limit);
  const single = categories.length === 1 ? categories[0]! : null;
  if (!limited.length && !single) return null;

  // O limite é por mês: numa semana ou num período longo mostra-se o mês atual, se lá estiver, ou o último.
  const day = contains(period, today) ? today : period.end;
  const months = bucketsOf(period).filter((b) => b.unit === 'month' && b.start <= today);

  return (
    <section className="card">
      <header className="card-head">
        <div>
          <h2>{t('limit.one')}</h2>
          {limited.length > 0 && <small>{i18n.period(periodOf('month', day))}</small>}
        </div>
        {single && <button type="button" className="link" onClick={() => setEditing(true)}>{single.limit ? t('common.edit') : <><Gauge size={16} />{t('limit.set')}</>}</button>}
      </header>
      {limited.length ? (
        <ul className="limit-list">
          {limited.map((c) => {
            const over = months.filter((m) => monthLimitStatus(expenses, c.id, c.limit!, m.start).level === 3).length;
            return (
              <li key={c.id}>
                <LimitRow category={c} status={monthLimitStatus(expenses, c.id, c.limit!, day)} />
                {months.length > 0 && <small>{t('limit.monthsOver', { n: i18n.number(over), total: i18n.number(months.length) })}</small>}
              </li>
            );
          })}
        </ul>
      ) : <p className="muted">{t('limit.none')}</p>}
      {editing && single && <LimitEditor category={single} onClose={() => setEditing(false)} />}
    </section>
  );
}
