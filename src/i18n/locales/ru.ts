import type { Dictionary } from './pt';

export const ru: Dictionary = {
  'nav.dashboard': 'Главная', 'nav.add': 'Добавить', 'nav.stats': 'Статистика', 'nav.history': 'История',
  'nav.categories': 'Категории', 'nav.settings': 'Настройки', 'nav.voice': 'Сказать',

  'cat.shopping': 'Покупки', 'cat.groceries': 'Продукты', 'cat.restaurants': 'Рестораны', 'cat.home': 'Дом',
  'cat.bills': 'Счета и услуги', 'cat.transport': 'Транспорт', 'cat.health': 'Здоровье', 'cat.leisure': 'Досуг',
  'cat.travel': 'Путешествия', 'cat.investments': 'Инвестиции', 'cat.subscriptions': 'Подписки', 'cat.other': 'Другое',

  'common.save': 'Сохранить', 'common.cancel': 'Отмена', 'common.delete': 'Удалить', 'common.edit': 'Изменить',
  'common.close': 'Закрыть', 'common.undo': 'Отменить', 'common.all': 'Все', 'common.today': 'Сегодня', 'common.yesterday': 'Вчера',
  'common.expenses.one': '{n} расход', 'common.expenses.few': '{n} расхода', 'common.expenses.many': '{n} расходов', 'common.expenses.other': '{n} расхода',

  'dash.month': 'Потрачено: {month}', 'dash.week': 'Эта неделя', 'dash.count': 'Расходов за месяц', 'dash.countTotal': 'Всего записано: {n}',
  'dash.top': 'Главная категория', 'dash.none': 'Расходов пока нет', 'dash.recent': 'Последние расходы', 'dash.seeAll': 'Показать все',
  'dash.byCategory': 'По категориям за месяц', 'dash.emptyTitle': 'Запишите первый расход',
  'dash.emptyBody': 'Введите его или скажите вслух, сколько и на что вы потратили.', 'dash.demo': 'Попробовать на демоданных',
  'dash.monthEmpty': 'В этом месяце расходов нет.',

  'form.new': 'Новый расход', 'form.edit': 'Изменить расход', 'form.amount': 'Сумма', 'form.description': 'Описание',
  'form.descriptionHint': 'Например: Аренда, Бензин, Ужин', 'form.category': 'Категория', 'form.date': 'Дата', 'form.notes': 'Заметки (необязательно)',
  'form.errAmount': 'Введите сумму больше нуля, например 12,50.', 'form.errDescription': 'Введите название расхода.',
  'form.errCategory': 'Выберите категорию.', 'form.errDate': 'Выберите правильную дату.',
  'form.twin': 'За этот день уже есть такой же расход.', 'form.saveAnyway': 'Всё равно сохранить',
  'form.saved': 'Расход сохранён', 'form.deleted': 'Расход удалён', 'form.addAnother': 'Сохранить и добавить ещё',

  'voice.title': 'Добавить голосом', 'voice.example': '«Добавь расход 50 евро на бензин»', 'voice.tap': 'Нажмите и говорите',
  'voice.listening': 'Слушаю…', 'voice.stop': 'Нажмите, чтобы закончить', 'voice.heard': 'Я услышал', 'voice.check': 'Проверьте и сохраните',
  'voice.again': 'Сказать ещё раз', 'voice.type': 'Или введите фразу', 'voice.interpret': 'Разобрать',
  'voice.errPermission': 'Нет доступа к микрофону. Разрешите его в настройках телефона или браузера.',
  'voice.errUnsupported': 'Распознавание речи здесь недоступно. Введите фразу ниже.',
  'voice.errSilence': 'Ничего не слышно. Попробуйте ещё раз.', 'voice.errNetwork': 'Для распознавания речи на этом устройстве нужен интернет.',
  'voice.errOther': 'Не удалось распознать речь. Попробуйте ещё раз.', 'voice.noAmount': 'Сумма не распознана. Введите её ниже.',

  'stats.week': 'Неделя', 'stats.month': 'Месяц', 'stats.quarter': 'Квартал', 'stats.semester': 'Полугодие', 'stats.year': 'Год',
  'stats.quarterN': '{n}-й квартал {year}', 'stats.semesterN': '{n}-е полугодие {year}',
  'stats.prev': 'Предыдущий период', 'stats.next': 'Следующий период', 'stats.current': 'К текущему',
  'stats.total': 'Всего потрачено', 'stats.count': 'Количество расходов', 'stats.average': 'В среднем за день', 'stats.averageDays': 'дней: {n}',
  'stats.top': 'Главная категория', 'stats.vs': 'По сравнению: {range}', 'stats.noPrevious': 'Нет расходов: {range}', 'stats.same': 'Без изменений',
  'stats.evolution': 'Динамика расходов', 'stats.distribution': 'По категориям', 'stats.compare': 'Расходы нарастающим итогом',
  'stats.thisPeriod': 'Этот период', 'stats.prevPeriod': 'Предыдущий период', 'stats.compareYear': 'Сравнить с {year}',
  'stats.table': 'Таблица', 'stats.chart': 'График', 'stats.empty': 'За этот период расходов нет.', 'stats.rest': 'Остальные',
  'stats.filter': 'Фильтр по категории', 'stats.period': 'Период', 'stats.accumulated': 'Итого', 'stats.day': 'День {n}',

  'hist.search': 'Поиск по названию', 'hist.from': 'С', 'hist.to': 'По', 'hist.sort': 'Сортировка', 'hist.dateDesc': 'Сначала новые',
  'hist.dateAsc': 'Сначала старые', 'hist.amountDesc': 'Сначала большие суммы', 'hist.amountAsc': 'Сначала малые суммы', 'hist.clear': 'Сбросить фильтры',
  'hist.none': 'Нет расходов, подходящих под фильтры.', 'hist.empty': 'Здесь появятся записанные расходы.', 'hist.more': 'Показать ещё',
  'hist.anyDate': 'Любая дата', 'hist.filters': 'Фильтры',

  'cats.new': 'Новая категория', 'cats.edit': 'Изменить категорию', 'cats.name': 'Название', 'cats.color': 'Цвет', 'cats.icon': 'Значок',
  'cats.errName': 'Введите название.', 'cats.errTaken': 'Категория с таким названием уже есть.', 'cats.deleteTitle': 'Удалить «{name}»?',
  'cats.deleteEmpty': 'В этой категории нет расходов.', 'cats.deleteMove': 'Расходы этой категории не пропадут. Перенести в:',
  'cats.last': 'Должна остаться хотя бы одна категория.', 'cats.deleted': 'Категория удалена',

  'set.language': 'Язык', 'set.languageAuto': 'Как на устройстве ({name})', 'set.theme': 'Оформление', 'set.themeAuto': 'Как на устройстве',
  'set.themeLight': 'Светлое', 'set.themeDark': 'Тёмное', 'set.voice': 'Голос', 'set.voiceAuto': 'Сразу сохранять сказанное',
  'set.voiceAutoHint': 'Если сумма и название распознаны, расход сохраняется без подтверждения. Его всегда можно отменить.',
  'set.widget': 'Виджет', 'set.widgetHint': 'Показывает на главном экране сумму за месяц, кнопку добавления и микрофон.',
  'set.widgetAdd': 'Добавить на главный экран', 'set.widgetManual': 'Удерживайте палец на главном экране, выберите «Виджеты» и найдите Contado.',
  'set.install': 'Установить приложение на это устройство', 'set.data': 'Ваши данные',
  'set.dataHint': 'Расходы хранятся только на этом устройстве. Экспортируйте копию, чтобы перенести их или сохранить.',
  'set.export': 'Экспорт резервной копии', 'set.exportCsv': 'Экспорт в Excel (CSV)', 'set.import': 'Импорт резервной копии',
  'set.imported': 'Импортировано расходов: {n}', 'set.importError': 'Этот файл не является копией Contado.',
  'set.exportError': 'Не удалось экспортировать.', 'set.demoAdd': 'Загрузить демоданные', 'set.demoRemove': 'Удалить демоданные',
  'set.demoRemoved': 'Демоданные удалены', 'set.deleteAll': 'Удалить все расходы', 'set.deleteAllTitle': 'Удалить все расходы?',
  'set.deleteAllBody': 'Будет удалено: {n}. Без резервной копии их не вернуть.', 'set.deletedAll': 'Расходы удалены',
  'set.version': 'Версия {v}',

  'err.load': 'Не удалось открыть данные, сохранённые на этом устройстве.', 'err.save': 'Не удалось сохранить. Попробуйте ещё раз.', 'err.reload': 'Попробовать ещё раз',
};
