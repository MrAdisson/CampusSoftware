import { expect, test } from "vitest";
import { describe as label, type RoomSearch } from "./room-search";

test("each state uses its own data", () => {
  expect(label({ status: "success", rooms: ["204", "310"] })).toMatch(/^2/);
  expect(label({ status: "error", message: "timeout" })).toContain("timeout");
});

test("an unknown status from outside is not swallowed", () => {
  expect(() => label(JSON.parse('{"status":"partial"}'))).toThrow("partial");
});

// Checked by `pnpm typecheck`: each line below must be a type error.
export function mustNotCompile(search: RoomSearch) {
  // @ts-expect-error `rooms` does not exist until the status is known
  search.rooms;
  // @ts-expect-error loading and failed at the same time
  const impossible: RoomSearch = { status: "loading", message: "timeout" };
  switch (search.status) {
    case "idle":
    case "loading":
    case "success":
      return impossible;
    default: {
      // @ts-expect-error "error" was forgotten
      const never: never = search;
      return never;
    }
  }
}
