import { expect, test } from "vitest";
import { LABELS } from "./labels";
import { assertNever, canChangeAddress, type ParcelStatus } from "./parcel";

test("only a parcel in preparation can change address", () => {
  const open = (Object.keys(LABELS) as ParcelStatus[]).filter(canChangeAddress);
  expect(open).toEqual(["preparing"]);
});

test("a status unknown to the types fails loudly", () => {
  expect(() => canChangeAddress(JSON.parse('"lost"'))).toThrow("lost");
});

// Checked by `pnpm typecheck`: each marked line must be a type error.
export function mustNotCompile(status: ParcelStatus) {
  // @ts-expect-error "returned" is missing from the table
  const labels: Record<ParcelStatus, string> = {
    preparing: "",
    "in-transit": "",
    "at-pickup-point": "",
    delivered: "",
  };
  switch (status) {
    case "preparing":
    case "in-transit":
    case "at-pickup-point":
    case "delivered":
      return labels;
    default:
      // @ts-expect-error "returned" was forgotten
      return assertNever(status);
  }
}
