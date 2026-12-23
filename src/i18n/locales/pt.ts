/** Dicionário de referência: os outros idiomas têm de ter exatamente as mesmas chaves. */
export const pt = {
  'nav.dashboard': 'Início', 'nav.add': 'Adicionar', 'nav.stats': 'Estatísticas', 'nav.history': 'Histórico',
  'nav.categories': 'Categorias', 'nav.settings': 'Definições', 'nav.voice': 'Falar',

  'cat.shopping': 'Compras', 'cat.groceries': 'Alimentação', 'cat.restaurants': 'Restaurantes', 'cat.home': 'Casa',
  'cat.bills': 'Contas e serviços', 'cat.transport': 'Transportes', 'cat.health': 'Saúde', 'cat.leisure': 'Lazer',
  'cat.travel': 'Viagens', 'cat.investments': 'Investimentos', 'cat.subscriptions': 'Subscrições', 'cat.other': 'Outros',

  'common.save': 'Guardar', 'common.cancel': 'Cancelar', 'common.delete': 'Eliminar', 'common.edit': 'Editar',
  'common.close': 'Fechar', 'common.undo': 'Anular', 'common.all': 'Todas', 'common.today': 'Hoje', 'common.yesterday': 'Ontem',
  'common.expenses.one': '{n} despesa', 'common.expenses.few': '{n} despesas', 'common.expenses.many': '{n} despesas', 'common.expenses.other': '{n} despesas',

  'dash.month': 'Gasto em {month}', 'dash.week': 'Esta semana', 'dash.count': 'Despesas este mês', 'dash.countTotal': '{n} registadas no total',
  'dash.top': 'Maior categoria', 'dash.none': 'Ainda sem despesas', 'dash.recent': 'Últimas despesas', 'dash.seeAll': 'Ver todas',
  'dash.byCategory': 'Por categoria este mês', 'dash.emptyTitle': 'Regista a tua primeira despesa',
  'dash.emptyBody': 'Escreve-a ou diz em voz alta quanto gastaste e em quê.', 'dash.demo': 'Experimentar com dados de demonstração',
  'dash.monthEmpty': 'Sem despesas este mês.',

  'form.new': 'Nova despesa', 'form.edit': 'Editar despesa', 'form.amount': 'Valor', 'form.description': 'Descrição',
  'form.descriptionHint': 'Ex.: Renda, Gasóleo, Jantar', 'form.category': 'Categoria', 'form.date': 'Data', 'form.notes': 'Notas (opcional)',
  'form.errAmount': 'Escreve um valor maior que zero, por exemplo 12,50.', 'form.errDescription': 'Escreve um nome para a despesa.',
  'form.errCategory': 'Escolhe uma categoria.', 'form.errDate': 'Escolhe uma data válida.',
  'form.twin': 'Já tens uma despesa igual neste dia.', 'form.saveAnyway': 'Guardar mesmo assim',
  'form.saved': 'Despesa guardada', 'form.deleted': 'Despesa eliminada', 'form.addAnother': 'Guardar e adicionar outra',

  'voice.title': 'Adicionar por voz', 'voice.example': '"Adiciona uma despesa de 50 euros para gasóleo"', 'voice.tap': 'Toca para falar',
  'voice.listening': 'A ouvir…', 'voice.stop': 'Toca para terminar', 'voice.heard': 'Ouvi', 'voice.check': 'Confirma e guarda',
  'voice.again': 'Falar outra vez', 'voice.type': 'Ou escreve a frase', 'voice.interpret': 'Interpretar',
  'voice.errPermission': 'Sem acesso ao microfone. Autoriza-o nas definições do telemóvel ou do navegador.',
  'voice.errUnsupported': 'O reconhecimento de voz não está disponível aqui. Escreve a frase em baixo.',
  'voice.errSilence': 'Não ouvi nada. Tenta outra vez.', 'voice.errNetwork': 'O reconhecimento de voz precisa de internet neste dispositivo.',
  'voice.errOther': 'O reconhecimento de voz falhou. Tenta outra vez.', 'voice.noAmount': 'Não percebi o valor. Escreve-o em baixo.',

  'stats.week': 'Semana', 'stats.month': 'Mês', 'stats.quarter': 'Trimestre', 'stats.semester': 'Semestre', 'stats.year': 'Ano',
  'stats.quarterN': '{n}.º trimestre de {year}', 'stats.semesterN': '{n}.º semestre de {year}',
  'stats.prev': 'Período anterior', 'stats.next': 'Período seguinte', 'stats.current': 'Voltar ao atual',
  'stats.total': 'Total gasto', 'stats.count': 'Número de despesas', 'stats.average': 'Média por dia', 'stats.averageDays': 'em {n} dias',
  'stats.top': 'Maior categoria', 'stats.vs': 'Face a {range}', 'stats.noPrevious': 'Sem despesas em {range}', 'stats.same': 'Igual',
  'stats.evolution': 'Evolução das despesas', 'stats.distribution': 'Distribuição por categoria', 'stats.compare': 'Ritmo de gastos acumulado',
  'stats.thisPeriod': 'Este período', 'stats.prevPeriod': 'Período anterior', 'stats.compareYear': 'Comparar com {year}',
  'stats.table': 'Ver tabela', 'stats.chart': 'Ver gráfico', 'stats.empty': 'Sem despesas neste período.', 'stats.rest': 'Restantes',
  'stats.filter': 'Filtrar por categoria', 'stats.period': 'Período', 'stats.accumulated': 'Acumulado', 'stats.day': 'Dia {n}',

  'hist.search': 'Pesquisar pelo nome', 'hist.from': 'De', 'hist.to': 'Até', 'hist.sort': 'Ordenar', 'hist.dateDesc': 'Mais recentes',
  'hist.dateAsc': 'Mais antigas', 'hist.amountDesc': 'Maior valor', 'hist.amountAsc': 'Menor valor', 'hist.clear': 'Limpar filtros',
  'hist.none': 'Nenhuma despesa corresponde aos filtros.', 'hist.empty': 'As despesas que registares aparecem aqui.', 'hist.more': 'Mostrar mais',
  'hist.anyDate': 'Qualquer data', 'hist.filters': 'Filtros',

  'cats.new': 'Nova categoria', 'cats.edit': 'Editar categoria', 'cats.name': 'Nome', 'cats.color': 'Cor', 'cats.icon': 'Ícone',
  'cats.errName': 'Escreve um nome.', 'cats.errTaken': 'Já existe uma categoria com esse nome.', 'cats.deleteTitle': 'Eliminar "{name}"?',
  'cats.deleteEmpty': 'Esta categoria não tem despesas.', 'cats.deleteMove': 'As despesas desta categoria não se perdem. Passam para:',
  'cats.last': 'Tens de manter pelo menos uma categoria.', 'cats.deleted': 'Categoria eliminada',

  'set.language': 'Idioma', 'set.languageAuto': 'Do dispositivo ({name})', 'set.theme': 'Aspeto', 'set.themeAuto': 'Do dispositivo',
  'set.themeLight': 'Claro', 'set.themeDark': 'Escuro', 'set.voice': 'Voz', 'set.voiceAuto': 'Guardar logo o que eu disser',
  'set.voiceAutoHint': 'Quando o valor e o nome forem reconhecidos, a despesa é guardada sem confirmação. Podes sempre anular.',
  'set.widget': 'Widget', 'set.widgetHint': 'Põe o total do mês, o botão de adicionar e o microfone no ecrã principal.',
  'set.widgetAdd': 'Colocar no ecrã principal', 'set.widgetManual': 'Mantém o dedo no ecrã principal, escolhe Widgets e procura Contado.',
  'set.install': 'Instalar a app neste dispositivo', 'set.data': 'Os teus dados',
  'set.dataHint': 'As despesas ficam guardadas só neste dispositivo. Exporta uma cópia para as passares para outro ou para as proteger.',
  'set.export': 'Exportar cópia de segurança', 'set.exportCsv': 'Exportar para Excel (CSV)', 'set.import': 'Importar cópia de segurança',
  'set.imported': 'Despesas importadas: {n}', 'set.importError': 'Este ficheiro não é uma cópia de segurança do Contado.',
  'set.exportError': 'Não foi possível exportar.', 'set.demoAdd': 'Carregar dados de demonstração', 'set.demoRemove': 'Remover dados de demonstração',
  'set.demoRemoved': 'Dados de demonstração removidos', 'set.deleteAll': 'Eliminar todas as despesas', 'set.deleteAllTitle': 'Eliminar todas as despesas?',
  'set.deleteAllBody': 'Vão ser eliminadas {n}. Não é possível recuperá-las sem uma cópia de segurança.', 'set.deletedAll': 'Despesas eliminadas',
  'set.version': 'Versão {v}',

  'err.load': 'Não foi possível abrir os dados guardados neste dispositivo.', 'err.save': 'Não foi possível guardar. Tenta outra vez.', 'err.reload': 'Tentar outra vez',
} as const;

export type Key = keyof typeof pt;
export type Dictionary = Record<Key, string>;
