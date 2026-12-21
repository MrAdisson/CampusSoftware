# Généré depuis la fiche ai/rag/chunking-indexing (bloc « sync_index.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from collections.abc import Callable
from hashlib import sha256
from typing import Protocol

from chunking.split_manual import Chunk


class ChunkStore(Protocol):
    def ids(self) -> set[str]: ...
    def add(self, id: str, chunk: Chunk, vector: list[float]) -> None: ...
    def delete(self, ids: set[str]) -> None: ...


def fingerprint(chunk: Chunk) -> str:
    return sha256(f"{chunk.source}\n{chunk.to_index}".encode()).hexdigest()


def sync_index(
    chunks: list[Chunk], store: ChunkStore, embed: Callable[[str], list[float]]
) -> tuple[int, int]:
    """`chunks` : les passages de TOUS les documents, pas seulement des nouveaux."""
    if not chunks:
        raise ValueError("Aucun passage lu : on ne vide pas l'index pour une panne de lecture")

    wanted = {fingerprint(chunk): chunk for chunk in chunks}
    stored = store.ids()
    added = wanted.keys() - stored
    removed = stored - wanted.keys()

    for id in added:
        store.add(id, wanted[id], embed(wanted[id].to_index))
    store.delete(removed)  # en dernier : mieux vaut un doublon bref qu'un trou
    return len(added), len(removed)
