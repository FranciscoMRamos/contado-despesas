import { Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { setCategoryLimit } from '../data/repository';
import { digitsOf } from '../domain/currencies';
import { monthLimitStatus } from '../domain/limits';
import { centsToInput, parseMoney } from '../domain/money';
import type { Cents } from '../domain/types';
import type { NamedCategory } from '../domain/voice/suggest';
import { askToNotify } from '../platform/notify';
import { useApp } from '../state';
import { Modal } from '../ui/components';
import { LimitRow } from './LimitRow';

export function LimitEditor({ category, onClose }: { category: NamedCategory; onClose: () => void }) {
  const { expenses, today, i18n, settings, showToast } = useApp();
  const { t } = i18n;
  const digits = digitsOf(settings.currency);
  const [amount, setAmount] = useState(category.limit ? centsToInput(category.limit, i18n.decimal, digits) : '');
  const [error, setError] = useState<string | null>(null);
  const cents = parseMoney(amount, digits);

  const store = async (limit: Cents | null) => {
    try {
      // A pergunta do Android aparece quando faz sentido: ao definir um limite.
      if (limit) void askToNotify();
      await setCategoryLimit(category.id, limit);
      showToast({ text: t(limit ? 'limit.saved' : 'limit.removed') });
      onClose();
    } catch (e) {
      console.error(e);
      setError(t('err.save'));
    }
  };

  return (
    <Modal title={category.label} onClose={onClose}>
      <form className="form" noValidate onSubmit={(e: FormEvent) => { e.preventDefault(); if (cents) void store(cents); else setError(t('form.errAmount', { example: `12${i18n.decimal}50` })); }}>
        <label className="amount-field">
          <span className="field-label">{t('limit.one')}</span>
          <span className="amount-box">
            <input
              inputMode="decimal" autoComplete="off" placeholder={digits ? `0${i18n.decimal}${'0'.repeat(digits)}` : '0'} value={amount} data-autofocus maxLength={16}
              aria-invalid={!!error} onChange={(e) => { setAmount(e.target.value); setError(null); }}
            />
            <b aria-hidden>{i18n.currencySymbol(settings.currency)}</b>
          </span>
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        {cents ? <LimitRow category={category} status={monthLimitStatus(expenses, category.id, cents, today)} /> : null}
        <div className="form-actions">
          {category.limit && <button type="button" className="button danger" onClick={() => void store(null)}><Trash2 size={18} />{t('limit.remove')}</button>}
          <button type="submit" className="button primary">{t('common.save')}</button>
        </div>
      </form>
    </Modal>
  );
}
