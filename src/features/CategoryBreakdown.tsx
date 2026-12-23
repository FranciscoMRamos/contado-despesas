import type { CategoryTotal } from '../domain/stats';
import type { Cents } from '../domain/types';
import { Donut } from '../charts/charts';
import { useApp } from '../state';
import { CategoryBadge, colorVar } from '../ui/components';

const MAX_SLICES = 6;

/** Donut com a lista de valores ao lado; as categorias mais pequenas juntam-se numa fatia. */
export function CategoryBreakdown({ rows, total, onPick, limit }: {
  rows: CategoryTotal[]; total: Cents; onPick?: (id: string) => void; limit?: number;
}) {
  const { categoryOf, i18n } = useApp();
  const head = rows.length > MAX_SLICES + 1 ? rows.slice(0, MAX_SLICES) : rows;
  const tail = rows.slice(head.length);
  const slices = head.map((r) => {
    const c = categoryOf(r.categoryId);
    return { id: r.categoryId, label: c.label, value: r.total, color: colorVar(c.color) };
  });
  if (tail.length) slices.push({ id: 'rest', label: i18n.t('stats.rest'), value: tail.reduce((a, r) => a + r.total, 0), color: 'var(--rest)' });

  return (
    <div className="breakdown">
      <Donut slices={slices} format={i18n.money} percent={i18n.percent} centerLabel={i18n.expenses(rows.reduce((a, r) => a + r.count, 0))} label={i18n.t('stats.distribution')} />
      <ul className="breakdown-list">
        {rows.slice(0, limit).map((r) => {
          const c = categoryOf(r.categoryId);
          const body = (
            <>
              <CategoryBadge category={c} small />
              <span className="breakdown-name">{c.label}</span>
              <span className="breakdown-share">{i18n.percent(total ? r.total / total : 0)}</span>
              <span className="breakdown-value">{i18n.money(r.total)}</span>
            </>
          );
          return <li key={r.categoryId}>{onPick ? <button type="button" onClick={() => onPick(r.categoryId)}>{body}</button> : <div>{body}</div>}</li>;
        })}
      </ul>
    </div>
  );
}
