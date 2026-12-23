import type { Dictionary } from './pt';

export const es: Dictionary = {
  'nav.dashboard': 'Inicio', 'nav.add': 'Añadir', 'nav.stats': 'Estadísticas', 'nav.history': 'Historial',
  'nav.categories': 'Categorías', 'nav.settings': 'Ajustes', 'nav.voice': 'Hablar',

  'cat.shopping': 'Compras', 'cat.groceries': 'Alimentación', 'cat.restaurants': 'Restaurantes', 'cat.home': 'Casa',
  'cat.bills': 'Facturas y servicios', 'cat.transport': 'Transporte', 'cat.health': 'Salud', 'cat.leisure': 'Ocio',
  'cat.travel': 'Viajes', 'cat.investments': 'Inversiones', 'cat.subscriptions': 'Suscripciones', 'cat.other': 'Otros',

  'common.save': 'Guardar', 'common.cancel': 'Cancelar', 'common.delete': 'Eliminar', 'common.edit': 'Editar',
  'common.close': 'Cerrar', 'common.undo': 'Deshacer', 'common.all': 'Todas', 'common.today': 'Hoy', 'common.yesterday': 'Ayer',
  'common.expenses.one': '{n} gasto', 'common.expenses.few': '{n} gastos', 'common.expenses.many': '{n} gastos', 'common.expenses.other': '{n} gastos',

  'dash.month': 'Gastado en {month}', 'dash.week': 'Esta semana', 'dash.count': 'Gastos este mes', 'dash.countTotal': '{n} registrados en total',
  'dash.top': 'Mayor categoría', 'dash.none': 'Aún sin gastos', 'dash.recent': 'Últimos gastos', 'dash.seeAll': 'Ver todos',
  'dash.byCategory': 'Por categoría este mes', 'dash.emptyTitle': 'Registra tu primer gasto',
  'dash.emptyBody': 'Escríbelo o di en voz alta cuánto has gastado y en qué.', 'dash.demo': 'Probar con datos de demostración',
  'dash.monthEmpty': 'Sin gastos este mes.',

  'form.new': 'Nuevo gasto', 'form.edit': 'Editar gasto', 'form.amount': 'Importe', 'form.description': 'Descripción',
  'form.descriptionHint': 'Ej.: Alquiler, Gasolina, Cena', 'form.category': 'Categoría', 'form.date': 'Fecha', 'form.notes': 'Notas (opcional)',
  'form.errAmount': 'Escribe un importe mayor que cero, por ejemplo 12,50.', 'form.errDescription': 'Escribe un nombre para el gasto.',
  'form.errCategory': 'Elige una categoría.', 'form.errDate': 'Elige una fecha válida.',
  'form.twin': 'Ya tienes un gasto igual este día.', 'form.saveAnyway': 'Guardar de todos modos',
  'form.saved': 'Gasto guardado', 'form.deleted': 'Gasto eliminado', 'form.addAnother': 'Guardar y añadir otro',

  'voice.title': 'Añadir por voz', 'voice.example': '"Añade un gasto de 50 euros para gasolina"', 'voice.tap': 'Toca para hablar',
  'voice.listening': 'Escuchando…', 'voice.stop': 'Toca para terminar', 'voice.heard': 'He oído', 'voice.check': 'Revisa y guarda',
  'voice.again': 'Hablar otra vez', 'voice.type': 'O escribe la frase', 'voice.interpret': 'Interpretar',
  'voice.errPermission': 'Sin acceso al micrófono. Autorízalo en los ajustes del teléfono o del navegador.',
  'voice.errUnsupported': 'El reconocimiento de voz no está disponible aquí. Escribe la frase abajo.',
  'voice.errSilence': 'No he oído nada. Inténtalo otra vez.', 'voice.errNetwork': 'El reconocimiento de voz necesita internet en este dispositivo.',
  'voice.errOther': 'El reconocimiento de voz ha fallado. Inténtalo otra vez.', 'voice.noAmount': 'No he entendido el importe. Escríbelo abajo.',

  'stats.week': 'Semana', 'stats.month': 'Mes', 'stats.quarter': 'Trimestre', 'stats.semester': 'Semestre', 'stats.year': 'Año',
  'stats.quarterN': '{n}.º trimestre de {year}', 'stats.semesterN': '{n}.º semestre de {year}',
  'stats.prev': 'Periodo anterior', 'stats.next': 'Periodo siguiente', 'stats.current': 'Volver al actual',
  'stats.total': 'Total gastado', 'stats.count': 'Número de gastos', 'stats.average': 'Media por día', 'stats.averageDays': 'en {n} días',
  'stats.top': 'Mayor categoría', 'stats.vs': 'Frente a {range}', 'stats.noPrevious': 'Sin gastos en {range}', 'stats.same': 'Igual',
  'stats.evolution': 'Evolución de los gastos', 'stats.distribution': 'Distribución por categoría', 'stats.compare': 'Gasto acumulado',
  'stats.thisPeriod': 'Este periodo', 'stats.prevPeriod': 'Periodo anterior', 'stats.compareYear': 'Comparar con {year}',
  'stats.table': 'Ver tabla', 'stats.chart': 'Ver gráfico', 'stats.empty': 'Sin gastos en este periodo.', 'stats.rest': 'Restantes',
  'stats.filter': 'Filtrar por categoría', 'stats.period': 'Periodo', 'stats.accumulated': 'Acumulado', 'stats.day': 'Día {n}',

  'hist.search': 'Buscar por nombre', 'hist.from': 'Desde', 'hist.to': 'Hasta', 'hist.sort': 'Ordenar', 'hist.dateDesc': 'Más recientes',
  'hist.dateAsc': 'Más antiguos', 'hist.amountDesc': 'Mayor importe', 'hist.amountAsc': 'Menor importe', 'hist.clear': 'Quitar filtros',
  'hist.none': 'Ningún gasto coincide con los filtros.', 'hist.empty': 'Los gastos que registres aparecerán aquí.', 'hist.more': 'Mostrar más',
  'hist.anyDate': 'Cualquier fecha', 'hist.filters': 'Filtros',

  'cats.new': 'Nueva categoría', 'cats.edit': 'Editar categoría', 'cats.name': 'Nombre', 'cats.color': 'Color', 'cats.icon': 'Icono',
  'cats.errName': 'Escribe un nombre.', 'cats.errTaken': 'Ya existe una categoría con ese nombre.', 'cats.deleteTitle': '¿Eliminar "{name}"?',
  'cats.deleteEmpty': 'Esta categoría no tiene gastos.', 'cats.deleteMove': 'Los gastos de esta categoría no se pierden. Pasan a:',
  'cats.last': 'Tienes que conservar al menos una categoría.', 'cats.deleted': 'Categoría eliminada',

  'set.language': 'Idioma', 'set.languageAuto': 'Del dispositivo ({name})', 'set.theme': 'Aspecto', 'set.themeAuto': 'Del dispositivo',
  'set.themeLight': 'Claro', 'set.themeDark': 'Oscuro', 'set.voice': 'Voz', 'set.voiceAuto': 'Guardar al momento lo que diga',
  'set.voiceAutoHint': 'Cuando se reconocen el importe y el nombre, el gasto se guarda sin confirmación. Siempre puedes deshacerlo.',
  'set.widget': 'Widget', 'set.widgetHint': 'Pone el total del mes, el botón de añadir y el micrófono en la pantalla de inicio.',
  'set.widgetAdd': 'Poner en la pantalla de inicio', 'set.widgetManual': 'Mantén pulsada la pantalla de inicio, elige Widgets y busca Contado.',
  'set.install': 'Instalar la app en este dispositivo', 'set.data': 'Tus datos',
  'set.dataHint': 'Los gastos se guardan solo en este dispositivo. Exporta una copia para pasarlos a otro o protegerlos.',
  'set.export': 'Exportar copia de seguridad', 'set.exportCsv': 'Exportar a Excel (CSV)', 'set.import': 'Importar copia de seguridad',
  'set.imported': 'Gastos importados: {n}', 'set.importError': 'Este archivo no es una copia de seguridad de Contado.',
  'set.exportError': 'No se ha podido exportar.', 'set.demoAdd': 'Cargar datos de demostración', 'set.demoRemove': 'Quitar datos de demostración',
  'set.demoRemoved': 'Datos de demostración eliminados', 'set.deleteAll': 'Eliminar todos los gastos', 'set.deleteAllTitle': '¿Eliminar todos los gastos?',
  'set.deleteAllBody': 'Se van a eliminar {n}. No se pueden recuperar sin una copia de seguridad.', 'set.deletedAll': 'Gastos eliminados',
  'set.version': 'Versión {v}',

  'err.load': 'No se han podido abrir los datos guardados en este dispositivo.', 'err.save': 'No se ha podido guardar. Inténtalo otra vez.', 'err.reload': 'Intentar otra vez',
};
