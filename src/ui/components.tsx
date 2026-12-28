import { CalendarDays, Check, Repeat, TriangleAlert, X } from 'lucide-react';
import { useEffect, useId, useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { FIRST_DAY } from '../domain/dates';
import type { ColorId, DayKey, ValuedExpense } from '../domain/types';
import type { NamedCategory } from '../domain/voice/suggest';
import { limitTitle } from '../platform/notify';
import { href } from '../router';
import { useApp } from '../state';
import { iconFor } from './icons';

export const colorVar = (id: ColorId) => `var(--c-${id})`;
const tint = (id: ColorId) => ({ '--tint': colorVar(id) }) as CSSProperties;

export function CategoryBadge({ category, small }: { category: Pick<NamedCategory, 'icon' | 'color'>; small?: boolean }) {
  const Icon = iconFor(category.icon);
  return (
    <span className={small ? 'badge badge-small' : 'badge'} style={tint(category.color)} aria-hidden>
      <Icon size={small ? 15 : 20} strokeWidth={2.1} />
    </span>
  );
}

/** Janela modal nativa: prende o foco, fecha com Esc ou, sem `keepOnOutsideTap`, ao tocar fora. */
export function Modal({ title, onClose, keepOnOutsideTap, children }: { title: string; onClose: () => void; keepOnOutsideTap?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { i18n } = useApp();
  const id = useId();
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    // O autoFocus do React corre antes de a janela abrir, por isso não chega.
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={id}
      onCancel={(e) => {
        // O "cancel" de um seletor de ficheiros lá dentro também sobe até aqui.
        if (e.target !== ref.current) return;
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => !keepOnOutsideTap && e.target === ref.current && onClose()}
    >
      <div className="modal-body">
        <header className="modal-head">
          <h2 id={id}>{title}</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label={i18n.t('common.close')}><X size={20} /></button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

/**
 * O seletor de datas nativo com o texto no formato escolhido nas definições, porque os navegadores mostram a data no formato do sistema.
 */
export function DateField({ value, onChange, label, placeholder, min, max, invalid }: {
  value: DayKey | ''; onChange: (value: DayKey | '') => void; label: string;
  placeholder?: string; min?: string; max?: string; invalid?: boolean;
}) {
  const { i18n } = useApp();
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <span className={`input date-field${invalid ? ' invalid' : ''}`}>
        <span className={value ? '' : 'muted'}>{value ? i18n.date(value) : placeholder}</span>
        <CalendarDays size={18} aria-hidden />
        <input
          type="date" value={value} min={min ?? FIRST_DAY} max={max ?? '9999-12-31'} aria-invalid={invalid || undefined}
          onChange={(e) => onChange(e.target.value)}
          onClick={(e) => {
            try { e.currentTarget.showPicker(); } catch { /* o navegador abre-o sozinho */ }
          }}
        />
      </span>
    </label>
  );
}

/** Filtro de categorias com seleção múltipla; nada escolhido significa todas. */
export function CategoryFilter({ selected, onChange }: { selected: ReadonlySet<string>; onChange: (next: Set<string>) => void }) {
  const { categories, i18n } = useApp();
  return (
    <div className="chips" role="group" aria-label={i18n.t('stats.filter')}>
      <button type="button" className="chip" aria-pressed={selected.size === 0} onClick={() => onChange(new Set())}>{i18n.t('common.all')}</button>
      {categories.map((c) => (
        <button
          key={c.id} type="button" className="chip" aria-pressed={selected.has(c.id)}
          onClick={() => {
            const next = new Set(selected);
            if (!next.delete(c.id)) next.add(c.id);
            onChange(next);
          }}
        >
          <i className="dot" style={tint(c.color)} />{c.label}
        </button>
      ))}
    </div>
  );
}

const HOLD_MS = 450;

/** Chama `onHold` ao manter o dedo; o toque que se segue não conta e deslizar a lista cancela. */
function useHold(onHold: (() => void) | undefined) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const start = useRef({ x: 0, y: 0 });
  const held = useRef(false);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  return {
    handlers: {
      onPointerDown: (e: PointerEvent) => {
        held.current = false;
        if (!onHold || e.pointerType === 'mouse') return;
        start.current = { x: e.clientX, y: e.clientY };
        stop();
        timer.current = setTimeout(() => { held.current = true; onHold(); }, HOLD_MS);
      },
      onPointerMove: (e: PointerEvent) => { if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 10) stop(); },
      onPointerUp: stop,
      onPointerCancel: stop,
    },
    /** Verdadeiro uma vez, para o clique que o fim do toque provoca. */
    wasHeld: () => {
      const was = held.current;
      held.current = false;
      return was;
    },
  };
}

/** `selected` só existe enquanto se escolhem várias despesas; nesse modo, `onOpen` marca ou desmarca. */
export function ExpenseRow({ expense, onOpen, showDate, selected, onHold }: {
  expense: ValuedExpense; onOpen: (e: ValuedExpense) => void; showDate?: boolean; selected?: boolean; onHold?: (e: ValuedExpense) => void;
}) {
  const hold = useHold(onHold && (() => onHold(expense)));
  const { categoryOf, i18n, today } = useApp();
  const category = categoryOf(expense.categoryId);
  return (
    <li>
      <button type="button" className={selected ? 'expense is-selected' : 'expense'} aria-pressed={selected} {...hold.handlers} onClick={() => { if (!hold.wasHeld()) onOpen(expense); }}>
        {selected === undefined ? <CategoryBadge category={category} /> : <span className="select-mark" aria-hidden>{selected && <Check size={18} strokeWidth={3} />}</span>}
        <span className="expense-main">
          <strong>{expense.description}</strong>
          <small>
            {expense.recurringId && <Repeat size={12} className="auto-mark" role="img" aria-label={i18n.t('auto.title')} />}
            {category.label}
            {showDate && <> · {expense.date === today ? i18n.t('common.today') : i18n.date(expense.date)}</>}
            {expense.notes && <> · {expense.notes}</>}
          </small>
        </span>
        <span className="expense-amount">
          {expense.rate && !expense.rate.exact && '≈ '}{i18n.money(expense.value)}
          {expense.rate && <small>{i18n.money(expense.amount, expense.currency)}</small>}
        </span>
      </button>
    </li>
  );
}

/** Aviso de limite, no topo do ecrã para nunca tapar os botões de um formulário. */
function LimitAlert() {
  const { limitAlerts, clearLimitAlerts, categoryOf, i18n } = useApp();
  const { t } = i18n;
  const first = limitAlerts[0];
  useEffect(() => {
    if (!limitAlerts.length) return;
    const timer = setTimeout(clearLimitAlerts, 12_000);
    return () => clearTimeout(timer);
  }, [limitAlerts, clearLimitAlerts]);
  if (!first) return null;
  const many = limitAlerts.length > 1;
  return (
    <div className={`limit-alert level-${Math.max(...limitAlerts.map((a) => a.level))}`}>
      <TriangleAlert size={20} aria-hidden />
      <span>
        <strong>{many ? t('limit.alertMany', { n: i18n.number(limitAlerts.length) }) : limitTitle(first, categoryOf(first.categoryId).label, i18n)}</strong>
        {!many && <small>{t('limit.alertBody', { spent: i18n.money(first.spent), limit: i18n.money(first.limit) })}</small>}
      </span>
      <a className="link" href={many ? href('limits') : href('stats', { categoria: first.categoryId })} onClick={clearLimitAlerts}>{t('limit.see')}</a>
      <button type="button" className="icon-button" onClick={clearLimitAlerts} aria-label={t('common.close')}><X size={18} /></button>
    </div>
  );
}

export function ToastHost() {
  const { toast, showToast, i18n } = useApp();
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => showToast(null), toast.undo ? 7000 : 3500);
    return () => clearTimeout(timer);
  }, [toast, showToast]);
  return (
    <>
      <div className="limit-area" role="status"><LimitAlert /></div>
      <div className="toast-area" role="status">
        {toast && (
          <div className="toast">
            <span>{toast.text}</span>
            {toast.undo && (
              <button type="button" onClick={() => { void toast.undo!(); showToast(null); }}>{i18n.t('common.undo')}</button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
