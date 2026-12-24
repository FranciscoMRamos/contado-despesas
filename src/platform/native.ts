import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

export const isAndroid = Capacitor.getPlatform() === 'android';

/** Reconhecimento de voz do Android (android/…/VoicePlugin.java). */
export interface VoicePlugin {
  available(): Promise<{ available: boolean }>;
  start(options: { language: string }): Promise<void>;
  stop(): Promise<void>;
  cancel(): Promise<void>;
  addListener(event: 'partial' | 'final', fn: (data: { text: string }) => void): Promise<PluginListenerHandle>;
  addListener(event: 'error', fn: (data: { kind: string }) => void): Promise<PluginListenerHandle>;
}
export const Voice = registerPlugin<VoicePlugin>('Voice');

/** Widget do ecrã principal (android/…/WidgetPlugin.java). */
export interface WidgetPlugin {
  update(data: { month: string; total: string; empty: string; label: string; emptyLabel: string }): Promise<void>;
  pin(): Promise<{ supported: boolean }>;
}
export const Widget = registerPlugin<WidgetPlugin>('Widget');

/** Notificações do Android (android/…/NotifyPlugin.java). */
export interface NotifyPlugin {
  /** Pede autorização, se o Android ainda não a tiver pedido. */
  prepare(): Promise<void>;
  /** Uma notificação com o mesmo `tag` substitui a anterior. */
  show(data: { tag: string; title: string; body: string; channel: string; url: string }): Promise<void>;
  dismiss(data: { tag: string }): Promise<void>;
}
export const Notify = registerPlugin<NotifyPlugin>('Notify');

/** Cor por trás das barras do sistema (android/…/ThemePlugin.java). */
export const Theme = registerPlugin<{ setBackground(options: { color: string }): Promise<void> }>('Theme');
