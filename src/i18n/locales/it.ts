import type { Dictionary } from './pt';

export const it: Dictionary = {
  'nav.dashboard': 'Home', 'nav.add': 'Aggiungi', 'nav.stats': 'Statistiche', 'nav.history': 'Cronologia',
  'nav.categories': 'Categorie', 'nav.settings': 'Impostazioni', 'nav.voice': 'Parla',

  'cat.shopping': 'Acquisti', 'cat.groceries': 'Alimentari', 'cat.restaurants': 'Ristoranti', 'cat.home': 'Casa',
  'cat.bills': 'Bollette e servizi', 'cat.transport': 'Trasporti', 'cat.health': 'Salute', 'cat.leisure': 'Tempo libero',
  'cat.travel': 'Viaggi', 'cat.investments': 'Investimenti', 'cat.subscriptions': 'Abbonamenti', 'cat.other': 'Altro',

  'common.save': 'Salva', 'common.cancel': 'Annulla', 'common.delete': 'Elimina', 'common.edit': 'Modifica',
  'common.close': 'Chiudi', 'common.undo': 'Annulla', 'common.all': 'Tutte', 'common.today': 'Oggi', 'common.yesterday': 'Ieri',
  'common.expenses.one': '{n} spesa', 'common.expenses.few': '{n} spese', 'common.expenses.many': '{n} spese', 'common.expenses.other': '{n} spese',

  'dash.month': 'Speso a {month}', 'dash.week': 'Questa settimana', 'dash.count': 'Spese questo mese', 'dash.countTotal': '{n} registrate in totale',
  'dash.top': 'Categoria principale', 'dash.none': 'Ancora nessuna spesa', 'dash.recent': 'Ultime spese', 'dash.seeAll': 'Vedi tutte',
  'dash.byCategory': 'Per categoria questo mese', 'dash.emptyTitle': 'Registra la tua prima spesa',
  'dash.emptyBody': 'Scrivila o di\' ad alta voce quanto hai speso e per cosa.', 'dash.demo': 'Prova con dati dimostrativi',
  'dash.monthEmpty': 'Nessuna spesa questo mese.',

  'form.new': 'Nuova spesa', 'form.edit': 'Modifica spesa', 'form.amount': 'Importo', 'form.description': 'Descrizione',
  'form.descriptionHint': 'Es.: Affitto, Benzina, Cena', 'form.category': 'Categoria', 'form.date': 'Data', 'form.notes': 'Note (facoltative)',
  'form.errAmount': 'Inserisci un importo maggiore di zero, ad esempio 12,50.', 'form.errDescription': 'Inserisci un nome per la spesa.',
  'form.errCategory': 'Scegli una categoria.', 'form.errDate': 'Scegli una data valida.',
  'form.twin': 'Hai già una spesa uguale in questo giorno.', 'form.saveAnyway': 'Salva comunque',
  'form.saved': 'Spesa salvata', 'form.deleted': 'Spesa eliminata', 'form.addAnother': 'Salva e aggiungi un\'altra',

  'voice.title': 'Aggiungi a voce', 'voice.example': '"Aggiungi una spesa di 50 euro per benzina"', 'voice.tap': 'Tocca per parlare',
  'voice.listening': 'In ascolto…', 'voice.stop': 'Tocca per terminare', 'voice.heard': 'Ho sentito', 'voice.check': 'Controlla e salva',
  'voice.again': 'Parla di nuovo', 'voice.type': 'Oppure scrivi la frase', 'voice.interpret': 'Interpreta',
  'voice.errPermission': 'Nessun accesso al microfono. Autorizzalo nelle impostazioni del telefono o del browser.',
  'voice.errUnsupported': 'Il riconoscimento vocale non è disponibile qui. Scrivi la frase qui sotto.',
  'voice.errSilence': 'Non ho sentito nulla. Riprova.', 'voice.errNetwork': 'Il riconoscimento vocale richiede internet su questo dispositivo.',
  'voice.errOther': 'Il riconoscimento vocale non è riuscito. Riprova.', 'voice.noAmount': 'Non ho capito l\'importo. Scrivilo qui sotto.',

  'stats.week': 'Settimana', 'stats.month': 'Mese', 'stats.quarter': 'Trimestre', 'stats.semester': 'Semestre', 'stats.year': 'Anno',
  'stats.quarterN': '{n}º trimestre {year}', 'stats.semesterN': '{n}º semestre {year}',
  'stats.prev': 'Periodo precedente', 'stats.next': 'Periodo successivo', 'stats.current': 'Torna a quello attuale',
  'stats.total': 'Totale speso', 'stats.count': 'Numero di spese', 'stats.average': 'Media al giorno', 'stats.averageDays': 'su {n} giorni',
  'stats.top': 'Categoria principale', 'stats.vs': 'Rispetto a {range}', 'stats.noPrevious': 'Nessuna spesa in {range}', 'stats.same': 'Uguale',
  'stats.evolution': 'Andamento delle spese', 'stats.distribution': 'Suddivisione per categoria', 'stats.compare': 'Spesa cumulata',
  'stats.thisPeriod': 'Questo periodo', 'stats.prevPeriod': 'Periodo precedente', 'stats.compareYear': 'Confronta con il {year}',
  'stats.table': 'Vedi tabella', 'stats.chart': 'Vedi grafico', 'stats.empty': 'Nessuna spesa in questo periodo.', 'stats.rest': 'Restanti',
  'stats.filter': 'Filtra per categoria', 'stats.period': 'Periodo', 'stats.accumulated': 'Cumulato', 'stats.day': 'Giorno {n}',

  'hist.search': 'Cerca per nome', 'hist.from': 'Dal', 'hist.to': 'Al', 'hist.sort': 'Ordina', 'hist.dateDesc': 'Più recenti',
  'hist.dateAsc': 'Meno recenti', 'hist.amountDesc': 'Importo maggiore', 'hist.amountAsc': 'Importo minore', 'hist.clear': 'Rimuovi filtri',
  'hist.none': 'Nessuna spesa corrisponde ai filtri.', 'hist.empty': 'Le spese che registri compariranno qui.', 'hist.more': 'Mostra altre',
  'hist.anyDate': 'Qualsiasi data', 'hist.filters': 'Filtri',

  'cats.new': 'Nuova categoria', 'cats.edit': 'Modifica categoria', 'cats.name': 'Nome', 'cats.color': 'Colore', 'cats.icon': 'Icona',
  'cats.errName': 'Inserisci un nome.', 'cats.errTaken': 'Esiste già una categoria con questo nome.', 'cats.deleteTitle': 'Eliminare "{name}"?',
  'cats.deleteEmpty': 'Questa categoria non ha spese.', 'cats.deleteMove': 'Le spese di questa categoria non vanno perse. Passano a:',
  'cats.last': 'Devi mantenere almeno una categoria.', 'cats.deleted': 'Categoria eliminata',

  'set.language': 'Lingua', 'set.languageAuto': 'Del dispositivo ({name})', 'set.theme': 'Aspetto', 'set.themeAuto': 'Del dispositivo',
  'set.themeLight': 'Chiaro', 'set.themeDark': 'Scuro', 'set.voice': 'Voce', 'set.voiceAuto': 'Salva subito quello che dico',
  'set.voiceAutoHint': 'Quando importo e nome vengono riconosciuti, la spesa è salvata senza conferma. Puoi sempre annullare.',
  'set.widget': 'Widget', 'set.widgetHint': 'Mette il totale del mese, il pulsante per aggiungere e il microfono nella schermata Home.',
  'set.widgetAdd': 'Aggiungi alla schermata Home', 'set.widgetManual': 'Tieni premuta la schermata Home, scegli Widget e cerca Contado.',
  'set.install': 'Installa l\'app su questo dispositivo', 'set.data': 'I tuoi dati',
  'set.dataHint': 'Le spese sono salvate solo su questo dispositivo. Esporta una copia per spostarle su un altro o per proteggerle.',
  'set.export': 'Esporta backup', 'set.exportCsv': 'Esporta in Excel (CSV)', 'set.import': 'Importa backup',
  'set.imported': 'Spese importate: {n}', 'set.importError': 'Questo file non è un backup di Contado.',
  'set.exportError': 'Impossibile esportare.', 'set.demoAdd': 'Carica dati dimostrativi', 'set.demoRemove': 'Rimuovi dati dimostrativi',
  'set.demoRemoved': 'Dati dimostrativi rimossi', 'set.deleteAll': 'Elimina tutte le spese', 'set.deleteAllTitle': 'Eliminare tutte le spese?',
  'set.deleteAllBody': 'Verranno eliminate {n}. Senza un backup non si possono recuperare.', 'set.deletedAll': 'Spese eliminate',
  'set.version': 'Versione {v}',

  'err.load': 'Impossibile aprire i dati salvati su questo dispositivo.', 'err.save': 'Impossibile salvare. Riprova.', 'err.reload': 'Riprova',
};
