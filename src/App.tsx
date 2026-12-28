import { ChartNoAxesColumn, Coins, Gauge, House, List, Mic, Plus, Repeat, Settings as Gear, Shapes, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { updateSettings } from './data/repository';
import type { ValuedExpense } from './domain/types';
import { Categories } from './features/Categories';
import { Currencies } from './features/Currencies';
import { Dashboard } from './features/Dashboard';
import { ExpenseForm } from './features/ExpenseForm';
import { History } from './features/History';
import { Limits } from './features/Limits';
import { RecurringExpenses } from './features/RecurringExpenses';
import { Settings } from './features/Settings';
import { Stats } from './features/Stats';
import { Tutorial } from './features/Tutorial';
import { Voice } from './features/Voice';
import type { Key } from './i18n';
import { go, href, useLocation, type Route } from './router';
import { useApp } from './state';
import { Modal, ToastHost } from './ui/components';

const NAV: { route: Route; label: Key; icon: LucideIcon; desktopOnly?: boolean }[] = [
  { route: 'dashboard', label: 'nav.dashboard', icon: House },
  { route: 'stats', label: 'nav.stats', icon: ChartNoAxesColumn },
  { route: 'add', label: 'nav.add', icon: Plus },
  { route: 'history', label: 'nav.history', icon: List },
  { route: 'recurring', label: 'nav.recurring', icon: Repeat, desktopOnly: true },
  { route: 'limits', label: 'nav.limits', icon: Gauge, desktopOnly: true },
  { route: 'currencies', label: 'cur.title', icon: Coins, desktopOnly: true },
  { route: 'categories', label: 'nav.categories', icon: Shapes, desktopOnly: true },
  { route: 'settings', label: 'nav.settings', icon: Gear },
];

export function App() {
  const { i18n, settings } = useApp();
  const { t } = i18n;
  const { route, params } = useLocation();
  const [editing, setEditing] = useState<ValuedExpense | null>(null);
  const [tutorialClosed, setTutorialClosed] = useState(false);

  useEffect(() => {
    setEditing(null);
    scrollTo(0, 0);
  }, [route]);

  return (
    <div className="shell">
      <nav className="nav" aria-label="Contado">
        <a className="brand" href={href('dashboard')}><img src="./icon.svg" alt="" width={34} height={34} />Contado</a>
        {NAV.map(({ route: r, label, icon: Icon, desktopOnly }) => (
          <a
            key={r} href={href(r)} className={`nav-item nav-${r}${desktopOnly ? ' desktop-only' : ''}${r === 'settings' && ['categories', 'recurring', 'limits', 'currencies'].includes(route) ? ' nav-parent' : ''}`}
            aria-current={route === r ? 'page' : undefined}
          >
            <Icon size={22} /><span>{t(label)}</span>
          </a>
        ))}
        <a className="button voice nav-voice" href={href('voice', { ouvir: '1' })}><Mic size={20} />{t('nav.voice')}</a>
      </nav>

      <main>
        {route === 'dashboard' && <Dashboard onOpen={setEditing} />}
        {route === 'add' && (
          <div className="page page-narrow">
            <header className="page-head">
              <h1>{t('form.new')}</h1>
              <a className="button voice" href={href('voice', { ouvir: '1' })}><Mic size={18} />{t('nav.voice')}</a>
            </header>
            <section className="card"><ExpenseForm onDone={() => go('dashboard')} autoFocus allowAnother /></section>
          </div>
        )}
        {route === 'voice' && <Voice key={params.get('ouvir') ?? ''} autoStart={params.has('ouvir')} />}
        {route === 'stats' && <Stats key={params.toString()} category={params.get('categoria')} />}
        {route === 'history' && <History onOpen={setEditing} />}
        {route === 'recurring' && <RecurringExpenses />}
        {route === 'limits' && <Limits />}
        {route === 'currencies' && <Currencies />}
        {route === 'categories' && <Categories />}
        {route === 'settings' && <Settings />}
      </main>

      {editing && (
        <Modal title={t('form.edit')} onClose={() => setEditing(null)}>
          <ExpenseForm expense={editing} onDone={() => setEditing(null)} />
        </Modal>
      )}
      {/* Só no ecrã inicial, para não tapar a voz ou o formulário a quem abre a app pelo widget. */}
      {route === 'dashboard' && !settings.tutorialSeen && !tutorialClosed && (
        <Tutorial onClose={() => { setTutorialClosed(true); updateSettings({ tutorialSeen: true }).catch(console.error); }} />
      )}
      <ToastHost />
    </div>
  );
}
