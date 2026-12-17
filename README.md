# Campus Software

Une **référence de décision** en architecture logicielle et en design patterns. Pour chaque concept : quand l'utiliser, quand l'éviter, ce que ça coûte, du code testé en TypeScript, Java, Python et Rust, et les sources qui font référence.

- Vision et périmètre : [product.md](product.md)
- Architecture technique : [technical.md](technical.md)
- **Où on en est** : [docs/progress.md](docs/progress.md), généré par `pnpm progress` (à écrire, à traduire et relire, terminé)
- Recherche documentaire : [docs/research/references.md](docs/research/references.md)
- Décisions du projet : [docs/adr/](docs/adr/)

## Organisation

```
site/                  le site (Astro + Starlight)
  src/data/catalog.yaml    LA carte : niveau › famille › concept (≈ 230 concepts)
  src/data/sources.yaml    la bibliographie centrale
  src/content/docs/        les fiches : <niveau>/<famille>/<id>.mdx
examples/              le code d'illustration, testé : seule source des extraits du site
  patterns/{ts,java,python,rust}/   un projet par langage, un dossier par pattern
  app/<style>/<langage>/            le use case « réserver des places » dans chaque architecture
docs/                  recherche, ADR
```

## Lancer le site

```sh
pnpm install
pnpm site          # http://localhost:4321
pnpm build         # valide aussi catalogue, sources, relations et extraits de code
```

## Lancer les tests des exemples

Avec [mise](https://mise.jdx.dev) : `mise install && mise run test`. Sinon, langage par langage :

```sh
pnpm --filter @campus/patterns-ts test
pnpm --filter @campus/app-hexagonal-ts test && pnpm --filter @campus/app-hexagonal-ts arch
(cd examples/patterns/java && ./gradlew test)        # télécharge la JDK 25 si besoin
(cd examples/patterns/python && uv run pytest)
(cd examples/patterns/rust && cargo test)
```

Démo de l'architecture hexagonale :

```sh
pnpm --filter @campus/app-hexagonal-ts start
curl -XPOST localhost:3000/events/jazz-2027/reservations -d '{"quantity":2}'
```

## Ajouter une fiche

Règles de fond et de forme, vérifications, travail en parallèle : [docs/writing-guide.md](docs/writing-guide.md).

1. Vérifier que le concept est dans `site/src/data/catalog.yaml`, ou l'y ajouter.
2. Créer `site/src/content/docs/<niveau>/<famille>/<id>.mdx` en copiant une fiche existante (par exemple `patterns/gof-behavioral/strategy.mdx`).
3. Écrire le code dans `examples/…`, avec des régions `#region` / `#endregion` et un test qui montre l'**intérêt** du pattern.
4. Citer au moins 2 sources de `sources.yaml` (en ajouter si besoin), source d'origine en premier.
5. Citer les autres concepts avec `<Ref id="…" />` dans le texte, `[[id]]` dans les textes du frontmatter, et les relations principales dans `related` du frontmatter.
6. `pnpm refs`, puis `pnpm build` : le build échoue si quelque chose n'est pas rangé ou référencé correctement.

### Références croisées : rien à reprendre à la main

Une fiche peut citer un concept dont la fiche n'existe pas encore. Il s'affiche en pointillé, « prévu », et devient un lien tout seul le jour où sa fiche est publiée. Le site ajoute aussi, sur chaque fiche, les fiches publiées qui la citent (« Cité aussi dans »). Publier une fiche ne demande donc jamais de retoucher les anciennes.

`pnpm refs` indique ce qu'il reste à faire :

1. **Concepts cités en texte brut** : un nom du catalogue écrit sans `<Ref>` ni `[[…]]`, zone par zone. La CI le bloque (`pnpm refs --strict`).
2. **Fiches prévues les plus citées** : les plus attendues, donc à écrire en priorité.
3. **Réciprocité** : A cite B, mais B ne cite pas A ; à vérifier dans B.

> La barre latérale est calculée depuis le catalogue au démarrage du serveur. Après avoir ajouté une fiche, **redémarre `pnpm site`** pour la voir apparaître dans la navigation. Les cartes, l'Explorer et l'accueil, eux, se mettent à jour à chaud.
