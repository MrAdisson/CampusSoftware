# 0003. Le code affiché est extrait de fichiers testés, par régions

- Statut : accepté
- Date : 2026-12-16

## Contexte

Du code copié dans une documentation finit toujours par diverger du code réel.

## Décision

Une fiche ne contient jamais de code applicatif en dur. Elle référence une région (`// #region nom` … `// #endregion nom`, ou `#` en Python) d'un fichier de `examples/`. Les composants `<CodeTabs>` et `<Snippet>` la lisent au build.

## Conséquences

- Tout extrait affiché compile et est couvert par les tests de son projet.
- Une région renommée ou supprimée fait échouer le build du site.
- Les marqueurs de région restent visibles dans le code source : c'est le prix de la garantie.
