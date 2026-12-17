import { expect, test } from "vitest";
import { myStayScreen } from "./my-stay-screen";

const down = async () => { throw new Error("service indisponible"); };
const services = {
  booking: async () => ({ room: "204", checkOut: "2026-07-17", internalNotes: "client difficile" }),
  menu: async () => ({ dishOfTheDay: "Daurade" }),
  points: async () => 1200,
};

test("un écran, sans les données internes", async () => {
  expect(await myStayScreen("bk1", services)).toEqual({
    room: "204", checkOut: "2026-07-17", dishOfTheDay: "Daurade", points: 1200,
  });
});

test("un service secondaire en panne : l'écran s'affiche sans lui", async () => {
  const screen = await myStayScreen("bk1", { ...services, points: down });
  expect(screen.points).toBeNull();
  expect(screen.room).toBe("204");
});

test("sans le séjour, pas d'écran", async () => {
  await expect(myStayScreen("bk1", { ...services, booking: down })).rejects.toThrow("indisponible");
});
