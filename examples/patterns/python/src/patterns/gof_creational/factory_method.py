"""Factory · deux cas réels.

1. Fabrique simple : l'URL de connexion choisit l'implémentation de base de données
   (le principe de `create_engine` en SQLAlchemy).
2. Factory Method (GoF) : un export commun, dont chaque format crée son propre « writer ».
"""

import json
from abc import ABC, abstractmethod
from collections.abc import Callable, Iterable
from typing import Protocol

Doc = dict[str, str]


# #region products
class Database(Protocol):
    """Ce dont le code de l'application a besoin. Il ne connaît que ce contrat."""

    kind: str

    def save(self, collection: str, doc: Doc) -> None: ...
    def find(self, collection: str, id: str) -> Doc | None: ...


class _Store:
    """Faux pilote, en mémoire, pour que l'exemple tourne sans serveur."""

    kind = "memory"

    def __init__(self, url: str = "") -> None:
        self.url, self._data = url, {}

    def save(self, collection: str, doc: Doc) -> None:
        self._data[collection, doc["id"]] = doc

    def find(self, collection: str, id: str) -> Doc | None:
        return self._data.get((collection, id))


class PostgresDatabase(_Store):
    kind = "postgres"


class MongoDatabase(_Store):
    kind = "mongodb"


class InMemoryDatabase(_Store):
    kind = "memory"


# #endregion products


# #region simple-factory
# Le seul endroit qui connaît les classes concrètes. Changer de base = changer d'URL.
DRIVERS: dict[str, Callable[[str], Database]] = {
    "postgres": PostgresDatabase,
    "mongodb": MongoDatabase,
    "memory": InMemoryDatabase,  # pour les tests
}


def create_database(url: str) -> Database:
    scheme = url.split("://")[0]
    if scheme not in DRIVERS:
        raise ValueError(f"Base inconnue : {scheme}")
    return DRIVERS[scheme](url)


class UserRepository:
    """Le reste de l'application ne voit que Database."""

    def __init__(self, db: Database) -> None:
        self._db = db

    def add(self, id: str, email: str) -> None:
        self._db.save("users", {"id": id, "email": email})

    def exists(self, id: str) -> bool:
        return self._db.find("users", id) is not None


# users = UserRepository(create_database(os.environ["DATABASE_URL"]))
# #endregion simple-factory


# #region factory-method
class Writer(Protocol):
    def write(self, row: Doc) -> None: ...
    def done(self) -> str: ...


class Exporter(ABC):
    """Le code commun : il a besoin d'un writer, mais laisse la sous-classe dire lequel."""

    def export(self, rows: Iterable[Doc]) -> str:
        writer = self.create_writer()  # ← la factory method
        for row in rows:
            writer.write(row)
        return writer.done()

    @abstractmethod
    def create_writer(self) -> Writer: ...


class JsonLinesWriter:
    def __init__(self) -> None:
        self._lines: list[str] = []

    def write(self, row: Doc) -> None:
        self._lines.append(json.dumps(row))

    def done(self) -> str:
        return "\n".join(self._lines)


class JsonLinesExporter(Exporter):
    def create_writer(self) -> Writer:
        return JsonLinesWriter()


# #endregion factory-method


# #region pythonic
def export_rows(rows: Iterable[Doc], create_writer: Callable[[], Writer]) -> str:
    """En Python, on passe plutôt la fabrique : une classe est déjà un appelable."""
    writer = create_writer()
    for row in rows:
        writer.write(row)
    return writer.done()


# export_rows(rows, JsonLinesWriter)
# #endregion pythonic
