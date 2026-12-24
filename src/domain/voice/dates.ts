import type { Lang } from '../../i18n/languages';
import { addDays, addMonths, isValidDay, makeDay, parts, weekday } from '../dates';
import { fold } from '../text';
import type { DayKey, Repeat } from '../types';
import { DATE_CJK, DATE_LEXICONS } from './dateLexicon';
import { hanToNumber, prepared, readNumber, tokenize, type Token } from './tokens';

export type { Repeat };

/** O que a frase diz sobre a data, antes de se saber que dia é hoje. */
export interface DateHint {
  day?: number;
  month?: number;
  year?: number;
  /** 0 = segunda-feira. */
  weekday?: number;
  daysAgo?: number;
  monthsAgo?: number;
  lastWeek?: boolean;
  lastMonth?: boolean;
  lastYear?: boolean;
  /** "segunda-feira passada": nunca é hoje. */
  strictlyPast?: boolean;
  repeat: Repeat | null;
}

/** Transforma a indicação num dia concreto. Sem ano ou mês, é a última vez que esse dia aconteceu. */
export function resolveDate(h: DateHint, today: DayKey): DayKey {
  const now = parts(today);
  if (h.day !== undefined && h.month !== undefined) {
    if (h.year !== undefined || h.lastYear) return makeDay(h.year ?? now.year - 1, h.month, h.day);
    // O ciclo só repete para 29 de fevereiro.
    for (let year = now.year; year > now.year - 9; year--) {
      const date = makeDay(year, h.month, h.day);
      if (date <= today && parts(date).day === h.day) return date;
    }
  }
  if (h.day !== undefined) {
    for (let back = h.lastMonth ? 1 : 0; back < 12; back++) {
      const date = makeDay(now.year, now.month - back, h.day);
      if (date <= today && parts(date).day === h.day) return date;
    }
  }
  if (h.weekday !== undefined) {
    if (h.lastWeek) return addDays(today, -weekday(today) - 7 + h.weekday);
    const back = (weekday(today) - h.weekday + 7) % 7;
    return addDays(today, -(back === 0 && h.strictlyPast ? 7 : back));
  }
  if (h.daysAgo !== undefined) return addDays(today, -h.daysAgo);
  if (h.monthsAgo !== undefined) return addMonths(today, -h.monthsAgo);
  if (h.lastWeek) return addDays(today, -7);
  if (h.lastMonth) return addMonths(today, -1);
  if (h.lastYear) return addMonths(today, -12);
  return today;
}

const REPEATS = ['week', 'month', 'year'] as const;
const possible = (day: number, month: number, year = 2024) => isValidDay(
  `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
);

/* ---------- Idiomas com palavras separadas por espaços ---------- */

export function findDate(transcript: string, lang: Exclude<Lang, 'zh' | 'ja'>): { hint: DateHint; tokens: Token[] } {
  const lex = DATE_LEXICONS[lang];
  const p = prepared(lang);
  const hint: DateHint = { repeat: null };

  // Datas em algarismos ("05/11/2025", "2025-11-05", "am 5.11."), antes de separar palavras.
  const numeric = (match: string, d: string, m: string, y?: string): string => {
    let [day, month] = [Number(d), Number(m)];
    if (month > 12 && day <= 12) [day, month] = [month, day];
    const year = y ? (y.length === 2 ? 2000 : 0) + Number(y) : undefined;
    if (hint.day !== undefined || !possible(day, month, year)) return match;
    Object.assign(hint, { day, month, year });
    return ' \u0000 ';
  };
  const text = transcript
    .replace(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g, (all, y: string, m: string, d: string) => numeric(all, d, m, y))
    .replace(/(?<![\d.,])(\d{1,2})[/-](\d{1,2})(?:[/-](\d{4}|\d{2}))?(?![\d.,]*\d)/g, numeric)
    .replace(/(?<![\d.,])(\d{1,2})\.(\d{1,2})\.(\d{4})\b/g, numeric)
    .replace(/(?<=\bam )(\d{1,2})\.(\d{1,2})\.(?!\d)/gi, (all, d: string, m: string) => numeric(all, d, m));
  let tokens = tokenize(text);
  const key = (i: number) => tokens[i]?.key ?? '';

  /** Retira as palavras da data e as preposições que ficariam soltas antes delas. */
  const remove = (from: number, to: number) => {
    let start = from;
    while (start > 0 && p.noise.has(key(start - 1))) start--;
    tokens = [...tokens.slice(0, start), ...tokens.slice(to)];
  };
  const marker = tokens.findIndex((t) => t.text === '\u0000');
  if (marker >= 0) {
    const before = lex.dayBefore.includes(key(marker - 1)) ? 1 : 0;
    remove(marker - before, marker + 1);
  }

  const takePhrase = (phrases: string[]): boolean => {
    for (const phrase of [...phrases].sort((a, b) => b.length - a.length)) {
      const words = fold(phrase).split(' ');
      const i = tokens.findIndex((_, k) => words.every((w, j) => key(k + j) === w));
      if (i >= 0) {
        remove(i, i + words.length);
        return true;
      }
    }
    return false;
  };

  hint.repeat = REPEATS.find((r) => takePhrase(lex.repeat[r])) ?? null;
  if (takePhrase(lex.lastYear)) hint.lastYear = true;
  if (takePhrase(lex.lastMonth)) hint.lastMonth = true;
  if (takePhrase(lex.lastWeek)) hint.lastWeek = true;
  const explicit = hint.day !== undefined;

  /** Número inteiro a começar em `i`, em algarismos ou por extenso. */
  const integer = (i: number): { value: number; to: number } | null => {
    if (lex.first.some((w) => fold(w) === key(i))) return { value: 1, to: i + 1 };
    const n = readNumber(tokens, i, p);
    return n && !n.decimals ? { value: n.cents / 100, to: n.to } : null;
  };
  const skip = (i: number, words: (k: string) => boolean) => (words(key(i)) ? i + 1 : i);
  const isNoise = (k: string) => p.noise.has(k);
  const isSuffix = (k: string) => lex.dayAfter.includes(k);
  const isDayWord = (k: string) => lex.dayBefore.some((w) => fold(w) === k);

  // "5 de novembro de 2025" e "November 5th, 2025".
  const months = lex.months.split(' ').map((m) => m.split('/').map(fold));
  for (let i = 0; !explicit && i < tokens.length && hint.day === undefined; i++) {
    const month = months.findIndex((names) => names.includes(key(i))) + 1;
    if (!month) continue;
    let from = -1;
    let end = i + 1;
    let day = 0;
    // O número pode ter várias palavras ("vinte e cinco"): começar pelo mais longo.
    for (let j = Math.max(0, i - 5); j < i && from < 0; j++) {
      const n = integer(j);
      if (n && n.value <= 31 && skip(skip(n.to, isSuffix), isNoise) === i) [from, day] = [j, n.value];
    }
    if (from < 0) {
      const n = integer(skip(i + 1, isNoise));
      const to = n ? skip(n.to, isSuffix) : 0;
      if (n && n.value <= 31 && !p.euro.has(key(n.to))) [from, day, end] = [i, n.value, to];
    }
    if (from < 0 || !possible(day, month)) continue;
    const year = integer(skip(end, isNoise));
    if (year && year.value >= 2000 && year.value < 2100 && !p.euro.has(key(year.to))) {
      hint.year = year.value;
      end = year.to;
    }
    hint.day = day;
    hint.month = month;
    if (isDayWord(key(from - 1))) from--;
    remove(from, end);
  }

  // "há 3 dias", "two weeks ago".
  for (let i = 0; hint.day === undefined && i < tokens.length; i++) {
    const n = integer(i);
    if (!n) continue;
    const unit = (['day', 'week', 'month'] as const).find((u) => lex.ago[u].some((w) => fold(w) === key(n.to)));
    const before = lex.ago.before.map((b) => fold(b).split(' ')).find((b) => b.every((w, j) => key(i - b.length + j) === w));
    const after = lex.ago.after.includes(key(n.to + 1));
    if (!unit || n.value > 1000 || (!before && !after)) continue;
    if (unit === 'month') hint.monthsAgo = n.value;
    else hint.daysAgo = n.value * (unit === 'week' ? 7 : 1);
    remove(i - (before?.length ?? 0), n.to + (after ? 2 : 1));
    break;
  }
  if (lang === 'ru' && hint.daysAgo === undefined && hint.monthsAgo === undefined && takePhrase(['неделю назад'])) hint.daysAgo = 7;

  // "dia 5", "the 5th", "le 5".
  for (let i = 0; hint.day === undefined && hint.daysAgo === undefined && i < tokens.length; i++) {
    const n = integer(i);
    if (!n || n.value < 1 || n.value > 31) continue;
    const next = key(n.to);
    const before = isDayWord(key(i - 1));
    if ((!before && !isSuffix(next)) || p.euro.has(next) || p.cent.has(next) || p.point.has(next)) continue;
    hint.day = n.value;
    remove(before ? i - 1 : i, skip(n.to, isSuffix));
  }

  // "segunda-feira passada", "last Monday".
  const weekdays = lex.weekdays.split(' ').map((d) => d.split('/').map(fold));
  const isLast = (k: string) => lex.last.some((w) => fold(w) === k);
  for (let i = 0; hint.day === undefined && hint.daysAgo === undefined && i < tokens.length; i++) {
    const day = weekdays.findIndex((names) => names.includes(key(i)));
    if (day < 0) continue;
    const before = isLast(key(i - 1));
    const after = isLast(key(i + 1));
    if (lex.ambiguous?.words.includes(key(i)) && !before && !after && !hint.lastWeek && !lex.ambiguous.after.includes(key(i - 1))) continue;
    hint.weekday = day;
    hint.strictlyPast = before || after;
    remove(before ? i - 1 : i, after ? i + 2 : i + 1);
    break;
  }

  for (const [phrase, offset] of Object.entries(lex.days).sort((a, b) => b[0].length - a[0].length)) {
    if (takePhrase([phrase])) {
      hint.daysAgo ??= -offset;
      break;
    }
  }
  return { hint, tokens };
}

/* ---------- Chinês e japonês ---------- */

export function findDateCjk(input: string, lang: 'zh' | 'ja'): { hint: DateHint; text: string } {
  const lex = DATE_CJK[lang];
  const hint: DateHint = { repeat: null };
  let text = input;
  const take = (re: RegExp): RegExpExecArray | null => {
    const m = re.exec(text);
    if (m) text = `${text.slice(0, m.index)} ${text.slice(m.index + m[0].length)}`;
    return m;
  };

  hint.repeat = REPEATS.find((r) => take(lex.repeat[r])) ?? null;
  if (take(lex.lastYear)) hint.lastYear = true;
  const full = lex.full.exec(text);
  if (full && possible(hanToNumber(full[3]!), hanToNumber(full[2]!))) {
    take(lex.full);
    if (full[1]) hint.year = Number(full[1]);
    hint.month = hanToNumber(full[2]!);
    hint.day = hanToNumber(full[3]!);
    return { hint, text };
  }
  for (const unit of ['day', 'week', 'month'] as const) {
    const m = take(lex.ago[unit]);
    if (!m) continue;
    const n = hanToNumber(m[1]!);
    if (unit === 'month') hint.monthsAgo = n;
    else hint.daysAgo = n * (unit === 'week' ? 7 : 1);
    return { hint, text };
  }
  if (lex.lastMonth.test(text)) {
    take(lex.lastMonth);
    hint.lastMonth = true;
  }
  // O dia da semana lê-se antes de tirar "上周", porque em "上周一" partilham o 周.
  const week = lex.lastWeek.test(text);
  const named = lex.weekday.exec(text);
  if (named) {
    take(lex.weekday);
    hint.weekday = lex.weekdays.indexOf(named[1]! === '天' ? '日' : named[1]!);
    if (week) {
      hint.lastWeek = true;
      if (!take(lex.lastWeek)) take(/上/);
    }
    return { hint, text };
  }
  if (week) {
    take(lex.lastWeek);
    hint.lastWeek = true;
  }
  for (const [word, offset] of Object.entries(lex.days).sort((a, b) => b[0].length - a[0].length)) {
    if (take(new RegExp(word))) {
      hint.daysAgo = -offset;
      return { hint, text };
    }
  }
  const day = lex.day.exec(text);
  if (day && hanToNumber(day[1]!) <= 31) {
    take(lex.day);
    hint.day = hanToNumber(day[1]!);
  }
  return { hint, text };
}
