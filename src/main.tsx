import '@fontsource-variable/onest';
import { Component, StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ensureSeeded } from './data/db';
import { createI18n } from './i18n';
import { detectLanguage } from './i18n/languages';
import { connectAndroid } from './platform/android';
import { isAndroid } from './platform/native';
import { restoreSnapshotIfEmpty } from './platform/snapshot';
import { AppProvider } from './state';
import './styles.css';

const { t } = createI18n(detectLanguage(navigator.languages));
const Failure = () => (
  <div className="failure" role="alert">
    <p>{t('err.load')}</p>
    <button type="button" className="button primary" onClick={() => location.reload()}>{t('err.reload')}</button>
  </div>
);

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  override render() {
    return this.state.failed ? <Failure /> : this.props.children;
  }
}

const root = createRoot(document.getElementById('root')!);
connectAndroid();
if (import.meta.env.PROD && !isAndroid) void navigator.serviceWorker?.register('./sw.js').catch(console.error);
try {
  await restoreSnapshotIfEmpty();
  await ensureSeeded();
  // Pede ao navegador que não apague os dados quando precisar de espaço.
  void navigator.storage?.persist?.();
  root.render(<StrictMode><Boundary><AppProvider><App /></AppProvider></Boundary></StrictMode>);
} catch (e) {
  console.error(e);
  root.render(<Failure />);
}
