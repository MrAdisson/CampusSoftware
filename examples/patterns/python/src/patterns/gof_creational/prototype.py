"""Prototype · le bouton « Dupliquer » sur un modèle d'e-mail.

Rhodes : en Python, le pattern n'est pas nécessaire. Le module `copy` et
`dataclasses.replace` font le travail ; il faut seulement savoir ce qui est partagé.
"""

import copy
from dataclasses import dataclass, field, replace


@dataclass
class Block:
    kind: str
    content: str


# #region pythonic
@dataclass
class EmailTemplate:
    name: str
    subject: str
    blocks: list[Block] = field(default_factory=list)
    tags: list[str] = field(default_factory=list)


def duplicate(template: EmailTemplate, **changes: object) -> EmailTemplate:
    """Copie profonde (les blocs et les étiquettes sont dupliqués), puis changements."""
    return replace(copy.deepcopy(template), **changes)


# Attention : copy.copy(template) et replace(template, …) seuls font une copie
# SUPERFICIELLE. La copie partagerait alors les mêmes blocs que l'original.
# #endregion pythonic
