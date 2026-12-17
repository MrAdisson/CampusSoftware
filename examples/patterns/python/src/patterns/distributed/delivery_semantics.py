"""Sémantiques de livraison · Billetterie : selon la place de l'accusé de réception, une panne
du consommateur perd un billet ou l'émet deux fois. Simulation sans réseau ni horloge.
"""

from collections.abc import Callable
from dataclasses import dataclass, field


@dataclass(frozen=True)
class Message:
    id: int  # donné par le broker, différent à chaque envoi
    order_id: str  # donné par le métier, identique si on renvoie


# #region broker
class Broker:
    def __init__(self) -> None:
        self._queue: list[Message] = []
        self._sent = 0

    def send(self, order_id: str) -> None:
        self._sent += 1
        self._queue.append(Message(self._sent, order_id))

    def receive(self) -> Message | None:
        """Le message reste en file tant qu'il n'est pas acquitté."""
        return self._queue[0] if self._queue else None

    def ack(self, message: Message) -> None:
        self._queue.remove(message)


# #endregion broker

type Effect = Callable[[Message], None]
type Between = Callable[[], None]


def nothing() -> None:
    """Entre les deux étapes, il ne se passe rien. Une panne est une exception."""


# #region consumers
def at_most_once(broker: Broker, effect: Effect, between: Between = nothing) -> None:
    """Acquitter, puis traiter : une panne entre les deux perd le message."""
    if message := broker.receive():
        broker.ack(message)
        between()
        effect(message)


def at_least_once(broker: Broker, effect: Effect, between: Between = nothing) -> None:
    """Traiter, puis acquitter : une panne entre les deux le fait revenir."""
    if message := broker.receive():
        effect(message)
        between()
        broker.ack(message)


# #endregion consumers


# #region effects
@dataclass
class Tickets:
    issued: list[str] = field(default_factory=list)

    def issue(self, message: Message) -> None:
        """Ajoute à chaque appel : deux livraisons, deux billets."""
        self.issued.append(f"billet {message.order_id}")

    def issue_once(self, message: Message) -> None:
        """Un billet par commande : la deuxième livraison ne change rien."""
        ticket = f"billet {message.order_id}"
        if ticket not in self.issued:
            self.issued.append(ticket)


# #endregion effects
