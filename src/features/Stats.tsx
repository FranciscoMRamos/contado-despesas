import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Equal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BarChart, LineChart, type LineSeries } from '../charts/charts';
import { addDays, FIRST_DAY } from '../domain/dates';
import { nextPeriod, PERIOD_KINDS, periodOf, previousPeriod, type Period, type PeriodKind } from '../domain/periods';
import { computeStats, filterByCategories, type Comparison } from '../domain/stats';
import { useApp } from '../state';
import { CategoryBadge, CategoryFilter } from '../ui/components';
import { StatsLimits } from './StatsLimits';
import { CategoryBreakdown } from './CategoryBreakdown';

function Delta({ comparison, kind }: { comparison: Comparison; kind: PeriodKind }) {
  const { i18n } = useApp();
  const { delta, ratio, previous, start, end } = comparison;
  const range = i18n.comparisonRange(kind, start, end);
  if (!previous) return <small>{i18n.t('stats.noPrevious', { range })}</small>;
  const Icon = delta > 0 ? ArrowUp : delta < 0 ? ArrowDown : Equal;
  return (
    <div className="delta">
      <span className={delta > 0 ? 'delta-up' : delta < 0 ? 'delta-down' : ''}>
        <Icon size={15} strokeWidth={2.6} aria-hidden />
        {delta === 0 ? i18n.t('stats.same') : `${delta > 0 ? '+' : '−'}${i18n.money(Math.abs(delta))} (${delta > 0 ? '+' : '−'}${i18n.percent(Math.abs(ratio!))})`}
      </span>
      <small>{i18n.t('stats.vs', { range })}</small>
    </div>
  );
}

/** `category` abre o ecrã já filtrado por essa categoria. */
export function Stats({ category }: { category: string | null }) {
  const { expenses, categoryOf, categories, today, i18n } = useApp();
  const { t } = i18n;
  const [kind, setKind] = useState<PeriodKind>('month');
  // null = o período que contém hoje; assim, em janeiro a vista passa sozinha ao novo ano.
  const [anchor, setAnchor] = useState<string | null>(null);
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set(category ? [category] : []));
  const [compareYear, setCompareYear] = useState(false);
  const [table, setTable] = useState(false);

  // Uma categoria entretanto eliminada deixa de contar para o filtro.
  const active = useMemo(() => new Set([...selected].filter((id) => categories.some((c) => c.id === id))), [selected, categories]);
  const period = useMemo(() => periodOf(kind, anchor ?? today), [kind, anchor, today]);
  const stats = useMemo(() => computeStats(filterByCategories(expenses, active), period, today), [expenses, active, period, today]);

  const current = periodOf(kind, today);
  const isCurrent = period.start === current.start;
  const newest = expenses[0]?.date ?? today;
  const canGoNext = period.end < (newest > today ? newest : today);
  const move = (p: Period) => setAnchor(p.start === current.start ? null : p.start);

  // O ano é sempre mostrado sozinho; o anterior só entra se o utilizador pedir.
  // Antes de 2024 não há nada para mostrar nem para comparar.
  const canGoBack = period.start > FIRST_DAY;
  const compare = canGoBack && (kind !== 'year' || compareYear);
  const top = stats.byCategory[0];

  const bucketTitle = (b: (typeof stats.buckets)[number]) =>
    b.unit === 'month' ? i18n.period(periodOf('month', b.start)) : i18n.range(b.start, b.end);
  const bars = stats.buckets.map((b) => ({
    key: b.start,
    value: b.total,
    title: bucketTitle(b),
    label: kind === 'week' ? i18n.weekdayShort(b.start) : b.unit === 'day' ? String(Number(b.start.slice(8)))
      : b.unit === 'week' ? i18n.dayMonth(b.start) : i18n.monthShort(b.start),
  }));

  // Com uma só categoria, o limite mensal aparece nos gráficos em que cada valor é um mês.
  const single = active.size === 1 ? categories.find((c) => active.has(c.id)) : undefined;
  const barLimit = stats.buckets[0]?.unit === 'month' ? single?.limit : undefined;
  const paceLimit = kind === 'month' ? single?.limit : undefined;
  const limitKey = single?.limit ? <span><i className="key key-limit" />{t('limit.line')}: {i18n.money(single.limit)}</span> : null;

  const lines: LineSeries[] = [{
    name: compare ? t('stats.thisPeriod') : i18n.period(period), values: stats.cumulative, kind: 'main',
  }];
  if (compare) lines.push({ name: t('stats.prevPeriod'), values: stats.previousCumulative, kind: 'context' });
  const hasPrevious = compare && stats.previousCumulative.at(-1)! > 0;

  return (
    <div className="page">
      <h1>{t('nav.stats')}</h1>
      <div className="filters">
        <div className="segmented" role="group" aria-label={t('stats.period')}>
          {PERIOD_KINDS.map((k) => (
            <button key={k} type="button" aria-pressed={k === kind} onClick={() => { setKind(k); setAnchor(null); }}>{t(`stats.${k}`)}</button>
          ))}
        </div>
        <div className="period-nav">
          <button type="button" className="icon-button" disabled={!canGoBack} onClick={() => move(previousPeriod(period))} aria-label={t('stats.prev')}><ChevronLeft /></button>
          <strong aria-live="polite">{i18n.period(period)}</strong>
          <button type="button" className="icon-button" disabled={!canGoNext} onClick={() => move(nextPeriod(period))} aria-label={t('stats.next')}><ChevronRight /></button>
          {!isCurrent && <button type="button" className="link" onClick={() => setAnchor(null)}>{t('stats.current')}</button>}
        </div>
        <CategoryFilter selected={active} onChange={setSelected} />
      </div>

      {active.size > 0 && <StatsLimits categories={categories.filter((c) => active.has(c.id))} period={period} />}

      <section className="tiles tiles-stats">
        <div className="tile tile-main">
          <span>{t('stats.total')}</span>
          <strong>{i18n.money(stats.total)}</strong>
          {compare ? <Delta comparison={stats.comparison} kind={kind} /> : null}
          {kind === 'year' && canGoBack && (
            <label className="check"><input type="checkbox" checked={compareYear} onChange={(e) => setCompareYear(e.target.checked)} />{t('stats.compareYear', { year: period.year - 1 })}</label>
          )}
        </div>
        <div className="tile"><span>{t('stats.average')}</span><strong>{i18n.money(stats.averagePerDay)}</strong><small>{t('stats.averageDays', { n: i18n.number(stats.averageDays) })}</small></div>
        <div className="tile"><span>{t('stats.count')}</span><strong>{i18n.number(stats.count)}</strong></div>
        <div className="tile tile-wide">
          <span>{t('stats.top')}</span>
          {top ? (
            <>
              <strong className="tile-category"><CategoryBadge category={categoryOf(top.categoryId)} small />{categoryOf(top.categoryId).label}</strong>
              <small>{i18n.money(top.total)} · {i18n.percent(top.share)}</small>
            </>
          ) : <strong>–</strong>}
        </div>
      </section>

      {stats.count === 0 && !hasPrevious ? (
        <section className="card empty"><p>{t('stats.empty')}</p></section>
      ) : (
        <div className="columns">
          <section className="card span-2">
            <header className="card-head">
              <h2>{t('stats.evolution')}</h2>
              <button type="button" className="link" aria-pressed={table} onClick={() => setTable(!table)}>{table ? t('stats.chart') : t('stats.table')}</button>
            </header>
            {barLimit && !table && <div className="legend">{limitKey}</div>}
            {table ? (
              <div className="table-scroll">
                <table>
                  <thead><tr><th>{t('form.date')}</th><th>{t('stats.total')}</th><th>{t('stats.accumulated')}</th></tr></thead>
                  <tbody>
                    {bars.map((b, i) => (
                      <tr key={b.key}><td>{b.title}</td><td>{i18n.money(b.value)}</td><td>{i18n.money(bars.slice(0, i + 1).reduce((a, x) => a + x.value, 0))}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <BarChart data={bars} format={i18n.money} formatAxis={i18n.moneyAxis} label={t('stats.evolution')} limit={barLimit} />}
          </section>
          {stats.byCategory.length > 0 && (
            <section className="card span-2">
              <h2>{t('stats.distribution')}</h2>
              <CategoryBreakdown rows={stats.byCategory} total={stats.total} onPick={(id) => setSelected(active.size === 1 && active.has(id) ? new Set() : new Set([id]))} />
            </section>
          )}
          <section className="card span-2">
            <h2>{t('stats.compare')}</h2>
            <div className="legend">
              {lines.map((l) => <span key={l.name}><i className={`key key-${l.kind}`} />{l.name}</span>)}
              {paceLimit && limitKey}
            </div>
            <LineChart
              series={lines} format={i18n.money} formatAxis={i18n.moneyAxis} label={t('stats.compare')} limit={paceLimit}
              titleAt={(i) => (addDays(period.start, i) <= period.end ? i18n.date(addDays(period.start, i)) : t('stats.day', { n: i + 1 }))}
              labelAt={(i) => (kind === 'week' ? i18n.weekdayShort(addDays(period.start, i)) : i18n.dayMonth(addDays(period.start, i)))}
            />
          </section>
        </div>
      )}
    </div>
  );
}
