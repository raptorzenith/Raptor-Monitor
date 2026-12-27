# Consignes permanentes

Conserver le service autonome et son identifiant raptor-monitor. À chaque évolution, vérifier les spécifications de Raptor Hub et Raptor Catalog en lecture seule, synchroniser raptor.json, versions, changelog, documentation bilingue et RAPTOR_HUB_STATUS.md. Préserver les profils et les migrations. Tester en isolation avec node test.mjs, node test-simulation.mjs et node release.mjs. Ne jamais publier de données utilisateur ou de secrets. Publier les versions validées sur le dépôt existant via les tags SemVer sans réécriture. Ne modifier aucun autre dépôt.
