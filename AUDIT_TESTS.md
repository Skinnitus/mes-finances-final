# Audit de livraison — Mes Finances Midnight Bordeaux
Date : 4 novembre 2026. Version indépendante 5.0.0. Aucune modification ni publication du dépôt officiel. Données fictives uniquement.

## Référence et méthode
Les deux packs et l'archive imbriquée passent leur contrôle ZIP. Les archives de référence et les données fictives des deux packs sont identiques octet pour octet. La seule différence des cahiers est la confirmation de présence du concept art dans le pack enrichi. Le cahier a été lu intégralement avant développement, puis le code V4, son stockage, son service worker et la planche graphique originale ont été examinés. La matrice figure dans MATRICE_FONCTIONS.md. Le dépôt officiel actuel n'a pas été fourni : son identité exacte avec cette référence ne peut pas être garantie.

## Tests exécutés
| Domaine | Résultat et preuve |
|---|---|
| Calculs | 15 scénarios Node exécutés avec assertions : salaires N→N+1, exclusion du salaire non reçu, rentrées sur les trois comptes, dépenses inverses, confirmations, virements, clôtures, références horodatées, calendrier de récurrences, montants en centimes, migration et validation. Tous passent. |
| Salaire | Crédit réel à réception si postérieur à la référence ; budget du mois suivant seulement. Ancien salaire antérieur à la référence exclu du solde réel. |
| Paiements et virements | Prévu sans débit ; confirmation unique ; annulation ; snapshot du paiement conservé après suppression de la récurrence ; patrimoine constant pour le virement Courant→FNZ de 70 €. |
| Reports | Total, partiel, zéro, remplacement de clôture et réouverture sans crédit bancaire. |
| Référence même jour | Écriture antérieure incluse, écriture ultérieure appliquée ; restauration identique. |
| Dates | 31 janvier→29 février→31 mars ; quatre semaines ; 1,5 mois ; décembre→janvier. |
| Migration fictive V4 | 1 000 € affectés au budget − 270 € charges − 50 € variable = 680 €. Solde Courant de référence 500 € non recrédité par le salaire sans date. JSON source complet préservé. |
| Sauvegarde, exécution navigateur | Import réel du JSON fictif via sélecteur de fichier avec avertissement ; export JSON réellement téléchargé et ouvert/validé ; ce même fichier réimporté ; reste à vivre 680 € vérifié après restauration. |
| Navigation navigateur | Accueil et dix rubriques secondaires ouvertes ; aucune page vide observée ; formulaire de salaire, charge, confirmation, dépense, édition et suppression exécutés avec données fictives. |
| Parcours financier navigateur | Salaire fictif 1 000 €, charge 200 €, reste 800 € ; dépense 50 €, reste 750 € ; modification à 40 € puis suppression vérifiées dans la liste ; anneau et histogramme alimentés. |
| Rendu | Chrome distant, largeur ordinateur environ 1 350 px ; cadres responsive de 360, 390 et 800 px, thèmes clair et sombre. Navigation basse mobile ; sidebar et grille sur tablette/ordinateur. Dimensions du document vérifiées sans débordement horizontal à 360/390/800. |
| PWA, tests du code du worker | 5 contrôles par exécution du worker dans un environnement simulé : fichiers précachés existants, activation explicite, conservation des caches étrangers, navigation et moteur hors ligne sous sous-chemin. Tous passent. |
| Vérification syntaxe | engine.js, app.js et sw.js vérifiés par Node. |

## Corrections issues des contrôles
- Suppression des calculs de soldes superposés et des ajustements personnels codés en dur de la référence.
- Source unique d'écritures ; paiement conservé indépendamment du modèle de charge.
- Montants en centimes ; références bancaires et budget séparés.
- La migration conserve le JSON source, refuse une structure invalide et n'applique aucune réconciliation personnalisée.
- Recadrage visuel de la bannière existante pour masquer son ancien texte ; aucune nouvelle image générée.
- Correction de la carte principale sur tablette et de l'affichage d'un destinataire de virement sur les autres opérations.
- Cache cohérent du shell ; nouvelle version activée explicitement depuis Paramètres, sans mélanger HTML nouveau et ancien JavaScript.

## Limites de vérification — à ne pas confondre avec une validation réussie
- Aucun Samsung physique disponible ici. L'installation Android, le clavier Android, le toucher réel, le mode avion et la mise à jour de la PWA installée restent à valider sur le site de test HTTPS. L'aperçu HTTP disponible ne propose pas l'API Service Worker : les tests worker sont simulés, pas une preuve de fonctionnement en mode avion sur téléphone.
- GitHub Pages et Cloudflare Pages n'ont pas été déployés dans cette mission. Les chemins relatifs et le scope sont vérifiés dans le code et les tests worker ; contrôle réel après déploiement requis.
- Export/import en navigateur vérifié avec données fictives. Aucune sauvegarde financière personnelle importée. Aucun test de sauvegarde corrompue volumineuse ou de quota disque sur Samsung.
- Le sélecteur CSV et la fonction d'export sont implémentés ; le téléchargement CSV n'a pas fait l'objet d'un aller-retour sur Samsung.
- Les champs sont labellisés, le focus visible et les dialogues natifs ferment avec Échap ; pas d'audit complet avec lecteur d'écran ni de certification d'accessibilité.
- Les polices utilisent une pile locale Inter/Manrope/system-ui ; les fontes Inter/Manrope ne sont pas distribuées dans ce ZIP. Sur un appareil qui ne les possède pas, la fonte système est utilisée. La disposition a été contrôlée avec ce repli.

## Décision
Livraison unique du code déployable pour un environnement de test indépendant. Validation de production non prononcée : terminer le contrôle Samsung/HTTPS et le rapprochement d'une copie des données avant toute migration officielle.

## Correctif de navigation après le premier déploiement Samsung
Le site renvoie ERR_FAILED sur Chrome normal/privé et deux réseaux. Le déploiement Cloudflare est réussi. Défaut identifié dans le code livré : le cache de index.html peut conserver une réponse ayant suivi une redirection, incompatible avec certaines navigations. Cause exacte sur le site non observée directement (accès navigateur de vérification bloqué).

Le worker corrigé met en cache la racine canonique et reconstruit une Response sans historique de redirection. Activation immédiate pour remplacer le worker défaillant ; aucune lecture ou suppression du localStorage. Le cache absent et le réseau coupé produisent une page explicite.

Sept contrôles supplémentaires exécutés sous Node avec serveur HTTP local réel : redirection 308 index.html→racine reproduite, précache complet, activation/récupération, navigation hors ligne sans redirected, neutralisation d'une ancienne réponse redirigée, fallback explicite 503, moteur JS hors ligne. Les 15 scénarios financiers repassent. La vérification sur le domaine déployé et Samsung reste nécessaire après remplacement de sw.js.
