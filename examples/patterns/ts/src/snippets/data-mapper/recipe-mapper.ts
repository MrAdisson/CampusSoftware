// Généré depuis la fiche patterns/enterprise/data-mapper (bloc « recipe-mapper.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Quantity = { amount: number; unit: string };
export type Recipe = {
  id: string;
  name: string;
  servings: number;
  ingredients: Map<string, Quantity>;
};

export type RecipeRow = { id: string; name: string; servings: number };
export type IngredientRow = {
  recipe_id: string;
  position: number;
  name: string;
  amount: number;
  unit: string;
};

export function toRecipe(row: RecipeRow, ingredients: IngredientRow[]): Recipe {
  const sorted = [...ingredients].sort((a, b) => a.position - b.position);
  return {
    ...row,
    ingredients: new Map(sorted.map(({ name, amount, unit }) => [name, { amount, unit }])),
  };
}

export function toRows(recipe: Recipe): [RecipeRow, IngredientRow[]] {
  const { id, name, servings } = recipe;
  const ingredients = [...recipe.ingredients].map(([name, quantity], position) => ({
    recipe_id: id,
    position,
    name,
    ...quantity,
  }));
  return [{ id, name, servings }, ingredients];
}
