import type { DateFormat } from '../domain/formats';

/** `date` é o formato das datas de quem não escolher outro. */
export const LANGUAGES = {
  pt: { name: 'Português', locale: 'pt-PT', date: 'd/m/y' },
  en: { name: 'English', locale: 'en-GB', date: 'd/m/y' },
  es: { name: 'Español', locale: 'es-ES', date: 'd/m/y' },
  it: { name: 'Italiano', locale: 'it-IT', date: 'd/m/y' },
  de: { name: 'Deutsch', locale: 'de-DE', date: 'd.m.y' },
  fr: { name: 'Français', locale: 'fr-FR', date: 'd/m/y' },
  ru: { name: 'Русский', locale: 'ru-RU', date: 'd.m.y' },
  zh: { name: '中文', locale: 'zh-CN', date: 'y/m/d' },
  ja: { name: '日本語', locale: 'ja-JP', date: 'y/m/d' },
} as const satisfies Record<string, { name: string; locale: string; date: DateFormat }>;

export type Lang = keyof typeof LANGUAGES;
export const LANGS = Object.keys(LANGUAGES) as Lang[];

const base = (tag: string) => tag.toLowerCase().split('-')[0]!;

/** Primeiro idioma do dispositivo que a app conhece; inglês se não conhecer nenhum. */
export function detectLanguage(tags: readonly string[]): Lang {
  for (const tag of tags) {
    const lang = LANGS.find((l) => l === base(tag));
    if (lang) return lang;
  }
  return 'en';
}

/** Mantém a variante regional do dispositivo no reconhecimento de voz (pt-BR, en-US…). */
export function speechLocale(lang: Lang, tags: readonly string[]): string {
  return tags.find((t) => base(t) === lang && t.includes('-')) ?? LANGUAGES[lang].locale;
}
