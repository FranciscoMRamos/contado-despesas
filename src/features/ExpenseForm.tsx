import { Trash2, TriangleAlert } from 'lucide-react';
import { useId, useRef, useState, type FormEvent } from 'react';
import { deleteExpense, findTwin, newId, restoreExpense, saveExpense } from '../data/repository';
import { isValidDay } from '../domain/dates';
import { centsToInput, parseMoney } from '../domain/money';
import type { Expense } from '../domain/types';
import type { VoiceDraft } from '../domain/voice/parse';
import { suggestCategory } from '../domain/voice/suggest';
import { useApp } from '../state';
import { CategoryBadge, DateField } from '../ui/components';

interface Props {
  /** Despesa a editar. */
  expense?: Expense;
  /** Valores reconhecidos por voz, ainda por confirmar. */
  draft?: VoiceDraft;
  onDone: () => void;
  autoFocus?: boolean;
  allowAnother?: boolean;
}

export function ExpenseForm({ expense, draft, onDone, autoFocus, allowAnother }: Props) {
  const { categories, expenses, i18n, today, showToast } = useApp();
  const { t } = i18n;
  const amount0 = expense?.amount ?? draft?.amount;
  // O id nasce com o formulário: repetir o envio atualiza a mesma despesa.
  const [id, setId] = useState(() => expense?.id ?? newId());
  const [amount, setAmount] = useState(amount0 ? centsToInput(amount0, i18n.decimal) : '');
  const [description, setDescription] = useState(expense?.description ?? draft?.description ?? '');
  const [picked, setPicked] = useState<string | null>(expense?.categoryId ?? draft?.categoryId ?? null);
  const [date, setDate] = useState(expense?.date ?? draft?.date ?? today);
  const [notes, setNotes] = useState(expense?.notes ?? '');
  const [tried, setTried] = useState(false);
  const [twinSeen, setTwinSeen] = useState(false);
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);
  const amountRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLInputElement>(null);
  const uid = useId();

  // Enquanto o utilizador não escolher, a categoria acompanha a descrição.
  const categoryId = picked ?? suggestCategory(description, i18n.lang, categories, expenses);
  const cents = parseMoney(amount);
  const errors = {
    amount: !cents ? t('form.errAmount') : null,
    description: !description.trim() ? t('form.errDescription') : null,
    category: !categories.some((c) => c.id === categoryId) ? t('form.errCategory') : null,
    date: !isValidDay(date) ? t('form.errDate') : null,
  };
  const twin = cents && !expense ? findTwin(expenses, { id, amount: cents, description, date }) : undefined;

  const submit = async (another: boolean) => {
    setTried(true);
    setFailed(false);
    if (errors.amount) return amountRef.current?.focus();
    if (errors.description) return descriptionRef.current?.focus();
    if (errors.category || errors.date) return;
    if (twin && !twinSeen) return setTwinSeen(true);
    if (busy.current) return;
    busy.current = true;
    try {
      await saveExpense({ id, amount: cents!, description, categoryId: categoryId!, date, notes });
      showToast({ text: t('form.saved'), undo: expense ? () => restoreExpense(expense) : () => deleteExpense(id) });
      if (another) {
        setId(newId());
        setAmount(''); setDescription(''); setPicked(null); setNotes('');
        setTried(false); setTwinSeen(false);
        amountRef.current?.focus();
      } else onDone();
    } catch (e) {
      console.error(e);
      setFailed(true);
    } finally {
      busy.current = false;
    }
  };

  const remove = async () => {
    await deleteExpense(expense!.id);
    showToast({ text: t('form.deleted'), undo: () => restoreExpense(expense!) });
    onDone();
  };

  const error = (key: keyof typeof errors) =>
    tried && errors[key] && <p className="error" id={`${uid}-${key}`}>{errors[key]}</p>;

  return (
    <form className="form" noValidate onSubmit={(e: FormEvent) => { e.preventDefault(); void submit(false); }}>
      <label className="amount-field">
        <span className="field-label">{t('form.amount')}</span>
        <span className="amount-box">
          <input
            ref={amountRef} inputMode="decimal" autoComplete="off" placeholder={`0${i18n.decimal}00`} value={amount} autoFocus={autoFocus} maxLength={16}
            aria-invalid={tried && !!errors.amount} aria-describedby={`${uid}-amount`}
            onChange={(e) => { setAmount(e.target.value); setTwinSeen(false); }}
          />
          <b aria-hidden>€</b>
        </span>
      </label>
      {error('amount')}

      <label className="field">
        <span className="field-label">{t('form.description')}</span>
        <input
          ref={descriptionRef} className="input" value={description} maxLength={120} placeholder={t('form.descriptionHint')} autoComplete="off" enterKeyHint="done"
          aria-invalid={tried && !!errors.description} aria-describedby={`${uid}-description`}
          onChange={(e) => { setDescription(e.target.value); setTwinSeen(false); }}
        />
      </label>
      {error('description')}

      <fieldset className="field">
        <legend className="field-label">{t('form.category')}</legend>
        <div className="category-grid">
          {categories.map((c) => (
            <label key={c.id} className="category-option">
              <input type="radio" name={`${uid}-cat`} checked={categoryId === c.id} onChange={() => setPicked(c.id)} />
              <CategoryBadge category={c} />
              <span>{c.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {error('category')}

      <DateField label={t('form.date')} value={date} onChange={(d) => { setDate(d); setTwinSeen(false); }} invalid={tried && !!errors.date} />
      {error('date')}

      <label className="field">
        <span className="field-label">{t('form.notes')}</span>
        <textarea className="input" rows={2} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>

      {twin && twinSeen && <p className="notice"><TriangleAlert size={18} aria-hidden />{t('form.twin')}</p>}
      {failed && <p className="error" role="alert">{t('err.save')}</p>}

      <div className="form-actions">
        {expense && <button type="button" className="button danger" onClick={() => void remove()}><Trash2 size={18} />{t('common.delete')}</button>}
        {allowAnother && <button type="button" className="button quiet" onClick={() => void submit(true)}>{t('form.addAnother')}</button>}
        <button type="submit" className="button primary">{twin && twinSeen ? t('form.saveAnyway') : t('common.save')}</button>
      </div>
    </form>
  );
}
