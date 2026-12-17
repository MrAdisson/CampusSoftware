# Généré depuis la fiche patterns/modern/middleware (bloc « pipeline.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from collections.abc import Callable
from dataclasses import dataclass
from functools import reduce


@dataclass(frozen=True)
class Req:
    path: str
    token: str | None = None


@dataclass(frozen=True)
class Res:
    status: int
    body: str


type Handler = Callable[[Req], Res]
type Middleware = Callable[[Handler], Handler]


def pipeline(middlewares: list[Middleware], handler: Handler) -> Handler:
    """Le premier de la liste est la couche extérieure."""
    return reduce(lambda inner, wrap: wrap(inner), reversed(middlewares), handler)


def require_token(valid: str) -> Middleware:
    def wrap(next_: Handler) -> Handler:
        def handle(req: Req) -> Res:
            return next_(req) if req.token == valid else Res(401, "connexion requise")

        return handle

    return wrap
