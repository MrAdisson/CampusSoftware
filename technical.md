# technical.md : architecture technique du projet

> Statut : cadrage v0.1 du 16/12/2026. Les choix marqués **[ADR]** seront consignés dans `docs/adr/` en phase 0.
> Documents liés : [product.md](product.md) · [docs/research/references.md](docs/research/references.md)

---

## 1. Vue d'ensemble

Un **monorepo** contient trois choses :

1. **`site/`** : le site de référence, statique, généré à partir de fiches MDX.
2. **`examples/`** : le code d'illustration, qui compile, est testé et tourne. C'est la **seule source** du code affiché sur le site.
3. **`docs/`** : la recherche documentaire, les ADR du projet et la spécification du domaine fil rouge.

```mermaid
flowchart LR
  subgraph repo[Monorepo]
    EX[examples/<br>TS · Java · Python · Rust] -->|régions de code extraites au build| SITE[site/<br>Astro + Starlight]
    SRC[site/src/data/sources.yaml] --> SITE
    FICHES[site/src/content/docs/*.mdx] --> SITE
  end
  CI[GitHub Actions] -->|tests 4 langages · tests d'architecture · vérification des liens| repo
  SITE -->|build statique| PAGES[GitHub Pages]
```

Règle d'or : **un extrait de code n'est jamais copié dans une fiche.** La fiche *référence* une région d'un fichier de `examples/`. Si le code change, le site suit ; si la région disparaît, le build échoue.

## 2. Arborescence

```
.
├── product.md · technical.md · README.md
├── .mise.toml                     # versions des toolchains et tâches (voir §6)
├── docs/
│   ├── research/references.md
│   ├── adr/                       # décisions du projet lui-même (format Nygard)
│   └── domain/                    # spécification du fil rouge « billetterie »
│       ├── use-cases.md
│       ├── openapi.yaml           # contrat HTTP commun à toutes les variantes
│       └── asyncapi.yaml          # contrat des événements (projets système)
├── site/                          # Astro + Starlight
│   ├── src/content/docs/
│   │   ├── fundamentals/
│   │   ├── system/                # styles + patterns distribués
│   │   ├── app/                   # architecture applicative
│   │   ├── patterns/              # gof/ · enterprise/ · ddd/ · modern/ · concurrency/ · idioms/ · anti-patterns/
│   │   ├── ai/
│   │   └── decide/                # ADR, C4, fitness functions…
│   ├── src/components/            # MemoCard, CodeTabs, Snippet, Tradeoffs, Sources, Compare, DecisionTree
│   ├── src/data/sources.yaml      # bibliographie centrale
│   └── src/pages/                 # pages générées : symptômes, bibliographie, comparateurs
├── examples/
│   ├── patterns/                  # un projet par langage, un module par pattern
│   │   ├── ts/                    # package pnpm, vitest
│   │   ├── java/                  # Gradle multi-projet : core/ (Java pur) + spring/ (variantes Spring), JUnit 5
│   │   ├── python/                # projet uv, pytest
│   │   └── rust/                  # crate cargo, cargo test
│   ├── app/                       # fil rouge « réserver une place », même use case partout
│   │   ├── hexagonal/   {ts ✅, ts-nestjs, java-spring, python-fastapi, rust-axum}
│   │   ├── layered/     {…}
│   │   ├── clean/       {…}
│   │   ├── onion/       {…}
│   │   ├── vertical-slice/ {…}
│   │   └── mvc/python-django      # contraste : Active Record et MVT
│   ├── system/
│   │   ├── modular-monolith/java-spring-modulith
│   │   ├── microservices/         # polyglotte, un service par langage (§5)
│   │   └── event-driven/          # saga + outbox + consommateurs idempotents
│   └── contract-tests/            # tests HTTP boîte noire (Hurl), communs à toutes les variantes
└── .github/workflows/
```

**Pourquoi un projet par langage pour les patterns** (plutôt qu'un dossier par pattern contenant 4 langages) : un seul `pnpm install`, un seul build Gradle, un seul `uv sync` et un seul workspace cargo. La CI et l'outillage restent simples. Le lien entre un pattern et ses 4 implémentations passe par la convention de nommage, `<famille>/<pattern>` dans chaque langage, et par le frontmatter de la fiche. **[ADR]**

## 3. Le site

### 3.1 Choix de la stack : Astro + Starlight **[ADR]**

| Besoin | Réponse d'Astro + Starlight |
|---|---|
| Environ 200 fiches au gabarit identique | *Content collections* avec un **schéma Zod** : un frontmatter invalide fait échouer le build |
| Recherche instantanée | **Pagefind** intégré : index statique, aucun serveur |
| Onglets de code synchronisés entre fiches | Composant `Tabs` avec `syncKey` : le choix est mémorisé dans `localStorage` |
| Coloration, titres de fichiers, lignes surlignées | Expressive Code intégré |
| Composants riches (carte mémo, comparateurs, arbres de décision) | MDX + composants Astro ; îlots JS seulement là où c'est utile |
| Statique, rapide, imprimable | Sortie HTML statique, pas de JS par défaut |

Alternatives écartées : un site vanilla comme Campus ML (pas de schéma, de recherche ni de pages générées : intenable à 200 fiches) ; Docusaurus (plus lourd, React partout) ; VitePress (moins adapté à la validation de contenu typé).

Starlight sert de socle (navigation, recherche, thème, i18n). **L'expérience propre au projet** (accueil à quatre portes, carte d’exploration, carte mémo, comparateurs, index par symptôme) est faite de composants et de pages personnalisés. Le site ne doit pas ressembler à une documentation générique.

### 3.2 Modèle de contenu (frontmatter d'une fiche)

La **place** d'une fiche (niveau, famille, niveau d'usage) ne se répète pas dans son frontmatter. Elle vient du **catalogue maître** (`site/src/data/catalog.yaml`) et du chemin du fichier (`<niveau>/<famille>/<id>.mdx`). Le frontmatter ne porte que le contenu (schéma : `site/src/content.config.ts`) :

```yaml
---
title: Strategy
description: …                     # pour le SEO et la recherche
aka: [Policy]
tldr: "Mettre chaque variante d'un algorithme derrière un même contrat…"
signals:                           # alimentent l'index « Par problème »
  - "Un switch ou une cascade de if qui choisit un calcul selon un type…"
useWhen: [ … ]
avoidWhen: [ … ]
contexts: [frontend, backend, library]   # filtre « où c'est utile » (Explorer)
seenIn:                            # la forme du concept dans les frameworks
  - { where: React, how: "Comportement passé en prop (`sortBy`…)" }
tradeoffs: { flexibility: 5, testability: 5, simplicity: 3 }   # 1 à 5, libellés dans src/lib/tradeoffs.ts
related:
  - { id: state, rel: confused-with, note: "…" }   # alternative | confused-with | combined-with | evolves-to | specializes | part-of
code:                              # fichier par langage, relatif à examples/ ; la région est choisie dans le MDX
  ts: patterns/ts/src/gof-behavioral/strategy/pricing.ts
  java: patterns/java/core/src/main/java/patterns/gof_behavioral/strategy/Pricing.java
  python: patterns/python/src/patterns/gof_behavioral/strategy.py
  rust: patterns/rust/src/gof_behavioral/strategy.rs
runnable: { path: …, command: … }  # optionnel
sources: [gof-1994, refactoring-guru-strategy, norvig-1996]   # ids de sources.yaml, au moins 2
---
```

Le gabarit (en-tête, carte mémo, « Où on le rencontre », relations, sources) est **généré depuis le frontmatter** par les surcharges `PageTitle` et `MarkdownContent`. Le corps MDX ne contient que Problème, Solution, Code, Compromis et Pièges.

Validations au build, qui font toutes échouer `pnpm build` :

- frontmatter conforme au schéma Zod ;
- catalogue bien formé (pas de clé parasite, pas d'id en double, usage connu) ;
- fiche rangée à un emplacement déclaré dans le catalogue ;
- `related[].id` existe dans le catalogue, `sources[]` existe dans `sources.yaml`, au moins 2 sources ;
- chaque fichier et chaque région de code référencés existent.

### 3.3 Bibliographie centralisée

`site/src/data/sources.yaml` est l'unique endroit où une référence est décrite :

```yaml
cockburn-2005-hexagonal:
  title: Hexagonal Architecture
  author: Alistair Cockburn
  year: 2005
  url: https://alistair.cockburn.us/hexagonal-architecture/
  type: article            # article | book | doc | case-study | talk
  origin: true             # source d'origine du concept, citée en premier
```

Une fiche cite des ids, ce qui évite les doublons et les URL divergentes. La page **Bibliographie** est générée (regroupée par type, avec pour chaque source les fiches qui la citent). Tous les liens sont vérifiés par la CI (§7).

### 3.4 Extraction des extraits de code

Les régions sont délimitées dans le code source avec la syntaxe de commentaire de chaque langage :

```rust
// #region strategy
pub trait PricingStrategy { fn price(&self, base: Money) -> Money; }
// #endregion strategy
```

```python
# #region strategy
PricingStrategy = Callable[[Money], Money]
# #endregion strategy
```

- Le composant `<Snippet file region />` lit le fichier au build, extrait la région, retire l'indentation commune et masque les marqueurs imbriqués.
- `<CodeTabs>` assemble les 4 langages dans des onglets synchronisés (`syncKey="lang"`), puis les variantes framework.
- Chaque extrait porte un lien « voir le fichier complet » vers GitHub.

### 3.5 Schémas

- **Mermaid** pour les schémas de fiche. Un plugin remark (`src/lib/remark-mermaid.mjs`) les isole d'Expressive Code. **Phase 0 : rendu côté client**, avec Mermaid chargé dynamiquement et seulement sur les pages qui ont un schéma, thème clair ou sombre. *Cible : rendu SVG au build (rehype-mermaid), qui demande un Chromium headless en CI.*
- Les projets système ont aussi leurs **diagrammes C4** (Context, Container) en Mermaid, versionnés à côté du code.
- Les schémas de classes des patterns suivent une convention visuelle commune (même couleur pour Client, Interface et Implémentation dans toutes les fiches).

### 3.6 Pages générées

| Page | Généré depuis |
|---|---|
| Index par symptôme | `signals` de toutes les fiches, regroupés par thème |
| Catalogue par famille | `kind` + `family` + `usage` |
| Bibliographie | `sources.yaml` + citations des fiches |
| Comparateurs | `tradeoffs` + `related` + un contenu MDX dédié |
| Graphe des relations (v2) | `related` |

### 3.7 Outils de décision (v2)

Arbres de décision décrits **en données** (YAML : questions, réponses, poids par fiche) et rendus par un îlot client léger. Chaque recommandation affiche *pourquoi* (les réponses qui ont pesé) et renvoie vers les fiches. Les arbres sont versionnés et relus comme du contenu.

## 4. Le code d'exemple

### 4.1 Langages, frameworks, outillage

| | TypeScript | Java | Python | Rust |
|---|---|---|---|---|
| Runtime / version | Node 26 | JDK 25 (toolchain Gradle, téléchargée par foojay si absente) | 3.12+ | stable, edition 2024 |
| Build / dépendances | pnpm | Gradle (Kotlin DSL) | uv | cargo |
| Tests | Vitest | JUnit 5 + AssertJ | pytest | `cargo test` |
| Lint / format | Biome | Spotless (google-java-format) | Ruff | clippy + rustfmt |
| Framework web principal | **NestJS** | **Spring Boot** | **FastAPI** | **Axum** |
| Framework secondaire (contraste) | Express (minimal) | Spring Modulith | **Django** (Active Record, MVT) | — |
| Accès aux données | Drizzle ou Prisma (à trancher en phase 2) | Spring Data JPA / JDBC | SQLAlchemy · ORM Django | SQLx |
| **Tests d'architecture** | dependency-cruiser (demande TypeScript 6 : l'API de TS 7 ne lui suffit pas) | **ArchUnit** + `ApplicationModules.verify()` | import-linter | **séparation en crates** : le compilateur interdit la dépendance |

Les versions exactes sont figées dans `.mise.toml` au démarrage de la phase 0, puis mises à jour volontairement (Renovate).

### 4.2 Règles d'écriture des exemples

1. **Domaine fil rouge uniquement** (billetterie), avec le même vocabulaire dans tous les langages : `Event`, `Seat`, `Order`, `Ticket`, `Money`…
2. **Chaque exemple a un test** qui démontre l'*intérêt* du pattern, pas seulement qu'il compile. Pour Strategy, par exemple : « ajouter une stratégie de tarif sans modifier le calculateur ».
3. **Idiomatique d'abord.** Si le pattern disparaît dans un langage (Strategy en Python : une fonction), on montre la forme idiomatique *et* la forme classique, en le disant explicitement.
4. **Montrer le « avant ».** Quand c'est utile, une région `before` montre le code problématique (le `switch` géant) à côté de la région `after`.
5. **Dépendances minimales** dans `examples/patterns/` : bibliothèque standard autant que possible. Les frameworks n'apparaissent que dans les variantes framework et dans `app/` et `system/`.

### 4.3 Projets d'architecture applicative (`examples/app/`)

**Un seul use case** : *réserver des places pour un événement* (vérifier la disponibilité, appliquer la tarification, créer une commande en attente de paiement), avec une API HTTP conforme à `docs/domain/openapi.yaml`.

- Implémenté en **hexagonal dans les 4 frameworks**. C'est la matrice de référence.
- Implémenté en **layered, clean, onion et vertical slice** au minimum en TS et en Java, pour comparer les arborescences à fonctionnalité identique.
- **`examples/contract-tests/`** : une suite Hurl unique, lancée contre *toutes* les variantes. Même comportement externe, structure interne différente : c'est l'argument pédagogique.
- Chaque variante contient ses **tests d'architecture**, qui encodent la règle de dépendance de son style (par exemple « `domain` n'importe rien de `adapters` »). Le README de la variante montre la violation que le test attrape.

## 5. Projets d'architecture système (`examples/system/`)

Infrastructure locale par **Docker Compose**, un fichier par projet, démarrage avec `mise run up:<projet>`.

| Projet | Composition | Ce qu'il démontre |
|---|---|---|
| **modular-monolith** | Spring Boot + Spring Modulith, PostgreSQL | Modules isolés, événements internes, `verify()`, extraction future d'un module |
| **microservices** | `catalog` (TS/NestJS) · `booking` (Java/Spring) · `payment` (Python/FastAPI) · `notification` (Rust/Axum) · API Gateway · une base PostgreSQL par service | Polyglottisme, base par service, gateway, BFF, communication synchrone et asynchrone, traces distribuées |
| **event-driven** | Mêmes services + broker | Saga (orchestrée **et** chorégraphiée), Transactional Outbox, consommateur idempotent, Event-Carried State Transfer |

Briques transverses :

- **Broker** : Redpanda (API Kafka, un seul conteneur, sémantique de log utile pour l'event sourcing et le rejeu). **[ADR]**
- **Observabilité** : SDK OpenTelemetry dans chaque service et conteneur `grafana/otel-lgtm` (logs, métriques et traces dans une seule image). On voit une requête traverser les 4 langages.
- **Résilience** : bibliothèques idiomatiques par langage (Resilience4j, cockatiel, tenacity, tower ; à confirmer à l'implémentation). Des **scénarios de panne scriptés** (`mise run chaos:payment-down`) montrent le circuit breaker, les retries et la saga qui compense.
- **Diagrammes C4** (Context et Container) dans le README de chaque projet.

## 6. Outillage du développeur

- **mise** fixe toutes les toolchains (Node, pnpm, Java, Python/uv, Rust) et porte les tâches. `mise install` puis `mise run setup` suffisent sur une machine neuve.
- Tâches principales :
  - `mise run site` : serveur de dev du site
  - `mise run test` : tests des 4 langages + tests d'architecture
  - `mise run test:<lang>` : tests d'un seul langage
  - `mise run check` : validation des fiches (schéma, sources, régions de code)
  - `mise run links` : vérification des liens
  - `mise run up:<projet>` / `down:<projet>` : projets système
- **Créer une fiche** : `mise run new:fiche <kind> <id>` génère le MDX depuis le gabarit, l'entrée de frontmatter et les fichiers de code vides avec leurs régions dans les 4 langages.

## 7. CI/CD (GitHub Actions)

| Workflow | Déclencheur | Étapes |
|---|---|---|
| `examples-<lang>` | PR / push, filtré par chemins | lint → tests → tests d'architecture |
| `contract-tests` | PR touchant `examples/app/` | build de chaque variante → suite Hurl |
| `site` | PR / push | `check` (schéma, sources ≥ 2, régions de code) → build Astro (Mermaid rendu au build) |
| `links` | PR (fichiers modifiés) + **hebdomadaire** (tout) | **lychee** sur `sources.yaml` et sur les fiches ; ouvre une issue si un lien meurt |
| `system-smoke` | nocturne + manuel | `docker compose up` de chaque projet système → scénario de démo → vérification |
| `deploy` | push sur `main` | build du site → GitHub Pages |

**Definition of Done d'une fiche** : frontmatter valide · toutes les sections obligatoires · au moins 2 sources, dont l'origine si elle existe · code dans les 4 langages (pour un pattern ou une architecture applicative), testé · liens valides · relue par moi.

## 8. Qualité et contraintes non fonctionnelles

- **Performance** : HTML statique, JS limité aux îlots (recherche, onglets, outils de décision), Lighthouse ≥ 95 sur toutes les catégories.
- **Accessibilité** : contrastes AA, navigation clavier (dont `⌘K`), schémas SVG avec une description textuelle.
- **Impression** : feuille de style `print` pour les fiches mémo.
- **Pérennité** : contenu en MDX et YAML, lisible sans le site ; aucune dépendance à un service externe pour consulter.

## 9. Phase 0 : plan de démarrage

*État au 16/12/2026 : étapes 1 à 5 faites, étape 6 en attente de ta revue.*

1. `git init`, `.mise.toml`, README, ADR 0001 à 0005 :
   - 0001 Astro + Starlight
   - 0002 monorepo avec un projet par langage
   - 0003 extraction des extraits par régions
   - 0004 domaine fil rouge billetterie
   - 0005 catalogue maître unique (l'ADR sur Redpanda viendra en phase 3, quand le choix sera tranché)
2. Squelette `site/` : schéma Zod, `sources.yaml`, composants `MemoCard`, `Snippet`, `CodeTabs`, `Sources`, `Tradeoffs`, `Relations`, accueil à quatre portes, page Explorer.
3. Squelettes `examples/patterns/{ts,java,python,rust}` avec lint et tests vides qui passent.
4. Workflows CI : `ci.yml` (4 langages, site, déploiement Pages) et `links.yml` (lychee).
5. **Fiches exemplaires** : Strategy (pattern), hexagonale (architecture applicative, avec un premier use case en TS), monolithe modulaire vs microservices (comparateur système).
6. Revue des 3 fiches avec toi → ajustement du gabarit → lancement de la phase 1.

## 10. Risques

| Risque | Parade |
|---|---|
| Volume (environ 200 fiches × 4 langages) | Générateur de fiche, gabarit strict, phases ; les fiches *historiques* et *spécialisées* peuvent avoir un code allégé |
| Dérive du code d'exemple (frameworks qui évoluent) | Versions figées, Renovate, CI qui teste tout |
| Liens sources qui meurent | lychee hebdomadaire ; champ `archive` (lien Wayback Machine) dans `sources.yaml` |
| Exemples trop artificiels | Domaine fil rouge commun, plus un test qui démontre l'intérêt du pattern |
| Le site devient un cours | Gabarit centré sur la carte mémo ; pas de parcours ni de progression (product.md §9) |
