# Matrice de refonte
| Fonction V4 | Nouvelle vue | Règle / risque traité |
|---|---|---|
| Budget quotidien, salaire, report | Accueil, Revenus, Clôture | Salaire N → N+1 ; report sans mouvement bancaire |
| Dépenses, catégories, recherche, CSV | Dépenses, Analyse, Catégories | Compte choisi, centimes, filtres ; virements exclus des graphiques |
| Comptes, références, journal | Comptes | Une seule liste d'écritures ; référence horodatée et écritures incluses |
| Récurrences et confirmations | Charges, Calendrier | Prévu ≠ payé ; paiement mémorisé indépendamment des modifications de charge |
| Virements FNZ et manuels | Virements | Confirmation explicite ; patrimoine constant |
| JSON V4, thèmes, confidentialité | Paramètres | Migration explicite, archive source conservée, sauvegarde avant remplacement |
| Prévision bancaire | Comptes | Solde réel et après échéances séparés, aucun salaire anticipé |
| Calendrier et graphiques | Calendrier, Analyse, Accueil | Grille et diagrammes calculés sur les données |

La référence jointe comporte des enveloppes de fonctions empilées, plusieurs calculs de solde, des confirmations concurrentes et des ajustements personnels codés en dur. La refonte utilise un moteur commun sans ces constantes. La copie du dépôt officiel n'a pas été fournie : aucune identité avec la production actuelle n'est garantie. Aucune connexion au dépôt officiel.
