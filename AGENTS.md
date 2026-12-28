# Consignes permanentes

Conserver le service autonome et son identifiant raptor-monitor. À chaque évolution, vérifier les spécifications de Raptor Hub et Raptor Catalog en lecture seule, synchroniser raptor.json, versions, changelog, documentation bilingue et RAPTOR_HUB_STATUS.md. Préserver les profils et les migrations. Tester en isolation avec node test.mjs, node test-simulation.mjs et node release.mjs. Ne jamais publier de données utilisateur ou de secrets. Publier les versions validées sur le dépôt existant via les tags SemVer sans réécriture. Ne modifier aucun autre dépôt.
Référence épinglée à vérifier à chaque publication — [profil de découverte 1.0](docs/RAPTOR_HUB.md#profil-10) et [fiche de référence](docs/discovery-1.0.json). Priorité au futur schéma officiel pour les services.

Valider raptor.json contre le [schéma RAPTOR 1.0 vérifié](https://github.com/raptorzenith/Raptor-Catalog/blob/fa47584d04c9ca09965f6d0bf7e791e64b98ffaf/schemas/raptor.schema.json). Lors d’une migration, vérifier le schéma publié et mettre à jour cette référence et les tests.
