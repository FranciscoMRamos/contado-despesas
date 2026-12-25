import { isAndroid, Voice } from './native';

export type SpeechError = 'permission' | 'unsupported' | 'dictation' | 'silence' | 'network' | 'other';

export interface SpeechHandlers {
  onPartial(text: string): void;
  onFinal(text: string): void;
  onError(kind: SpeechError): void;
}
export interface SpeechSession {
  /** Termina de ouvir e entrega o que já foi reconhecido. */
  stop(): void;
  /** Interrompe sem entregar nada. */
  cancel(): void;
}

/** Ouve uma frase; chama `onFinal` ou `onError` exatamente uma vez. */
export function listen(locale: string, handlers: SpeechHandlers): SpeechSession {
  let done = false;
  const once = <A,>(fn: (arg: A) => void) => (arg: A) => {
    if (done) return;
    done = true;
    fn(arg);
  };
  const safe: SpeechHandlers = {
    onPartial: (text) => { if (!done) handlers.onPartial(text); },
    onFinal: once(handlers.onFinal),
    onError: once(handlers.onError),
  };
  const session = isAndroid ? listenAndroid(locale, safe) : listenWeb(locale, safe);
  return {
    stop: session.stop,
    cancel: () => {
      done = true;
      session.cancel();
    },
  };
}

function listenAndroid(locale: string, h: SpeechHandlers): SpeechSession {
  const handles: Promise<{ remove(): Promise<void> }>[] = [];
  const release = () => handles.splice(0).forEach((p) => void p.then((x) => x.remove()));
  handles.push(
    Voice.addListener('partial', ({ text }) => h.onPartial(text)),
    Voice.addListener('final', ({ text }) => {
      release();
      if (text.trim()) h.onFinal(text);
      else h.onError('silence');
    }),
    Voice.addListener('error', ({ kind }) => {
      release();
      h.onError(kind as SpeechError);
    }),
  );
  void Promise.all(handles)
    .then(() => Voice.start({ language: locale }))
    .catch((e: { code?: string }) => {
      release();
      h.onError(e?.code === 'permission' ? 'permission' : e?.code === 'unsupported' ? 'unsupported' : 'other');
    });
  return {
    stop: () => void Voice.stop(),
    cancel: () => {
      release();
      void Voice.cancel();
    },
  };
}

interface WebRecognition {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
}

function listenWeb(locale: string, h: SpeechHandlers): SpeechSession {
  // Aberta a partir do ecrã principal do iPhone, a app não tem reconhecimento de voz (WebKit 225298):
  // o microfone pode ficar a ouvir para sempre sem dar erro. Só o iOS define `navigator.standalone`.
  if ((navigator as { standalone?: boolean }).standalone) {
    queueMicrotask(() => h.onError('dictation'));
    return { stop() {}, cancel() {} };
  }
  const w = window as unknown as Record<string, (new () => WebRecognition) | undefined>;
  const Recognition = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Recognition) {
    queueMicrotask(() => h.onError('unsupported'));
    return { stop() {}, cancel() {} };
  }
  const r = new Recognition();
  let text = '';
  r.lang = locale;
  r.interimResults = true;
  r.continuous = false;
  r.maxAlternatives = 1;
  r.onresult = (e) => {
    text = Array.from(e.results).map((x) => x[0]?.transcript ?? '').join(' ').replace(/\s+/g, ' ').trim();
    h.onPartial(text);
  };
  r.onerror = (e) =>
    h.onError(
      e.error === 'not-allowed' || e.error === 'audio-capture' ? 'permission'
        : e.error === 'service-not-allowed' || e.error === 'language-not-supported' ? 'unsupported'
          : e.error === 'no-speech' || e.error === 'aborted' ? 'silence'
            : e.error === 'network' ? 'network' : 'other',
    );
  r.onend = () => (text ? h.onFinal(text) : h.onError('silence'));
  try {
    r.start();
  } catch {
    queueMicrotask(() => h.onError('other'));
  }
  return { stop: () => r.stop(), cancel: () => r.abort() };
}
