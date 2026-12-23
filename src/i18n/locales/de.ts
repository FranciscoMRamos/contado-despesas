import type { Dictionary } from './pt';

export const de: Dictionary = {
  'nav.dashboard': 'Übersicht', 'nav.add': 'Hinzufügen', 'nav.stats': 'Statistik', 'nav.history': 'Verlauf',
  'nav.categories': 'Kategorien', 'nav.settings': 'Optionen', 'nav.voice': 'Sprechen',

  'cat.shopping': 'Einkäufe', 'cat.groceries': 'Lebensmittel', 'cat.restaurants': 'Restaurants', 'cat.home': 'Wohnen',
  'cat.bills': 'Rechnungen', 'cat.transport': 'Verkehr', 'cat.health': 'Gesundheit', 'cat.leisure': 'Freizeit',
  'cat.travel': 'Reisen', 'cat.investments': 'Geldanlagen', 'cat.subscriptions': 'Abos', 'cat.other': 'Sonstiges',

  'common.save': 'Speichern', 'common.cancel': 'Abbrechen', 'common.delete': 'Löschen', 'common.edit': 'Bearbeiten',
  'common.close': 'Schließen', 'common.undo': 'Rückgängig', 'common.all': 'Alle', 'common.today': 'Heute', 'common.yesterday': 'Gestern',
  'common.expenses.one': '{n} Ausgabe', 'common.expenses.few': '{n} Ausgaben', 'common.expenses.many': '{n} Ausgaben', 'common.expenses.other': '{n} Ausgaben',

  'dash.month': 'Ausgegeben im {month}', 'dash.week': 'Diese Woche', 'dash.count': 'Ausgaben diesen Monat', 'dash.countTotal': '{n} insgesamt erfasst',
  'dash.top': 'Größte Kategorie', 'dash.none': 'Noch keine Ausgaben', 'dash.recent': 'Letzte Ausgaben', 'dash.seeAll': 'Alle ansehen',
  'dash.byCategory': 'Nach Kategorie diesen Monat', 'dash.emptyTitle': 'Erfasse deine erste Ausgabe',
  'dash.emptyBody': 'Tippe sie ein oder sag laut, wie viel du wofür ausgegeben hast.', 'dash.demo': 'Mit Beispieldaten ausprobieren',
  'dash.monthEmpty': 'Keine Ausgaben in diesem Monat.',

  'form.new': 'Neue Ausgabe', 'form.edit': 'Ausgabe bearbeiten', 'form.amount': 'Betrag', 'form.description': 'Beschreibung',
  'form.descriptionHint': 'Z. B. Miete, Benzin, Abendessen', 'form.category': 'Kategorie', 'form.date': 'Datum', 'form.notes': 'Notizen (optional)',
  'form.errAmount': 'Gib einen Betrag über null ein, zum Beispiel 12,50.', 'form.errDescription': 'Gib der Ausgabe einen Namen.',
  'form.errCategory': 'Wähle eine Kategorie.', 'form.errDate': 'Wähle ein gültiges Datum.',
  'form.twin': 'Du hast an diesem Tag schon eine gleiche Ausgabe.', 'form.saveAnyway': 'Trotzdem speichern',
  'form.saved': 'Ausgabe gespeichert', 'form.deleted': 'Ausgabe gelöscht', 'form.addAnother': 'Speichern und weitere hinzufügen',

  'voice.title': 'Per Sprache hinzufügen', 'voice.example': '„Füge eine Ausgabe von 50 Euro für Benzin hinzu“', 'voice.tap': 'Zum Sprechen tippen',
  'voice.listening': 'Ich höre zu…', 'voice.stop': 'Zum Beenden tippen', 'voice.heard': 'Verstanden', 'voice.check': 'Prüfen und speichern',
  'voice.again': 'Noch einmal sprechen', 'voice.type': 'Oder Satz eintippen', 'voice.interpret': 'Auswerten',
  'voice.errPermission': 'Kein Zugriff auf das Mikrofon. Erlaube ihn in den Einstellungen des Telefons oder Browsers.',
  'voice.errUnsupported': 'Spracherkennung ist hier nicht verfügbar. Tippe den Satz unten ein.',
  'voice.errSilence': 'Ich habe nichts gehört. Versuch es noch einmal.', 'voice.errNetwork': 'Die Spracherkennung braucht auf diesem Gerät Internet.',
  'voice.errOther': 'Die Spracherkennung ist fehlgeschlagen. Versuch es noch einmal.', 'voice.noAmount': 'Den Betrag habe ich nicht verstanden. Gib ihn unten ein.',

  'stats.week': 'Woche', 'stats.month': 'Monat', 'stats.quarter': 'Quartal', 'stats.semester': 'Halbjahr', 'stats.year': 'Jahr',
  'stats.quarterN': '{n}. Quartal {year}', 'stats.semesterN': '{n}. Halbjahr {year}',
  'stats.prev': 'Vorheriger Zeitraum', 'stats.next': 'Nächster Zeitraum', 'stats.current': 'Zurück zum aktuellen',
  'stats.total': 'Gesamtausgaben', 'stats.count': 'Anzahl der Ausgaben', 'stats.average': 'Durchschnitt pro Tag', 'stats.averageDays': 'über {n} Tage',
  'stats.top': 'Größte Kategorie', 'stats.vs': 'Gegenüber {range}', 'stats.noPrevious': 'Keine Ausgaben: {range}', 'stats.same': 'Gleich',
  'stats.evolution': 'Ausgaben im Verlauf', 'stats.distribution': 'Verteilung nach Kategorie', 'stats.compare': 'Aufgelaufene Ausgaben',
  'stats.thisPeriod': 'Dieser Zeitraum', 'stats.prevPeriod': 'Vorheriger Zeitraum', 'stats.compareYear': 'Mit {year} vergleichen',
  'stats.table': 'Tabelle zeigen', 'stats.chart': 'Diagramm zeigen', 'stats.empty': 'Keine Ausgaben in diesem Zeitraum.', 'stats.rest': 'Übrige',
  'stats.filter': 'Nach Kategorie filtern', 'stats.period': 'Zeitraum', 'stats.accumulated': 'Aufgelaufen', 'stats.day': 'Tag {n}',

  'hist.search': 'Nach Namen suchen', 'hist.from': 'Von', 'hist.to': 'Bis', 'hist.sort': 'Sortieren', 'hist.dateDesc': 'Neueste zuerst',
  'hist.dateAsc': 'Älteste zuerst', 'hist.amountDesc': 'Höchster Betrag', 'hist.amountAsc': 'Niedrigster Betrag', 'hist.clear': 'Filter löschen',
  'hist.none': 'Keine Ausgabe passt zu den Filtern.', 'hist.empty': 'Deine erfassten Ausgaben erscheinen hier.', 'hist.more': 'Mehr anzeigen',
  'hist.anyDate': 'Beliebiges Datum', 'hist.filters': 'Filter',

  'cats.new': 'Neue Kategorie', 'cats.edit': 'Kategorie bearbeiten', 'cats.name': 'Name', 'cats.color': 'Farbe', 'cats.icon': 'Symbol',
  'cats.errName': 'Gib einen Namen ein.', 'cats.errTaken': 'Eine Kategorie mit diesem Namen gibt es schon.', 'cats.deleteTitle': '„{name}“ löschen?',
  'cats.deleteEmpty': 'Diese Kategorie hat keine Ausgaben.', 'cats.deleteMove': 'Die Ausgaben dieser Kategorie gehen nicht verloren. Verschieben nach:',
  'cats.last': 'Mindestens eine Kategorie muss bleiben.', 'cats.deleted': 'Kategorie gelöscht',

  'set.language': 'Sprache', 'set.languageAuto': 'Wie das Gerät ({name})', 'set.theme': 'Darstellung', 'set.themeAuto': 'Wie das Gerät',
  'set.themeLight': 'Hell', 'set.themeDark': 'Dunkel', 'set.voice': 'Spracheingabe', 'set.voiceAuto': 'Gesagtes sofort speichern',
  'set.voiceAutoHint': 'Wenn Betrag und Name erkannt werden, wird die Ausgabe ohne Bestätigung gespeichert. Du kannst das immer rückgängig machen.',
  'set.widget': 'Widget', 'set.widgetHint': 'Bringt die Monatssumme, die Hinzufügen-Taste und das Mikrofon auf den Startbildschirm.',
  'set.widgetAdd': 'Zum Startbildschirm hinzufügen', 'set.widgetManual': 'Halte den Startbildschirm gedrückt, wähle Widgets und suche Contado.',
  'set.install': 'App auf diesem Gerät installieren', 'set.data': 'Deine Daten',
  'set.dataHint': 'Die Ausgaben liegen nur auf diesem Gerät. Exportiere eine Kopie, um sie zu sichern oder auf ein anderes Gerät zu bringen.',
  'set.export': 'Sicherung exportieren', 'set.exportCsv': 'Für Excel exportieren (CSV)', 'set.import': 'Sicherung importieren',
  'set.imported': 'Importierte Ausgaben: {n}', 'set.importError': 'Diese Datei ist keine Contado-Sicherung.',
  'set.exportError': 'Export nicht möglich.', 'set.demoAdd': 'Beispieldaten laden', 'set.demoRemove': 'Beispieldaten entfernen',
  'set.demoRemoved': 'Beispieldaten entfernt', 'set.deleteAll': 'Alle Ausgaben löschen', 'set.deleteAllTitle': 'Alle Ausgaben löschen?',
  'set.deleteAllBody': '{n} werden gelöscht. Ohne Sicherung lassen sie sich nicht wiederherstellen.', 'set.deletedAll': 'Ausgaben gelöscht',
  'set.version': 'Version {v}',

  'err.load': 'Die auf diesem Gerät gespeicherten Daten lassen sich nicht öffnen.', 'err.save': 'Speichern nicht möglich. Versuch es noch einmal.', 'err.reload': 'Noch einmal versuchen',
};
