# Généré depuis la fiche patterns/enterprise/data-mapper (bloc « recipe_mapper.py »).
# Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import sqlite3

from data_mapper.recipe import Quantity, Recipe

SCHEMA = """
CREATE TABLE recipes (id TEXT PRIMARY KEY, name TEXT NOT NULL, servings INTEGER NOT NULL);
CREATE TABLE ingredients (
    recipe_id TEXT NOT NULL REFERENCES recipes (id),
    position INTEGER NOT NULL,
    name TEXT NOT NULL,
    amount REAL NOT NULL,
    unit TEXT NOT NULL,
    PRIMARY KEY (recipe_id, position)
);
"""


class RecipeMapper:
    def __init__(self, conn: sqlite3.Connection) -> None:
        self._conn = conn

    def find(self, id: str) -> Recipe | None:
        head = self._conn.execute(
            "SELECT name, servings FROM recipes WHERE id = ?", (id,)
        ).fetchone()
        if head is None:
            return None
        rows = self._conn.execute(
            "SELECT name, amount, unit FROM ingredients WHERE recipe_id = ? ORDER BY position",
            (id,),
        )
        ingredients = {name: Quantity(amount, unit) for name, amount, unit in rows}
        return Recipe(id, *head, ingredients)

    def save(self, recipe: Recipe) -> None:
        with self._conn:  # tout, ou rien
            self._conn.execute(
                "INSERT INTO recipes VALUES (?, ?, ?) ON CONFLICT (id) "
                "DO UPDATE SET name = excluded.name, servings = excluded.servings",
                (recipe.id, recipe.name, recipe.servings),
            )
            self._conn.execute("DELETE FROM ingredients WHERE recipe_id = ?", (recipe.id,))
            self._conn.executemany(
                "INSERT INTO ingredients VALUES (?, ?, ?, ?, ?)",
                [
                    (recipe.id, position, name, q.amount, q.unit)
                    for position, (name, q) in enumerate(recipe.ingredients.items())
                ],
            )
