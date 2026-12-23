import type { Lang } from '../../i18n/languages';

export interface Lexicon {
  /** Palavras com o seu valor; `*100` e `*1000` multiplicam o que veio antes. */
  numbers: Record<string, number>;
  hundred: string[];
  thousand: string[];
  /** Palavras que ligam números: "vinte e cinco". */
  and: string[];
  /** Separador decimal falado: "doze vírgula cinco". */
  point: string[];
  half: string[];
  /** Números escritos numa só palavra, como em alemão e italiano. */
  compound?: boolean;
  euro: string[];
  cent: string[];
  /** Expressão → deslocamento em dias em relação a hoje. */
  days: Record<string, number>;
  category: string[];
  /** Palavras descartadas nas pontas da descrição (verbos, artigos, preposições). */
  noise: string[];
}

const seq = (words: string, start = 0, step = 1): Record<string, number> =>
  Object.fromEntries(
    words.split(' ').flatMap((w, i) => w.split('/').map((v) => [v, start + i * step] as const)),
  );
const w = (s: string) => s.split(' ');

export const LEXICONS: Record<Exclude<Lang, 'zh' | 'ja'>, Lexicon> = {
  pt: {
    numbers: {
      ...seq('zero um/uma dois/duas tres quatro cinco seis sete oito nove dez onze doze treze catorze/quatorze quinze dezasseis/dezesseis dezassete/dezessete dezoito dezanove/dezenove'),
      ...seq('vinte trinta quarenta cinquenta sessenta setenta oitenta noventa', 20, 10),
      ...seq('cem/cento duzentos/duzentas trezentos/trezentas quatrocentos/quatrocentas quinhentos/quinhentas seiscentos/seiscentas setecentos/setecentas oitocentos/oitocentas novecentos/novecentas', 100, 100),
    },
    hundred: [], thousand: ['mil'], and: ['e'], point: ['virgula', 'ponto'], half: ['meio', 'meia'],
    euro: w('euro euros € eur'), cent: w('centimo centimos centavo centavos'),
    days: { hoje: 0, ontem: -1, anteontem: -2, 'antes de ontem': -2 },
    category: ['categoria'],
    noise: w('adiciona adicionar adicione acrescenta acrescentar junta regista registar registra registrar registe anota anotar aponta apontar mete meter poe por coloca colocar cria criar insere inserir lanca gastei gasta gastamos paguei pagamos pagar pago comprei comprar custou foi foram fiz tenho quero uma um umas uns o a os as nova novo despesa despesas gasto gastos pagamento valor de do da dos das em no na nos nas para pra pro com ao aos e que me lista favor eu'),
  },
  en: {
    numbers: {
      ...seq('zero one/a/an two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'),
      ...seq('twenty thirty forty/fourty fifty sixty seventy eighty ninety', 20, 10),
    },
    hundred: ['hundred'], thousand: ['thousand', 'grand'], and: ['and'], point: ['point'], half: ['half'],
    euro: w('euro euros € eur'), cent: w('cent cents'),
    days: { today: 0, yesterday: -1, 'the day before yesterday': -2, 'day before yesterday': -2 },
    category: ['category'],
    noise: w('add record log note register enter put create insert save spent spend paid pay bought buy cost costs was were i we have want to an a the new expense expenses payment amount of for on in at with and my it that is please list worth'),
  },
  es: {
    numbers: {
      ...seq('cero un/uno/una dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno/veintiun/veintiuna veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve'),
      ...seq('treinta cuarenta cincuenta sesenta setenta ochenta noventa', 30, 10),
      ...seq('cien/ciento doscientos/doscientas trescientos/trescientas cuatrocientos/cuatrocientas quinientos/quinientas seiscientos/seiscientas setecientos/setecientas ochocientos/ochocientas novecientos/novecientas', 100, 100),
    },
    hundred: [], thousand: ['mil'], and: ['y', 'con'], point: ['coma', 'punto'], half: ['medio', 'media'],
    euro: w('euro euros € eur'), cent: w('centimo centimos centavo centavos'),
    days: { hoy: 0, ayer: -1, anteayer: -2, 'antes de ayer': -2 },
    category: ['categoria'],
    noise: w('anade anadir agrega agregar registra registrar apunta apuntar anota anotar pon poner crea crear mete guarda gaste gastado gastamos pague pagado pagar pagamos compre comprar comprado costo ha fue he quiero un una unos unas el la los las nuevo nueva gasto gastos pago importe valor de del en para por con al a y que me lista favor yo'),
  },
  it: {
    numbers: {
      ...seq('zero uno/un/una/un\' due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove'),
      ...seq('venti/vent trenta/trent quaranta/quarant cinquanta/cinquant sessanta/sessant settanta/settant ottanta/ottant novanta/novant', 20, 10),
    },
    hundred: ['cento', 'cent'], thousand: ['mille', 'mila'], and: ['e'], point: ['virgola', 'punto'], half: ['mezzo', 'mezza'],
    compound: true,
    euro: w('euro euri € eur'), cent: w('centesimo centesimi'),
    days: { oggi: 0, ieri: -1, 'l\'altro ieri': -2, 'altro ieri': -2 },
    category: ['categoria'],
    noise: w('aggiungi aggiungere registra registrare annota annotare segna segnare metti mettere crea creare inserisci inserire salva ho speso spesa spese pagato pagare comprato comprare costato e\' è un uno una il lo la i gli le nuova nuovo pagamento importo di del dello della dei delle in nel nella per con al alla a e che mi lista favore da io abbiamo'),
  },
  fr: {
    numbers: {
      ...seq('zero un/une deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize'),
      ...seq('vingt/vingts trente quarante cinquante soixante septante huitante/octante nonante', 20, 10),
    },
    hundred: ['cent', 'cents'], thousand: ['mille'], and: ['et'], point: ['virgule', 'point'], half: ['demi', 'demie'],
    euro: w('euro euros € eur'), cent: w('centime centimes'),
    days: { 'aujourd\'hui': 0, hier: -1, 'avant-hier': -2, 'avant hier': -2 },
    category: ['categorie'],
    noise: w('ajoute ajouter ajoutez enregistre enregistrer note noter mets mettre cree creer inscris saisis j\'ai jai ai depense depenses depenser paye payer achete acheter coute ca a un une le la les l\' nouvelle nouveau paiement montant de du des d\' en au aux pour dans sur chez avec et que moi me liste s\'il te vous plait plaît je nous avons'),
  },
  de: {
    numbers: {
      ...seq('null eins/ein/eine/einen/einer zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn'),
      ...seq('zwanzig dreißig/dreissig vierzig fünfzig sechzig siebzig achtzig neunzig', 20, 10),
    },
    hundred: ['hundert'], thousand: ['tausend'], and: ['und'], point: ['komma', 'punkt'], half: ['halb', 'halbe', 'halben'],
    compound: true,
    euro: w('euro euros € eur'), cent: w('cent cents'),
    days: { heute: 0, gestern: -1, vorgestern: -2 },
    category: ['kategorie'],
    noise: w('füge fuege hinzufügen hinzu erfasse erfassen notiere notieren trage eintragen ein eine einen einer erstelle speichere speichern ich habe hab wir haben ausgegeben bezahlt gezahlt zahlen gekauft kaufen kostet gekostet hat neue neuen neuer ausgabe ausgaben zahlung betrag von vom für in im am an auf bei beim mit und der die das den dem zu zum zur bitte liste möchte mir'),
  },
  ru: {
    numbers: {
      ...seq('ноль один/одна/одно/одну два/две три четыре пять шесть семь восемь девять десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать'),
      ...seq('двадцать тридцать сорок пятьдесят шестьдесят семьдесят восемьдесят девяносто', 20, 10),
      ...seq('сто двести триста четыреста пятьсот шестьсот семьсот восемьсот девятьсот', 100, 100),
    },
    hundred: [], thousand: ['тысяча', 'тысячи', 'тысяч', 'тысячу'], and: ['и'], point: ['запятая', 'точка', 'целых'], half: ['половиной'],
    euro: w('евро € eur'), cent: w('цент цента центов'),
    days: { сегодня: 0, вчера: -1, позавчера: -2 },
    category: ['категория', 'категории', 'категорию'],
    noise: w('добавь добавить добавьте запиши записать внеси внести создай сохрани потратил потратила потратили заплатил заплатила оплатил оплатила купил купила стоило я мы хочу новый новую новая расход расходы трату трата платеж покупку сумма сумму на за в во с со и по из для мне список пожалуйста один одну'),
  },
};

/** Chinês e japonês não separam palavras com espaços e são lidos por padrões. */
export const CJK = {
  zh: {
    euro: '欧元|歐元|欧|歐|€|块钱|块|元', cent: '分|欧分',
    days: { 今天: 0, 昨天: -1, 前天: -2 } as Record<string, number>,
    category: '(?:分类|类别|類別)(?:是|为|到)?',
    noise: ['请帮我', '帮我', '请', '添加', '新增', '增加', '记录', '记一下', '记下', '记', '加一笔', '加一个', '加上', '创建', '一笔', '一个', '一项', '支出', '开支', '开销', '花费', '花了', '花', '付了', '支付', '买了', '用于', '用来', '用在', '到列表', '我', '的', '在', '给', '了', '为', '是'],
  },
  ja: {
    euro: 'ユーロ|€', cent: 'セント',
    days: { 今日: 0, 昨日: -1, 一昨日: -2, おととい: -2 } as Record<string, number>,
    category: '(?:カテゴリー?|分類)(?:は|を|に|で)?',
    noise: ['追加してください', '追加して', '追加', '記録してください', '記録して', '記録', '登録してください', '登録して', '登録', '入れて', '支出', '出費', '新しい', '使いました', '使った', '払いました', '払った', '支払った', '買いました', '買った', 'かかった', 'として', 'ください', 'お願いします', 'リストに', 'を', 'の', 'に', 'で', 'は', 'が', 'と', '、'],
  },
};
