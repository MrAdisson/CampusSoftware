// Généré depuis la fiche patterns/ddd/aggregate (bloc « purchase-order.test.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import { expect, test } from "vitest";
import { PurchaseOrder } from "./purchase-order";

test("aucune modification ne dépasse le plafond", () => {
  const po = PurchaseOrder.open("PO-1", 100_000);
  po.addLine("chaise", 4, 15_000);                            // 60 000
  expect(() => po.addLine("bureau", 1, 45_000)).toThrow();    // 105 000
  expect(() => po.changeQuantity("chaise", 7)).toThrow();     // 105 000
  expect(po.totalCents).toBe(60_000);                         // rien n'a changé
});
