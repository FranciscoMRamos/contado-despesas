import { Check, ChevronDown, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { CURRENCIES } from '../domain/currencies';
import { fold } from '../domain/text';
import { useApp } from '../state';
import { Modal } from '../ui/components';

const POPULAR = ['EUR', 'USD', 'GBP', 'BRL', 'CHF'];

/** Botão com a moeda atual que abre a lista completa, com pesquisa por nome, código ou símbolo. */
export function CurrencyPicker({ value, onChange, label, compact }: {
  value: string; onChange: (code: string) => void; label: string;
  /** Só o símbolo, para caber ao lado do valor. */
  compact?: boolean;
}) {
  const { i18n } = useApp();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button" className={compact ? 'currency-button currency-compact' : 'input currency-button'} aria-haspopup="dialog"
        aria-label={`${label}: ${i18n.currencyName(value)}`} onClick={() => setOpen(true)}
      >
        <span>{compact ? i18n.currencySymbol(value) : `${i18n.currencyName(value)} (${value})`}</span>
        <ChevronDown size={18} aria-hidden />
      </button>
      {open && createPortal(
        <CurrencyList value={value} title={label} onClose={() => setOpen(false)} onPick={(code) => { setOpen(false); onChange(code); }} />,
        document.body,
      )}
    </>
  );
}

function CurrencyList({ value, title, onPick, onClose }: { value: string; title: string; onPick: (code: string) => void; onClose: () => void }) {
  const { i18n, expenses, settings } = useApp();
  const { t } = i18n;
  const [query, setQuery] = useState('');
  const all = useMemo(
    () => CURRENCIES
      .map((code) => ({ code, name: i18n.currencyName(code), symbol: i18n.currencySymbol(code) }))
      .sort((a, b) => a.name.localeCompare(b.name, i18n.locale)),
    [i18n],
  );
  // Primeiro a principal, depois as que já foram usadas (das mais recentes) e as mais comuns.
  const common = useMemo(
    () => [...new Set([settings.currency, value, ...expenses.map((e) => e.currency), ...POPULAR])].slice(0, 6).map((code) => all.find((c) => c.code === code)!),
    [all, expenses, settings.currency, value],
  );
  const needle = fold(query);
  const found = needle ? all.filter((c) => fold(c.name).includes(needle) || c.code.toLowerCase().startsWith(needle) || fold(c.symbol) === needle) : null;

  const list = (rows: typeof all) => (
    <ul className="currency-list">
      {rows.map((c) => (
        <li key={c.code}>
          <button type="button" aria-current={c.code === value || undefined} onClick={() => onPick(c.code)}>
            <b aria-hidden>{c.symbol}</b><span>{c.name}</span><small>{c.code}</small>{c.code === value && <Check size={18} aria-hidden />}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <Modal title={title} onClose={onClose}>
      <div className="currency-picker">
        <div className="search">
          <Search size={19} aria-hidden />
          <input
            type="search" className="input" value={query} placeholder={t('cur.search')} aria-label={t('cur.search')} autoComplete="off" enterKeyHint="done"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (found?.[0]) onPick(found[0].code); } }}
          />
        </div>
        {found ? (found.length ? list(found) : <p className="muted">{t('cur.none')}</p>) : (
          <>
            <h3>{t('cur.common')}</h3>{list(common)}
            <h3>{t('cur.all')}</h3>{list(all)}
          </>
        )}
      </div>
    </Modal>
  );
}
