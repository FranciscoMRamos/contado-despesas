import { describe, expect, it } from 'vitest';
import { parseVoice } from '../src/domain/voice/parse';
import type { Lang } from '../src/i18n/languages';
import { de } from '../src/i18n/locales/de';
import { en } from '../src/i18n/locales/en';
import { es } from '../src/i18n/locales/es';
import { fr } from '../src/i18n/locales/fr';
import { it as italian } from '../src/i18n/locales/it';
import { ja } from '../src/i18n/locales/ja';
import { pt } from '../src/i18n/locales/pt';
import { ru } from '../src/i18n/locales/ru';
import { zh } from '../src/i18n/locales/zh';
import { categories } from './helpers';

// 24/12/2026 é uma quinta-feira.
const run = (lang: Lang, text: string) => {
  const d = parseVoice(text, { lang, today: '2026-12-24', currency: 'EUR', categories: categories(), history: [] });
  return [d.date, d.amount, d.description, d.repeat];
};

describe('datas por voz em português', () => {
  it.each([
    ['Adiciona uma despesa de 50 euros para gasóleo no dia 5', '2026-12-05', 5000, 'Gasóleo', null],
    ['gastei 50 euros em gasóleo no dia 28', '2026-11-28', 5000, 'Gasóleo', null],
    ['no dia 5 de novembro gastei 30 euros em jantar', '2026-11-05', 3000, 'Jantar', null],
    ['jantar 30 euros a 5 de novembro de 2025', '2025-11-05', 3000, 'Jantar', null],
    ['jantar de 30 euros no dia vinte e cinco de março com amigos', '2026-03-25', 3000, 'Jantar com amigos', null],
    ['renda 600 euros dia 1 de março do ano passado', '2025-03-01', 60000, 'Renda', null],
    ['renda 600 euros no dia primeiro de dezembro', '2026-12-01', 60000, 'Renda', null],
    ['café 1 euro 05/11/2025', '2025-11-05', 100, 'Café', null],
    ['café 2 euros no dia 3/12', '2026-12-03', 200, 'Café', null],
    ['café 80 cêntimos há 3 dias', '2026-12-21', 80, 'Café', null],
    ['há duas semanas gastei 40 euros em farmácia', '2026-12-10', 4000, 'Farmácia', null],
    ['farmácia 40 euros há um mês', '2026-11-24', 4000, 'Farmácia', null],
    ['gastei 20 euros em cinema na segunda-feira', '2026-12-21', 2000, 'Cinema', null],
    ['cinema 20 euros na segunda', '2026-12-21', 2000, 'Cinema', null],
    ['cinema 20 euros quinta-feira passada', '2026-12-17', 2000, 'Cinema', null],
    ['cinema 20 euros sábado', '2026-12-19', 2000, 'Cinema', null],
    ['cinema 20 euros na terça da semana passada', '2026-12-15', 2000, 'Cinema', null],
    ['quarta prestação do carro 200 euros', '2026-12-24', 20000, 'Quarta prestação do carro', null],
    ['cinema 20 euros a semana passada', '2026-12-17', 2000, 'Cinema', null],
    ['renda de 600 euros todos os meses no dia 1', '2026-12-01', 60000, 'Renda', 'month'],
    ['Netflix 12 euros mensalmente', '2026-12-24', 1200, 'Netflix', 'month'],
    ['gasóleo 50 euros anteontem', '2026-12-22', 5000, 'Gasóleo', null],
    ['5 euros de pão', '2026-12-24', 500, 'Pão', null],
    ['gastei 5 euros em pão a 10 de maio', '2026-05-10', 500, 'Pão', null],
    ['cinquenta euros de gasóleo no dia dez', '2026-12-10', 5000, 'Gasóleo', null],
    ['renda 600 euros 1 de janeiro de dois mil e vinte e cinco', '2025-01-01', 60000, 'Renda', null],
  ])('%s', (text, ...want) => expect(run('pt', text)).toEqual(want));
});

describe('datas por voz noutros idiomas', () => {
  it.each<[Lang, string, string, number, string, string | null]>([
    ['en', 'I spent 50 euros on fuel on November 5th', '2026-11-05', 5000, 'Fuel', null],
    ['en', 'add 50 euros for fuel on the 5th of November 2025', '2025-11-05', 5000, 'Fuel', null],
    ['en', 'fuel 50 euros on the 5th', '2026-12-05', 5000, 'Fuel', null],
    ['en', 'dinner 30 euros last Monday', '2026-12-21', 3000, 'Dinner', null],
    ['en', 'dinner 30 euros three days ago', '2026-12-21', 3000, 'Dinner', null],
    ['en', 'rent 600 euros every month', '2026-12-24', 60000, 'Rent', 'month'],
    ['es', 'gasolina 50 euros el 5 de noviembre', '2026-11-05', 5000, 'Gasolina', null],
    ['es', 'gasolina 50 euros el día 5', '2026-12-05', 5000, 'Gasolina', null],
    ['es', 'cena 30 euros hace dos días', '2026-12-22', 3000, 'Cena', null],
    ['es', 'cena 30 euros el lunes pasado', '2026-12-21', 3000, 'Cena', null],
    ['es', 'alquiler 600 euros todos los meses', '2026-12-24', 60000, 'Alquiler', 'month'],
    ['it', 'benzina 50 euro il 5 novembre', '2026-11-05', 5000, 'Benzina', null],
    ['it', 'cena 30 euro lunedì scorso', '2026-12-21', 3000, 'Cena', null],
    ['it', 'cena 30 euro tre giorni fa', '2026-12-21', 3000, 'Cena', null],
    ['it', 'affitto 600 euro ogni mese', '2026-12-24', 60000, 'Affitto', 'month'],
    ['fr', 'essence 50 euros le 5 novembre', '2026-11-05', 5000, 'Essence', null],
    ['fr', 'essence 50 euros le 5', '2026-12-05', 5000, 'Essence', null],
    ['fr', 'dîner 30 euros il y a trois jours', '2026-12-21', 3000, 'Dîner', null],
    ['fr', 'dîner 30 euros lundi dernier', '2026-12-21', 3000, 'Dîner', null],
    ['fr', 'loyer 600 euros tous les mois', '2026-12-24', 60000, 'Loyer', 'month'],
    ['de', '50 Euro für Benzin am 5. November', '2026-11-05', 5000, 'Benzin', null],
    ['de', 'Benzin 50 Euro am 5.11.', '2026-11-05', 5000, 'Benzin', null],
    ['de', 'Abendessen 30 Euro vor drei Tagen', '2026-12-21', 3000, 'Abendessen', null],
    ['de', 'Abendessen 30 Euro letzten Montag', '2026-12-21', 3000, 'Abendessen', null],
    ['de', 'Miete 600 Euro jeden Monat', '2026-12-24', 60000, 'Miete', 'month'],
    ['ru', 'бензин 50 евро 5 ноября', '2026-11-05', 5000, 'Бензин', null],
    ['ru', 'ужин 30 евро 3 дня назад', '2026-12-21', 3000, 'Ужин', null],
    ['ru', 'ужин 30 евро в прошлый понедельник', '2026-12-21', 3000, 'Ужин', null],
    ['ru', 'ужин 30 евро неделю назад', '2026-12-17', 3000, 'Ужин', null],
    ['ru', 'аренда 600 евро каждый месяц', '2026-12-24', 60000, 'Аренда', 'month'],
    ['zh', '11月5日加油50欧元', '2026-11-05', 5000, '加油', null],
    ['zh', '5号加油50欧元', '2026-12-05', 5000, '加油', null],
    ['zh', '三天前晚餐30欧元', '2026-12-21', 3000, '晚餐', null],
    ['zh', '上周一晚餐30欧元', '2026-12-14', 3000, '晚餐', null],
    ['zh', '每月房租600欧元', '2026-12-24', 60000, '房租', 'month'],
    ['ja', '11月5日にガソリン代50ユーロ', '2026-11-05', 5000, 'ガソリン代', null],
    ['ja', '3日前に夕食30ユーロ', '2026-12-21', 3000, '夕食', null],
    ['ja', '先週の月曜日に夕食30ユーロ', '2026-12-14', 3000, '夕食', null],
    ['ja', '毎月家賃600ユーロ', '2026-12-24', 60000, '家賃', 'month'],
  ])('%s: %s', (lang, text, ...want) => expect(run(lang, text)).toEqual(want));
});

it('a frase de exemplo mostrada em cada idioma é entendida', () => {
  for (const [lang, dictionary] of Object.entries({ pt, en, es, it: italian, de, fr, ru, zh, ja })) {
    const [date, amount, description] = run(lang as Lang, dictionary['voice.example']);
    expect([lang, date, amount]).toEqual([lang, '2026-12-05', 5000]);
    expect(description, lang).toMatch(/^[^\d"«»“”„「」]+$/);
  }
});
