import { expect, test } from "vitest";
import { PurchaseOrder } from "./purchase-order";

test("les modifications valides passent, les quantités nulles sont refusées", () => {
  const po = PurchaseOrder.open("PO-2", 100_000);
  po.addLine("chaise", 4, 15_000);
  po.changeQuantity("chaise", 6);
  expect(po.totalCents).toBe(90_000);
  expect(() => po.changeQuantity("chaise", 0)).toThrow(RangeError);
  expect(po.lineItems).toHaveLength(1);
});
