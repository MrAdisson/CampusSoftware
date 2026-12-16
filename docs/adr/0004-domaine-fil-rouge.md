# 0004. Un seul domaine fil rouge : une billetterie d'événements

- Statut : accepté
- Date : 2026-12-16

## Contexte

Pour comparer des architectures et des patterns, il faut qu'ils résolvent le même problème.

## Décision

Tous les exemples utilisent le domaine d'une billetterie : catalogue, réservation de places, tarification, paiement, émission de billets, notifications, et plus tard un assistant IA. Les montants sont en centimes (entiers).

## Conséquences

- Le vocabulaire est le même partout : `Event`, `Order`, `Checkout`, `unitPrice`, `quantity`.
- Le domaine donne naturellement des cas de concurrence, de cohérence distribuée, d'intégration externe et de pics de charge.
