import type { LimitChange } from '../data/repository';
import type { I18n } from '../i18n';
import { isAndroid, Notify } from './native';

export const LIMIT_URL = 'contado://limite/';

export const limitTitle = ({ level }: Pick<LimitChange, 'level'>, name: string, { t }: I18n): string =>
  t(level === 3 ? 'limit.alertOver' : level === 2 ? 'limit.alertAt' : 'limit.alertNear', { name });

let asking: Promise<void> | undefined;
/** Pede ao Android para mostrar notificações; pedidos simultâneos partilham a mesma pergunta. */
export function askToNotify(): Promise<void> {
  if (!isAndroid) return Promise.resolve();
  asking ??= Notify.prepare()
    .catch((e) => console.error('notificações', e))
    .finally(() => { asking = undefined; });
  return asking;
}

/** Notificação no telemóvel. Sem autorização não faz nada: o aviso dentro da app aparece sempre. */
export function notifyLimit(change: LimitChange, name: string, i18n: I18n): void {
  if (!isAndroid) return;
  void askToNotify()
    .then(() => Notify.show({
      tag: change.categoryId,
      title: limitTitle(change, name, i18n),
      body: i18n.t('limit.alertBody', { spent: i18n.money(change.spent), limit: i18n.money(change.limit) }),
      channel: i18n.t('limit.channel'),
      url: LIMIT_URL + encodeURIComponent(change.categoryId),
    }))
    .catch((e) => console.error('notificação', e));
}

export function dismissLimit(categoryId: string): void {
  if (isAndroid) void Notify.dismiss({ tag: categoryId }).catch((e) => console.error('notificação', e));
}
