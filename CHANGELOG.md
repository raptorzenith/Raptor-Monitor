# Raptor Monitor

## v1.0.0 — 2026-12-27

Première publication versionnée du service HTTP et TCP. Le tableau de bord suit la latence et la disponibilité sur 24 h, 7 jours et 30 jours. Il intègre les simulations de pannes multiples et les aperçus Discord.

Le profil de découverte RAPTOR 1.0 ajoute les commandes de diagnostic et le ZIP vérifiable. Pour une installation antérieure, arrêter le service puis copier les données avec la commande de migration décrite dans docs/RAPTOR_HUB.md avant le premier démarrage.

First tagged release. Stop the previous process and run node server.mjs --migrate-from OLD_FOLDER before starting an upgrade. Hub discovery is provisional.
