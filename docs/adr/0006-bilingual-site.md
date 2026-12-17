# 0006. Un site en français et en anglais

- Statut : accepté
- Date : 2026-12-17

## Contexte

Le site doit être multilingue à terme. Traduire du texte coûte à peu près la même chose aujourd'hui ou plus tard. Changer après coup les adresses, le menu, le catalogue et les composants coûte beaucoup plus cher, et cela augmente à chaque fiche.

## Décision

- **Noms techniques en anglais** : dossiers, adresses, identifiants du catalogue, paquets de code. Les anciennes adresses redirigent (`site/src/data/redirects.json`).
- **Adresses** : le français à la racine, l'anglais sous `/en/`, avec les mêmes chemins. Une page pas encore traduite s'affiche en français sous `/en/`, avec un avertissement au-dessus du titre.
- **La fiche anglaise ne contient que du texte.** Sources, relations, compromis, contextes et fichiers de code sont repris de la fiche française au build ; seules les notes de relation se traduisent (`notes`, par id).
- **Les textes de l'interface** sont dans `site/src/lib/ui.ts`. Un texte absent dans une langue est une erreur de type.
- **Le français fait référence.** Chaque page anglaise retient l'empreinte de la version traduite (`translationOf`). `pnpm --filter site i18n --strict`, en CI, échoue si le français a changé depuis, si le plan diffère, ou si le code diffère (commentaires et textes entre guillemets mis à part). Le code français est testé : l'anglais l'est donc aussi.

## Conséquences

- Toute correction d'une fiche traduite se fait dans les deux langues, dans le même commit.
- Les fiches qui affichent du code lu dans `examples/` (GoF, Fondamentaux) garderont des commentaires français sur leur page anglaise, tant que ces fichiers ne sont pas traduits.
- Une troisième langue demande : une entrée dans `Locale`, un dictionnaire, les libellés du catalogue, une liste de sigles.
