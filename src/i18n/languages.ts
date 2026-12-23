export const LANGUAGES = {
  pt: { name: 'Português', locale: 'pt-PT' },
  en: { name: 'English', locale: 'en-GB' },
  es: { name: 'Español', locale: 'es-ES' },
  it: { name: 'Italiano', locale: 'it-IT' },
  de: { name: 'Deutsch', locale: 'de-DE' },
  fr: { name: 'Français', locale: 'fr-FR' },
  ru: { name: 'Русский', locale: 'ru-RU' },
  zh: { name: '中文', locale: 'zh-CN' },
  ja: { name: '日本語', locale: 'ja-JP' },
} as const;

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
