import type { Lang } from '../../i18n/languages';
import type { DefaultCategoryKey } from '../types';

type Keywords = Partial<Record<DefaultCategoryKey, string>>;

/** Marcas e termos iguais em qualquer idioma. */
export const COMMON_KEYWORDS: Keywords = {
  groceries: 'continente pingo_doce lidl aldi auchan mercadona intermarche carrefour minipreco',
  restaurants: 'pizza sushi burger mcdonald kebab uber_eats glovo starbucks',
  transport: 'uber bolt taxi gpl diesel metro via_verde galp repsol cepsa',
  subscriptions: 'netflix spotify hbo disney icloud youtube amazon_prime chatgpt claude patreon',
  travel: 'airbnb booking ryanair easyjet hotel hostel',
  shopping: 'zara ikea amazon fnac worten primark decathlon',
  leisure: 'steam playstation xbox',
  bills: 'edp vodafone meo internet',
  investments: 'etf bitcoin crypto degiro trading',
};

/** Cada palavra é um início de palavra; "_" representa um espaço. */
export const KEYWORDS: Record<Lang, Keywords> = {
  pt: {
    shopping: 'roupa sapat camisol calcas presente telemovel computador livro loja',
    groceries: 'supermercado mercado mercearia padaria talho fruta pao leite peixaria',
    restaurants: 'restaurante jantar almoco cafe pequeno_almoco lanche bar cerveja gelado pastelaria',
    home: 'renda mobili sofa condominio obras limpeza decoracao aluguer_casa jardim',
    bills: 'eletricidade agua luz gas telefone conta imposto seguro iuc irs',
    transport: 'gasoleo gasolina combustivel comboio autocarro portage estacionamento oficina pneu passe bilhete_de_comboio carro',
    health: 'farmacia medic consulta dentista hospital ginasio oculos analises',
    leisure: 'cinema concerto jogo teatro museu festa futebol',
    travel: 'viagem voo aviao ferias alojamento',
    investments: 'investimento acoes fundo ppr poupanca certificados',
    subscriptions: 'subscricao assinatura mensalidade',
  },
  en: {
    shopping: 'clothes shoes shirt gift phone laptop book', groceries: 'grocer supermarket bakery butcher fruit bread milk',
    restaurants: 'restaurant dinner lunch breakfast coffee snack bar beer brunch', home: 'rent furniture sofa cleaning garden repair',
    bills: 'electricity water gas_bill phone_bill bill tax insurance', transport: 'fuel petrol gasoline train bus toll parking tyre tire car',
    health: 'pharmacy doctor dentist hospital gym glasses medicine', leisure: 'cinema movie concert game theatre museum party',
    travel: 'trip flight holiday vacation', investments: 'invest stock shares fund savings', subscriptions: 'subscription membership',
  },
  es: {
    shopping: 'ropa zapat camis pantalon regalo movil ordenador libro tienda', groceries: 'supermercado mercado panaderia carniceria fruta pan leche',
    restaurants: 'restaurante cena comida almuerzo desayuno cafe merienda bar cerveza', home: 'alquiler muebles sofa limpieza comunidad jardin',
    bills: 'electricidad agua luz gas telefono factura impuesto seguro', transport: 'gasolina gasoil diesel combustible tren autobus peaje aparcamiento parking coche taller',
    health: 'farmacia medic consulta dentista hospital gimnasio gafas', leisure: 'cine concierto juego teatro museo fiesta',
    travel: 'viaje vuelo avion vacaciones', investments: 'inversion acciones fondo ahorro', subscriptions: 'suscripcion cuota',
  },
  it: {
    shopping: 'vestiti scarpe maglia regalo telefono computer libro', groceries: 'supermercato mercato panetteria macelleria frutta pane latte',
    restaurants: 'ristorante cena pranzo colazione caffe merenda bar birra gelato', home: 'affitto mobili divano pulizie condominio giardino',
    bills: 'elettricita acqua luce gas bolletta tassa assicurazione', transport: 'benzina gasolio carburante treno autobus pedaggio parcheggio gomme auto officina',
    health: 'farmacia medico visita dentista ospedale palestra occhiali', leisure: 'cinema concerto gioco teatro museo festa',
    travel: 'viaggio volo aereo vacanz', investments: 'investiment azioni fondo risparmi', subscriptions: 'abbonamento',
  },
  fr: {
    shopping: 'vetements chaussures chemise cadeau telephone ordinateur livre', groceries: 'supermarche marche boulangerie boucherie fruits pain lait',
    restaurants: 'restaurant diner dejeuner cafe gouter bar biere', home: 'loyer meuble canape menage jardin travaux',
    bills: 'electricite eau gaz facture impot assurance', transport: 'essence gazole gasoil carburant train bus peage parking pneu voiture garage',
    health: 'pharmacie medecin consultation dentiste hopital gym lunettes', leisure: 'cinema concert jeu theatre musee fete',
    travel: 'voyage vol avion vacances', investments: 'investissement actions fonds epargne', subscriptions: 'abonnement',
  },
  de: {
    shopping: 'kleidung schuhe hemd geschenk handy computer buch', groceries: 'supermarkt lebensmittel bäcker metzger obst brot milch einkauf',
    restaurants: 'restaurant abendessen mittagessen frühstück kaffee bar bier eis', home: 'miete möbel sofa reinigung garten reparatur',
    bills: 'strom wasser gasrechnung telefon rechnung steuer versicherung', transport: 'benzin sprit tanken zug bahn bus maut parken reifen auto werkstatt',
    health: 'apotheke arzt zahnarzt krankenhaus fitness brille', leisure: 'kino konzert spiel theater museum party',
    travel: 'reise flug urlaub', investments: 'investition aktien fonds sparen', subscriptions: 'abo mitgliedschaft',
  },
  ru: {
    shopping: 'одежд обувь туфли рубашк подарок телефон компьютер книг', groceries: 'супермаркет продукт рынок хлеб молоко фрукт мясо',
    restaurants: 'ресторан ужин обед завтрак кофе бар пиво мороженое', home: 'аренд мебель диван уборк ремонт сад',
    bills: 'электричеств вода газ счет налог страховк интернет', transport: 'бензин дизел топлив поезд автобус парковк шины машин такси метро',
    health: 'аптек врач стоматолог больниц спортзал очки лекарств', leisure: 'кино концерт игр театр музей вечеринк',
    travel: 'поездк путешеств авиабилет отпуск отель', investments: 'инвестици акции фонд сбережен', subscriptions: 'подписк',
  },
  zh: {
    shopping: '衣服 鞋 礼物 手机 电脑 书', groceries: '超市 菜 面包 牛奶 水果 肉', restaurants: '餐 饭 咖啡 啤酒 奶茶 外卖', home: '房租 家具 沙发 清洁 维修',
    bills: '电费 水费 燃气 话费 网费 账单 税 保险', transport: '汽油 柴油 加油 油费 火车 公交 地铁 出租车 打车 停车 过路费', health: '药 医 牙 健身 眼镜',
    leisure: '电影 演唱会 游戏 剧院 博物馆', travel: '旅行 旅游 机票 酒店', investments: '投资 股票 基金 储蓄', subscriptions: '订阅 会员',
  },
  ja: {
    shopping: '服 靴 プレゼント 携帯 パソコン 本', groceries: 'スーパー 食料品 食材 パン 牛乳 果物 肉', restaurants: 'レストラン 夕食 昼食 朝食 ランチ ディナー コーヒー カフェ ビール 外食', home: '家賃 家具 ソファ 掃除 修理',
    bills: '電気 水道 ガス代 電話代 請求 税 保険', transport: 'ガソリン 軽油 電車 バス 地下鉄 タクシー 駐車 高速', health: '薬 病院 医 歯 ジム 眼鏡 メガネ',
    leisure: '映画 コンサート ゲーム 劇場 美術館', travel: '旅行 航空券 飛行機 ホテル', investments: '投資 株 ファンド 貯金', subscriptions: 'サブスク 会費',
  },
};
