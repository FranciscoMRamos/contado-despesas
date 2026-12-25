import { ArrowDownUp, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { retryFailedRates, syncRates } from '../data/rates';
import { loadLatestRates, setMainCurrency } from '../data/repository';
import { digitsOf, unitOf } from '../domain/currencies';
import { parseMoney } from '../domain/money';
import { useApp } from '../state';
import { CurrencyPicker } from './CurrencyPicker';

export function Currencies() {
  const { settings, converter, i18n, today, showToast } = useApp();
  const { t } = i18n;
  const main = settings.currency;
  const [from, setFrom] = useState(main === 'USD' ? 'EUR' : 'USD');
  const [to, setTo] = useState(main);
  const [amount, setAmount] = useState('100');
  const [busy, setBusy] = useState(false);
  const cents = parseMoney(amount, digitsOf(from));
  // Uma moeda fraca (1 IDR) daria 0,00: a taxa calcula-se sobre um milhão de unidades.
  const rate = converter.now(1_000_000 * unitOf(from), from, to) / unitOf(to) / 1_000_000;

  const change = async (code: string) => {
    try {
      await setMainCurrency(code);
      if (to === main) setTo(code);
      if (from === code) setFrom(main);
      showToast({ text: t('cur.changed', { name: i18n.currencyName(code) }) });
    } catch (e) {
      console.error(e);
      showToast({ text: t('err.save') });
    }
  };

  const update = async () => {
    setBusy(true);
    retryFailedRates();
    await syncRates(today);
    setBusy(false);
    if ((await loadLatestRates())?.day !== today) showToast({ text: t('cur.updateError') });
  };

  return (
    <div className="page page-narrow">
      <h1>{t('cur.title')}</h1>
      <section className="card settings">
        <div className="field">
          <span className="field-label">{t('cur.main')}</span>
          <CurrencyPicker value={main} label={t('cur.main')} onChange={(code) => void change(code)} />
        </div>
        <p className="muted">{t('cur.mainHint')}</p>
      </section>

      <section className="card settings">
        <h2>{t('cur.converter')}</h2>
        <label className="field">
          <span className="field-label">{t('form.amount')}</span>
          <input className="input" inputMode="decimal" autoComplete="off" maxLength={16} value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
        <div className="converter">
          <CurrencyPicker value={from} label={t('cur.from')} onChange={setFrom} />
          <button type="button" className="icon-button" aria-label={t('cur.swap')} onClick={() => { setFrom(to); setTo(from); }}><ArrowDownUp size={20} /></button>
          <CurrencyPicker value={to} label={t('cur.to')} onChange={setTo} />
        </div>
        <p className="converter-result" aria-live="polite">
          <strong>{cents === null ? '–' : i18n.money(converter.now(cents, from, to), to)}</strong>
          <small>1 {from} = {i18n.rate(rate)} {to}</small>
        </p>
      </section>

      <section className="card settings">
        <h2>{t('cur.rates')}</h2>
        <p>{t('cur.ratesDay', { date: i18n.date(converter.latestDay) })}</p>
        <p className="muted">{t('cur.ratesHint')}</p>
        {converter.latestDay !== today && (
          <button type="button" className="button quiet" disabled={busy} onClick={() => void update()}><RefreshCw size={18} />{t('cur.update')}</button>
        )}
      </section>
    </div>
  );
}
