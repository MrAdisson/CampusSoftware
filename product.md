# product.md : référence d'architecture logicielle et de design patterns

> Nom de travail : **Campus Software** (à confirmer, voir §11).
> Statut : cadrage v0.1 du 16/12/2026.
> Documents liés : [technical.md](technical.md) · [docs/research/references.md](docs/research/references.md)

---

## 1. Vision

Une **référence de décision** pour concevoir des applications professionnelles et scalables. Je l'ouvre quand je dois :

- **choisir** une architecture (système ou applicative) ou un pattern, en connaissant les compromis ;
- **me remémorer** rapidement un pattern, sa forme idiomatique dans le langage du projet et ses pièges ;
- **justifier** un choix auprès d'un client ou d'une équipe, avec des sources reconnues et des retours d'expérience réels ;
- **montrer** du code qui tourne et qui illustre le choix, dans le langage et le framework du client.

C'est l'outil de travail d'un **consultant développeur IA** qui met en place des applications en production. **Ce n'est pas un cours** : pas de parcours imposé, pas de progression ni de quiz. Chaque page est une **fiche de référence** qu'on consulte dans n'importe quel ordre, et dont l'essentiel se lit en deux minutes.

## 2. Utilisateurs

| Profil | Besoin principal |
|---|---|
| **Moi, en mission** (utilisateur principal) | Trouver vite, comparer, retrouver le bon code, citer la source |
| Un développeur ou un client à qui j'envoie un lien | Comprendre un choix que je recommande, sans contexte préalable |
| Quelqu'un qui **explore pour apprendre** (moi compris) | Parcourir le paysage, comprendre comment les concepts s'articulent, découvrir ce qu'il ne connaît pas encore |
| Moi, en veille | Ajouter une fiche ou un retour d'expérience sans casser la cohérence du catalogue |

## 3. Scénarios d'usage

1. **« On démarre un produit : monolithe ou microservices ? »** → outil de décision macro : quelques questions (taille d'équipe, maturité DevOps, besoins de scalabilité indépendante, domaine) → styles recommandés avec leurs raisons, comparatif, retours d'expérience Segment, Prime Video, Shopify et Uber.
2. **« J'ai un `switch` de 300 lignes sur le type de tarif »** → index **par symptôme** → Strategy, State, Polymorphism → fiche Strategy → onglet Python : une fonction suffit (Norvig).
3. **« Hexagonale, Onion, Clean : c'est quoi la différence déjà ? »** → comparateur côte à côte : schéma, direction des dépendances, arborescence de dossiers, même fonctionnalité codée dans les trois.
4. **« Le client est en Spring Boot, montre-moi un outbox »** → fiche Transactional Outbox → onglet Java → variante Spring Boot → lien vers le projet exécutable du monorepo.
5. **« Je conçois une app avec un LLM : où mettre RAG, guardrails, évaluation ? »** → section Applications IA → architecture de référence et patterns associés.
6. **Préparer un atelier client** → fiche mémo imprimable d'une famille de patterns, avec les liens sources.
7. **« Je veux comprendre le paysage des architectures »** → porte *Explorer* → carte des trois niveaux de zoom → je clique sur une famille → je suis les liens « évolue vers » et « souvent combiné avec » d'une fiche à l'autre.

## 4. Principes produit

1. **La décision d'abord.** Chaque fiche commence par une *carte mémo* visible sans défiler : à quoi ça sert, quand l'utiliser, quand l'éviter, un schéma. Le détail vient ensuite.
2. **Toujours des compromis, jamais de dogme.** Chaque architecture ou pattern indique ses coûts et ce qu'il dégrade. La rubrique « Quand l'éviter » est obligatoire.
3. **Sourcé.** Chaque fiche cite au moins deux références, dont l'article ou le livre d'origine quand il existe, avec un lien. Les liens sont vérifiés automatiquement (voir technical.md).
4. **Du code vrai.** Les extraits affichés proviennent de projets qui compilent et dont les tests passent en CI. Pas de pseudo-code, sauf pour un schéma.
5. **Idiomatique par langage.** Un pattern n'est pas traduit mot à mot du Java de 1994. En Python ou en Rust, la fiche montre la forme naturelle du langage, et dit quand le pattern disparaît.
6. **Un même domaine pour tous les exemples** (§8), pour que les comparaisons portent sur le même problème.
7. **Exhaustif, mais hiérarchisé.** Le catalogue couvre tout le champ (§7), rangé selon une organisation stricte (§6). Chaque fiche porte un niveau d'usage (*essentiel*, *courant*, *spécialisé*, *historique*) pour distinguer ce qui sert tous les jours de ce qui sert rarement.

## 5. Contenu d'une fiche (gabarit commun)

Le gabarit est **au service de la pédagogie**, pas une contrainte : une section inutile pour une fiche donnée est retirée, et une fiche peut s'en écarter si elle explique mieux autrement. Les exemples suivent le cas d'usage le plus courant dans la vraie vie ; la billetterie sert de fil rouge quand elle éclaire, sans être forcée (voir docs/guide-redaction.md).

| Bloc | Contenu | Obligatoire |
|---|---|---|
| **En-tête** | Nom (anglais, usage pro) + nom français, famille, niveau d'usage, alias | ✅ |
| **Carte mémo** | TL;DR en une phrase · *Signaux* (symptômes qui doivent y faire penser) · *Utiliser quand* · *Éviter quand* · schéma | ✅ |
| **Où on le rencontre** | Contextes où le concept est utile (**front · back · données · infra · bibliothèque/SDK · mobile · IA**), et sa forme dans les frameworks phares (« Observer → `useEffect`/stores en React, `ApplicationEvent` en Spring, signals Django »). *Savoir qu'un pattern est omniprésent en React indique qu'il est utile pour une application front.* | ✅ |
| **Problème** | Le problème concret, illustré sur le domaine fil rouge | ✅ |
| **Solution** | Structure, participants, schéma (Mermaid ou C4), puis **l'essentiel en pseudo-code** : 10 à 20 lignes sans langage, pour saisir l'idée avant tout code réel | ✅ |
| **Compromis** | Ce que ça améliore et ce que ça dégrade, avec une grille de caractéristiques (scalabilité, testabilité, simplicité, coût opérationnel…) | ✅ |
| **Code** | Onglets **TS · Java · Python · Rust** (note propre au langage *avant* le code ; blocs de plus de 26 lignes repliés à l'affichage, jamais tronqués ; variantes framework regroupées en onglets), puis, *quand c'est pertinent*, la forme qu'on rencontre dans les grands frameworks : **React** (Observer via hooks, Strategy par props, Composite des composants…), **Spring** (Strategy par injection de beans, Proxy via AOP), **NestJS**, **Django**, **FastAPI**, **Axum**… Une variante framework n'est jamais obligatoire : elle sert à reconnaître le pattern dans du code réel | ✅ (patterns et archi applicative) |
| **Dans ce langage** | Forme idiomatique, pattern qui disparaît, piège propre au langage | ✅ (patterns) |
| **Variantes et patterns liés** | Alternatives, combinaisons fréquentes, confusions courantes (frontmatter `related`). Dans le texte, tout concept du catalogue est cité avec `<Ref id="…" />`. Les liens retour (« Cité aussi dans ») sont calculés au build | ✅ |
| **Anti-patterns et pièges** | Mauvais usages typiques | ✅ |
| **Retours d'expérience** | Cas réels documentés (entreprise, source) | Pour l'architecture système |
| **Projet exécutable** | Lien vers le dossier du monorepo et commande pour le lancer | Si existant |
| **Sources** | Au moins 2 liens : source d'origine en premier, puis références et études de cas | ✅ |

## 6. Organisation : la carte de la connaissance

L'organisation est la colonne vertébrale du produit. Si elle est floue, on ne retrouve plus rien et la référence perd son intérêt. Quatre règles s'appliquent.

### 6.1 Règle 1 : trois niveaux de zoom

Tout concept se range selon **l'échelle à laquelle il agit**, comme quand on zoome sur un plan (idée reprise du modèle C4) :

| Niveau | Question posée | On y range |
|---|---|---|
| **1 · Système** | Comment les *déployables* communiquent entre eux, sur le réseau ? | Styles système (monolithe, microservices, event-driven…) et patterns distribués (saga, outbox, circuit breaker…) |
| **2 · Application** | Comment on range le code *à l'intérieur d'un déployable* ? | Architectures applicatives (layered, hexagonale, clean, vertical slice…) |
| **3 · Code** | Comment collaborent les *classes, fonctions et modules* ? | Design patterns (GoF, enterprise, DDD tactique, concurrence, idiomes, anti-patterns) |

Des sections **transverses** encadrent ces niveaux :

- **0 · Fondamentaux** : les principes valables à tous les niveaux (couplage, SOLID, Conway, CAP…) ;
- **6 · Décider et documenter** : la méthode (ADR, C4, fitness functions).

Deux autres niveaux complètent la carte :

- **4 · Interface et UX** : le dernier zoom, ce que l'utilisateur voit et manipule (heuristiques, lois de l'UX, patterns d'interaction, accessibilité, design systems) ;
- **5 · Applications IA** : une spécialisation qui traverse les trois niveaux.

### 6.2 Règle 2 : une seule arborescence partout

```
Accueil : quatre portes (Par problème · Comparer · Par catalogue · Explorer)
├─ 0 · Fondamentaux
├─ 1 · Système                     zoom : entre déployables
│   ├─ Styles
│   └─ Patterns : Communication · API · Données · Résilience · Migration · Déploiement et ops · Sécurité
├─ 2 · Application                 zoom : dans un déployable
│   ├─ Styles
│   └─ Comparateurs
├─ 3 · Code                        zoom : classes et fonctions
│   ├─ GoF : Créationnels · Structurels · Comportementaux
│   ├─ Enterprise (PoEAA) · DDD tactique · Modernes · Concurrence
│   ├─ Idiomes : TS · Java · Python · Rust
│   └─ Anti-patterns
├─ 4 · Interface et UX            zoom : ce que l'utilisateur touche
│   └─ Heuristiques · Lois et perception · Interaction · Accessibilité · Design systems · Anti-patterns
├─ 5 · Applications IA
├─ 6 · Décider et documenter
└─ Annexes : Index par symptôme · Bibliographie · Glossaire
```

Cette arborescence est **la même** dans l'URL, dans le dossier des fiches et dans le dossier du code :

| Niveau | URL | Fiches | Code exécutable |
|---|---|---|---|
| 0 · Fondamentaux | `/fondamentaux/<famille>/<id>/` | `site/src/content/docs/fondamentaux/<famille>/` | — |
| 1 · Système | `/system/<famille>/<id>/` | `…/docs/system/<famille>/` | `examples/system/` |
| 2 · Application | `/app/<famille>/<id>/` | `…/docs/app/<famille>/` | `examples/app/<style>/<langage-framework>/` |
| 3 · Code | `/patterns/<famille>/<id>/` | `…/docs/patterns/<famille>/` | `examples/patterns/<langage>/…/<famille>/` |
| 4 · Interface et UX | `/ux/<famille>/<id>/` | `…/docs/ux/<famille>/` | `examples/ux/` (composants React, si utile) |
| 5 · IA | `/ai/<famille>/<id>/` | `…/docs/ai/<famille>/` | `examples/ai/` (phase 7) |
| 6 · Décider | `/decide/<famille>/<id>/` | `…/docs/decide/<famille>/` | — |

Le **catalogue maître** (`site/src/data/catalog.yaml`) liste *tous* les concepts prévus, avec leur niveau, leur famille et leur niveau d'usage. Un concept sans fiche apparaît sur le site comme « prévu » : la carte complète est visible dès le départ, et l'avancement aussi.

Si je connais le nom d'un concept et son niveau, je sais où le trouver, que ce soit sur le site, dans le repo ou dans le code.

### 6.3 Règle 3 : un concept, une fiche, un seul emplacement

- Un concept n'existe qu'**une fois**. Repository (PoEAA *et* DDD) ou CQRS (système *et* application) ont une fiche unique, rangée à leur **niveau principal**.
- Les autres niveaux concernés le signalent par un champ `alsoIn` : la fiche apparaît dans leur catalogue avec un badge « voir aussi », sans être dupliquée.
- Dans une famille, l'ordre est fixe : **niveau d'usage** (essentiel → courant → spécialisé → historique), puis ordre alphabétique.

### 6.4 Règle 4 : quatre façons de chercher, une seule source de vérité

Le site sert deux intentions : **« j'ai une situation, quel outil utiliser ? »** et **« je veux explorer et apprendre »**. Quatre portes d'entrée couvrent les deux :

| Porte d'entrée | Intention | Question | Construite depuis |
|---|---|---|---|
| **Par problème** | Situation | « J'ai ce symptôme ou ce besoin, que faire ? » | Les `signals` déclarés dans chaque fiche |
| **Comparer** | Situation | « A ou B ? » | Les `related` et `tradeoffs` des fiches + pages comparateurs |
| **Par catalogue** | Les deux | « Je connais le nom ou la famille » | L'arborescence ci-dessus |
| **Explorer** | Apprendre | « Montre-moi le paysage » | Carte visuelle des niveaux et des familles (chaque fiche est une tuile, avec sa famille et son niveau d'usage), filtres (niveau, famille, usage, **contexte** : « je travaille sur une app front »), liens de relation, *sélections* thématiques |

Ces vues sont **générées** à partir des fiches, jamais maintenues à la main. Elles ne peuvent donc pas diverger.

**Les sélections** (par exemple « Les 15 essentiels », « Du monolithe aux microservices », « Rendre un système résilient », « Les patterns qui disparaissent en Python ») sont de simples listes ordonnées de fiches avec une phrase de liaison. Elles servent de point de départ à l'exploration. Ce ne sont **pas** des cours : pas de progression, pas d'obligation d'ordre.

**Navigation latérale** dans chaque fiche : « Alternatives », « Souvent combiné avec », « Évolue vers » et « Confondu avec ». On peut ainsi passer d'une fiche à l'autre en suivant les relations, sans revenir au catalogue.

## 7. Périmètre du catalogue

Le but est d'être exhaustif. Les nombres de fiches sont des estimations. Les phases de production sont décrites au §10.

### A. Fondamentaux (transverse), environ 15 fiches
Couplage et cohésion · SOLID (5 principes) · DRY, KISS, YAGNI · composition plutôt qu'héritage · loi de Déméter · séparation des responsabilités · inversion et injection de dépendances · loi de Conway · caractéristiques d'architecture (scalabilité, élasticité, disponibilité, testabilité, déployabilité…) · illusions de l'informatique distribuée · théorèmes CAP et PACELC · cohérence forte ou éventuelle.

### B. Architecture système : styles (macro), environ 15 fiches
Monolithe · **monolithe modulaire** · n-tiers et client-serveur · service-based · SOA orchestrée (historique) · **microservices** · **event-driven** (topologies broker et mediator) · Web-Queue-Worker · serverless et FaaS · space-based · microkernel (plugins) · pipeline (pipes & filters, batch et stream) · architecture cellulaire · micro-frontends.

### C. Architecture système : patterns distribués, environ 45 fiches
- **Communication et intégration** : API Gateway · Backend for Frontend · Sidecar · Ambassador · service mesh · anti-corruption layer · pub/sub · competing consumers · queue-based load leveling · priority queue · request-reply asynchrone · claim check · orchestration ou chorégraphie · service discovery.
- **Styles d'API** : REST · gRPC · GraphQL · WebSocket et SSE · webhooks · API asynchrones (AsyncAPI) · versioning et compatibilité.
- **Données** : une base par service · base partagée (anti-pattern) · **CQRS** · **Event Sourcing** · **Saga** (orchestrée ou chorégraphiée) · **Transactional Outbox** · Inbox et consommateur idempotent · Change Data Capture · vue matérialisée · cache-aside · réplicas de lecture · sharding et partitionnement · persistance polyglotte · Event-Carried State Transfer · transaction compensatoire.
- **Résilience** : timeout · retry (backoff et jitter) · **Circuit Breaker** · **Bulkhead** · rate limiting et throttling · load shedding · fallback · health endpoint · élection de leader · clés d'idempotence.
- **Migration** : **Strangler Fig** · branch by abstraction · parallel run.
- **Déploiement et exploitation** : blue-green · canary · feature flags · configuration externalisée · observabilité (logs, métriques, traces, ID de corrélation, OpenTelemetry) · SLO et budget d'erreur.
- **Sécurité** : gatekeeper · valet key · identité fédérée (OAuth2 et OIDC) · zero trust.

### D. Architecture applicative (micro), environ 15 fiches
Layered (n-couches) · MVC, MVP, MVVM et flux unidirectionnel (Flux, Redux, MVU) · **hexagonale (Ports & Adapters)** · onion · **clean** · **vertical slice** · package by feature ou by layer · monolithe modulaire *vu de l'intérieur* (modules, API publique et interne) · organisation DDD (bounded contexts, couches) · CQRS applicatif · functional core et imperative shell · microkernel applicatif (plugins) · pipeline et middleware.
**Plus des comparateurs dédiés** : Hexa / Onion / Clean · Layered / Hexa / Vertical Slice.

### E. Design patterns, environ 90 fiches
- **GoF, les 23 patterns**
  - Créationnels : Factory Method · Abstract Factory · Builder · Prototype · Singleton
  - Structurels : Adapter · Bridge · Composite · Decorator · Facade · Flyweight · Proxy
  - Comportementaux : Chain of Responsibility · Command · Interpreter · Iterator · Mediator · Memento · Observer · State · Strategy · Template Method · Visitor
- **Patterns d'entreprise (PoEAA)** : Transaction Script · Domain Model · Table Module · Service Layer · Active Record · Data Mapper · Repository · Unit of Work · Identity Map · Lazy Load · DTO · Gateway · Query Object · verrou optimiste ou pessimiste · Money · Special Case.
- **DDD tactique** : Entity · Value Object · Aggregate · Domain Event · Domain Service · Factory · Repository · Specification · Ubiquitous Language.
- **Patterns modernes et transverses** : Dependency Injection · Null Object · Result / Either (gestion d'erreurs) · middleware et pipeline · bus d'événements en mémoire · Mediator et handlers (CQRS) · Plugin · Object Pool · Lazy Initialization · Memoization · Fluent Interface · Typestate.
- **Concurrence** : producteur-consommateur · thread pool · acteurs · Reactor · futures, promises et async/await · fan-out / fan-in · backpressure · verrous lecture-écriture · Active Object.
- **Idiomes par langage**
  - Rust : Newtype · RAII guards · Builder · `Default` · `mem::take` · `From`/`Into` · extension traits · Fold
  - Python : Sentinel · Prebound Method · Global Object · context managers · décorateurs · Protocols · dataclasses
  - Java : static factory · Builder · singleton par enum · records · sealed interfaces
  - TS : unions discriminées · branded types · module pattern · type Result
- **Anti-patterns** : God Object · Big Ball of Mud · Anemic Domain Model · monolithe distribué · Singleton abusif · Service Locator · Golden Hammer · Lava Flow · anti-patterns Rust (`clone` pour satisfaire le borrow checker, polymorphisme via `Deref`).

### F. Architecture des applications IA, environ 15 fiches (recherche dédiée à faire)
LLM gateway et routage de modèles · RAG (simple, recherche hybride, reranking) · workflows LLM (prompt chaining, routing, parallélisation, orchestrateur-workers, évaluateur-optimiseur) · agents et tool use (MCP) · guardrails · évaluation (offline et online) · cache de prompts et cache sémantique · streaming · jobs asynchrones longs · human-in-the-loop · observabilité LLM · maîtrise des coûts et de la latence.

### G. Décider et documenter, environ 8 fiches
ADR (avec modèle) · modèle C4 · fitness functions (tests d'architecture) · analyse de compromis · grille des caractéristiques d'architecture · *architecture katas* · checklist de revue d'architecture.

### H. Interface et UX, environ 40 fiches
Heuristiques (Nielsen, Shneiderman, Norman, évaluation heuristique) · lois et perception (Gestalt, charge cognitive, Jakob, Fitts, Hick, Tesler, Doherty…) · patterns d'interaction (divulgation progressive, annuler plutôt que confirmer, indicateurs de chargement, validation en ligne, états vides, interface optimiste…) · accessibilité (WCAG, HTML sémantique, clavier et focus, ARIA APG, contraste) · design systems (tokens, Atomic Design, composants sans style, guides des plateformes) · anti-patterns (deceptive patterns, avertissements à répétition). Sources : docs/research/references.md §4 bis.

**Total visé : environ 240 fiches.**

## 8. Domaine fil rouge : une billetterie d'événements

Tous les exemples, des petits extraits aux projets complets, utilisent **le même domaine**. On compare ainsi les architectures sur un problème identique. Le domaine est assez riche pour justifier chaque pattern :

| Partie du domaine | Ce qu'elle illustre naturellement |
|---|---|
| Catalogue d'événements et recherche | CQRS (modèle de lecture), cache-aside, réplicas de lecture |
| Réservation de places (concurrence, pics à l'ouverture des ventes) | Aggregate, verrous optimistes, queue-based load leveling, rate limiting, architecture cellulaire |
| Tarification (prévente, groupe, code promo) | Strategy, Chain of Responsibility, Specification, Decorator |
| Paiement via des prestataires externes | Adapter, anti-corruption layer, Circuit Breaker, retry et idempotence |
| Commande : réserver, payer, émettre le billet | Saga, Outbox, State (cycle de vie de la commande) |
| Émission des billets (PDF, QR, wallet) | Builder, Template Method, Factory, Abstract Factory |
| Notifications (email, SMS, push) | Observer, pub/sub, Event Notification |
| Assistant IA (« trouve-moi un concert ce week-end ») | RAG, tool use, guardrails, LLM gateway |

## 9. Fonctionnalités du site

### Indispensables (v1)
- **Recherche instantanée** (`⌘K`) sur les noms, alias, signaux et contenus.
- **Quatre portes d'entrée sur l'accueil** : *par problème* (index des symptômes), *comparer*, *par catalogue* (familles), *explorer* (carte visuelle filtrable).
- **Liens de relation dans chaque fiche** (alternatives, combinaisons, évolutions, confusions) pour naviguer de proche en proche.
- **Index par symptôme** généré à partir des *signaux* déclarés dans les fiches (par exemple « je veux ajouter des comportements sans modifier la classe » → Decorator, Strategy, Visitor).
- **Sélecteur de langage global et mémorisé** : je choisis Rust une fois, tous les onglets de code suivent.
- **Comparateurs** côte à côte, au minimum Hexa / Onion / Clean et Monolithe / Monolithe modulaire / Microservices.
- **Section Sources** sur chaque fiche, et une page **Bibliographie** qui les regroupe.
- **Liens profonds** vers chaque bloc d'une fiche, pour envoyer précisément « la partie Quand l'éviter ».
- Lisible sur mobile, mode sombre.

### Ensuite (v2)
- **Outils de décision interactifs** : questionnaires architecture système et architecture applicative → recommandations avec raisons et liens.
- **Fiches mémo imprimables** par famille (PDF ou impression navigateur).
- **Graphe des relations** interactif entre fiches (« souvent combiné avec », « alternative à », « évolue vers »).
- **Sélections thématiques** supplémentaires.
- **Glossaire** relié aux fiches.
- **Kit consultant** : modèles d'ADR, checklist de revue d'architecture, trames d'atelier.

### Hors périmètre
- Comptes, progression, quiz, gamification : ce n'est pas un cours.
- Un tutoriel de framework : les frameworks n'apparaissent que pour montrer un pattern dans un contexte réel.
- Un backend : le site est statique.

## 10. Phases et livrables

| Phase | Contenu | Critère de fin |
|---|---|---|
| **0 · Socle** | Monorepo, site, gabarit de fiche, pipeline des extraits de code, CI (tests des 4 langages, vérification des liens), **3 fiches exemplaires** : Strategy, hexagonale, monolithe modulaire vs microservices | Les 3 fiches sont validées par moi et servent de modèle pour les autres |
| **1 · Design patterns GoF** | 23 fiches GoF en 4 langages, idiomes, index par symptôme | 23/23 publiées, code testé |
| **2 · Architecture applicative** | Fiches D + projet fil rouge en hexagonale dans les 4 frameworks + variantes layered, clean et vertical slice + comparateurs | Le même cas d'usage tourne dans chaque variante, tests d'architecture verts |
| **3 · Architecture système** | Fiches B + projets exécutables : monolithe modulaire, microservices polyglottes, event-driven avec saga et outbox | `docker compose up` démarre chaque projet, avec un scénario de démo documenté |
| **4 · Patterns distribués, données, résilience** | Fiches C, avec des démonstrations dans les projets de la phase 3 (pannes simulées, circuit breaker…) | Fiches C publiées |
| **5 · Enterprise, DDD, concurrence, anti-patterns** | Fiches E restantes | Catalogue E complet |
| **6 · Interface et UX** | Fiches H, avec exemples React quand un pattern se montre mieux en code (validation en ligne, interface optimiste, focus) | Fiches H publiées |
| **7 · Applications IA** | Recherche dédiée, fiches F, assistant IA ajouté au fil rouge | Fiches F publiées |
| **8 · Outils de décision et kit consultant** | Fonctionnalités v2 | — |

## 11. Questions ouvertes

1. **Nom du produit.** « Campus Software » vient du nom du dossier, mais rappelle Campus ML alors que l'intention est différente. Propositions : *Blueprint*, *Archi Atlas*, *Pattern Desk*.
2. **Langue.** Proposition : contenu en français, noms des patterns et des architectures en anglais (comme en mission), alias français affichés.
3. **Publication.** Site public sur GitHub Pages (utile pour envoyer un lien à un client) ou privé ?
4. **Go en 5e langage ?** Fréquent dans les microservices et l'infrastructure. Proposition : pas en v1, à reconsidérer après la phase 3.

## 12. Indicateurs de réussite

- Retrouver la bonne fiche en moins de 30 secondes, depuis la recherche ou l'index par symptôme.
- La carte mémo suffit pour me remémorer un pattern dans 80 % des cas.
- 100 % des fiches ont au moins 2 sources et aucun lien mort.
- 100 % du code affiché compile et ses tests passent en CI.
- Je l'utilise réellement en mission, c'est-à-dire que j'envoie des liens de fiches à des clients ou des équipes.
