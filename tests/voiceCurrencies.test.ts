import { expect, it } from 'vitest';
import { parseVoice } from '../src/domain/voice/parse';
import type { Lang } from '../src/i18n/languages';
import { categories } from './helpers';

const run = (lang: Lang, text: string, currency = 'EUR') => {
  const d = parseVoice(text, { lang, today: '2026-12-25', currency, categories: categories(), history: [] });
  return [d.amount, d.currency, d.description];
};

it.each<[Lang, string, number, string, string]>([
  ['pt', '50 dólares de gasóleo', 5000, 'USD', 'Gasóleo'],
  ['pt', 'jantar 30 dólares canadianos', 3000, 'CAD', 'Jantar'],
  ['pt', 'táxi 20 dólares americanos', 2000, 'USD', 'Táxi'],
  ['pt', 'gastei vinte e cinco reais no almoço ontem', 2500, 'BRL', 'Almoço'],
  ['pt', 'R$ 50 de padaria', 5000, 'BRL', 'Padaria'],
  ['pt', 'livro 12 libras e 50', 1250, 'GBP', 'Livro'],
  ['pt', 'hotel 15.000 ienes', 15000, 'JPY', 'Hotel'],
  ['pt', 'mercado 3500 kwanzas', 350000, 'AOA', 'Mercado'],
  ['pt', 'hotel 200 USD', 20000, 'USD', 'Hotel'],
  ['pt', 'táxi de 10 km por 12 euros', 1200, 'EUR', 'Táxi de 10 km'],
  ['pt', '10 km de táxi 12', 1200, 'EUR', '10 km de táxi'],
  ['pt', 'leite 2 l por 3 euros', 300, 'EUR', 'Leite 2 l'],
  ['pt', 'paguei um dólar de café', 100, 'USD', 'Café'],
  ['en', '$50 for fuel', 5000, 'USD', 'Fuel'],
  ['en', '£12.50 for lunch', 1250, 'GBP', 'Lunch'],
  ['en', '50 American dollars for shoes', 5000, 'USD', 'Shoes'],
  ['en', 'dinner 40 Swiss francs', 4000, 'CHF', 'Dinner'],
  ['en', 'a real dinner for 20 euros', 2000, 'EUR', 'Real dinner'],
  ['es', 'cena 300 pesos mexicanos', 30000, 'MXN', 'Cena'],
  ['es', '50 dólares americanos para gasolina', 5000, 'USD', 'Gasolina'],
  ['fr', '50 livres sterling pour essence', 5000, 'GBP', 'Essence'],
  ['fr', '2 livres pour 30 euros', 3000, 'EUR', '2 livres'],
  ['it', 'cena 50 dollari', 5000, 'USD', 'Cena'],
  ['de', '50 Schweizer Franken für Benzin', 5000, 'CHF', 'Benzin'],
  ['de', '20 US-Dollar für Taxi', 2000, 'USD', 'Taxi'],
  ['ru', '50 долларов на бензин', 5000, 'USD', 'Бензин'],
  ['ru', 'обед 300 рублей', 30000, 'RUB', 'Обед'],
  ['zh', '加油五十美元', 5000, 'USD', '加油'],
  ['zh', '午饭30人民币', 3000, 'CNY', '午饭'],
  ['ja', '夕食に3000円使った', 3000, 'JPY', '夕食'],
  ['ja', '夕食に50ドル使った', 5000, 'USD', '夕食'],
])('%s: %s', (lang, text, ...want) => expect(run(lang, text)).toEqual(want));

it('uma palavra que serve para várias moedas fica na principal, se for uma delas', () => {
  expect(run('en', '$50 for fuel', 'CAD')).toEqual([5000, 'CAD', 'Fuel']);
  expect(run('es', 'cena 300 pesos', 'ARS')).toEqual([30000, 'ARS', 'Cena']);
  expect(run('fr', 'essence 50 livres', 'GBP')).toEqual([5000, 'GBP', 'Essence']);
  expect(run('zh', '午饭30块', 'CNY')).toEqual([3000, 'CNY', '午饭']);
});

it('sem moeda na frase vale a principal, com as casas decimais dela', () => {
  expect(run('pt', 'almoço 1500', 'JPY')).toEqual([1500, 'JPY', 'Almoço']);
  expect(run('pt', 'almoço 1,5', 'KWD')).toEqual([1500, 'KWD', 'Almoço']);
  expect(run('pt', 'almoço 80 cêntimos', 'USD')).toEqual([80, 'USD', 'Almoço']);
});
