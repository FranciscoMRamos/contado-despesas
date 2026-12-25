import { describe, expect, it } from 'vitest';
import { parseVoice } from '../src/domain/voice/parse';
import { suggestCategory } from '../src/domain/voice/suggest';
import type { Lang } from '../src/i18n/languages';
import { categories, expense } from './helpers';

const run = (lang: Lang, text: string, cats = categories()) => {
  const d = parseVoice(text, { lang, today: '2026-12-23', currency: 'EUR', categories: cats, history: [] });
  return [d.amount, d.description, d.categoryId?.replace('cat-', '') ?? null, d.date.slice(8)];
};

describe('português', () => {
  it.each([
    ['Adiciona uma despesa de 50 euros para gasóleo', 5000, 'Gasóleo', 'transport', '23'],
    ['adiciona uma despesa de cinquenta euros para gasóleo', 5000, 'Gasóleo', 'transport', '23'],
    ['Gastei 12,50 € no supermercado ontem', 1250, 'Supermercado', 'groceries', '22'],
    ['Paguei a renda de 600 euros', 60000, 'Renda', 'home', '23'],
    ['jantar com amigos trinta e dois euros e cinquenta cêntimos', 3250, 'Jantar com amigos', 'restaurants', '23'],
    ['doze euros e meio em pão', 1250, 'Pão', 'groceries', '23'],
    ['café 80 cêntimos', 80, 'Café', 'restaurants', '23'],
    ['mil duzentos e trinta e quatro euros para o seguro do carro', 123400, 'Seguro do carro', 'bills', '23'],
    ['1.250,50 euros de mobiliário', 125050, 'Mobiliário', 'home', '23'],
    ['Adiciona 20 euros de prendas na categoria Lazer', 2000, 'Prendas', 'leisure', '23'],
    ['Adiciona 20 euros na categoria contas e serviços', 2000, 'Contas e serviços', 'bills', '23'],
    ['compra de 2 livros por 30 euros anteontem', 3000, 'Compra de 2 livros', 'shopping', '21'],
    ['12€30 de fruta', 1230, 'Fruta', 'groceries', '23'],
    ['Netflix 15.99', 1599, 'Netflix', 'subscriptions', '23'],
    ['paguei um euro de estacionamento', 100, 'Estacionamento', 'transport', '23'],
    ['Gasolina doze vírgula cinco euros', 1250, 'Gasolina', 'transport', '23'],
    ['despesa de eletricidade', null, 'Eletricidade', 'bills', '23'],
  ])('%s', (text, ...want) => expect(run('pt', text)).toEqual(want));
});

describe('outros idiomas', () => {
  it.each<[Lang, string, number, string, string | null, string]>([
    ['en', 'Add an expense of 50 euros for fuel', 5000, 'Fuel', 'transport', '23'],
    ['en', 'I spent twenty-five euros on dinner yesterday', 2500, 'Dinner', 'restaurants', '22'],
    ['en', 'one hundred and twenty euros for shoes', 12000, 'Shoes', 'shopping', '23'],
    ['es', 'Añade un gasto de 50 euros para gasolina', 5000, 'Gasolina', 'transport', '23'],
    ['es', 'gasté treinta y cinco euros en el supermercado ayer', 3500, 'Supermercado', 'groceries', '22'],
    ['it', 'Aggiungi una spesa di 50 euro per benzina', 5000, 'Benzina', 'transport', '23'],
    ['it', 'ho speso centocinquanta euro per scarpe', 15000, 'Scarpe', 'shopping', '23'],
    ['it', 'ventuno euro per la cena', 2100, 'Cena', 'restaurants', '23'],
    ['fr', 'Ajoute une dépense de 50 euros pour essence', 5000, 'Essence', 'transport', '23'],
    ['fr', 'quatre-vingt-dix-sept euros de courses', 9700, 'Courses', null, '23'],
    ['fr', 'deux cent quatre-vingts euros pour le loyer', 28000, 'Loyer', 'home', '23'],
    ['de', 'Füge eine Ausgabe von 50 Euro für Benzin hinzu', 5000, 'Benzin', 'transport', '23'],
    ['de', 'fünfundzwanzig Euro für Abendessen gestern', 2500, 'Abendessen', 'restaurants', '22'],
    ['de', 'zweihundertfünfzig Euro für Möbel', 25000, 'Möbel', 'home', '23'],
    ['ru', 'Добавь расход 50 евро на бензин', 5000, 'Бензин', 'transport', '23'],
    ['ru', 'потратил двадцать пять евро на ужин вчера', 2500, 'Ужин', 'restaurants', '22'],
    ['zh', '添加一笔50欧元的汽油支出', 5000, '汽油', 'transport', '23'],
    ['zh', '昨天花了二十五欧元吃晚餐', 2500, '吃晚餐', 'restaurants', '22'],
    ['zh', '加油五十欧元', 5000, '加油', 'transport', '23'],
    ['ja', 'ガソリン代50ユーロを追加して', 5000, 'ガソリン代', 'transport', '23'],
    ['ja', '昨日夕食に25ユーロ使った', 2500, '夕食', 'restaurants', '22'],
    ['ja', '50ユーロの家賃を追加', 5000, '家賃', 'home', '23'],
  ])('%s: %s', (lang, text, ...want) => expect(run(lang, text)).toEqual(want));
});

it('aprende com o que o utilizador já escolheu', () => {
  const history = [expense('2026-01-01', 1, { description: 'Gasóleo', categoryId: 'cat-leisure' })];
  expect(suggestCategory('gasoleo', 'pt', categories(), history)).toBe('cat-leisure');
});
