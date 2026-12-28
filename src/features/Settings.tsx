import { ChevronRight, Coins, Download, FileDown, FileSpreadsheet, FlaskConical, Gauge, Lightbulb, MonitorDown, Repeat, Shapes, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { createBackup, mergeBackup, parseBackup } from '../data/backup';
import { toCsv } from '../data/csv';
import type { Settings as SettingsData } from '../data/db';
import { unitOf } from '../domain/currencies';
import { deleteAllExpenses, removeDemo, updateSettings } from '../data/repository';
import { DATE_FORMATS, datePattern, NUMBER_FORMATS, numberSample, type DateFormat, type NumberFormat } from '../domain/formats';
import { LANGS, LANGUAGES } from '../i18n/languages';
import { exportFile } from '../platform/files';
import { useInstallPrompt } from '../platform/install';
import { isAndroid, Widget } from '../platform/native';
import { href } from '../router';
import { useApp } from '../state';
import { Modal } from '../ui/components';
import { type Reading, readForImport, SheetImport } from './SheetImport';
import { Tutorial } from './Tutorial';

export function Settings() {
  const { settings, i18n, expenses, categoryOf, deviceLang, showToast, today } = useApp();
  const { t } = i18n;
  const file = useRef<HTMLInputElement>(null);
  const sheetFile = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState<Reading | null>(null);
  const [tutorial, setTutorial] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const pattern = (f: DateFormat) => datePattern(f, t('set.dateLetters'));
  const install = useInstallPrompt();
  const hasDemo = expenses.some((e) => e.demo);

  const exporting = (work: () => Promise<void>) => () =>
    void work().catch((e) => {
      console.error(e);
      showToast({ text: t('set.exportError') });
    });

  const importBackup = async (f: File) => {
    try {
      const n = await mergeBackup(parseBackup(await f.text()));
      showToast({ text: t('set.imported', { n: i18n.number(n) }) });
    } catch (e) {
      console.error(e);
      showToast({ text: t('set.importError') });
    }
  };

  const openSheet = async (f: File) => {
    try {
      setReading(await readForImport(f, i18n.lang, settings.currency));
    } catch (e) {
      console.error(e);
      showToast({ text: t('xls.error') });
    }
  };

  const pin = async () => {
    const { supported } = await Widget.pin().catch(() => ({ supported: false }));
    if (!supported) showToast({ text: t('set.widgetManual') });
  };

  return (
    <div className="page page-narrow">
      <header className="page-head">
        <h1>{t('nav.settings')}</h1>
        <button type="button" className="icon-button tour-open" aria-label={t('tour.open')} title={t('tour.open')} onClick={() => setTutorial(true)}><Lightbulb size={24} /></button>
      </header>

      <a className="card row-link" href={href('recurring')}><Repeat size={20} /><span>{t('auto.title')}</span><ChevronRight size={18} /></a>
      <a className="card row-link" href={href('limits')}><Gauge size={20} /><span>{t('limit.title')}</span><ChevronRight size={18} /></a>
      <a className="card row-link" href={href('currencies')}><Coins size={20} /><span>{t('cur.title')}</span><small>{settings.currency}</small><ChevronRight size={18} /></a>
      <a className="card row-link" href={href('categories')}><Shapes size={20} /><span>{t('nav.categories')}</span><ChevronRight size={18} /></a>

      <section className="card settings">
        <label className="setting">
          <span>{t('set.language')}</span>
          <select className="input" value={settings.language} onChange={(e) => void updateSettings({ language: e.target.value })}>
            <option value="auto">{t('set.languageAuto', { name: LANGUAGES[deviceLang].name })}</option>
            {LANGS.map((l) => <option key={l} value={l} lang={l}>{LANGUAGES[l].name}</option>)}
          </select>
        </label>
        <label className="setting">
          <span>{t('set.theme')}</span>
          <select className="input" value={settings.theme} onChange={(e) => void updateSettings({ theme: e.target.value as SettingsData['theme'] })}>
            <option value="auto">{t('set.themeAuto')}</option>
            <option value="light">{t('set.themeLight')}</option>
            <option value="dark">{t('set.themeDark')}</option>
          </select>
        </label>
        <label className="setting">
          <span>{t('set.dateFormat')}<small>{i18n.date(today)}</small></span>
          <select className="input" value={settings.dateFormat} onChange={(e) => void updateSettings({ dateFormat: e.target.value as SettingsData['dateFormat'] })}>
            <option value="auto">{t('set.dateAuto', { format: pattern(LANGUAGES[i18n.lang].date) })}</option>
            {DATE_FORMATS.map((f) => <option key={f} value={f}>{pattern(f)}</option>)}
          </select>
        </label>
        <label className="setting">
          <span>{t('set.numberFormat')}<small>{i18n.money(Math.round(100_000.89 * unitOf(settings.currency)))}</small></span>
          <select className="input" value={settings.numberFormat} onChange={(e) => void updateSettings({ numberFormat: e.target.value as NumberFormat })}>
            {NUMBER_FORMATS.map((f) => <option key={f} value={f}>{numberSample(f)}</option>)}
          </select>
        </label>
      </section>

      <section className="card settings">
        <h2>{t('set.voice')}</h2>
        <label className="setting">
          <span>{t('set.voiceAuto')}<small>{t('set.voiceAutoHint')}</small></span>
          <input type="checkbox" className="switch" role="switch" checked={settings.voiceAutoSave} onChange={(e) => void updateSettings({ voiceAutoSave: e.target.checked })} />
        </label>
      </section>

      {isAndroid && (
        <section className="card settings">
          <h2>{t('set.widget')}</h2>
          <p className="muted">{t('set.widgetHint')}</p>
          <button type="button" className="button quiet" onClick={() => void pin()}>{t('set.widgetAdd')}</button>
        </section>
      )}

      <section className="card settings">
        <h2>{t('set.data')}</h2>
        <p className="muted">{t('set.dataHint')}</p>
        <div className="actions">
          {install && <button type="button" className="action" onClick={() => void install()}><MonitorDown size={20} />{t('set.install')}</button>}
          <button type="button" className="action" onClick={exporting(async () => exportFile(`contado-${today}.json`, JSON.stringify(await createBackup()), 'application/json'))}><Download size={20} />{t('set.export')}</button>
          <button type="button" className="action" onClick={() => file.current?.click()}><Upload size={20} />{t('set.import')}</button>
          <button
            type="button" className="action"
            onClick={exporting(() => exportFile(
              `contado-${today}.csv`,
              toCsv([t('form.date'), t('form.description'), t('form.category'), `${t('form.amount')} (${settings.currency})`, t('cur.paid'), t('cur.one'), t('form.notes')], expenses.filter((e) => !e.demo), settings.currency, (id) => categoryOf(id).label),
              'text/csv',
            ))}
          ><FileDown size={20} />{t('set.exportCsv')}</button>
          <button type="button" className="action" onClick={() => sheetFile.current?.click()}><FileSpreadsheet size={20} />{t('xls.import')}</button>
          {hasDemo && <button type="button" className="action" onClick={() => void removeDemo().then(() => showToast({ text: t('set.demoRemoved') }))}><FlaskConical size={20} />{t('set.demoRemove')}</button>}
          {expenses.length > 0 && <button type="button" className="action action-danger" onClick={() => setConfirming(true)}><Trash2 size={20} />{t('set.deleteAll')}</button>}
        </div>
        <input
          ref={file} type="file" accept=".json,application/json" hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) void importBackup(f);
          }}
        />
        <input
          // Os telemóveis Android dão tipos diferentes aos CSV; um filtro deixaria alguns por escolher.
          ref={sheetFile} type="file" accept={isAndroid ? undefined : '.xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'} hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) void openSheet(f);
          }}
        />
      </section>
      <p className="muted version">Contado · {t('set.version', { v: __APP_VERSION__ })}</p>

      {tutorial && <Tutorial onClose={() => setTutorial(false)} />}
      {reading && <SheetImport {...reading} onClose={() => setReading(null)} />}
      {confirming && (
        <Modal title={t('set.deleteAllTitle')} onClose={() => setConfirming(false)}>
          <div className="form">
            <p>{t('set.deleteAllBody', { n: i18n.expenses(expenses.length) })}</p>
            <div className="form-actions">
              <button type="button" className="button quiet" onClick={() => setConfirming(false)}>{t('common.cancel')}</button>
              <button type="button" className="button danger-solid" onClick={() => void deleteAllExpenses().then(() => { setConfirming(false); showToast({ text: t('set.deletedAll') }); })}>{t('common.delete')}</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
