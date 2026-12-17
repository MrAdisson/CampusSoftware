"""Visitor · un document en arbre (titre, paragraphe, image).

On lui ajoute des opérations (HTML, comptage de mots…) sans modifier les classes des nœuds.
"""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass
from functools import singledispatch
from typing import Protocol, assert_never


def _words(text: str) -> int:
    return len(text.split())


# #region elements
class NodeVisitor[R](Protocol):
    """Une méthode par type de nœud. R : ce que l'opération renvoie."""

    def visit_heading(self, node: Heading) -> R: ...
    def visit_paragraph(self, node: Paragraph) -> R: ...
    def visit_image(self, node: Image) -> R: ...


@dataclass(frozen=True)
class Heading:
    level: int
    text: str

    def accept[R](self, visitor: NodeVisitor[R]) -> R:
        return visitor.visit_heading(self)  # « je suis un titre »


@dataclass(frozen=True)
class Paragraph:
    text: str

    def accept[R](self, visitor: NodeVisitor[R]) -> R:
        return visitor.visit_paragraph(self)


@dataclass(frozen=True)
class Image:
    src: str
    alt: str

    def accept[R](self, visitor: NodeVisitor[R]) -> R:
        return visitor.visit_image(self)


type DocNode = Heading | Paragraph | Image
# #endregion elements


# #region visitors
class HtmlVisitor:
    """Une opération = un visiteur. Les classes de nœuds ne changent pas."""

    def visit_heading(self, node: Heading) -> str:
        return f"<h{node.level}>{node.text}</h{node.level}>"

    def visit_paragraph(self, node: Paragraph) -> str:
        return f"<p>{node.text}</p>"

    def visit_image(self, node: Image) -> str:
        return f'<img src="{node.src}" alt="{node.alt}">'


class WordCountVisitor:
    def visit_heading(self, node: Heading) -> int:
        return _words(node.text)

    def visit_paragraph(self, node: Paragraph) -> int:
        return _words(node.text)

    def visit_image(self, node: Image) -> int:
        return 0  # le texte alternatif ne compte pas


def visit_all[R](doc: Iterable[DocNode], visitor: NodeVisitor[R]) -> list[R]:
    """Le parcours ne connaît ni les types de nœuds, ni l'opération."""
    return [node.accept(visitor) for node in doc]


# #endregion visitors


# #region modern
def to_html(node: DocNode) -> str:
    """Une opération = une fonction. Les classes n'ont plus besoin de `accept`."""
    match node:
        case Heading(level, text):
            return f"<h{level}>{text}</h{level}>"
        case Paragraph(text):
            return f"<p>{text}</p>"
        case Image(src, alt):
            return f'<img src="{src}" alt="{alt}">'
        case _:
            assert_never(node)  # signalé par mypy ou pyright si un type est oublié


# #endregion modern


# #region singledispatch
@singledispatch
def plain_text(node: object) -> str:
    """Appelée quand aucun type ne correspond : mieux vaut échouer clairement."""
    raise TypeError(f"Type de nœud inconnu : {type(node).__name__}")


@plain_text.register
def _(node: Heading) -> str:
    return node.text.upper()


@plain_text.register
def _(node: Paragraph) -> str:
    return node.text


# Un autre module peut enregistrer ses propres types, sans toucher à ce fichier.
plain_text.register(Image, lambda node: f"[image : {node.alt}]")
# #endregion singledispatch
