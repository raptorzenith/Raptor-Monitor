# Raptor Monitor — suivi Hub

- Identifiant permanent **raptor-monitor**. Schéma de découverte provisoire **1.0**. Vérification du 27 décembre 2026.
- Compatibilité partielle. Service réseau Windows x64, métadonnées bilingues, lancement autonome, version hors ligne et en fonctionnement, diagnostic, migration explicite, archive ZIP et SHA-256.
- Contrôles locaux : manifeste et tag, ressources, tests HTTP et TCP, Discord simulé, chevauchements, extraction isolée, migration de données fictives au format précédent, refus des configurations invalides et écrasements, démarrage, conservation du profil après retrait du code.
- Sans objet : installateur de bureau, raccourcis et binaire portable. Pas de signature numérique ni de gestion automatique du cycle de vie par le Hub.
- À vérifier : prise en charge des services et des releases privées dans le catalogue, test de bout en bout avec le Hub et mise à jour entre deux versions publiées. Adapter le profil à la future spécification officielle. Ne jamais convertir le ZIP en entrée portable du catalogue v1.
- 28 décembre 2026 — Fiche Monitor identique à la ressource locale discovery.json du Hub. Le contrôle global des fiches du catalogue constate un écart hors Monitor. Aucune modification du Hub ni du catalogue. Restauration du profil et test de la capture 1920 × 1080 ajoutés.

## Vérification du 28 décembre 2026

Manifeste conforme au [schéma 1.0](https://github.com/raptorzenith/Raptor-Catalog/blob/fa47584d04c9ca09965f6d0bf7e791e64b98ffaf/schemas/raptor.schema.json). Les tests du Hub couvrent la lecture du répertoire local et sa séparation des paquets signés. La conformité du manifeste ne valide pas les opérations d’installation et de mise à jour depuis le Hub.
