import { Repeat as RepeatIcon, Trash2, TriangleAlert } from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { deleteExpense, deleteRecurring, findTwin, newId, nextDate, restoreExpense, saveExpense, saveRecurring, undoNewExpense } from '../data/repository';
import { syncRates } from '../data/rates';
import { digitsOf } from '../domain/currencies';
import { addDays, FIRST_DAY, isValidDay } from '../domain/dates';
import { centsToInput, parseMoney } from '../domain/money';
import { nextOccurrence } from '../domain/recurring';
import type { Expense, Recurring, Repeat } from '../domain/types';
import type { VoiceDraft } from '../domain/voice/parse';
import { suggestCategory } from '../domain/voice/suggest';
import { href } from '../router';
import { useApp } from '../state';
import { CategoryBadge, DateField } from '../ui/components';
import { CurrencyPicker } from './CurrencyPicker';

const REPEATS: Repeat[] = ['week', 'month', 'year'];

interface Props {
  /** Despesa a editar. */
  expense?: Expense;
  /** Regra de despesa automática a editar. */
  rule?: Recurring;
  /** Valores reconhecidos por voz, ainda por confirmar. */
  draft?: VoiceDraft;
  onDone: () => void;
  autoFocus?: boolean;
  allowAnother?: boolean;
}

export function ExpenseForm({ expense, rule, draft, onDone, autoFocus, allowAnother }: Props) {
  const { categories, expenses, recurring, converter, settings, i18n, today, showToast } = useApp();
  const { t } = i18n;
  const source = expense ?? rule;
  const amount0 = source?.amount ?? draft?.amount;
  // O id nasce com o formulário: repetir o envio atualiza a mesma despesa.
  const [id, setId] = useState(() => source?.id ?? newId());
  const [currency, setCurrency] = useState(source?.currency ?? draft?.currency ?? settings.currency);
  const digits = digitsOf(currency);
  const [amount, setAmount] = useState(amount0 ? centsToInput(amount0, i18n.decimal, digits) : '');
  const [description, setDescription] = useState(source?.description ?? draft?.description ?? '');
  const [picked, setPicked] = useState<string | null>(source?.categoryId ?? draft?.categoryId ?? null);
  const [date, setDate] = useState(expense?.date ?? (rule ? nextDate(rule) : draft?.date ?? today));
  const [repeat, setRepeat] = useState<Repeat | null>(rule?.every ?? draft?.repeat ?? null);
  const [notes, setNotes] = useState(source?.notes ?? '');
  const [tried, setTried] = useState(false);
  const [twinSeen, setTwinSeen] = useState(false);
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);
  const amountRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLInputElement>(null);
  const uid = useId();

  // Enquanto o utilizador não escolher, a categoria acompanha a descrição.
  const categoryId = picked ?? suggestCategory(description, i18n.lang, categories, expenses);
  const cents = parseMoney(amount, digits);
  const errors = {
    amount: !cents ? t('form.errAmount', { example: `12${i18n.decimal}50` }) : null,
    description: !description.trim() ? t('form.errDescription') : null,
    category: !categories.some((c) => c.id === categoryId) ? t('form.errCategory') : null,
    date: !isValidDay(date) ? t('form.errDate') : date < FIRST_DAY ? t('form.errOld', { date: i18n.date(FIRST_DAY) }) : null,
  };
  const twin = cents && !source ? findTwin(expenses, { id, amount: cents, currency, description, date }) : undefined;

  // Noutra moeda, mostra logo quanto dá na principal, com a taxa do dia escolhido.
  const foreign = currency !== settings.currency;
  const rateDay = isValidDay(date) && date >= FIRST_DAY ? date : today;
  const converted = foreign && cents ? converter.at(cents, currency, settings.currency, rateDay) : null;
  useEffect(() => {
    if (foreign) void syncRates(today, [{ date: rateDay, currency }]);
  }, [foreign, currency, rateDay, today]);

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
      const content = { id, amount: cents!, currency, description, categoryId: categoryId!, notes };
      if (rule) {
        // Mudar a data ou a frequência recomeça a contagem nessa data; senão mantém-se o dia de origem.
        const moved = date !== nextDate(rule) || repeat !== rule.every;
        await saveRecurring({ ...rule, ...content, every: repeat!, ...(moved && { start: date, doneUntil: addDays(date, -1) }) });
        showToast({ text: t('form.saved'), undo: () => saveRecurring(rule) });
        return onDone();
      }
      await saveExpense({ ...content, date }, repeat ? { every: repeat, today } : undefined);
      showToast({
        text: t('form.saved'),
        undo: expense
          ? async () => { await restoreExpense(expense); if (repeat) await deleteRecurring(`r-${id}`); }
          : () => undoNewExpense(id),
      });
      if (another) {
        setId(newId());
        setAmount(''); setDescription(''); setPicked(null); setNotes(''); setRepeat(null);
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
    if (rule) {
      await deleteRecurring(rule.id);
      showToast({ text: t('auto.stopped'), undo: () => saveRecurring(rule) });
      return onDone();
    }
    await deleteExpense(expense!.id);
    showToast({ text: t('form.deleted'), undo: () => restoreExpense(expense!) });
    onDone();
  };

  const isAutomatic = !!expense?.recurringId && recurring.some((r) => r.id === expense.recurringId);
  const upcoming = repeat && !rule && isValidDay(date) ? nextOccurrence({ start: date, every: repeat }, date > today ? date : today) : null;

  const error = (key: keyof typeof errors) =>
    tried && errors[key] && <p className="error" id={`${uid}-${key}`}>{errors[key]}</p>;

  return (
    <form className="form" noValidate onSubmit={(e: FormEvent) => { e.preventDefault(); void submit(false); }}>
      <div className="amount-field">
        <label className="field-label" htmlFor={`${uid}-value`}>{t('form.amount')}</label>
        <span className="amount-box">
          <input
            id={`${uid}-value`} ref={amountRef} inputMode="decimal" autoComplete="off" placeholder={digits ? `0${i18n.decimal}${'0'.repeat(digits)}` : '0'} value={amount} autoFocus={autoFocus} maxLength={16}
            aria-invalid={tried && !!errors.amount} aria-describedby={`${uid}-amount`}
            onChange={(e) => { setAmount(e.target.value); setTwinSeen(false); }}
          />
          <CurrencyPicker compact value={currency} label={t('cur.one')} onChange={(code) => { setCurrency(code); setTwinSeen(false); }} />
        </span>
        {converted && (
          <small className="converted" aria-live="polite">
            {t(converted.exact ? 'cur.equals' : 'cur.about', { amount: i18n.money(converted.value), date: i18n.date(converted.day) })}
          </small>
        )}
      </div>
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

      <DateField label={rule ? t('auto.nextDate') : t('form.date')} min={rule ? today : undefined} value={date} onChange={(d) => { setDate(d); setTwinSeen(false); }} invalid={tried && !!errors.date} />
      {error('date')}

      {isAutomatic ? (
        <p className="notice"><RepeatIcon size={18} aria-hidden /><span>{t('auto.isAuto')} <a className="link" href={href('recurring')}>{t('auto.manage')}</a></span></p>
      ) : (
        <label className="field">
          <span className="field-label">{t('auto.repeat')}</span>
          <select className="input" value={repeat ?? ''} onChange={(e) => setRepeat((e.target.value || null) as Repeat | null)}>
            {!rule && <option value="">{t('auto.never')}</option>}
            {REPEATS.map((r) => <option key={r} value={r}>{t(`auto.${r}`)}</option>)}
          </select>
          {upcoming && <small>{t('auto.nextHint', { date: i18n.date(upcoming) })}</small>}
        </label>
      )}

      <label className="field">
        <span className="field-label">{t('form.notes')}</span>
        <textarea className="input" rows={2} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>

      {twin && twinSeen && <p className="notice"><TriangleAlert size={18} aria-hidden />{t('form.twin')}</p>}
      {failed && <p className="error" role="alert">{t('err.save')}</p>}

      <div className="form-actions">
        {source && <button type="button" className="button danger" onClick={() => void remove()}><Trash2 size={18} />{rule ? t('auto.stop') : t('common.delete')}</button>}
        {allowAnother && <button type="button" className="button quiet" onClick={() => void submit(true)}>{t('form.addAnother')}</button>}
        <button type="submit" className="button primary">{twin && twinSeen ? t('form.saveAnyway') : t('common.save')}</button>
      </div>
    </form>
  );
}
