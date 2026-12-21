import { expect, test } from "vitest";
import { type Recipe, toRecipe, toRows } from "./recipe-mapper";

const pie: Recipe = {
  id: "apple-pie",
  name: "Apple pie",
  servings: 4,
  ingredients: new Map([
    ["flour", { amount: 200, unit: "g" }],
    ["apples", { amount: 3, unit: "pieces" }],
  ]),
};

test("one recipe becomes one row, plus one row per ingredient", () => {
  const [row, ingredients] = toRows(pie);
  expect(row).toEqual({ id: "apple-pie", name: "Apple pie", servings: 4 });
  expect(ingredients[1]).toEqual({
    recipe_id: "apple-pie",
    position: 1,
    name: "apples",
    amount: 3,
    unit: "pieces",
  });
});

test("there and back gives the same recipe, even if rows come shuffled", () => {
  const [row, ingredients] = toRows(pie);
  const back = toRecipe(row, ingredients.reverse());
  expect(back).toEqual(pie);
  expect([...back.ingredients.keys()]).toEqual(["flour", "apples"]);
});
