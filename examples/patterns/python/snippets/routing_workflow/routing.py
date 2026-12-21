# Généré depuis la fiche ai/agents/routing-workflow (bloc « routing.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import re
from collections.abc import Callable, Mapping
from enum import StrEnum

Model = Callable[[str], str]
Handler = Callable[[str], str]


class Route(StrEnum):
    WASTE = "waste"
    DOCUMENT = "document"
    FOLLOW_UP = "follow_up"
    PERSON = "person"


MENU = {  # ce que le modèle lit pour choisir
    Route.WASTE: "poubelle non ramassée, dépôt sauvage, conteneur cassé",
    Route.DOCUMENT: "demande d'un papier officiel : acte de naissance, carte d'identité",
    Route.PERSON: "tout le reste, plusieurs demandes à la fois, ou une situation difficile",
}
CASE_NUMBER = re.compile(r"\bDOS-\d{5}\b")


def choose_route(message: str, ask: Model) -> Route:
    if CASE_NUMBER.search(message):
        return Route.FOLLOW_UP  # une règle sûre : pas besoin de modèle
    menu = "\n".join(f"- {route}: {meaning}" for route, meaning in MENU.items())
    answer = ask(
        "Range ce message dans UNE catégorie. Réponds par son nom, rien d'autre.\n"
        f"{menu}\n<message>{message}</message>"
    )
    try:
        return Route(answer.strip().lower())
    except ValueError:
        return Route.PERSON  # réponse imprévue : jamais une voie au hasard


def build_router(
    handlers: Mapping[Route, Handler], ask: Model, record: Callable[[Route, str], None]
) -> Handler:
    if missing := set(Route) - handlers.keys():
        raise ValueError(f"Voies sans traitement : {sorted(missing)}")

    def handle(message: str) -> str:
        route = choose_route(message, ask)
        record(route, message)  # sans cette trace, une erreur d'aiguillage est invisible
        return handlers[route](message)

    return handle
