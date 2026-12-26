import { useState } from 'react';
import { importSheet, planImport, type ImportPlan } from '../data/repository';
import { readSheet, type Sheet } from '../data/sheet';
import { FIRST_DAY } from '../domain/dates';
import type { Lang } from '../i18n/languages';
import { useApp } from '../state';
import { Modal } from '../ui/components';

export interface Reading { sheet: Sheet; plan: ImportPlan }

export async function readForImport(file: File, lang: Lang, currency: string): Promise<Reading> {
  // Só os Estados Unidos escrevem o mês primeiro.
  const sheet = await readSheet(await file.arrayBuffer(), lang, { currency, monthFirst: navigator.language === 'en-US' });
  return { sheet, plan: await planImport(sheet) };
}

const MAX_ROWS = 12;

/** Mostra o que o ficheiro traz antes de gravar. */
export function SheetImport({ sheet, plan, onClose }: Reading & { onClose: () => void }) {
  const { i18n, showToast } = useApp();
  const { t } = i18n;
  const [busy, setBusy] = useState(false);
  const count = plan.expenses.length;
  const names = plan.categories.map((c) => c.name ?? t(`cat.${c.key ?? 'other'}`));
  const rows = sheet.skipped.slice(0, MAX_ROWS).join(', ') + (sheet.skipped.length > MAX_ROWS ? '…' : '');

  const confirm = async () => {
    setBusy(true);
    try {
      const n = await importSheet(sheet);
      showToast({ text: t('set.imported', { n: i18n.number(n) }) });
      onClose();
    } catch (e) {
      console.error(e);
      showToast({ text: t('err.save') });
      setBusy(false);
    }
  };

  return (
    <Modal title={t('xls.title')} onClose={onClose}>
      <div className="form">
        <p><strong>{count ? t('xls.new', { n: i18n.number(count) }) : t('xls.none')}</strong></p>
        {plan.repeated > 0 && <p>{t('xls.repeated', { n: i18n.number(plan.repeated) })}</p>}
        {names.length > 0 && <p>{t('xls.categories', { names: names.join(', ') })}</p>}
        {rows && <p className="muted">{t('xls.skipped', { date: i18n.date(FIRST_DAY), rows })}</p>}
        <div className="form-actions">
          <button type="button" className="button quiet" onClick={onClose}>{t(count ? 'common.cancel' : 'common.close')}</button>
          {count > 0 && <button type="button" className="button primary" disabled={busy} onClick={() => void confirm()}>{t('xls.confirm')}</button>}
        </div>
      </div>
    </Modal>
  );
}
