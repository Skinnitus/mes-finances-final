# Déployer la version indépendante

## 1. Préserver l'officiel
Conserver l'ancienne PWA installée, son dépôt et son URL. Exporter son JSON et garder une copie hors du téléphone. Le ZIP livré ne contient aucune donnée bancaire personnelle. Ne pas publier de sauvegarde personnelle dans GitHub, Cloudflare ou dans le dossier de l'application.

## 2. Nouveau site de test
Créer un dépôt distinct, par exemple `mes-finances-midnight-test`, ou utiliser un dépôt de test vide. Extraire le ZIP ; les fichiers index.html, engine.js, app.js, style.css, sw.js, manifest.webmanifest, les deux icônes et mountain-banner.jpg sont directement à la racine. Aucun dossier assets/fonts à recréer. Les fichiers Markdown documentent la livraison. Le dossier tests peut rester privé ou être conservé pour reproduire les contrôles.

### GitHub Pages
Envoyer les fichiers à la racine du nouveau dépôt. Settings → Pages → Deploy from a branch → branche choisie → dossier root. Attendre la réussite du déploiement. L'application utilise des chemins relatifs pour rester dans le sous-chemin du dépôt. Ne pas toucher au dépôt `mes-finances` officiel.

### Cloudflare Pages
Créer un nouveau projet connecté au dépôt de test. Application statique sans framework, sans commande de build ; dossier de sortie à la racine selon l'écran de configuration. Vérifier que le déploiement contient index.html à sa racine. Un envoi direct des fichiers statiques est aussi possible. Ne pas reconnecter le projet officiel.

## 3. Contrôle Samsung obligatoire
1. Ouvrir l'URL de TEST en HTTPS dans Chrome Samsung. Vérifier le titre « TEST INDÉPENDANT » et une application initialement vide.
2. Dans Paramètres, importer uniquement DONNEES_TEST_FICTIVES.json fourni dans le dossier tests. Vérifier novembre 2026 : budget 680 €, Courant 500 €, Épargne 1 000 €, FNZ 100 €. Les deux charges sont prévues ; le salaire historique ne recrédite pas les comptes. La dépense du 5 novembre reste postérieure au 4 novembre et ne débite le réel qu'à sa date.
3. Modifier la charge FNZ fictive : choisir « Virement vers FNZ Sparkonto », car son nom fictif n'est pas le nom exact reconnu dans les anciens fichiers. La cible est désormais explicite, jamais déduite librement du libellé.
4. Confirmer ce virement : débit/crédit uniques ; patrimoine inchangé. Annuler puis recharger pour vérifier le retour.
5. Créer une dépense Courant de 10 € puis la supprimer : budget revenu à 680 €. Tester également Épargne et FNZ sans impact sur le budget Courant.
6. Exporter un JSON, le restaurer et comparer comptes, budget, charges, catégories et journal. L'état précédant l'import peut être restauré dans Paramètres.
7. Installer « Finances Test » depuis Chrome. Ouvrir chaque rubrique en ligne, fermer, activer le mode avion et rouvrir la PWA ; contrôler navigation et données. Désactiver ensuite le mode avion.
8. Vérifier clair/sombre/système, clavier des formulaires, calendrier précédent/suivant, graphiques et écran masqué. Vérifier aussi le résultat sur tablette/ordinateur, sans déploiement distinct.

## 4. Références et migration prudente
Une référence bancaire est un solde déjà observé, pas un budget. Les références initiales à zéro servent seulement au démarrage : saisir les vraies références dans la copie de test avant d'interpréter les soldes. Pour une référence du même jour, indiquer l'heure afin de distinguer les opérations déjà incluses.

Importer une sauvegarde personnelle seulement localement sur le site de test et avec décision explicite de son propriétaire. La conversion préserve la source intégrale dans `legacySource`. Lire tous les avertissements ; vérifier les anciens salaires sans date, les cases « déjà réglée », les paiements dont la charge source a disparu, les références du même jour et les destinataires des anciens virements récurrents.

Le nouveau JSON schema 5 est restaurable dans cette refonte ; il n'est pas destiné à être réimporté dans l'ancienne V4. Conserver le JSON V4 original pour le retour arrière. Aucune migration silencieuse depuis la clé de stockage officielle.

## 5. Mise à jour et retour arrière
Pour une prochaine livraison : sauvegarder, publier tous les fichiers ensemble dans le dépôt de TEST, changer le nom CACHE de sw.js et la version affichée. Dans Paramètres, Vérifier les mises à jour puis Appliquer la mise à jour disponible. Le worker laisse l'ancienne version fonctionner jusqu'à activation explicite et ne supprime pas les données financières.

Pour revenir en arrière avant toute migration officielle : rouvrir l'ancienne PWA, qui n'a pas été modifiée. Pour revenir à un ancien code du nouveau site, rétablir son commit, incrémenter à nouveau le nom de cache et vérifier la compatibilité de son schéma. Ne jamais supprimer les données du navigateur de l'application officielle.

Aucun déploiement de production ni désinstallation de l'ancienne application avant validation explicite. Les données ne sont pas transférées automatiquement entre domaines ou navigateurs.

## Correctif sw.js pour ERR_FAILED
Dans le dépôt de TEST, remplacer uniquement sw.js par celui de cette archive mise à jour. Attendre le nouveau déploiement réussi ; rouvrir la racine du site puis actualiser. Ce correctif s'active immédiatement pour récupérer un worker bloquant ; il ne supprime aucune écriture financière. Les futures mises à jour ordinaires doivent retrouver une activation manuelle.
