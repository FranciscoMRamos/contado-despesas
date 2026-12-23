import type { Lang } from '../../i18n/languages';
import { fold } from '../text';
import type { Category, Expense } from '../types';
import { COMMON_KEYWORDS, KEYWORDS } from './keywords';

export interface NamedCategory extends Category {
  label: string;
}

/**
 * Sugere a categoria de uma descrição: primeiro o que o utilizador já escolheu
 * para o mesmo nome, depois o nome das categorias e por fim palavras-chave.
 */
export function suggestCategory(
  description: string,
  lang: Lang,
  categories: readonly NamedCategory[],
  history: readonly Expense[],
): string | null {
  const text = fold(description);
  if (!text) return null;

  let latest: Expense | undefined;
  for (const e of history) {
    if (fold(e.description) === text && (!latest || e.updatedAt > latest.updatedAt)) latest = e;
  }
  if (latest && categories.some((c) => c.id === latest.categoryId)) return latest.categoryId;

  const byName = categories.find((c) => fold(c.label) === text);
  if (byName) return byName.id;

  const cjk = lang === 'zh' || lang === 'ja';
  const words = ` ${text}`;
  for (const source of [KEYWORDS[lang], COMMON_KEYWORDS]) {
    for (const [key, list] of Object.entries(source)) {
      const category = categories.find((c) => c.key === key);
      if (!category) continue;
      const hit = list.split(' ').some((raw) => {
        const k = fold(raw.replaceAll('_', ' '));
        if (cjk && source !== COMMON_KEYWORDS) return text.includes(k);
        // As palavras curtas têm de coincidir por inteiro ("bar" não é "barco").
        return k.length <= 4 ? `${words} `.includes(` ${k} `) : words.includes(` ${k}`);
      });
      if (hit) return category.id;
    }
  }
  return null;
}
