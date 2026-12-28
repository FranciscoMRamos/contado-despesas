import { Mic } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { unitOf } from '../domain/currencies';
import type { DefaultCategoryKey } from '../domain/types';
import { useApp } from '../state';
import { CategoryBadge, Modal } from '../ui/components';

const STEPS = ['add', 'voice', 'stats', 'history', 'limits', 'settings'] as const;
const BARS = [38, 62, 45, 88, 56, 100, 70];

/** Dicas de utilização, com exemplos feitos dos mesmos elementos da app. Fechar a janela é o mesmo que saltar. */
export function Tutorial({ onClose }: { onClose: () => void }) {
  const { i18n, categoryOf, settings, today } = useApp();
  const { t } = i18n;
  const [index, setIndex] = useState(0);
  const step = STEPS[index]!;
  const last = index === STEPS.length - 1;
  const next = () => (last ? onClose() : setIndex(index + 1));
  const back = () => setIndex(Math.max(0, index - 1));
  const money = (units: number) => i18n.money(Math.round(units * unitOf(settings.currency)));

  const row = (key: DefaultCategoryKey, units: number) => {
    const category = categoryOf(`cat-${key}`);
    return (
      <div className="expense">
        <CategoryBadge category={category} />
        <span className="expense-main"><strong>{category.label}</strong><small>{i18n.date(today)}</small></span>
        <span className="expense-amount">{money(units)}</span>
      </div>
    );
  };
  const art: Record<(typeof STEPS)[number], ReactNode> = {
    add: <div className="tour-card">{row('transport', 50)}</div>,
    voice: <><span className="mic"><Mic size={34} /></span><strong>{t('voice.example')}</strong></>,
    stats: <div className="tour-bars">{BARS.map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</div>,
    history: <div className="tour-card">{row('home', 650)}{row('restaurants', 24.5)}</div>,
    limits: (
      <div className="tour-card limit-row level-1">
        <CategoryBadge small category={categoryOf('cat-restaurants')} />
        <span className="limit-name">{categoryOf('cat-restaurants').label}</span>
        <span className="limit-values">{i18n.percent(0.85)}</span>
        <span className="meter"><i style={{ width: '85%' }} /></span>
      </div>
    ),
    settings: <><span className="chip">{i18n.date(today)}</span><span className="chip">{money(100_000.89)}</span></>,
  };

  return (
    <Modal title={t('tour.title')} onClose={onClose} keepOnOutsideTap>
      <div
        className="tour"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' && !last) next();
          if (e.key === 'ArrowLeft') back();
        }}
      >
        <div className="tour-step">
          <div className={`tour-art tour-${step}`} aria-hidden>{art[step]}</div>
          <div className="tour-text" aria-live="polite">
            <h3>{t(`tour.${step}`)}</h3>
            <p>{t(`tour.${step}Body`, { add: t('nav.add'), voice: t('nav.voice'), stats: t('nav.stats'), history: t('nav.history'), settings: t('nav.settings'), repeat: t('auto.repeat') })}</p>
          </div>
          {/* Como nas stories: tocar no lado esquerdo recua e no resto avança. */}
          <div className="tour-taps">
            {index > 0 && <button type="button" className="tour-back" aria-label={t('tour.back')} onClick={back} />}
            <button type="button" tabIndex={-1} aria-hidden onClick={next} />
          </div>
        </div>
        <div className="tour-dots" role="img" aria-label={`${index + 1}/${STEPS.length}`}>
          {STEPS.map((s) => <i key={s} className={s === step ? 'is-current' : ''} />)}
        </div>
        <div className="tour-actions">
          {!last && <button type="button" className="button quiet" onClick={onClose}>{t('tour.skip')}</button>}
          <button type="button" className="button primary" data-autofocus onClick={next}>{t(last ? 'tour.done' : 'tour.next')}</button>
        </div>
      </div>
    </Modal>
  );
}
