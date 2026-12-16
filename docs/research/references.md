# Recherche documentaire : sources de référence

> Base documentaire du projet. Chaque fiche du site s'appuie sur ces sources et les cite.
> Recherche faite le 16/12/2026.
>
> **Statut** : ✅ source vérifiée en ligne pendant cette recherche (URL, auteur, date) · 📚 référence canonique connue, à relire au moment d'écrire la fiche.

---

## 1. Ce que la recherche nous apprend (et qui façonne le produit)

1. **Style ≠ pattern.** Richards & Ford distinguent les *styles d'architecture* (la forme globale : microservices, event-driven…) des *patterns d'architecture* (structures plus fines utilisées à l'intérieur d'un style : saga, outbox…). Le site sépare les deux.
2. **Hexagonale, Onion et Clean appartiennent à la même famille.** Les trois inversent les dépendances pour que l'infrastructure dépende du domaine, et non l'inverse. Palermo le dit lui-même : la différence avec le layered classique tient à la *direction des dépendances*. Uncle Bob présente Clean comme une synthèse de l'hexagonale et de DCI. → Le site doit les **comparer côte à côte** plutôt que les présenter comme trois choix indépendants.
3. **Cockburn préfère « Ports & Adapters » à « hexagonale ».** Pour lui, l'hexagone n'est qu'un dessin. Les notions d'adaptateur *driving* et *driven* datent de 2015, et le livre de référence est sorti en 2024.
4. **Les microservices ont un coût, documenté par des retours d'expérience :**
   - Segment (2018) est passé de plus de 100 microservices à un seul service, faute d'outillage de test et de déploiement pour les mises à jour massives.
   - Prime Video (2023) a divisé par 10 le coût d'un service de monitoring en regroupant des composants distribués (Step Functions + S3) dans un seul processus. TechTarget nuance : le résultat reste un « monolithe *au niveau d'un service* ».
   - Shopify (2019) a choisi le **monolithe modulaire** plutôt que les microservices, et fait respecter les frontières entre modules avec un outil (Packwerk).
   - Uber (2020) a regroupé environ 2 200 microservices en *domaines* et *couches* (DOMA) pour reprendre la complexité en main.
   - Azure rappelle que les microservices exigent des pratiques DevOps matures.
   → Chaque fiche d'architecture système contient une section **« Retours d'expérience »** et une section **« Quand l'éviter »**.
5. **« Event-driven » recouvre 4 patterns différents** (Fowler, 2017) : Event Notification, Event-Carried State Transfer, Event Sourcing et CQRS. Le site doit les distinguer.
6. **Un design pattern dépend du langage.** Norvig (1996) montre que 16 des 23 patterns GoF deviennent invisibles ou plus simples avec des types et des fonctions de première classe : Strategy se réduit à une variable qui contient une fonction. Brandon Rhodes réexamine les patterns GoF en Python, et le livre Rust Design Patterns ajoute des idiomes propres à Rust (Newtype, RAII guards, Fold) et des anti-patterns (`Clone` pour satisfaire le borrow checker, polymorphisme via `Deref`).
   → Chaque fiche de pattern a une rubrique **« Dans ce langage »** : la forme idiomatique, pas une traduction littérale du C++/Java de 1994.
7. **refactoring.guru liste 22 patterns, le GoF en compte 23** : Interpreter est absent. Notre catalogue suit les 23 du GoF.
8. **Une décision d'architecture se documente.** Les ADR (Nygard, 2011) expliquent *pourquoi*, le modèle C4 (Simon Brown) montre *quoi*, et les deux se combinent. Les exemples du monorepo auront leurs propres ADR.
9. **Les frontières se testent.** Spring Modulith vérifie les modules (`ApplicationModules.verify()`) et Shopify utilise Packwerk. Les projets d'exemple feront échouer la CI en cas de violation d'architecture (voir technical.md).

---

## 2. Architecture système (macro)

| Source | Auteur · année | Ce qu'on en tire | Statut |
|---|---|---|---|
| [Microservices](https://martinfowler.com/articles/microservices.html) | James Lewis & Martin Fowler · 2014 | Définition canonique, 9 caractéristiques, rapport avec SOA | ✅ |
| [Microservices Guide](https://martinfowler.com/microservices/) | Martin Fowler | Index des articles Fowler sur le sujet (prérequis, premier principe des objets distribués) | ✅ |
| [MonolithFirst](https://martinfowler.com/bliki/MonolithFirst.html) | Martin Fowler · 2015 | Commencer par un monolithe, puis découper | 📚 |
| [What do you mean by "Event-Driven"?](https://martinfowler.com/articles/201701-event-driven.html) | Martin Fowler · 2017 | Les 4 sens d'« event-driven » | ✅ |
| [A pattern language for microservices](https://microservices.io/patterns/) | Chris Richardson | Catalogue : décomposition, data (saga, outbox, CQRS), communication, API gateway… | ✅ |
| [Pattern: Saga](https://microservices.io/patterns/data/saga) · [Transactional outbox](https://microservices.io/patterns/data/transactional-outbox) | Chris Richardson | Cohérence sans transaction distribuée | ✅ |
| [Architecture styles](https://learn.microsoft.com/azure/architecture/guide/architecture-styles/) | Microsoft Azure Architecture Center | N-tier, Web-Queue-Worker, Microservices, Event-driven, Big compute, Big data, CQRS : quand choisir chacun | ✅ |
| [Cloud Design Patterns](https://learn.microsoft.com/azure/architecture/patterns/) | Microsoft Azure Architecture Center | Circuit Breaker, Bulkhead, Strangler Fig, Sidecar, Ambassador, Rate Limiting… (problème, solution, compromis) | ✅ |
| [Cloud design patterns (AWS Prescriptive Guidance)](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/) | AWS | Outbox, Strangler Fig, Saga… vus côté AWS | ✅ |
| [Reducing the Scope of Impact with Cell-Based Architecture](https://docs.aws.amazon.com/wellarchitected/latest/reducing-scope-of-impact-with-cell-based-architecture/reducing-scope-of-impact-with-cell-based-architecture.html) | AWS Well-Architected · 2023 | Architecture cellulaire, routeur fin, limitation du rayon d'impact | ✅ |
| [Strangler Fig pattern](https://learn.microsoft.com/azure/architecture/patterns/strangler-fig) · [StranglerFigApplication](https://martinfowler.com/bliki/StranglerFigApplication.html) | Microsoft · Martin Fowler | Migration progressive d'un legacy | ✅ / 📚 |
| *Fundamentals of Software Architecture* (2e éd.) | Mark Richards & Neal Ford · 2020 / 2025 | Styles (layered, pipeline, microkernel, service-based, event-driven, space-based, orchestration SOA, microservices) notés par caractéristiques d'architecture | ✅ (existence, éditions) |
| [Software Architecture Patterns (rapport)](https://www.oreilly.com/library/view/software-architecture-patterns/9781098134280/) | Mark Richards · O'Reilly | Notation de 1 à 5 de chaque style | ✅ |
| *Building Microservices* (2e éd.) | Sam Newman · 2021 | Découpage, BFF, migration | 📚 |
| *Release It!* (2e éd.) | Michael Nygard · 2018 | Circuit Breaker, Bulkhead, Timeout : patterns de stabilité | 📚 |
| [Enterprise Integration Patterns](https://www.enterpriseintegrationpatterns.com/) | Gregor Hohpe & Bobby Woolf · 2003 | Messaging : channels, routers, idempotent receiver… | 📚 |
| [The Twelve-Factor App](https://12factor.net/) | Heroku (Adam Wiggins) · 2011 | Principes d'applications cloud-native | 📚 |
| Conway's Law, « How Do Committees Invent? » | Melvin Conway · 1968 | L'architecture reflète l'organisation | 📚 |

### Retours d'expérience (études de cas)

| Cas | Source | Leçon | Statut |
|---|---|---|---|
| Segment : microservices → monolithe | [Goodbye Microservices](https://segment.com/blog/goodbye-microservices) (Alexandra Noonan, 2018) · [InfoQ](https://www.infoq.com/news/2018/07/segment-microservices) | Plus de 100 services quasi identiques sans outillage, c'est surtout de la charge opérationnelle | ✅ |
| Prime Video : distribué → un seul processus | [Article original](https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90) (Marcin Kolny, 2023) · [InfoQ](https://infoq.com/news/2023/05/prime-ec2-ecs-saves-costs) · [TechTarget (nuance)](https://www.techtarget.com/it-infrastructure/tip/Architecting-beyond-microservices-and-monoliths) | Le transfert de données entre composants (S3) coûtait plus cher que le calcul | ✅ |
| Shopify : monolithe modulaire | [Deconstructing the Monolith](https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity) (Kirsten Westeinde, 2019) · [Packwerk](https://shopify.engineering/enforcing-modularity-rails-apps-packwerk) · [A Packwerk Retrospective](https://shopify.engineering/a-packwerk-retrospective) | Des frontières strictes dans un seul déployable | ✅ |
| Uber : DOMA | [Introducing Domain-Oriented Microservice Architecture](https://www.uber.com/blog/microservice-architecture/) (Adam Gluck, 2020) | Regrouper environ 2 200 services en domaines, couches, gateways et points d'extension | ✅ |

---

## 3. Architecture applicative (micro)

| Source | Auteur · année | Ce qu'on en tire | Statut |
|---|---|---|---|
| [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/) · [page de l'auteur](https://alistaircockburn.com/Articles/Hexagonal-Architecture) | Alistair Cockburn · 2005 | Ports & Adapters, côtés driving et driven | ✅ |
| *Hexagonal Architecture Explained* | Alistair Cockburn & Juan Manuel Garrido de Paz · 2024 | Référence actuelle et complète | ✅ |
| [The Onion Architecture : part 1](https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/) · [part 4 (2013)](https://jeffreypalermo.com/2013/08/onion-architecture-part-4-after-four-years/) | Jeffrey Palermo · 2008 | 4 principes : modèle objet indépendant, interfaces définies à l'intérieur et implémentées à l'extérieur | ✅ |
| [The Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html) | Robert C. Martin · 2012 | Cercles concentriques et *Dependency Rule* | ✅ |
| [Screaming Architecture](https://blog.cleancoder.com/uncle-bob/2011/09/30/Screaming-Architecture.html) | Robert C. Martin · 2011 | L'arborescence doit dire *ce que fait* l'app, pas avec quel framework | ✅ |
| *Clean Architecture* (livre) | Robert C. Martin · 2017 | Version développée | ✅ |
| [Vertical Slice Architecture](https://jimmybogard.com/vertical-slice-architecture/) | Jimmy Bogard · 2018 | Découper par fonctionnalité ; chaque tranche choisit son style | ✅ |
| [Spring Modulith reference](https://docs.spring.io/spring-modulith/reference/) | Spring | Modules applicatifs, API publique et interne, `verify()`, tests par module | ✅ |
| *Domain-Driven Design* | Eric Evans · 2003 | Bounded context, aggregate, ubiquitous language, ACL | 📚 |
| *Implementing Domain-Driven Design* | Vaughn Vernon · 2013 | DDD tactique appliqué | 📚 |
| [CQRS](https://martinfowler.com/bliki/CQRS.html) · [Event Sourcing](https://martinfowler.com/eaaDev/EventSourcing.html) | Martin Fowler | Séparation lecture/écriture ; l'état comme suite d'événements | 📚 |
| « Boundaries » / Functional Core, Imperative Shell | Gary Bernhardt · 2012 | Cœur pur et coquille impérative | 📚 |
| [Herberto Graça, Software Architecture Chronicles](https://herbertograca.com/2017/09/21/onion-architecture/) | Herberto Graça · 2017 | Comparaison détaillée Onion / Hexa / Clean (source secondaire de qualité) | ✅ |
| [Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) | Michael Nygard · 2011 | Format ADR | ✅ |
| [Architecture Decision Record](https://martinfowler.com/bliki/ArchitectureDecisionRecord.html) | Martin Fowler | Contexte sur les ADR | ✅ |
| [The C4 model](https://c4model.com/) | Simon Brown | Diagrammes Context, Container, Component, Code | ✅ (via Wikipédia) |

---

## 4. Design patterns

| Source | Auteur · année | Ce qu'on en tire | Statut |
|---|---|---|---|
| *Design Patterns: Elements of Reusable Object-Oriented Software* | Gamma, Helm, Johnson, Vlissides (GoF) · 1994 | Les 23 patterns (5 créationnels, 7 structurels, 11 comportementaux) | 📚 |
| [Refactoring.Guru, catalogue](https://refactoring.guru/design-patterns/catalog) | Alexander Shvets | 22 patterns, sans Interpreter ; schémas, analogies, code multi-langage | ✅ |
| [Design Patterns in Dynamic Languages](https://norvig.com/design-patterns/) | Peter Norvig · 1996 | 16 patterns sur 23 sont invisibles ou plus simples avec des fonctions et des types de première classe | ✅ |
| [Python Design Patterns](https://python-patterns.guide/) | Brandon Rhodes | GoF revisité en Python, patterns propres à Python (Global Object, Prebound Method, Sentinel Object) | ✅ |
| [Rust Design Patterns](https://rust-unofficial.github.io/patterns/) | rust-unofficial | Idiomes (Constructors, Default, `mem::take`, Finalisation in destructors…), patterns (Builder, Newtype, RAII guards, Strategy, Visitor, Command, Fold), anti-patterns | ✅ |
| [patterns.dev](https://www.patterns.dev/) | Lydia Hallie & Addy Osmani | Patterns JS/TS et React : design, rendu, performance | ✅ |
| [Catalog of PoEAA](https://martinfowler.com/eaaCatalog/) | Martin Fowler · 2002 | Repository, Data Mapper, Active Record, Unit of Work, Service Layer, DTO, Identity Map… | ✅ |
| *Effective Java* (3e éd.) | Joshua Bloch · 2018 | Static factory, Builder, singleton par enum en Java idiomatique | 📚 |
| *Head First Design Patterns* (2e éd.) | Freeman & Robson · 2020 | Approche pédagogique et principes OO | 📚 |
| *Refactoring* (2e éd.) | Martin Fowler · 2018 | Code smells qui révèlent un pattern manquant | 📚 |
| *Pattern-Oriented Software Architecture* (vol. 1-2) | Buschmann et al. · 1996 / 2000 | Patterns d'architecture et de concurrence (Broker, Pipes & Filters, Reactor, Active Object…) | 📚 |

---

## 4 bis. Interface et UX (niveau 4 du site)

**Pourquoi ce niveau a sa place ici.** Les design patterns logiciels viennent d'un livre d'architecture du bâtiment : Christopher Alexander, *A Pattern Language* (1977), qui décrit chaque pattern comme « un problème et le cœur de sa solution ». Le GoF cite cette filiation. Le design d'interface a fait le même emprunt (Tidwell, *Designing Interfaces*). Les familles de notre site ont donc leur équivalent côté interface :

| Côté code | Côté interface |
|---|---|
| Principes (SOLID, KISS) | Heuristiques (Nielsen, Shneiderman, Norman) |
| Lois et qualités | Lois de l'UX, perception (Gestalt), accessibilité |
| Design patterns | Patterns d'interaction |
| Organisation du code | Design systems, Atomic Design |
| Anti-patterns | Deceptive patterns |

**Ce qu'on n'y met pas** : le design visuel pur (typographie, couleur, illustration) et la recherche utilisateur. On garde ce qui aide un développeur ou un consultant à **décider** d'une interface. L'architecture du code front (MVC, MVVM, flux unidirectionnel, micro-frontends) reste aux niveaux 2 et 3.

| Source | Auteur · année | Ce qu'on en tire | Statut |
|---|---|---|---|
| *A Pattern Language* | Christopher Alexander et al. · 1977 | L'origine de la notion de pattern, reprise par le GoF puis par le design d'interface | 📚 |
| [10 Usability Heuristics for User Interface Design](https://www.nngroup.com/articles/ten-usability-heuristics/) | Jakob Nielsen · 1994, formulations mises à jour en 2020 (Kate Moran, Feifei Liu) | Les 10 heuristiques, dans l'ordre : visibilité de l'état du système · correspondance avec le monde réel · contrôle et liberté · cohérence et standards · prévention des erreurs · reconnaissance plutôt que rappel · flexibilité et efficacité · design esthétique et minimaliste · aider à reconnaître, diagnostiquer et corriger les erreurs · aide et documentation | ✅ |
| [The Eight Golden Rules of Interface Design](https://www.cs.umd.edu/~ben/goldenrules.html) | Ben Shneiderman · *Designing the User Interface*, 6e éd., 2016, §3.3.4 | Cohérence · utilisabilité universelle · retour informatif · dialogues qui aboutissent · prévention des erreurs · actions réversibles · utilisateur aux commandes · mémoire à court terme épargnée | ✅ |
| [The Design of Everyday Things, Revised and Expanded Edition](https://jnd.org/the-design-of-everyday-things-revised-and-expanded/) | Don Norman · 2013 | Affordances (ce qui est possible) et **signifiants** (ce qui le rend visible, ajoutés en 2013), mapping, retour, contraintes, modèle conceptuel | ✅ (préface et sommaire) |
| [Laws of UX](https://lawsofux.com/) et le livre *Laws of UX* (O'Reilly, 2020, 2e éd. 2024) | Jon Yablonski | 30 « lois » (Fitts, Hick, Jakob, Tesler, Doherty, pic-fin, Gestalt…). L'auteur précise que ce sont des principes, pas des lois | ✅ |
| *Designing Interfaces* (3e éd.) | Jenifer Tidwell, Charles Brewer, Aynne Valencia · O'Reilly, 2019-2020 | Le catalogue de référence des patterns d'interface (navigation, formulaires, données, systèmes d'UI et Atomic Design) | ✅ (fiche éditeur) |
| [Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/) | Jakob Nielsen · 2006 | Montrer d'abord l'essentiel, différer l'avancé ; *staged disclosure* = assistant pas à pas | ✅ |
| [Never Use a Warning When you Mean Undo](https://alistapart.com/article/neveruseawarning/) | Aza Raskin · A List Apart, 2007 | Les utilisateurs s'habituent à valider les avertissements : proposer d'annuler plutôt que de confirmer | ✅ |
| [Skeleton Screens 101](https://www.nngroup.com/articles/skeleton-screens/) | Samhita Tankala · NN/g, 2023 | Squelette pour un chargement de page entière de moins de 10 s ; spinner pour un module ; barre de progression pour les attentes longues ; rien sous 1 s | ✅ |
| [Gestalt : proximité](https://www.nngroup.com/articles/gestalt-proximity/) et [région commune](https://www.nngroup.com/articles/common-region/) | NN/g | Regroupement perceptif : la proximité et l'encadrement l'emportent sur la similarité | ✅ |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | W3C · recommandation du 5 octobre 2023 | 4 principes POUR : perceptible, utilisable, compréhensible, robuste. Le W3C recommande la 2.2 pour tout nouveau travail | ✅ |
| [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/patterns/) | W3C WAI | 29 patterns de composants accessibles (dialog, combobox, tabs, menu…), avec comportement clavier. Pas une norme, mais traduit les exigences des normes | ✅ |
| [Atomic Design](https://atomicdesign.bradfrost.com/chapter-2/) | Brad Frost · 2013 (article), 2016 (livre) | Atomes, molécules, organismes, templates, pages : composer l'interface par niveaux | ✅ |
| [Deceptive Patterns, types](https://deceptive.design/types) | Harry Brignull | 18 types (sneaking, obstruction, hidden costs, confirmshaming, fake urgency, hard to cancel…) | ✅ |
| [Material Design 3](https://m3.material.io/) · [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) | Google · Apple | Guides des plateformes : suivre les conventions de la plateforme (loi de Jakob) | ✅ (pages en ligne) |

---

## 5. Scalabilité, données, opérations et applications IA (recherche à approfondir)

Ces domaines entrent dans le périmètre du produit (voir product.md, sections E à G). Une recherche dédiée sera faite avant de rédiger leurs fiches.

| Source | Auteur · année | Ce qu'on en tire | Statut |
|---|---|---|---|
| *Designing Data-Intensive Applications* (2e éd. en préparation) | Martin Kleppmann · 2017 | Réplication, partitionnement, transactions, flux : la référence sur les données à l'échelle | 📚 |
| [The Twelve-Factor App](https://12factor.net/) | Adam Wiggins · 2011 | Config, processus sans état, logs comme flux | 📚 |
| [Google SRE Book](https://sre.google/books/) | Google · 2016 | SLO/SLI, budget d'erreur, gestion de la charge | 📚 |
| [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html) | AWS | Piliers fiabilité, performance, coût, sécurité | ✅ (pilier fiabilité, bulkhead REL10-BP03) |
| [Azure Well-Architected Framework](https://learn.microsoft.com/azure/well-architected/) | Microsoft | Même grille, côté Azure | 📚 |
| [Building effective agents](https://www.anthropic.com/research/building-effective-agents) | Anthropic · 2024 | Workflows LLM (prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer) et agents | 📚 |
| Patterns RAG, guardrails, LLM gateway, évaluation | À rechercher | Architecture des applications IA en production | 🔍 à faire |

---

## 6. Sources à confirmer au moment de rédiger

- Notes par étoiles des styles dans *Fundamentals of Software Architecture* (2e éd.) : à reprendre depuis le livre, pas de mémoire.
- Date exacte de l'article de Cockburn : janvier, avril ou septembre 2005 selon les sources. On écrira simplement « 2005 ».
- Contenu exact de la page API Gateway de microservices.io.
- Fowler, *MonolithFirst* et *CQRS* : relire avant de citer.
