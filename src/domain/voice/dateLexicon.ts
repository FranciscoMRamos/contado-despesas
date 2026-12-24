import type { Lang } from '../../i18n/languages';

export interface DateLexicon {
  /** Expressão → dias em relação a hoje. */
  days: Record<string, number>;
  lastWeek: string[];
  lastMonth: string[];
  lastYear: string[];
  /** Janeiro a dezembro; "/" separa variantes. */
  months: string;
  /** Segunda a domingo. */
  weekdays: string;
  /** Dias da semana que também são números de ordem ("segunda") e precisam de contexto. */
  ambiguous?: { words: string[]; after: string[] };
  /** "passada", "last". */
  last: string[];
  /** Antes do número do dia: "dia 5", "le 5". */
  dayBefore: string[];
  /** Depois do número do dia: "5th", "5 числа". */
  dayAfter: string[];
  /** Primeiro dia do mês dito por extenso. */
  first: string[];
  ago: { before: string[]; after: string[]; day: string[]; week: string[]; month: string[] };
  repeat: { week: string[]; month: string[]; year: string[] };
}

export const DATE_LEXICONS: Record<Exclude<Lang, 'zh' | 'ja'>, DateLexicon> = {
  pt: {
    days: { hoje: 0, ontem: -1, anteontem: -2, 'antes de ontem': -2 },
    lastWeek: ['semana passada'], lastMonth: ['mes passado'], lastYear: ['ano passado'],
    months: 'janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro',
    weekdays: 'segunda-feira/segunda terca-feira/terca quarta-feira/quarta quinta-feira/quinta sexta-feira/sexta sabado domingo',
    ambiguous: { words: ['segunda', 'terca', 'quarta', 'quinta', 'sexta'], after: ['na', 'nesta', 'esta', 'ultima', 'a'] },
    last: ['passada', 'passado', 'ultima', 'ultimo'],
    dayBefore: ['dia'], dayAfter: [], first: ['primeiro'],
    ago: { before: ['ha', 'faz'], after: ['atras'], day: ['dia', 'dias'], week: ['semana', 'semanas'], month: ['mes', 'meses'] },
    repeat: {
      week: ['todas as semanas', 'semanalmente', 'por semana', 'cada semana'],
      month: ['todos os meses', 'mensalmente', 'por mes', 'cada mes', 'todo mes'],
      year: ['todos os anos', 'anualmente', 'por ano', 'cada ano'],
    },
  },
  en: {
    days: { today: 0, yesterday: -1, 'the day before yesterday': -2, 'day before yesterday': -2 },
    lastWeek: ['last week'], lastMonth: ['last month'], lastYear: ['last year'],
    months: 'january february march april may june july august september october november december',
    weekdays: 'monday tuesday wednesday thursday friday saturday sunday',
    last: ['last', 'past'],
    dayBefore: ['day'], dayAfter: ['st', 'nd', 'rd', 'th'], first: ['first'],
    ago: { before: [], after: ['ago'], day: ['day', 'days'], week: ['week', 'weeks'], month: ['month', 'months'] },
    repeat: { week: ['every week', 'weekly', 'per week', 'each week'], month: ['every month', 'monthly', 'per month', 'each month'], year: ['every year', 'yearly', 'per year', 'each year', 'annually'] },
  },
  es: {
    days: { hoy: 0, ayer: -1, anteayer: -2, 'antes de ayer': -2 },
    lastWeek: ['semana pasada'], lastMonth: ['mes pasado'], lastYear: ['ano pasado'],
    months: 'enero febrero marzo abril mayo junio julio agosto septiembre/setiembre octubre noviembre diciembre',
    weekdays: 'lunes martes miercoles jueves viernes sabado domingo',
    last: ['pasado', 'pasada', 'ultimo', 'ultima'],
    dayBefore: ['dia'], dayAfter: [], first: ['primero'],
    ago: { before: ['hace'], after: ['atras'], day: ['dia', 'dias'], week: ['semana', 'semanas'], month: ['mes', 'meses'] },
    repeat: { week: ['todas las semanas', 'semanalmente', 'cada semana', 'por semana'], month: ['todos los meses', 'mensualmente', 'cada mes', 'al mes', 'por mes'], year: ['todos los anos', 'anualmente', 'cada ano', 'al ano'] },
  },
  it: {
    days: { oggi: 0, ieri: -1, "l'altro ieri": -2, 'altro ieri': -2 },
    lastWeek: ['settimana scorsa', 'scorsa settimana'], lastMonth: ['mese scorso', 'scorso mese'], lastYear: ['anno scorso', "l'anno scorso", 'scorso anno'],
    months: 'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre',
    weekdays: 'lunedi martedi mercoledi giovedi venerdi sabato domenica',
    last: ['scorso', 'scorsa'],
    dayBefore: ['giorno', 'il'], dayAfter: [], first: ['primo'],
    ago: { before: [], after: ['fa'], day: ['giorno', 'giorni'], week: ['settimana', 'settimane'], month: ['mese', 'mesi'] },
    repeat: { week: ['ogni settimana', 'settimanalmente', 'alla settimana'], month: ['ogni mese', 'tutti i mesi', 'mensilmente', 'al mese'], year: ['ogni anno', 'tutti gli anni', 'annualmente', "all'anno"] },
  },
  fr: {
    days: { "aujourd'hui": 0, hier: -1, 'avant-hier': -2, 'avant hier': -2 },
    lastWeek: ['semaine derniere'], lastMonth: ['mois dernier'], lastYear: ['annee derniere', "l'annee derniere", 'an dernier', "l'an dernier"],
    months: 'janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre',
    weekdays: 'lundi mardi mercredi jeudi vendredi samedi dimanche',
    last: ['dernier', 'derniere'],
    dayBefore: ['le', 'jour'], dayAfter: ['er'], first: ['premier'],
    ago: { before: ['il y a'], after: [], day: ['jour', 'jours'], week: ['semaine', 'semaines'], month: ['mois'] },
    repeat: { week: ['toutes les semaines', 'chaque semaine', 'par semaine'], month: ['tous les mois', 'chaque mois', 'par mois'], year: ['tous les ans', 'chaque annee', 'par an'] },
  },
  de: {
    days: { heute: 0, gestern: -1, vorgestern: -2 },
    lastWeek: ['letzte woche', 'letzter woche', 'vorige woche'], lastMonth: ['letzten monat', 'letzter monat', 'vorigen monat'], lastYear: ['letztes jahr', 'letzten jahres', 'voriges jahr'],
    months: 'januar/jänner februar märz april mai juni juli august september oktober november dezember',
    weekdays: 'montag dienstag mittwoch donnerstag freitag samstag/sonnabend sonntag',
    last: ['letzten', 'letzter', 'letzte', 'vorigen', 'vergangenen'],
    dayBefore: ['am'], dayAfter: [], first: ['ersten', 'erster', 'erste'],
    ago: { before: ['vor'], after: [], day: ['tag', 'tagen'], week: ['woche', 'wochen'], month: ['monat', 'monaten'] },
    repeat: { week: ['jede woche', 'wöchentlich', 'pro woche'], month: ['jeden monat', 'monatlich', 'pro monat'], year: ['jedes jahr', 'jährlich', 'pro jahr'] },
  },
  ru: {
    days: { сегодня: 0, вчера: -1, позавчера: -2 },
    lastWeek: ['на прошлой неделе', 'прошлой неделе'], lastMonth: ['в прошлом месяце', 'прошлом месяце'], lastYear: ['прошлого года', 'в прошлом году', 'прошлом году'],
    months: 'января/январь февраля/февраль марта/март апреля/апрель мая/май июня/июнь июля/июль августа/август сентября/сентябрь октября/октябрь ноября/ноябрь декабря/декабрь',
    weekdays: 'понедельник вторник среду/среда четверг пятницу/пятница субботу/суббота воскресенье',
    last: ['прошлый', 'прошлую', 'прошлое'],
    dayBefore: [], dayAfter: ['числа', 'число'], first: ['первого', 'первое'],
    ago: { before: [], after: ['назад'], day: ['день', 'дня', 'дней'], week: ['неделю', 'недели', 'недель'], month: ['месяц', 'месяца', 'месяцев'] },
    repeat: { week: ['каждую неделю', 'еженедельно', 'в неделю'], month: ['каждый месяц', 'ежемесячно', 'в месяц'], year: ['каждый год', 'ежегодно', 'в год'] },
  },
};

const N = '(\\d{1,2}|[一二三四五六七八九十两兩]+)';
export const DATE_CJK = {
  zh: {
    days: { 今天: 0, 昨天: -1, 前天: -2 } as Record<string, number>,
    lastWeek: /上(?:个)?(?:周|星期|礼拜)/, lastMonth: /上个?月/, lastYear: /去年/,
    full: new RegExp(`(?:(\\d{4})年)?${N}月${N}[日号號]?`), day: new RegExp(`${N}[日号號](?!前)`),
    weekday: /(?:周|星期|礼拜|(?<=上))([一二三四五六日天])/, weekdays: '一二三四五六日',
    ago: { day: new RegExp(`${N}天前`), week: new RegExp(`${N}个?(?:周|星期|礼拜)前`), month: new RegExp(`${N}个?月前`) },
    repeat: { week: /每个?(?:周|星期)/, month: /每个?月/, year: /每年/ },
  },
  ja: {
    days: { 今日: 0, 昨日: -1, 一昨日: -2, おととい: -2 } as Record<string, number>,
    lastWeek: /先週/, lastMonth: /先月/, lastYear: /去年|昨年/,
    full: new RegExp(`(?:(\\d{4})年)?${N}月${N}日`), day: new RegExp(`${N}日(?!前|間)`),
    weekday: /([月火水木金土日])曜日?/, weekdays: '月火水木金土日',
    ago: { day: new RegExp(`${N}日前`), week: new RegExp(`${N}週間前`), month: new RegExp(`${N}(?:か|ヶ|カ|ケ)月前`) },
    repeat: { week: /毎週/, month: /毎月/, year: /毎年/ },
  },
};
