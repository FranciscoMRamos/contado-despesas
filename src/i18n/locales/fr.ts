import type { Dictionary } from './pt';

export const fr: Dictionary = {
  'nav.dashboard': 'Accueil', 'nav.add': 'Ajouter', 'nav.stats': 'Statistiques', 'nav.history': 'Historique',
  'nav.categories': 'Catégories', 'nav.settings': 'Réglages', 'nav.voice': 'Parler',

  'cat.shopping': 'Achats', 'cat.groceries': 'Alimentation', 'cat.restaurants': 'Restaurants', 'cat.home': 'Maison',
  'cat.bills': 'Factures et services', 'cat.transport': 'Transports', 'cat.health': 'Santé', 'cat.leisure': 'Loisirs',
  'cat.travel': 'Voyages', 'cat.investments': 'Investissements', 'cat.subscriptions': 'Abonnements', 'cat.other': 'Autres',

  'common.save': 'Enregistrer', 'common.cancel': 'Annuler', 'common.delete': 'Supprimer', 'common.edit': 'Modifier',
  'common.close': 'Fermer', 'common.undo': 'Annuler', 'common.all': 'Toutes', 'common.today': 'Aujourd\'hui', 'common.yesterday': 'Hier',
  'common.expenses.one': '{n} dépense', 'common.expenses.few': '{n} dépenses', 'common.expenses.many': '{n} dépenses', 'common.expenses.other': '{n} dépenses',

  'dash.month': 'Dépensé en {month}', 'dash.week': 'Cette semaine', 'dash.count': 'Dépenses ce mois-ci', 'dash.countTotal': '{n} enregistrées au total',
  'dash.top': 'Première catégorie', 'dash.none': 'Pas encore de dépenses', 'dash.recent': 'Dernières dépenses', 'dash.seeAll': 'Tout voir',
  'dash.byCategory': 'Par catégorie ce mois-ci', 'dash.emptyTitle': 'Enregistrez votre première dépense',
  'dash.emptyBody': 'Écrivez-la ou dites à voix haute combien vous avez dépensé et pour quoi.', 'dash.demo': 'Essayer avec des données de démonstration',
  'dash.monthEmpty': 'Aucune dépense ce mois-ci.',

  'form.new': 'Nouvelle dépense', 'form.edit': 'Modifier la dépense', 'form.amount': 'Montant', 'form.description': 'Description',
  'form.descriptionHint': 'Ex. : Loyer, Essence, Dîner', 'form.category': 'Catégorie', 'form.date': 'Date', 'form.notes': 'Notes (facultatif)',
  'form.errAmount': 'Saisissez un montant supérieur à zéro, par exemple 12,50.', 'form.errDescription': 'Donnez un nom à la dépense.',
  'form.errCategory': 'Choisissez une catégorie.', 'form.errDate': 'Choisissez une date valide.',
  'form.twin': 'Vous avez déjà une dépense identique ce jour-là.', 'form.saveAnyway': 'Enregistrer quand même',
  'form.saved': 'Dépense enregistrée', 'form.deleted': 'Dépense supprimée', 'form.addAnother': 'Enregistrer et en ajouter une autre',

  'voice.title': 'Ajouter à la voix', 'voice.example': '« Ajoute une dépense de 50 euros pour essence »', 'voice.tap': 'Touchez pour parler',
  'voice.listening': 'J\'écoute…', 'voice.stop': 'Touchez pour terminer', 'voice.heard': 'J\'ai entendu', 'voice.check': 'Vérifiez et enregistrez',
  'voice.again': 'Parler à nouveau', 'voice.type': 'Ou écrivez la phrase', 'voice.interpret': 'Interpréter',
  'voice.errPermission': 'Pas d\'accès au micro. Autorisez-le dans les réglages du téléphone ou du navigateur.',
  'voice.errUnsupported': 'La reconnaissance vocale n’est pas disponible ici. Écrivez la phrase ci-dessous.',
  'voice.errSilence': 'Je n\'ai rien entendu. Réessayez.', 'voice.errNetwork': 'La reconnaissance vocale nécessite internet sur cet appareil.',
  'voice.errOther': 'La reconnaissance vocale a échoué. Réessayez.', 'voice.noAmount': 'Je n\'ai pas compris le montant. Saisissez-le ci-dessous.',

  'stats.week': 'Semaine', 'stats.month': 'Mois', 'stats.quarter': 'Trimestre', 'stats.semester': 'Semestre', 'stats.year': 'Année',
  'stats.quarterN': 'Trimestre {n} de {year}', 'stats.semesterN': 'Semestre {n} de {year}',
  'stats.prev': 'Période précédente', 'stats.next': 'Période suivante', 'stats.current': 'Revenir à l\'actuelle',
  'stats.total': 'Total dépensé', 'stats.count': 'Nombre de dépenses', 'stats.average': 'Moyenne par jour', 'stats.averageDays': 'sur {n} jours',
  'stats.top': 'Première catégorie', 'stats.vs': 'Par rapport à {range}', 'stats.noPrevious': 'Aucune dépense : {range}', 'stats.same': 'Identique',
  'stats.evolution': 'Évolution des dépenses', 'stats.distribution': 'Répartition par catégorie', 'stats.compare': 'Dépenses cumulées',
  'stats.thisPeriod': 'Cette période', 'stats.prevPeriod': 'Période précédente', 'stats.compareYear': 'Comparer avec {year}',
  'stats.table': 'Voir le tableau', 'stats.chart': 'Voir le graphique', 'stats.empty': 'Aucune dépense sur cette période.', 'stats.rest': 'Restantes',
  'stats.filter': 'Filtrer par catégorie', 'stats.period': 'Période', 'stats.accumulated': 'Cumul', 'stats.day': 'Jour {n}',

  'hist.search': 'Rechercher par nom', 'hist.from': 'Du', 'hist.to': 'Au', 'hist.sort': 'Trier', 'hist.dateDesc': 'Plus récentes',
  'hist.dateAsc': 'Plus anciennes', 'hist.amountDesc': 'Montant le plus élevé', 'hist.amountAsc': 'Montant le plus bas', 'hist.clear': 'Effacer les filtres',
  'hist.none': 'Aucune dépense ne correspond aux filtres.', 'hist.empty': 'Les dépenses enregistrées apparaîtront ici.', 'hist.more': 'Afficher plus',
  'hist.anyDate': 'Toutes les dates', 'hist.filters': 'Filtres',

  'cats.new': 'Nouvelle catégorie', 'cats.edit': 'Modifier la catégorie', 'cats.name': 'Nom', 'cats.color': 'Couleur', 'cats.icon': 'Icône',
  'cats.errName': 'Saisissez un nom.', 'cats.errTaken': 'Une catégorie porte déjà ce nom.', 'cats.deleteTitle': 'Supprimer « {name} » ?',
  'cats.deleteEmpty': 'Cette catégorie n\'a aucune dépense.', 'cats.deleteMove': 'Les dépenses de cette catégorie ne sont pas perdues. Elles passent dans :',
  'cats.last': 'Vous devez garder au moins une catégorie.', 'cats.deleted': 'Catégorie supprimée',

  'set.language': 'Langue', 'set.languageAuto': 'De l\'appareil ({name})', 'set.theme': 'Apparence', 'set.themeAuto': 'De l\'appareil',
  'set.themeLight': 'Clair', 'set.themeDark': 'Sombre', 'set.voice': 'Voix', 'set.voiceAuto': 'Enregistrer tout de suite ce que je dis',
  'set.voiceAutoHint': 'Quand le montant et le nom sont reconnus, la dépense est enregistrée sans confirmation. Vous pouvez toujours annuler.',
  'set.widget': 'Widget', 'set.widgetHint': 'Place le total du mois, le bouton d\'ajout et le micro sur l\'écran d\'accueil.',
  'set.widgetAdd': 'Ajouter à l\'écran d\'accueil', 'set.widgetManual': 'Appuyez longuement sur l\'écran d\'accueil, choisissez Widgets et cherchez Contado.',
  'set.install': 'Installer l\'app sur cet appareil', 'set.data': 'Vos données',
  'set.dataHint': 'Les dépenses sont conservées uniquement sur cet appareil. Exportez une copie pour les transférer ou les protéger.',
  'set.export': 'Exporter une sauvegarde', 'set.exportCsv': 'Exporter vers Excel (CSV)', 'set.import': 'Importer une sauvegarde',
  'set.imported': 'Dépenses importées : {n}', 'set.importError': 'Ce fichier n\'est pas une sauvegarde de Contado.',
  'set.exportError': 'Exportation impossible.', 'set.demoAdd': 'Charger des données de démonstration', 'set.demoRemove': 'Retirer les données de démonstration',
  'set.demoRemoved': 'Données de démonstration retirées', 'set.deleteAll': 'Supprimer toutes les dépenses', 'set.deleteAllTitle': 'Supprimer toutes les dépenses ?',
  'set.deleteAllBody': '{n} à supprimer. Impossible de les récupérer sans sauvegarde.', 'set.deletedAll': 'Dépenses supprimées',
  'set.version': 'Version {v}',

  'err.load': 'Impossible d\'ouvrir les données enregistrées sur cet appareil.', 'err.save': 'Enregistrement impossible. Réessayez.', 'err.reload': 'Réessayer',
};
