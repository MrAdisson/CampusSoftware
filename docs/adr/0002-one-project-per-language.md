# 0002. Les exemples de patterns forment un projet par langage

- Statut : accepté
- Date : 2026-12-16

## Contexte

Chaque pattern existe en TS, Java, Python et Rust. On pouvait créer un dossier par pattern contenant 4 langages, ou un projet par langage contenant tous les patterns.

## Décision

Un projet par langage (`examples/patterns/{ts,java,python,rust}`). Dans chacun, les dossiers suivent la taxonomie du catalogue : `<famille>/<pattern>` (en `snake_case` quand le langage l'impose).

## Conséquences

- Un seul `pnpm install`, un seul build Gradle, un seul `uv sync`, un seul `cargo test` : la CI et l'outillage restent simples.
- Le lien entre une fiche et ses 4 implémentations passe par le champ `code` du frontmatter.
- Les variantes framework vivent à côté : un sous-projet Gradle `spring`, un fichier `.tsx` pour React.
