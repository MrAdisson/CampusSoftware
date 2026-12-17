import { expect, test } from "vitest";
import { createDispatcher } from "./handlers";

test("chaque commande va à son gestionnaire, entourée des intergiciels dans l'ordre", async () => {
  const log: string[] = [];
  const dispatch = createDispatcher(
    {
      CancelBooking: async (c) => { log.push(`annuler ${c.bookingId} (${c.reason})`); },
      RescheduleBooking: async (c) => { log.push(`décaler ${c.bookingId} → ${c.checkIn}`); },
    },
    [
      async (c, next) => { log.push(`journal: ${c.type}`); await next(); },
      async (_c, next) => { log.push("BEGIN"); await next(); log.push("COMMIT"); },
    ],
  );
  await dispatch({ type: "CancelBooking", bookingId: "bk1", reason: "client" });
  await dispatch({ type: "RescheduleBooking", bookingId: "bk2", checkIn: "2026-07-15", checkOut: "2026-07-18" });
  expect(log).toEqual([
    "journal: CancelBooking", "BEGIN", "annuler bk1 (client)", "COMMIT",
    "journal: RescheduleBooking", "BEGIN", "décaler bk2 → 2026-07-15", "COMMIT",
  ]);
});
