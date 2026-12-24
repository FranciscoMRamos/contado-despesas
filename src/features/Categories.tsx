import { Check, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { deleteCategory, newId, saveCategory } from '../data/repository';
import { totalsByCategory } from '../domain/stats';
import { fold } from '../domain/text';
import { COLOR_IDS, type Category } from '../domain/types';
import type { NamedCategory } from '../domain/voice/suggest';
import { useApp } from '../state';
import { CategoryBadge, colorVar, Modal } from '../ui/components';
import { CATEGORY_ICONS } from '../ui/icons';

export function Categories() {
  const { categories, expenses, i18n } = useApp();
  const { t } = i18n;
  const [editing, setEditing] = useState<NamedCategory | 'new' | null>(null);
  const usage = useMemo(() => new Map(totalsByCategory(expenses).map((r) => [r.categoryId, r])), [expenses]);

  return (
    <div className="page page-narrow">
      <header className="page-head">
        <h1>{t('nav.categories')}</h1>
        <button type="button" className="button primary" onClick={() => setEditing('new')}><Plus size={18} />{t('cats.new')}</button>
      </header>
      <ul className="card expense-list">
        {categories.map((c) => (
          <li key={c.id}>
            <button type="button" className="expense" onClick={() => setEditing(c)}>
              <CategoryBadge category={c} />
              <span className="expense-main"><strong>{c.label}</strong><small>{i18n.expenses(usage.get(c.id)?.count ?? 0)}</small></span>
              <span className="expense-amount">{i18n.money(usage.get(c.id)?.total ?? 0)}</span>
              <ChevronRight size={18} className="muted" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {editing && (
        <CategoryEditor category={editing === 'new' ? null : editing} count={editing === 'new' ? 0 : usage.get(editing.id)?.count ?? 0} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}

function CategoryEditor({ category, count, onClose }: { category: NamedCategory | null; count: number; onClose: () => void }) {
  const { categories, i18n, showToast } = useApp();
  const { t } = i18n;
  const [name, setName] = useState(category?.label ?? '');
  const [color, setColor] = useState(category?.color ?? COLOR_IDS[categories.length % COLOR_IDS.length]!);
  const [icon, setIcon] = useState(category?.icon ?? 'shapes');
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const others = categories.filter((c) => c.id !== category?.id);
  const [target, setTarget] = useState(() => (others.find((c) => c.key === 'other') ?? others[0])?.id ?? '');

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const label = name.trim();
    if (!label) return setError(t('cats.errName'));
    if (others.some((c) => fold(c.label) === fold(label))) return setError(t('cats.errTaken'));
    // Se o nome inicial não mudou, continua a acompanhar o idioma da app.
    const keepsKey = category && category.name === null && label === category.label;
    const row: Category = {
      id: category?.id ?? newId(), key: category?.key ?? null, name: keepsKey ? null : label, color, icon,
      order: category?.order ?? Math.max(0, ...categories.map((c) => c.order)) + 1, updatedAt: 0,
      ...(category?.limit && { limit: category.limit }),
    };
    try {
      await saveCategory(row);
      onClose();
    } catch (err) {
      console.error(err);
      setError(t('err.save'));
    }
  };

  const remove = async () => {
    await deleteCategory(category!.id, target);
    showToast({ text: t('cats.deleted') });
    onClose();
  };

  if (confirming && category) {
    return (
      <Modal title={t('cats.deleteTitle', { name: category.label })} onClose={onClose}>
        <div className="form">
          {!others.length ? <p>{t('cats.last')}</p> : count === 0 ? <p>{t('cats.deleteEmpty')}</p> : (
            <label className="field">
              <span>{t('cats.deleteMove')}</span>
              <select className="input" value={target} onChange={(e) => setTarget(e.target.value)}>
                {others.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </label>
          )}
          <div className="form-actions">
            <button type="button" className="button quiet" onClick={() => setConfirming(false)}>{t('common.cancel')}</button>
            {others.length > 0 && <button type="button" className="button danger-solid" onClick={() => void remove()}>{t('common.delete')}</button>}
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title={category ? t('cats.edit') : t('cats.new')} onClose={onClose}>
      <form className="form" noValidate onSubmit={(e) => void save(e)}>
        <div className="category-name">
          <CategoryBadge category={{ color, icon }} />
          <label className="field">
            <span className="field-label">{t('cats.name')}</span>
            <input className="input" value={name} maxLength={40} data-autofocus={category ? undefined : true} aria-invalid={!!error} onChange={(e) => { setName(e.target.value); setError(null); }} />
          </label>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <fieldset className="field">
          <legend className="field-label">{t('cats.color')}</legend>
          <div className="swatches">
            {COLOR_IDS.map((c, i) => (
              <label key={c} className="swatch" style={{ background: colorVar(c) }}>
                <input type="radio" name="color" checked={c === color} onChange={() => setColor(c)} aria-label={`${t('cats.color')} ${i + 1}`} />
                {c === color && <Check size={18} strokeWidth={3} aria-hidden />}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="field">
          <legend className="field-label">{t('cats.icon')}</legend>
          <div className="icon-grid">
            {Object.entries(CATEGORY_ICONS).map(([id, Icon]) => (
              <label key={id} className="icon-option">
                <input type="radio" name="icon" checked={id === icon} onChange={() => setIcon(id)} aria-label={id} />
                <Icon size={20} aria-hidden />
              </label>
            ))}
          </div>
        </fieldset>
        <div className="form-actions">
          {category && <button type="button" className="button danger" onClick={() => setConfirming(true)}><Trash2 size={18} />{t('common.delete')}</button>}
          <button type="submit" className="button primary">{t('common.save')}</button>
        </div>
      </form>
    </Modal>
  );
}
