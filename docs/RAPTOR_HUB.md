# Raptor Monitor et Raptor Hub

## Contrat de découverte

Identifiant permanent **raptor-monitor**, type **service**, catégorie **network**, plateforme validée **windows-x64**, interface française. L’auteur est [RaptorZenith](https://github.com/raptorzenith). [Site RAPTOR](https://www.raptordev.eu) · [Dépôt](https://github.com/raptorzenith/Raptor-Monitor) · [Versions](https://github.com/raptorzenith/Raptor-Monitor/releases).

Le profil provisoire 1.0 de raptor.json est lisible sans exécuter de code. Le catalogue v1 cible les exécutables portables win-x64. Ne pas lui donner cette archive de service comme exécutable. Pour une future fiche de service, lire le manifeste de la release avec un accès au dépôt privé, vérifier le tag et le SHA-256 du paquet, afficher les prérequis puis proposer le tableau de bord local du processus actif. Aucune inscription dans le catalogue ni installation automatique via le Hub.

## Déploiement autonome

1. Installer Node.js x64 22.13 ou supérieur avec node:sqlite. Aucun module npm externe. Télécharger le ZIP de service et SHA256SUMS.txt depuis la même release. Comparer le résultat de Get-FileHash sur le ZIP avec la ligne correspondante avant extraction. Les empreintes détectent les erreurs de transfert. Aucune signature indépendante disponible.
2. Extraire dans un dossier utilisateur dédié, par exemple %LOCALAPPDATA%\Programs\RaptorMonitor\VERSION. Le point d’entrée server.mjs est à la racine. Lire raptor.json et vérifier le processus actif avec GET http://127.0.0.1:8787/version avant tout démarrage. Ne jamais lancer deux instances avec le même profil.
3. En cas de mise à niveau, suivre la section suivante avant tout lancement. Depuis le dossier extrait, exécuter node server.mjs --check-health puis node server.mjs ou Demarrer.cmd. Ouvrir http://127.0.0.1:8787/ sur la même machine. PORT permet un port différent. Aucun droit administrateur requis. Le serveur local n’a pas d’authentification. Ne pas l’exposer à Internet.
4. Le service tourne au premier plan. Ctrl+C termine les vérifications et les alertes en attente. Laisser le processus actif pour la surveillance continue. Les contrôles externes et Discord dépendent du réseau.

## Données, mise à niveau et retour arrière

Le profil par défaut est %LOCALAPPDATA%\Raptor\raptor-monitor\data. Hors Windows, le chemin de repli est $XDG_DATA_HOME/raptor/raptor-monitor/data ou ~/.local/share/raptor/raptor-monitor/data. RAPTOR_MONITOR_HOME peut désigner un dossier privé absolu dédié, parent de data. data.json contient les cibles, le journal et le webhook en clair. metrics.sqlite conserve les contrôles. Protéger les sauvegardes comme le profil.

- Comparer version dans raptor.json et le manifeste candidat selon SemVer, jamais par tri alphabétique. Par défaut, ne retenir que stable sans préversion. Vérifier la concordance avec /version. Avec accord de l’utilisateur, arrêter le processus et attendre sa sortie. Conserver le dossier programme précédent et une copie du profil arrêté.
- Ancien format avec données à côté de server.mjs : depuis le nouveau dossier, exécuter node server.mjs --migrate-from "C:\ancien dossier". Avec le même dossier, utiliser un point comme source. Cette opération unique demande un profil sans sous-dossier data. Elle copie data.json et metrics.sqlite dans un dossier temporaire, contrôle la configuration et SQLite puis renomme le dossier. Les originaux restent en place. Ne jamais copier une base ouverte. En cas de conflit, garder les deux jeux de données séparés et sélectionner un profil vierge.
- Mise à jour suivante : extraire dans un nouveau dossier et utiliser le même profil. Vérifier la santé, la version, les cibles et le tableau de bord. Pour réparer, réextraire la même release vérifiée. En cas d’échec, arrêter la nouvelle version, conserver le profil défaillant à part et relancer l’ancienne avec sa sauvegarde. Aucun retour arrière automatique.
- Désinstallation : arrêter le service et retirer uniquement les fichiers du programme. Conserver toutes les données et les anciens originaux. Toute suppression du profil exige une confirmation explicite distincte.

## Commandes et publication

Depuis le dossier programme, node server.mjs accepte --help, --version (SemVer), --raptor-info (manifeste public), --check-health (fichiers, configuration et SQLite hors réseau) et --migrate-from DOSSIER. Code 0 en cas de succès, 1 en cas d’erreur. Le diagnostic local ne teste ni les cibles ni Discord. GET /version donne seulement id et version sur le serveur existant.

La version de raptor.json est la référence. Mettre à jour version, channel, status et la première entrée de CHANGELOG.md. Lancer node release.mjs --sync pour dériver le tag et le nom du ZIP, puis node test.mjs et node test-simulation.mjs. node release.mjs valide, assemble et teste dans un répertoire temporaire avec tar.exe de Windows. Le tag vMAJEUR.MINEUR.CORRECTIF déclenche la publication du ZIP RaptorMonitor-Service-x64-vVERSION.zip, de raptor.json, de CHANGELOG.md et de SHA256SUMS.txt. Les suffixes -alpha.N, -beta.N et -nightly.N produisent des préversions. Ne jamais inclure les données locales.

## Profil 1.0

La [fiche versionnée](discovery-1.0.json) fixe les sept champs de présentation du profil provisoire 1.0. Les contrôles de release comparent la fiche et le manifeste. La commande de synchronisation les régénère ensemble. Le contrôle local de Raptor-Catalog (scripts/discovery.mjs, SHA-256 0898E696A5DCF55B94036BE2ABFD63A7A3C91935FE89556C8CAE5DD2B2BBCF33) sert de référence en attendant un schéma de service publié. Le catalogue des paquets portables reste distinct. La fiche ne donne aucune autorisation d’exécution. Le Hub doit vérifier la provenance et utiliser une commande locale approuvée, jamais exécuter une commande arbitraire issue de métadonnées.

La capture 1920 × 1080 provient de la page autonome simulation.html avec ses données fictives.
