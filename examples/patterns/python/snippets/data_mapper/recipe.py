# Généré depuis la fiche patterns/enterprise/data-mapper (bloc « recipe.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
from dataclasses import dataclass, replace


@dataclass(frozen=True)
class Quantity:
    amount: float
    unit: str


@dataclass(frozen=True)
class Recipe:
    id: str
    name: str
    servings: int
    ingredients: dict[str, Quantity]

    def scaled_to(self, servings: int) -> "Recipe":
        ratio = servings / self.servings
        items = self.ingredients.items()
        scaled = {name: Quantity(q.amount * ratio, q.unit) for name, q in items}
        return replace(self, servings=servings, ingredients=scaled)
