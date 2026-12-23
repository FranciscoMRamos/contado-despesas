import type { Dictionary } from './pt';

export const ja: Dictionary = {
  'nav.dashboard': 'ホーム', 'nav.add': '追加', 'nav.stats': '統計', 'nav.history': '履歴',
  'nav.categories': 'カテゴリ', 'nav.settings': '設定', 'nav.voice': '話す',

  'cat.shopping': '買い物', 'cat.groceries': '食料品', 'cat.restaurants': '外食', 'cat.home': '住まい',
  'cat.bills': '公共料金', 'cat.transport': '交通', 'cat.health': '健康', 'cat.leisure': '娯楽',
  'cat.travel': '旅行', 'cat.investments': '投資', 'cat.subscriptions': 'サブスク', 'cat.other': 'その他',

  'common.save': '保存', 'common.cancel': 'キャンセル', 'common.delete': '削除', 'common.edit': '編集',
  'common.close': '閉じる', 'common.undo': '元に戻す', 'common.all': 'すべて', 'common.today': '今日', 'common.yesterday': '昨日',
  'common.expenses.one': '支出 {n} 件', 'common.expenses.few': '支出 {n} 件', 'common.expenses.many': '支出 {n} 件', 'common.expenses.other': '支出 {n} 件',

  'dash.month': '{month}の支出', 'dash.week': '今週', 'dash.count': '今月の件数', 'dash.countTotal': '全部で {n} 件',
  'dash.top': '最も多いカテゴリ', 'dash.none': 'まだ支出がありません', 'dash.recent': '最近の支出', 'dash.seeAll': 'すべて見る',
  'dash.byCategory': '今月のカテゴリ別', 'dash.emptyTitle': '最初の支出を記録しましょう',
  'dash.emptyBody': '入力するか、いくら何に使ったかを声に出してください。', 'dash.demo': 'デモデータで試す',
  'dash.monthEmpty': '今月の支出はありません。',

  'form.new': '新しい支出', 'form.edit': '支出を編集', 'form.amount': '金額', 'form.description': '名前',
  'form.descriptionHint': '例：家賃、ガソリン、夕食', 'form.category': 'カテゴリ', 'form.date': '日付', 'form.notes': 'メモ（任意）',
  'form.errAmount': '0より大きい金額を入力してください（例：12.50）。', 'form.errDescription': '支出の名前を入力してください。',
  'form.errCategory': 'カテゴリを選んでください。', 'form.errDate': '正しい日付を選んでください。',
  'form.twin': 'この日に同じ支出がすでにあります。', 'form.saveAnyway': 'それでも保存',
  'form.saved': '支出を保存しました', 'form.deleted': '支出を削除しました', 'form.addAnother': '保存して続けて追加',

  'voice.title': '声で追加', 'voice.example': '「ガソリン代50ユーロを追加して」', 'voice.tap': 'タップして話す',
  'voice.listening': '聞いています…', 'voice.stop': 'タップして終了', 'voice.heard': '聞き取った内容', 'voice.check': '確認して保存',
  'voice.again': 'もう一度話す', 'voice.type': 'または文章を入力', 'voice.interpret': '読み取る',
  'voice.errPermission': 'マイクを使えません。スマートフォンまたはブラウザの設定で許可してください。',
  'voice.errUnsupported': 'ここでは音声認識を使えません。下に文章を入力してください。',
  'voice.errSilence': '何も聞こえませんでした。もう一度お試しください。', 'voice.errNetwork': 'この端末の音声認識にはインターネットが必要です。',
  'voice.errOther': '音声認識に失敗しました。もう一度お試しください。', 'voice.noAmount': '金額を聞き取れませんでした。下に入力してください。',

  'stats.week': '週', 'stats.month': '月', 'stats.quarter': '四半期', 'stats.semester': '半期', 'stats.year': '年',
  'stats.quarterN': '{year}年 第{n}四半期', 'stats.semesterN': '{year}年 第{n}半期',
  'stats.prev': '前の期間', 'stats.next': '次の期間', 'stats.current': '現在に戻る',
  'stats.total': '支出合計', 'stats.count': '支出件数', 'stats.average': '1日平均', 'stats.averageDays': '{n}日間',
  'stats.top': '最も多いカテゴリ', 'stats.vs': '{range}との比較', 'stats.noPrevious': '{range}は支出なし', 'stats.same': '同じ',
  'stats.evolution': '支出の推移', 'stats.distribution': 'カテゴリ別の内訳', 'stats.compare': '累計支出',
  'stats.thisPeriod': 'この期間', 'stats.prevPeriod': '前の期間', 'stats.compareYear': '{year}年と比較',
  'stats.table': '表で見る', 'stats.chart': 'グラフで見る', 'stats.empty': 'この期間の支出はありません。', 'stats.rest': '残り',
  'stats.filter': 'カテゴリで絞り込む', 'stats.period': '期間', 'stats.accumulated': '累計', 'stats.day': '{n}日目',

  'hist.search': '名前で検索', 'hist.from': '開始', 'hist.to': '終了', 'hist.sort': '並べ替え', 'hist.dateDesc': '新しい順',
  'hist.dateAsc': '古い順', 'hist.amountDesc': '金額が高い順', 'hist.amountAsc': '金額が低い順', 'hist.clear': '絞り込みを解除',
  'hist.none': '条件に合う支出はありません。', 'hist.empty': '記録した支出がここに表示されます。', 'hist.more': 'もっと見る',
  'hist.anyDate': 'すべての日付', 'hist.filters': '絞り込み',

  'cats.new': '新しいカテゴリ', 'cats.edit': 'カテゴリを編集', 'cats.name': '名前', 'cats.color': '色', 'cats.icon': 'アイコン',
  'cats.errName': '名前を入力してください。', 'cats.errTaken': '同じ名前のカテゴリがあります。', 'cats.deleteTitle': '「{name}」を削除しますか？',
  'cats.deleteEmpty': 'このカテゴリに支出はありません。', 'cats.deleteMove': 'このカテゴリの支出は失われません。移動先：',
  'cats.last': 'カテゴリは少なくとも1つ必要です。', 'cats.deleted': 'カテゴリを削除しました',

  'set.language': '言語', 'set.languageAuto': '端末に合わせる（{name}）', 'set.theme': '外観', 'set.themeAuto': '端末に合わせる',
  'set.themeLight': 'ライト', 'set.themeDark': 'ダーク', 'set.voice': '音声', 'set.voiceAuto': '話した内容をすぐ保存',
  'set.voiceAutoHint': '金額と名前を認識できたら、確認なしで保存します。いつでも元に戻せます。',
  'set.widget': 'ウィジェット', 'set.widgetHint': '今月の合計、追加ボタン、マイクをホーム画面に置きます。',
  'set.widgetAdd': 'ホーム画面に追加', 'set.widgetManual': 'ホーム画面を長押しし、「ウィジェット」からContadoを探してください。',
  'set.install': 'この端末にアプリをインストール', 'set.data': 'あなたのデータ',
  'set.dataHint': '支出はこの端末にだけ保存されます。別の端末に移したり保管したりするには、書き出してください。',
  'set.export': 'バックアップを書き出す', 'set.exportCsv': 'Excel用に書き出す（CSV）', 'set.import': 'バックアップを読み込む',
  'set.imported': '読み込んだ支出：{n}', 'set.importError': 'このファイルはContadoのバックアップではありません。',
  'set.exportError': '書き出せませんでした。', 'set.demoAdd': 'デモデータを読み込む', 'set.demoRemove': 'デモデータを削除',
  'set.demoRemoved': 'デモデータを削除しました', 'set.deleteAll': 'すべての支出を削除', 'set.deleteAllTitle': 'すべての支出を削除しますか？',
  'set.deleteAllBody': '{n}を削除します。バックアップがないと元に戻せません。', 'set.deletedAll': '支出を削除しました',
  'set.version': 'バージョン {v}',

  'err.load': 'この端末に保存されたデータを開けませんでした。', 'err.save': '保存できませんでした。もう一度お試しください。', 'err.reload': 'もう一度試す',
};
