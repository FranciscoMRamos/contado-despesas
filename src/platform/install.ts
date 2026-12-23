import { useSyncExternalStore } from 'react';

interface InstallEvent extends Event { prompt(): Promise<unknown> }

// O navegador dispara este evento cedo, antes de o ecrã das definições existir.
let event: InstallEvent | null = null;
const listeners = new Set<() => void>();
const set = (e: InstallEvent | null) => {
  event = e;
  listeners.forEach((fn) => fn());
};
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  set(e as InstallEvent);
});
addEventListener('appinstalled', () => set(null));

/** Função que instala a app no computador ou telemóvel, ou null se o navegador não o permitir agora. */
export function useInstallPrompt(): (() => Promise<void>) | null {
  const current = useSyncExternalStore((fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, () => event);
  return current && (async () => {
    await current.prompt();
    set(null);
  });
}
