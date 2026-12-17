# Généré depuis la fiche patterns/idioms-ts/discriminated-unions (bloc « room_search.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from dataclasses import dataclass
from typing import assert_never


@dataclass(frozen=True)
class Idle: ...


@dataclass(frozen=True)
class Loading: ...


@dataclass(frozen=True)
class Success:
    rooms: list[str]


@dataclass(frozen=True)
class Failure:
    message: str


type RoomSearch = Idle | Loading | Success | Failure


def describe(search: RoomSearch) -> str:
    match search:
        case Idle():
            return "Choisissez vos dates"
        case Loading():
            return "Recherche en cours…"
        case Success(rooms):
            return f"{len(rooms)} chambre(s) libre(s)"
        case Failure(message):
            return f"Recherche impossible : {message}"
        case _:
            assert_never(search)  # vérifié par mypy ou pyright
