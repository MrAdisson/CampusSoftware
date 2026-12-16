"""Modèles de cohérence · Billetterie : un primaire, des réplicas en retard, et une session
qui relit toujours ce qu'elle a écrit.

Simulation sans réseau ni horloge : la réplication n'avance que lorsqu'on le demande,
le retard est donc reproductible.
"""

from dataclasses import dataclass, field
from typing import Protocol


class ReadNode(Protocol):
    """Un nœud qu'on peut lire. Sa position dit jusqu'où il a appliqué le journal."""

    @property
    def position(self) -> int: ...
    def get(self, key: str) -> str | None: ...


# #region replication
@dataclass
class Primary:
    log: list[tuple[str, str]] = field(default_factory=list)
    data: dict[str, str] = field(default_factory=dict)

    @property
    def position(self) -> int:
        return len(self.log)

    def write(self, key: str, value: str) -> int:
        """Répond dès que l'écriture est locale, sans attendre les réplicas."""
        self.log.append((key, value))
        self.data[key] = value
        return self.position

    def get(self, key: str) -> str | None:
        return self.data.get(key)


@dataclass
class Replica:
    primary: Primary
    position: int = 0
    data: dict[str, str] = field(default_factory=dict)

    def catch_up(self) -> None:
        """Rejoue le journal dans l'ordre. Entre deux appels, le réplica est en retard."""
        self.data.update(self.primary.log[self.position :])
        self.position = self.primary.position

    def get(self, key: str) -> str | None:
        return self.data.get(key)


# #endregion replication


# #region session
class Session:
    def __init__(self, primary: Primary) -> None:
        self._primary = primary
        self._seen = 0  # position que tout nœud lu par cette session doit avoir atteinte

    def write(self, key: str, value: str) -> None:
        self._seen = self._primary.write(key, value)  # « read your writes »

    def read(self, key: str, replica: ReadNode) -> str | None:
        """`replica` est le nœud choisi par le répartiteur de charge."""
        node = replica if replica.position >= self._seen else self._primary
        self._seen = max(self._seen, node.position)  # lectures monotones
        return node.get(key)


# #endregion session
