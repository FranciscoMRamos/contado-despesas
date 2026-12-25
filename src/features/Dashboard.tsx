import { ChevronRight, Mic, Plus } from 'lucide-react';
import type { CSSProperties } from 'react';
import { monthLimitStatus } from '../domain/limits';
import { bucketsOf, periodOf } from '../domain/periods';
import { inRange, sum, totalsByCategory } from '../domain/stats';
import type { ValuedExpense } from '../domain/types';
import { loadDemo } from '../data/demo';
import { go, href } from '../router';
import { useApp } from '../state';
import { CategoryBadge, ExpenseRow } from '../ui/components';
import { LimitRow } from './LimitRow';
import { CategoryBreakdown } from './CategoryBreakdown';

export function Dashboard({ onOpen }: { onOpen: (e: ValuedExpense) => void }) {
  const { expenses, categories, categoryOf, today, i18n } = useApp();
  const { t } = i18n;
  const month = periodOf('month', today);
  const week = periodOf('week', today);
  const monthly = inRange(expenses, month.start, month.end);
  const monthTotal = sum(monthly);
  const byCategory = totalsByCategory(monthly);
  const top = byCategory[0];
  const limits = categories
    .flatMap((c) => (c.limit ? [{ category: c, status: monthLimitStatus(monthly, c.id, c.limit, today) }] : []))
    .sort((a, b) => b.status.spent / b.status.limit - a.status.spent / a.status.limit);
  const days = bucketsOf(month).map((b) => ({ day: b.start, total: sum(inRange(monthly, b.start, b.end)) }));
  const highest = Math.max(1, ...days.map((d) => d.total));

  const actions = (
    <div className="hero-actions">
      <a className="button on-hero" href={href('add')}><Plus size={20} />{t('nav.add')}</a>
      <a className="button voice" href={href('voice', { ouvir: '1' })}><Mic size={20} />{t('nav.voice')}</a>
    </div>
  );

  return (
    <div className="page">
      <h1 className="sr-only">{t('nav.dashboard')}</h1>
      <section className="hero">
        <div>
          <p>{t('dash.month', { month: i18n.month(today) })}</p>
          <p className="hero-total" style={{ '--length': i18n.money(monthTotal).length } as CSSProperties}>{i18n.money(monthTotal)}</p>
        </div>
        <a className="hero-days" href={href('stats')} aria-label={t('stats.evolution')}>
          {days.map((d) => (
            <i key={d.day} className={d.day === today ? 'is-today' : d.day > today ? 'is-future' : ''} style={{ height: `${d.total ? Math.max(8, (d.total / highest) * 100) : 4}%` }} />
          ))}
        </a>
        {actions}
      </section>

      {expenses.length === 0 ? (
        <section className="card empty">
          <h2>{t('dash.emptyTitle')}</h2>
          <p>{t('dash.emptyBody')}</p>
          <button type="button" className="button quiet" onClick={() => void loadDemo()}>{t('dash.demo')}</button>
        </section>
      ) : (
        <>
          <section className="tiles tiles-3">
            <div className="tile"><span>{t('dash.week')}</span><strong>{i18n.money(sum(inRange(expenses, week.start, week.end)))}</strong><small>{i18n.range(week.start, week.end)}</small></div>
            <div className="tile"><span>{t('dash.count')}</span><strong>{i18n.number(monthly.length)}</strong><small>{t('dash.countTotal', { n: i18n.number(expenses.length) })}</small></div>
            <div className="tile tile-wide">
              <span>{t('dash.top')}</span>
              {top ? (
                <strong className="tile-category"><CategoryBadge category={categoryOf(top.categoryId)} small />{categoryOf(top.categoryId).label}</strong>
              ) : <strong>–</strong>}
              <small>{top ? `${i18n.money(top.total)} · ${i18n.percent(top.share)}` : t('dash.monthEmpty')}</small>
            </div>
          </section>
          {limits.length > 0 && (
            <section className="card">
              <header className="card-head">
                <h2>{t('limit.title')}</h2>
                <a className="link" href={href('limits')}>{t('auto.manage')}<ChevronRight size={16} /></a>
              </header>
              <ul className="limit-list">
                {limits.map(({ category, status }) => (
                  <li key={category.id}><a href={href('stats', { categoria: category.id })}><LimitRow category={category} status={status} /></a></li>
                ))}
              </ul>
            </section>
          )}
          <div className="columns">
            <section className="card">
              <h2>{t('dash.byCategory')}</h2>
              {monthTotal ? <CategoryBreakdown rows={byCategory} total={monthTotal} limit={6} /> : <p className="muted">{t('dash.monthEmpty')}</p>}
            </section>
            <section className="card">
              <header className="card-head">
                <h2>{t('dash.recent')}</h2>
                <button type="button" className="link" onClick={() => go('history')}>{t('dash.seeAll')}<ChevronRight size={16} /></button>
              </header>
              <ul className="expense-list">{expenses.slice(0, 6).map((e) => <ExpenseRow key={e.id} expense={e} onOpen={onOpen} showDate />)}</ul>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
