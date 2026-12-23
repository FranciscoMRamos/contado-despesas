import type { Dictionary } from './pt';

export const zh: Dictionary = {
  'nav.dashboard': '首页', 'nav.add': '添加', 'nav.stats': '统计', 'nav.history': '历史',
  'nav.categories': '分类', 'nav.settings': '设置', 'nav.voice': '语音',

  'cat.shopping': '购物', 'cat.groceries': '食品', 'cat.restaurants': '餐饮', 'cat.home': '居家',
  'cat.bills': '账单和服务', 'cat.transport': '交通', 'cat.health': '健康', 'cat.leisure': '娱乐',
  'cat.travel': '旅行', 'cat.investments': '投资', 'cat.subscriptions': '订阅', 'cat.other': '其他',

  'common.save': '保存', 'common.cancel': '取消', 'common.delete': '删除', 'common.edit': '编辑',
  'common.close': '关闭', 'common.undo': '撤销', 'common.all': '全部', 'common.today': '今天', 'common.yesterday': '昨天',
  'common.expenses.one': '{n} 笔支出', 'common.expenses.few': '{n} 笔支出', 'common.expenses.many': '{n} 笔支出', 'common.expenses.other': '{n} 笔支出',

  'dash.month': '{month}支出', 'dash.week': '本周', 'dash.count': '本月笔数', 'dash.countTotal': '共记录 {n} 笔',
  'dash.top': '支出最多的分类', 'dash.none': '暂无支出', 'dash.recent': '最近支出', 'dash.seeAll': '查看全部',
  'dash.byCategory': '本月分类支出', 'dash.emptyTitle': '记录第一笔支出',
  'dash.emptyBody': '输入，或直接说出花了多少钱、花在哪里。', 'dash.demo': '用演示数据试一试',
  'dash.monthEmpty': '本月没有支出。',

  'form.new': '新支出', 'form.edit': '编辑支出', 'form.amount': '金额', 'form.description': '名称',
  'form.descriptionHint': '例如：房租、汽油、晚餐', 'form.category': '分类', 'form.date': '日期', 'form.notes': '备注（可选）',
  'form.errAmount': '请输入大于零的金额，例如 12.50。', 'form.errDescription': '请输入支出名称。',
  'form.errCategory': '请选择分类。', 'form.errDate': '请选择有效日期。',
  'form.twin': '这一天已有一笔相同的支出。', 'form.saveAnyway': '仍然保存',
  'form.saved': '支出已保存', 'form.deleted': '支出已删除', 'form.addAnother': '保存并继续添加',

  'voice.title': '语音添加', 'voice.example': '“添加一笔50欧元的汽油支出”', 'voice.tap': '点按说话',
  'voice.listening': '正在听…', 'voice.stop': '点按结束', 'voice.heard': '听到的内容', 'voice.check': '确认并保存',
  'voice.again': '重新说', 'voice.type': '或输入一句话', 'voice.interpret': '识别',
  'voice.errPermission': '无法使用麦克风。请在手机或浏览器设置中允许。',
  'voice.errUnsupported': '此处无法使用语音识别。请在下方输入。',
  'voice.errSilence': '没有听到声音，请重试。', 'voice.errNetwork': '此设备的语音识别需要联网。',
  'voice.errOther': '语音识别失败，请重试。', 'voice.noAmount': '没有听清金额，请在下方输入。',

  'stats.week': '周', 'stats.month': '月', 'stats.quarter': '季度', 'stats.semester': '半年', 'stats.year': '年',
  'stats.quarterN': '{year} 年第 {n} 季度', 'stats.semesterN': '{year} 年第 {n} 个半年',
  'stats.prev': '上一时段', 'stats.next': '下一时段', 'stats.current': '回到当前',
  'stats.total': '总支出', 'stats.count': '支出笔数', 'stats.average': '日均支出', 'stats.averageDays': '按 {n} 天计算',
  'stats.top': '支出最多的分类', 'stats.vs': '对比 {range}', 'stats.noPrevious': '{range} 没有支出', 'stats.same': '持平',
  'stats.evolution': '支出走势', 'stats.distribution': '分类占比', 'stats.compare': '累计支出',
  'stats.thisPeriod': '本时段', 'stats.prevPeriod': '上一时段', 'stats.compareYear': '与 {year} 年对比',
  'stats.table': '查看表格', 'stats.chart': '查看图表', 'stats.empty': '此时段没有支出。', 'stats.rest': '其余',
  'stats.filter': '按分类筛选', 'stats.period': '时段', 'stats.accumulated': '累计', 'stats.day': '第 {n} 天',

  'hist.search': '按名称搜索', 'hist.from': '从', 'hist.to': '到', 'hist.sort': '排序', 'hist.dateDesc': '最新优先',
  'hist.dateAsc': '最早优先', 'hist.amountDesc': '金额从高到低', 'hist.amountAsc': '金额从低到高', 'hist.clear': '清除筛选',
  'hist.none': '没有符合条件的支出。', 'hist.empty': '记录的支出会显示在这里。', 'hist.more': '显示更多',
  'hist.anyDate': '任意日期', 'hist.filters': '筛选',

  'cats.new': '新分类', 'cats.edit': '编辑分类', 'cats.name': '名称', 'cats.color': '颜色', 'cats.icon': '图标',
  'cats.errName': '请输入名称。', 'cats.errTaken': '已有同名分类。', 'cats.deleteTitle': '删除“{name}”？',
  'cats.deleteEmpty': '此分类没有支出。', 'cats.deleteMove': '此分类的支出不会丢失，将移至：',
  'cats.last': '至少要保留一个分类。', 'cats.deleted': '分类已删除',

  'set.language': '语言', 'set.languageAuto': '跟随设备（{name}）', 'set.theme': '外观', 'set.themeAuto': '跟随设备',
  'set.themeLight': '浅色', 'set.themeDark': '深色', 'set.voice': '语音', 'set.voiceAuto': '说完立即保存',
  'set.voiceAutoHint': '识别出金额和名称后，支出会直接保存，无需确认。随时可以撤销。',
  'set.widget': '小组件', 'set.widgetHint': '在主屏幕显示本月总额、添加按钮和麦克风。',
  'set.widgetAdd': '添加到主屏幕', 'set.widgetManual': '长按主屏幕，选择“小组件”，然后找到 Contado。',
  'set.install': '在此设备上安装应用', 'set.data': '你的数据',
  'set.dataHint': '支出只保存在此设备上。导出备份可以转移到其他设备或妥善保存。',
  'set.export': '导出备份', 'set.exportCsv': '导出到 Excel（CSV）', 'set.import': '导入备份',
  'set.imported': '已导入支出：{n}', 'set.importError': '此文件不是 Contado 备份。',
  'set.exportError': '无法导出。', 'set.demoAdd': '载入演示数据', 'set.demoRemove': '移除演示数据',
  'set.demoRemoved': '演示数据已移除', 'set.deleteAll': '删除所有支出', 'set.deleteAllTitle': '删除所有支出？',
  'set.deleteAllBody': '将删除 {n}。没有备份就无法恢复。', 'set.deletedAll': '支出已删除',
  'set.version': '版本 {v}',

  'err.load': '无法打开此设备上保存的数据。', 'err.save': '无法保存，请重试。', 'err.reload': '重试',
};
