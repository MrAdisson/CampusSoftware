"""Memento · un éditeur de texte avec points de restauration.

L'éditeur prend lui-même la photo de son état. L'historique garde les photos, sans les lire.
"""

import copy
from dataclasses import dataclass, field, replace


# #region originator
@dataclass(frozen=True)
class _EditorState:
    """Jamais modifié sur place : chaque changement crée un nouvel état."""

    lines: tuple[str, ...] = ()
    bookmarks: frozenset[int] = frozenset()


@dataclass(frozen=True)
class Snapshot:
    """La photo. Le `_` dit « ne pas lire hors d'Editor » : c'est une convention."""

    label: str
    _state: _EditorState = field(repr=False)


class Editor:
    def __init__(self) -> None:
        self._state = _EditorState()

    @property
    def lines(self) -> tuple[str, ...]:
        return self._state.lines

    @property
    def bookmarks(self) -> frozenset[int]:
        return self._state.bookmarks

    def append(self, line: str) -> None:
        self._state = replace(self._state, lines=(*self.lines, line))

    def bookmark(self, line: int) -> None:
        self._state = replace(self._state, bookmarks=self.bookmarks | {line})

    def replace_all(self, old: str, new: str) -> None:
        """Sans inverse : après coup, on ne sait plus quels `new` existaient déjà."""
        self._state = replace(self._state, lines=tuple(l.replace(old, new) for l in self.lines))

    def save(self, label: str) -> Snapshot:
        return Snapshot(label, self._state)

    def restore(self, snapshot: Snapshot) -> None:
        self._state = snapshot._state


# #endregion originator


# #region caretaker
class RestorePoints:
    """Le gardien : il sait quand sauver et quand revenir, pas ce que contient une photo."""

    def __init__(self, editor: Editor, limit: int = 20) -> None:
        self._editor, self._limit = editor, limit
        self._points: list[Snapshot] = []

    def save(self, label: str) -> None:
        self._points.append(self._editor.save(label))
        if len(self._points) > self._limit:
            self._points.pop(0)  # la plus ancienne est oubliée

    def undo(self) -> str | None:
        if not self._points:
            return None
        point = self._points.pop()
        self._editor.restore(point)
        return point.label

    @property
    def labels(self) -> list[str]:
        return [p.label for p in self._points]


# #endregion caretaker


# #region shallow
@dataclass
class Doc:
    title: str
    lines: list[str]


def shallow_photo() -> Doc:
    """Le piège : `copy.copy` copie le titre, mais partage la liste des lignes."""
    doc = Doc("Notes", ["première ligne"])
    photo = copy.copy(doc)  # copy.deepcopy copierait aussi la liste
    doc.title = "Brouillon"
    doc.lines.append("ajoutée après la photo")
    return photo  # le titre est l'ancien, mais les lignes sont les nouvelles


# #endregion shallow
