// Généré depuis la fiche app/styles/unidirectional-data-flow (bloc « cart-reducer.test.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import { expect, test } from "vitest";
import { cartReducer, totalCents } from "./cart-reducer";

test('ajouter deux fois le même article augmente la quantité', () => {
  const item = { sku: 'TEE-M', name: 'T-shirt', priceCents: 1500 };
  let cart = cartReducer({ items: [] }, { type: 'added', item });
  cart = cartReducer(cart, { type: 'added', item });

  expect(cart.items).toEqual([{ ...item, quantity: 2 }]);
  expect(totalCents(cart)).toBe(3000);
});
