import { Mic, Square } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { deleteExpense, findTwin, newId, saveExpense } from '../data/repository';
import { FIRST_DAY } from '../domain/dates';
import { parseVoice, type VoiceDraft } from '../domain/voice/parse';
import { speechLocale } from '../i18n/languages';
import type { Key } from '../i18n';
import { listen, type SpeechError, type SpeechSession } from '../platform/speech';
import { go } from '../router';
import { useApp } from '../state';
import { ExpenseForm } from './ExpenseForm';

const ERRORS: Record<SpeechError, Key> = {
  permission: 'voice.errPermission', unsupported: 'voice.errUnsupported', dictation: 'voice.errDictation', silence: 'voice.errSilence',
  network: 'voice.errNetwork', other: 'voice.errOther',
};

export function Voice({ autoStart }: { autoStart: boolean }) {
  const app = useApp();
  const { i18n, settings, showToast } = app;
  const { t } = i18n;
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [typed, setTyped] = useState('');
  const [error, setError] = useState<SpeechError | null>(null);
  const [draft, setDraft] = useState<{ n: number; value: VoiceDraft } | null>(null);
  const session = useRef<SpeechSession | null>(null);
  // Os resultados chegam mais tarde: ler sempre os dados mais recentes.
  const latest = useRef(app);
  latest.current = app;

  const interpret = useCallback(async (text: string) => {
    const { categories, expenses, today, settings: { currency: main }, i18n: now } = latest.current;
    const value = parseVoice(text, { lang: now.lang, today, currency: main, categories, history: expenses });
    setHeard(text);
    const { amount, currency, description } = value;
    // Uma despesa que se repete, ou com data fora do permitido, passa sempre pela confirmação.
    if (settings.voiceAutoSave && amount && description && !value.repeat && value.date >= FIRST_DAY) {
      const id = newId();
      const categoryId = value.categoryId ?? categories.find((c) => c.key === 'other')?.id;
      if (categoryId && !findTwin(expenses, { id, amount, currency, description, date: value.date })) {
        try {
          await saveExpense({ id, amount, currency, description, categoryId, date: value.date, notes: '' });
          showToast({ text: `${description} · ${now.money(amount, currency)} · ${now.date(value.date)}`, undo: () => deleteExpense(id) });
          go('dashboard');
          return;
        } catch (e) {
          console.error(e);
        }
      }
    }
    setDraft((d) => ({ n: (d?.n ?? 0) + 1, value }));
  }, [settings.voiceAutoSave, showToast]);

  const start = useCallback(() => {
    session.current?.cancel();
    setDraft(null);
    setError(null);
    setHeard('');
    setListening(true);
    session.current = listen(speechLocale(i18n.lang, navigator.languages), {
      onPartial: setHeard,
      onFinal: (text) => { setListening(false); void interpret(text); },
      onError: (kind) => { setListening(false); setError(kind); },
    });
  }, [i18n.lang, interpret]);

  const startRef = useRef(start);
  startRef.current = start;
  useEffect(() => {
    // O pequeno atraso evita ligar o microfone duas vezes na montagem dupla do modo estrito.
    const timer = autoStart ? setTimeout(() => startRef.current(), 50) : undefined;
    return () => {
      clearTimeout(timer);
      session.current?.cancel();
    };
  }, [autoStart]);

  return (
    <div className="page page-narrow">
      <h1>{draft ? t('voice.check') : t('voice.title')}</h1>
      <section className={`card voice-panel${draft ? ' voice-panel-small' : ''}`}>
        <button
          type="button" className={`mic${listening ? ' mic-on' : ''}`} onClick={() => (listening ? session.current?.stop() : start())}
          aria-label={listening ? t('voice.stop') : draft ? t('voice.again') : t('voice.tap')}
        >
          {listening ? <Square size={draft ? 20 : 34} fill="currentColor" /> : <Mic size={draft ? 24 : 44} />}
        </button>
        <div className="voice-text" aria-live="polite">
          {heard ? (
            <><small>{listening ? t('voice.listening') : t('voice.heard')}</small><p className="heard">{heard}</p></>
          ) : (
            <><p className="voice-state">{listening ? t('voice.listening') : t('voice.tap')}</p><small>{t('voice.example')}</small></>
          )}
        </div>
        {error && <p className="error" role="alert">{t(ERRORS[error])}</p>}
      </section>

      {draft ? (
        <section className="card">
          {!draft.value.amount && <p className="notice">{t('voice.noAmount')}</p>}
          <ExpenseForm key={draft.n} draft={draft.value} onDone={() => go('dashboard')} autoFocus={!draft.value.amount} />
        </section>
      ) : (
        <form className="card voice-type" onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (!typed.trim()) return;
          session.current?.cancel();
          setListening(false);
          setError(null);
          void interpret(typed.trim());
        }}>
          <label className="field">
            <span className="field-label">{t('voice.type')}</span>
            <input className="input" value={typed} maxLength={300} onChange={(e) => setTyped(e.target.value)} />
          </label>
          <button type="submit" className="button quiet">{t('voice.interpret')}</button>
        </form>
      )}
    </div>
  );
}
