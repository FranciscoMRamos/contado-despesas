import { TriangleAlert } from 'lucide-react';
import type { LimitStatus } from '../domain/limits';
import type { NamedCategory } from '../domain/voice/suggest';
import { useApp } from '../state';
import { CategoryBadge } from '../ui/components';

/** Gasto do mês face ao limite: barra, valores e quanto falta. */
export function LimitRow({ category, status }: { category: NamedCategory; status: LimitStatus }) {
  const { i18n } = useApp();
  const { t } = i18n;
  const { spent, limit, left, level } = status;
  const state = level === 3 ? t('limit.over', { amount: i18n.money(-left) }) : level === 2 ? t('limit.reached') : t('limit.left', { amount: i18n.money(left) });
  return (
    <span className={`limit-row level-${level}`}>
      <CategoryBadge category={category} small />
      <span className="limit-name">{category.label}</span>
      <span className="limit-values">{t('limit.spent', { spent: i18n.money(spent), limit: i18n.money(limit) })}</span>
      <span className="meter" aria-hidden><i style={{ width: `${Math.min(100, (spent / limit) * 100)}%` }} /></span>
      <small className="limit-state">{level > 0 && <TriangleAlert size={14} aria-hidden />}{state}</small>
    </span>
  );
}
