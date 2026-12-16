"""Prototype · Billetterie : dupliquer un événement existant pour créer la date suivante.

Rhodes : en Python, le pattern n'est pas nécessaire. Le module `copy` et
`dataclasses.replace` font le travail ; il faut seulement savoir ce qui est partagé.
"""

import copy
from dataclasses import dataclass, field, replace


@dataclass
class PriceTier:
    name: str
    price: int  # centimes


# #region pythonic
@dataclass
class TourDate:
    city: str
    date: str
    capacity: int
    tiers: list[PriceTier] = field(default_factory=list)
    tags: list[str] = field(default_factory=list)


def next_date(template: TourDate, **changes: object) -> TourDate:
    """Copie profonde (les listes et les tarifs sont dupliqués), puis changements."""
    return replace(copy.deepcopy(template), **changes)


# Attention : copy.copy(template) et replace(template, …) seuls font une copie
# SUPERFICIELLE. La nouvelle date partagerait alors les mêmes listes de tarifs.
# #endregion pythonic
