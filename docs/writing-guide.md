# Guide de rédaction d'une fiche

Pour toute personne, ou tout agent, qui écrit une fiche. Le gabarit est décrit dans [product.md](../product.md) §5. Ce guide dit comment l'appliquer, et ce qui fait qu'une fiche est acceptée.

**Priorité absolue : l'exactitude.** Une fiche plus courte et juste vaut mieux qu'une fiche riche avec une affirmation fausse.

## 1. Avant d'écrire

1. Lire en entier deux fiches publiées de la même famille, frontmatter compris, et leur code dans les 4 langages. Références : `patterns/gof-behavioral/command.mdx`, `observer.mdx` (variantes React et Spring), `iterator.mdx`.
2. Lire les entrées du catalogue voisines (`site/src/data/catalog.yaml`) : on ne peut citer que des identifiants qui y existent.
3. Lire les sources de la fiche avec un outil web. Ne pas écrire de mémoire puis chercher une source qui confirme.

## 2. Exactitude

- **Tout fait vérifiable est vérifié** : API d'une bibliothèque, comportement d'un framework, version, date, « X utilise ce pattern », citation. La page officielle d'abord (documentation du langage ou du framework).
- **Pas vérifiable : on retire.** Pas de « généralement », « le plus courant » ou « la plupart des équipes » sans source.
- **Attributions.** « Le GoF dit », « Fowler appelle » : seulement si c'est établi par une source lue. Le livre du GoF n'est pas en ligne : signaler à la relecture tout ce qui lui est attribué sans page pour le confirmer.
- **Le test prouve le propos.** Si la fiche dit « l'ordre compte » ou « chargé une seule fois », un test le montre.
- **Une URL ajoutée à `sources.yaml` répond 200** et son contenu a été lu.
- Nuancer ce qui dépend d'une version ou d'une implémentation (CPython, V8, Spring Boot ou Spring Framework).

## 3. Les exemples et le code

**La pédagogie d'abord.** Un exemple est là pour que le lecteur reconnaisse le pattern dans **son** code. On choisit donc le cas d'usage le plus fréquent dans la vraie vie, pas le plus proche du fil rouge.

- **Le cas réel d'abord.** Factory : se connecter à une base sans écrire `new PostgresClient` partout. Adapter : brancher le SDK d'un prestataire. Observer : un clic, un store, un événement métier. Se demander : « où un développeur a-t-il déjà croisé ça ? ».
- **Plusieurs cas quand il y en a plusieurs.** Si un pattern sert dans deux ou trois situations fréquentes et différentes, les montrer : un exemple principal développé, les autres en quelques lignes.
- **La billetterie quand elle éclaire.** Elle reste le fil rouge des architectures et des projets exécutables, et sert quand elle rend le cas plus clair (un stock de places, une commande et son cycle de vie). Jamais forcée.
- **L'essence avant le contexte.** Un exemple porte le pattern, rien d'autre : pas de règle métier à comprendre avant de voir l'idée. Cela vaut aussi pour le pseudo-code.
- **Extraits libres permis.** Un extrait court (une quinzaine de lignes) peut être écrit directement dans la fiche, sans venir d'un projet du dépôt, s'il est plus clair ainsi. Il doit rester juste : du code qui compilerait, des API qui existent. Ce qui porte une affirmation (« l'ordre compte », « chargé une seule fois ») reste prouvé par un test dans `examples/`.
- **Le code écrit dans la fiche est testé lui aussi.** Chaque bloc titré (`title="…"`) qui compile s'ajoute à `examples/snippets.json` (fiche, langage, titre, fichier cible, imports omis dans la fiche). `pnpm snippets` l'extrait vers `examples/`, où l'on écrit son test à côté. En CI, `node scripts/snippets.mjs --check` échoue si la fiche a changé sans régénération. Le code doit passer le formateur du langage : lancer `ruff format` ou `cargo fmt` sur les fichiers générés, puis `node scripts/snippets.mjs --adopt` recopie le code formaté dans la fiche.
- **Un fichier, un bloc.** Quand l'exemple réel tient en plusieurs fichiers (deux modules, un port et son adaptateur), chacun a son bloc et son titre : `<CodeTabs parts={['payout', 'headcount']} />`, une région par fichier. Jamais un commentaire « fichier x » au milieu d'un bloc.
- **Idiomatique dans chaque langage.** Si le pattern disparaît ou change de forme (fonction en Python, `enum` en Rust, `sealed interface` en Java), le montrer et le dire. Pas de `class` inutile en TypeScript quand une fonction suffit.
- Variante React ou Spring **seulement** si on rencontre vraiment le pattern là.
- Régions `#region nom` / `#endregion nom`. En Python : `# #region nom`. L'échafaudage (faux services, imports) reste hors région. Chaque bloc affiché renvoie au fichier complet sur GitHub.
- Commentaires en français, qui expliquent le pourquoi. Identifiants en anglais. Montants en centimes quand il y a des montants.

| Langage | Code | Tests |
|---|---|---|
| TS | `examples/patterns/ts/src/<famille>/<id>/x.ts` | `x.test.ts` à côté |
| Java | `examples/patterns/java/core/src/main/java/patterns/<famille_>/<id_>/X.java` | même chemin sous `src/test` |
| Spring | `examples/patterns/java/spring/src/main/java/patterns/spring/<famille_>/<id_>/` | même chemin sous `src/test` |
| Python | `examples/patterns/python/src/patterns/<famille_>/<id_>.py` | `tests/<famille_>/test_<id_>.py` |
| Rust | `examples/patterns/rust/src/<famille_>/<id_>.rs`, déclaré dans `mod.rs` | `mod tests` dans le fichier |

`<famille_>` et `<id_>` : tirets remplacés par `_`.

## 4. Le texte

**La définition d'abord.** Le champ `description` est affiché sous le titre : c'est **une** phrase qui dit ce qu'est le concept, comme dans un dictionnaire. Pas une accroche, pas un exemple. Le `tldr` vient ensuite, pour dire comment ça marche et quand s'en servir.

**La structure sert la pédagogie, elle ne s'impose pas.** Le gabarit est un point de départ commun pour qu'on s'y retrouve d'une fiche à l'autre. Une section qui n'apporte rien à **cette** fiche est retirée : pas de code pour un théorème, pas de schéma qui répète le texte, pas d'« Avant » artificiel. Une fiche peut aussi prendre une autre forme (tableau comparatif, cas successifs) si elle explique mieux ainsi. Seuls restent obligatoires : la carte mémo du haut, les sources, et des affirmations justes.

- **Un mot rare s'explique là où on le rencontre**, en quelques mots, y compris dans l'encadré du haut : beaucoup de lecteurs ne liront que lui. Le définir plus bas ne suffit pas (exemple vécu : « connascence », pris pour une faute de frappe).
- Français simple, phrases courtes, voix active. Pas de jargon inutile, pas de superlatif.
- Ordre habituel : Problème, Solution (schéma, puis « L'essentiel, en pseudo-code »), Code, Compromis, Pièges courants.
- Pseudo-code en français, **70 caractères au plus par ligne**, dans un bloc `<div class="pseudo">`, avec la coloration ```` ```pseudo ````.
- La note propre à un langage dit ce que **ce** langage change, pas ce que fait le code.
- Compromis : *Gagné*, *Payé*, puis la limite ou le passage à l'échelle.
- Pièges : des erreurs réelles et leur correction. Au moins une confusion avec un pattern voisin.
- Un sigle nouveau s'ajoute à `site/src/data/acronyms.yaml` : il est alors expliqué au survol partout.
- Dans le corps du texte, tout concept du catalogue est cité avec `<Ref id="…" />`, même si sa fiche n'existe pas encore.
- Dans les textes du frontmatter (`tldr`, `signals`, `useWhen`, `avoidWhen`, `seenIn`, notes de `related`), la même chose s'écrit `[[facade]]` ou `[[facade|une façade]]`. La valeur YAML est alors entre guillemets. Chaque zone (encadrés, corps du texte) a son propre lien.
- `related` : 4 à 8 relations, chacune avec une note qui dit la **différence** ou le **lien**.
- Au moins 2 sources, l'origine en premier.

Pièges de syntaxe déjà rencontrés : une valeur YAML qui contient `: ` ou commence par un backtick doit être entre guillemets ; `{`, `<` et `>` hors code cassent le MDX ; les composants s'importent depuis `../../../../components/`.

### Fiches de principe ou de concept (niveau 0 · Fondamentaux)

Même gabarit, avec ces différences :

- **Problème** montre ce qui se passe quand on ignore le principe. **Solution** énonce le principe, puis montre l'« après ».
- Beaucoup de principes sont mal cités. Donner la **formulation d'origine** (traduite, avec l'original si elle est courte), son auteur et sa date, d'après une source lue. Signaler les reformulations ultérieures et les désaccords connus.
- « Éviter quand » devient : quand l'appliquer à la lettre fait plus de mal que de bien. Un principe sans limite énoncée est une fiche incomplète.
- `tradeoffs` est facultatif : le laisser de côté s'il n'a pas de sens pour un concept.
- **Code** : dans les 4 langages quand un « avant / après » court éclaire le principe ou quand le langage change quelque chose. Pas de code pour un concept d'organisation ou un théorème ; un schéma ou un tableau vaut mieux. Une petite simulation testée est bienvenue pour un comportement (doublon, message perdu, lecture périmée).
- Dossiers : `examples/patterns/<langage>/…/principles/` et `…/distributed/`, selon les chemins du §3.

### Les deux langues

Une nouvelle fiche s'écrit **en français et en anglais**, dans le même commit (décision : [ADR 0006](adr/0006-bilingual-site.md)). Modèle : `patterns/modern/plugin.mdx` et `en/patterns/modern/plugin.mdx`.

1. Écrire et vérifier la fiche française d'abord : c'est elle qui fait référence.
2. La traduire dans `site/src/content/docs/en/`, au même chemin. Le frontmatter ne garde que le texte (`title`, `description`, `aka`, `tldr`, `signals`, `useWhen`, `avoidWhen`, `seenIn`) et `notes`, la note de chaque relation par id. Le reste est repris du français.
3. Même plan, même nombre de puces et de lignes de tableau, même code. Dans le code, seuls les commentaires et les textes entre guillemets se traduisent.
4. Traduire le **sens** : un anglais simple et direct, pas un calque. Une citation reprend le **texte original** de la source, pas la traduction de sa traduction.
5. Pour les sources de la fiche, ajouter `noteEn` (et `titleEn`, `authorEn` s'ils contiennent du français) dans `sources.yaml`. Un nouveau sigle va dans `acronyms.yaml` **et** `acronyms.en.yaml`.
6. Relire l'anglais face au français, puis `pnpm --filter site i18n --stamp patterns/modern/plugin`.
7. `pnpm progress` met à jour [progress.md](progress.md) : ce qui reste à écrire, à traduire et à relire.

**Noms en anglais partout** : dossiers, fichiers, adresses, identifiants, noms de fonctions de test. Le français reste pour les textes et les commentaires.

## 5. Vérifications

```sh
(cd examples/patterns/ts && pnpm test && pnpm typecheck)
(cd examples/patterns/java && ./gradlew test)
(cd examples/patterns/python && uv run pytest && uv run ruff check . && uv run ruff format --check .)
(cd examples/patterns/rust && cargo test && cargo clippy --all-targets -- -D warnings && cargo fmt --check)
pnpm snippets --check && pnpm --filter site i18n --strict && pnpm refs --strict && pnpm build && pnpm --filter site links
```

Vérifier les codes de sortie, pas seulement la fin de l'affichage. Ne jamais lancer `npx <paquet>` pour un outil qui n'est pas dans le dépôt.

## 6. Travail en parallèle

- Chaque lot a sa branche. On n'y modifie que ses propres fiches et leur code, plus deux fichiers partagés, **uniquement en ajout à la fin** : `site/src/data/sources.yaml` et le `mod.rs` de la famille Rust.
- Ne pas toucher aux autres fiches, aux composants, au catalogue ni au gabarit. Les liens retour utiles et les problèmes trouvés ailleurs se signalent à la relecture.
- `sources.yaml` n'est pas fusionné automatiquement : l'intégration recolle les blocs ajoutés par chaque branche.
- Fichiers temporaires : un sous-dossier propre à chaque lot, jamais la racine commune.
- Commits locaux sur la branche, sans push.
- À la livraison, joindre la liste des faits vérifiés avec leur URL, les points incertains, et ce qui a été retiré faute de preuve.

## 7. Relecture

Une fiche est intégrée après relecture par quelqu'un d'autre que son auteur : faits et sources, cohérence entre le texte et le code, code idiomatique, recoupements avec les fiches voisines, rendu des schémas.
