# Stockage, moteur et migration

## Isolation
Clé indépendante `mes-finances-midnight-independent-v5`, identité de manifest indépendante `./mes-finances-independent-v5`. Aucune lecture/écriture de `mes-finances-v40-ultimate-local-v1`. Le site doit utiliser une origine distincte pour une isolation complète des installations et service workers.

## Schéma 5
| Champ | Contenu |
|---|---|
| accounts | id, name, cents, date locale de référence, at (horodatage), included (IDs déjà compris dans le solde) |
| entries | id stable, kind expense/income/salary/charge/transfer, cents, account, to éventuel, date, createdAt, status paid/planned |
| charges | modèle de récurrence : id, cents, start/end, interval, unit, account, to éventuel, active, budget |
| carry / closures | reports en centimes, clôtures horodatées, disponible à clôture, report choisi et report antérieur |
| categories / theme | noms de catégories et préférence auto/dark/light |
| warnings | points de migration à rapprocher |
| legacySource | JSON V4 intégral conservé ; les champs hors périmètre restent dans cette archive, sans activation des fonctions exclues |

Les montants sont des entiers en centimes. Les valeurs saisies acceptent point ou virgule et deux décimales au maximum. Les dates financières restent des chaînes AAAA-MM-JJ locales ; les déplacements calendaires utilisent UTC à midi pour éviter la dérive des jours. `createdAt` / `at` sont des horodatages UTC en millisecondes.

## Calcul unique
Solde réel = référence + écritures paid applicables à ce compte, postérieures à la référence et arrivées à leur date. Les deux côtés d'un virement sont calculés dans la même boucle ; aucun crédit indépendant n'est persisté.

Une opération du même jour est exclue si son ID est dans included ; sinon son horodatage de création doit dépasser at. Pour les anciennes références sans heure, at=0 : les écritures datées du même jour sans horodatage restent exclues. Cette incertitude est signalée à la migration ; le rapprochement manuel est nécessaire.

Une suppression ou modification recalcule les mouvements à partir des références. Les opérations déjà incluses dans une référence bancaire ne corrigent pas rétroactivement cette observation : si cette observation était fausse, modifier aussi la référence.

Budget = salaire reçu en N−1 affecté à N − charges réservées Courant + revenus exceptionnels admissibles Courant + report − dépenses variables Courant. Les charges sur Épargne/FNZ ne consomment pas le budget Courant. Les virements ordinaires ne consomment pas le budget ; les virements récurrents classés charges fixes Courant sont réservés une seule fois. Les revenus historiques sans date provenant de V4 sont explicitement marqués legacyBudgetOnly : leur montant déjà déclaré reçu est conservé au budget, sans nouveau crédit bancaire. Un nouveau salaire non reçu ne peut pas être anticipé.

## Récurrences et paiements
Les occurrences ont une clé `chargeID|date`. Confirmer crée un snapshot unique dans entries ; recharger/restaurer ne recrée rien. Annuler change son statut. Le snapshot conserve le montant et les comptes même si le modèle est ensuite modifié/supprimé. Modifier une charge recalcule les réservations historiques comme dans la référence V4 : vérifier les anciens budgets/clôtures après changement. Les clôtures ne sont jamais recalculées silencieusement.

Mensuel : jour initial conservé, tronqué à la fin du mois si nécessaire. Quatre semaines : 28 jours fixes. 1,5 mois : cumul depuis la date de départ, partie entière en mois calendaires puis fraction × 30 jours arrondie ; convention affichée dans le formulaire. Les intervalles jours/semaines sont entiers ; mois minimum 0,5.

## Compatibilité V4
- comptes : balance euros→centimes, date et baselineUpdatedAt conservés ; aucun ancien montant personnel n'est reconnu ni injecté ;
- expenses, incomes et virements manuels : IDs déterministes, dates et comptes conservés ;
- salaries : date de réception quand disponible ; sinon inscription historique au budget sans débit/crédit réel automatique ;
- paidCharges : conversion des paiements avec méta date/heure ; occurrence introuvable signalée et source conservée ;
- v4.confirmed seul : ancienne case ambiguë « déjà réglée », conservée dans la source et signalée, sans inventer un débit ;
- charges : cible FNZ seulement pour le nom historique exact `FNZ Sparkonto` depuis Courant ou une cible explicite ; les autres cibles doivent être vérifiées ;
- carry et closures : conversion euros→centimes ; categories et theme repris ;
- exception d'ouverture historique : uniquement si l'import contient explicitement ses champs non nuls ; aucune constante de solde personnel ;
- autres champs : intégralement conservés dans legacySource ; objectifs/simulateurs restent inactifs conformément au mandat.

La restauration remplace l'état, elle ne fusionne pas les écritures. Avant remplacement, l'ancien état est conservé sous la clé `...-before-import`. Validation des types, comptes connus, dates réelles, montants, identifiants uniques et récurrences avant écriture. Un import invalide ne doit pas remplacer l'état courant. Les fichiers schema 5 se restaurent sans reconversion monétaire.

Les noms de comptes servent d'identifiants pour préserver les anciennes associations ; création possible, renommage/suppression de comptes non proposés pour éviter les réaffectations implicites. Renommer/supprimer une catégorie reclassifie explicitement les opérations concernées.
