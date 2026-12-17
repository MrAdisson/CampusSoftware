# 0005. Un catalogue maître unique pour l'organisation

- Statut : accepté
- Date : 2026-12-16

## Contexte

L'organisation (niveau de zoom › famille › concept) doit être la même dans l'URL, les dossiers, la navigation et les vues générées. Elle doit aussi montrer l'étendue complète du sujet, y compris ce qui n'est pas encore écrit.

## Décision

`site/src/data/catalog.yaml` liste tous les concepts prévus, avec leur niveau, leur famille et leur niveau d'usage. Une fiche se place à `content/docs/<niveau>/<famille>/<id>.mdx`. La barre latérale, les cartes de niveau, la page Explorer et l'accueil sont générés depuis ce catalogue.

## Conséquences

- Un concept sans fiche apparaît comme « prévu » : la carte complète est visible dès le départ.
- Une fiche absente du catalogue, ou rangée au mauvais endroit, fait échouer le build.
- Une entrée YAML mal formée (virgule non protégée) est rejetée au chargement.
