# Raptor Monitor

[English](README.en.md) · [Migration depuis la version initiale](docs/RAPTOR_HUB.md)

**Mise à jour** — Arrêtez et sauvegardez la version précédente avant de migrer les anciennes données.

Pour une nouvelle installation, utilisez Node.js 22.13+ avec node:sqlite, lancez Demarrer.cmd ou node server.mjs puis ouvrez http://127.0.0.1:8787 sur cette machine. Gardez le processus actif. Ctrl+C pour arrêter dans le terminal. Test local avec node test.mjs (port 18787).

Ajoutez une URL HTTP(S) ou un hôte DNS/IPv4 suivi du port TCP. Le contrôle HTTP accepte les réponses 200 à 399 sans suivre les redirections. TCP vérifie uniquement que le port accepte une connexion. Délai maximal visé de 8 secondes. Les barres montrent les 60 derniers contrôles. Sélectionnez 24 h, 7 jours ou 30 jours pour voir la latence moyenne des succès par intervalle. Les taux indiquent la part des contrôles réussis sur chaque période glissante. Les mesures sont conservées 30 jours dans metrics.sqlite et supprimées au retrait de la cible.

Dans Configurer Discord, collez le webhook du salon. Le premier échec déclenche une alerte puis le retour en ligne déclenche un deuxième message. Trois tentatives de livraison maximum. Les messages en attente sont perdus à l’arrêt. Les 100 derniers événements restent dans data.json avec les cibles et le webhook en clair. Gardez ce fichier privé et évitez les secrets dans les URL.

Interface locale sans authentification. Ne pas exposer sur Internet. Pour surveiller en continu, utilisez une machine toujours allumée indépendante des serveurs surveillés.
Les embeds Discord affichent les heures dans le fuseau du lecteur. La durée correspond au temps entre le premier échec détecté et le premier succès suivant. Le début de panne est conservé dans data.json même après redémarrage.

Les bandes rouges indiquent les pannes du premier échec au premier succès observé. Les pannes courtes sont élargies à 12 pixels pour faciliter le survol. La durée affichée utilise les horodatages des contrôles.
Le mode Simulation permet de comparer plusieurs pannes sans modifier les mesures ni envoyer de messages. Lancez node test-simulation.mjs pour vérifier le calcul des chevauchements.
## Raptor Hub

[English](README.en.md) · [Guide de déploiement et migration](docs/RAPTOR_HUB.md) · [État de compatibilité](RAPTOR_HUB_STATUS.md)

Compatibilité partielle avec le profil de découverte provisoire 1.0. Le service fonctionne indépendamment du Hub. Avant une première mise à jour, arrêter l’ancienne instance, sauvegarder les données puis exécuter node server.mjs --migrate-from "C:\ancien dossier". Le profil est désormais dans %LOCALAPPDATA%\Raptor\raptor-monitor\data. Pour contrôler le paquet, exécuter node release.mjs sous Windows.
