import type { Dictionary } from './pt';

export const en: Dictionary = {
  'nav.dashboard': 'Home', 'nav.add': 'Add', 'nav.stats': 'Statistics', 'nav.history': 'History',
  'nav.categories': 'Categories', 'nav.settings': 'Settings', 'nav.voice': 'Speak',

  'cat.shopping': 'Shopping', 'cat.groceries': 'Groceries', 'cat.restaurants': 'Restaurants', 'cat.home': 'Home',
  'cat.bills': 'Bills and utilities', 'cat.transport': 'Transport', 'cat.health': 'Health', 'cat.leisure': 'Leisure',
  'cat.travel': 'Travel', 'cat.investments': 'Investments', 'cat.subscriptions': 'Subscriptions', 'cat.other': 'Other',

  'common.save': 'Save', 'common.cancel': 'Cancel', 'common.delete': 'Delete', 'common.edit': 'Edit',
  'common.close': 'Close', 'common.undo': 'Undo', 'common.all': 'All', 'common.today': 'Today', 'common.yesterday': 'Yesterday',
  'common.expenses.one': '{n} expense', 'common.expenses.few': '{n} expenses', 'common.expenses.many': '{n} expenses', 'common.expenses.other': '{n} expenses',

  'dash.month': 'Spent in {month}', 'dash.week': 'This week', 'dash.count': 'Expenses this month', 'dash.countTotal': '{n} recorded in total',
  'dash.top': 'Top category', 'dash.none': 'No expenses yet', 'dash.recent': 'Latest expenses', 'dash.seeAll': 'See all',
  'dash.byCategory': 'By category this month', 'dash.emptyTitle': 'Record your first expense',
  'dash.emptyBody': 'Type it, or say out loud how much you spent and on what.', 'dash.demo': 'Try it with demo data',
  'dash.monthEmpty': 'No expenses this month.',

  'form.new': 'New expense', 'form.edit': 'Edit expense', 'form.amount': 'Amount', 'form.description': 'Description',
  'form.descriptionHint': 'E.g. Rent, Fuel, Dinner', 'form.category': 'Category', 'form.date': 'Date', 'form.notes': 'Notes (optional)',
  'form.errAmount': 'Enter an amount above zero, for example 12.50.', 'form.errDescription': 'Enter a name for the expense.',
  'form.errCategory': 'Choose a category.', 'form.errDate': 'Choose a valid date.',
  'form.twin': 'You already have an identical expense on this day.', 'form.saveAnyway': 'Save anyway',
  'form.saved': 'Expense saved', 'form.deleted': 'Expense deleted', 'form.addAnother': 'Save and add another',

  'voice.title': 'Add by voice', 'voice.example': '"Add an expense of 50 euros for fuel"', 'voice.tap': 'Tap to speak',
  'voice.listening': 'Listening…', 'voice.stop': 'Tap to finish', 'voice.heard': 'I heard', 'voice.check': 'Check and save',
  'voice.again': 'Speak again', 'voice.type': 'Or type the sentence', 'voice.interpret': 'Read it',
  'voice.errPermission': 'No microphone access. Allow it in your phone or browser settings.',
  'voice.errUnsupported': "Speech recognition isn't available here. Type the sentence below.",
  'voice.errSilence': "I didn't hear anything. Try again.", 'voice.errNetwork': 'Speech recognition needs internet on this device.',
  'voice.errOther': 'Speech recognition failed. Try again.', 'voice.noAmount': "I didn't catch the amount. Enter it below.",

  'stats.week': 'Week', 'stats.month': 'Month', 'stats.quarter': 'Quarter', 'stats.semester': 'Half-year', 'stats.year': 'Year',
  'stats.quarterN': 'Quarter {n} of {year}', 'stats.semesterN': 'Half {n} of {year}',
  'stats.prev': 'Previous period', 'stats.next': 'Next period', 'stats.current': 'Back to current',
  'stats.total': 'Total spent', 'stats.count': 'Number of expenses', 'stats.average': 'Average per day', 'stats.averageDays': 'over {n} days',
  'stats.top': 'Top category', 'stats.vs': 'Compared with {range}', 'stats.noPrevious': 'No expenses in {range}', 'stats.same': 'Same',
  'stats.evolution': 'Spending over time', 'stats.distribution': 'Split by category', 'stats.compare': 'Cumulative spending',
  'stats.thisPeriod': 'This period', 'stats.prevPeriod': 'Previous period', 'stats.compareYear': 'Compare with {year}',
  'stats.table': 'Show table', 'stats.chart': 'Show chart', 'stats.empty': 'No expenses in this period.', 'stats.rest': 'Remaining',
  'stats.filter': 'Filter by category', 'stats.period': 'Period', 'stats.accumulated': 'Cumulative', 'stats.day': 'Day {n}',

  'hist.search': 'Search by name', 'hist.from': 'From', 'hist.to': 'To', 'hist.sort': 'Sort', 'hist.dateDesc': 'Newest first',
  'hist.dateAsc': 'Oldest first', 'hist.amountDesc': 'Highest amount', 'hist.amountAsc': 'Lowest amount', 'hist.clear': 'Clear filters',
  'hist.none': 'No expenses match the filters.', 'hist.empty': 'Expenses you record will appear here.', 'hist.more': 'Show more',
  'hist.anyDate': 'Any date', 'hist.filters': 'Filters',

  'cats.new': 'New category', 'cats.edit': 'Edit category', 'cats.name': 'Name', 'cats.color': 'Colour', 'cats.icon': 'Icon',
  'cats.errName': 'Enter a name.', 'cats.errTaken': 'A category with that name already exists.', 'cats.deleteTitle': 'Delete "{name}"?',
  'cats.deleteEmpty': 'This category has no expenses.', 'cats.deleteMove': "Expenses in this category won't be lost. Move them to:",
  'cats.last': 'You need to keep at least one category.', 'cats.deleted': 'Category deleted',

  'set.language': 'Language', 'set.languageAuto': 'Device language ({name})', 'set.theme': 'Appearance', 'set.themeAuto': 'Match device',
  'set.themeLight': 'Light', 'set.themeDark': 'Dark', 'set.voice': 'Voice', 'set.voiceAuto': 'Save what I say right away',
  'set.voiceAutoHint': 'When the amount and name are recognised, the expense is saved without confirmation. You can always undo.',
  'set.widget': 'Widget', 'set.widgetHint': "Puts this month's total, the add button and the microphone on your home screen.",
  'set.widgetAdd': 'Add to home screen', 'set.widgetManual': 'Press and hold your home screen, choose Widgets and look for Contado.',
  'set.install': 'Install the app on this device', 'set.data': 'Your data',
  'set.dataHint': 'Expenses are stored only on this device. Export a copy to move them to another device or keep them safe.',
  'set.export': 'Export backup', 'set.exportCsv': 'Export to Excel (CSV)', 'set.import': 'Import backup',
  'set.imported': 'Expenses imported: {n}', 'set.importError': "This file isn't a Contado backup.",
  'set.exportError': "Couldn't export.", 'set.demoAdd': 'Load demo data', 'set.demoRemove': 'Remove demo data',
  'set.demoRemoved': 'Demo data removed', 'set.deleteAll': 'Delete all expenses', 'set.deleteAllTitle': 'Delete all expenses?',
  'set.deleteAllBody': "This will delete {n}. You can't get them back without a backup.", 'set.deletedAll': 'Expenses deleted',
  'set.version': 'Version {v}',

  'err.load': "Couldn't open the data stored on this device.", 'err.save': "Couldn't save. Try again.", 'err.reload': 'Try again',
};
