# 0001. Le site est construit avec Astro et Starlight

- Statut : accepté
- Date : 2026-12-16

## Contexte

Le site doit contenir environ 230 concepts, dont chaque fiche suit un gabarit strict. Il a aussi besoin d'une recherche instantanée, d'onglets de code synchronisés et de pages générées (carte, symptômes, bibliographie), le tout en statique.

## Décision

Astro 7 + Starlight. Les fiches sont des fichiers MDX dans une *content collection* dont le schéma est validé par Zod. Les composants `PageTitle` et `MarkdownContent` sont surchargés pour appliquer le gabarit de fiche à partir du frontmatter. La recherche utilise Pagefind, intégré à Starlight.

## Conséquences

- Un frontmatter invalide, une source inconnue ou une région de code absente font échouer le build.
- Le rendu Mermaid est fait côté client (chargé seulement sur les pages qui ont un schéma). Le rendu au build demanderait un Chromium headless en CI : à réévaluer.
- L'apparence de Starlight est fortement personnalisée (thème, accueil, carte) pour ne pas ressembler à une documentation générique.
