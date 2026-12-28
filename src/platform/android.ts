import { App } from '@capacitor/app';
import { go, ROUTES } from '../router';
import { isAndroid } from './native';
import { LIMIT_URL } from './notify';

/** Pedido de voltar atrás. Um ecrã que o trate chama `preventDefault()`. */
export const BACK_EVENT = 'contado:voltar';

/** Liga o botão "voltar" e os toques no widget e nos atalhos do ícone. */
export function connectAndroid(): void {
  if (!isAndroid) return;

  void App.addListener('backButton', () => {
    const dialog = document.querySelector<HTMLDialogElement>('dialog[open]');
    if (dialog) dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    else if (!window.dispatchEvent(new Event(BACK_EVENT, { cancelable: true }))) return;
    else if ((location.hash || '#/') !== `#${ROUTES.dashboard}`) go('dashboard');
    else void App.minimizeApp();
  });

  const open = (url: string | undefined) => {
    if (url === 'contado://voz') go('voice', { ouvir: String(Date.now()) });
    else if (url === 'contado://adicionar') go('add');
    else if (url === 'contado://inicio') go('dashboard');
    else if (url?.startsWith(LIMIT_URL)) go('stats', { categoria: decodeURIComponent(url.slice(LIMIT_URL.length)), aviso: String(Date.now()) });
  };
  void App.addListener('appUrlOpen', ({ url }) => open(url));
  void App.getLaunchUrl().then((r) => open(r?.url));
}
