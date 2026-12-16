"""Singleton · Billetterie : un registre de métriques (billets vendus par événement).

Il en faut une seule instance dans l'application.
"""

from collections import Counter
from typing import Self


# #region pythonic
class MetricsRegistry:
    """Une classe ordinaire : on peut en créer autant qu'on veut (les tests en profitent)."""

    def __init__(self) -> None:
        self._counts: Counter[str] = Counter()

    def increment(self, name: str, by: int = 1) -> None:
        self._counts[name] += by

    def value(self, name: str) -> int:
        return self._counts[name]


# « Global Object » (Rhodes) : un module n'est importé qu'une fois,
# donc cette instance est partagée par tous ceux qui l'importent.
metrics = MetricsRegistry()


class SalesService:
    """Mieux encore : on reçoit l'instance au lieu d'aller la chercher."""

    def __init__(self, metrics: MetricsRegistry) -> None:
        self._metrics = metrics

    def sell(self, event_id: str, quantity: int) -> None:
        self._metrics.increment(f"sold.{event_id}", quantity)


# #endregion pythonic


# #region classic
class GlobalMetrics(MetricsRegistry):
    """La forme GoF en Python : __new__ renvoie toujours la même instance.

    À éviter : `GlobalMetrics()` a l'air de créer un objet neuf, et n'en crée pas.
    """

    _instance: "GlobalMetrics | None" = None

    def __new__(cls) -> Self:
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            MetricsRegistry.__init__(cls._instance)
        return cls._instance

    def __init__(self) -> None:
        pass  # sinon chaque appel remettrait les compteurs à zéro


# #endregion classic
