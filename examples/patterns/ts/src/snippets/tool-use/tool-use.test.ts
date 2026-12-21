import { afterEach, describe, expect, it, vi } from "vitest";
import { reserveBook, type Library } from "./reserve-book";
import { runTool, type ToolCall } from "./run-tool";

const session = { cardNumber: "CARD-7" };
const yes = async () => true;
const no = async () => false;

function fakeLibrary() {
  const reservations: string[][] = [];
  const library: Library = {
    findBook: async (id) => (id === "BK-204" ? { title: "Le Chien jaune" } : undefined),
    reserve: async (...args) => {
      reservations.push(args);
      return { pickupBefore: "19 décembre" };
    },
  };
  return { library, reservations };
}

const call = (input: ToolCall["input"], name = "reserve_book"): ToolCall => ({ id: "c1", name, input });

afterEach(() => vi.restoreAllMocks());

describe("running a tool the model asked for", () => {
  it("runs the call and returns the result under the same id", async () => {
    const { library, reservations } = fakeLibrary();
    const result = await runTool(call({ bookId: "BK-204" }), [reserveBook(library)], session, yes);
    expect(result).toMatchObject({ callId: "c1", isError: false });
    expect(result.content).toContain("Le Chien jaune");
    expect(reservations).toEqual([["BK-204", "CARD-7"]]);
  });

  it("takes the card number from the session, whatever the model sends", async () => {
    const { library, reservations } = fakeLibrary();
    const input = { bookId: "BK-204", cardNumber: "CARD-OF-SOMEONE-ELSE" };
    await runTool(call(input), [reserveBook(library)], session, yes);
    expect(reservations).toEqual([["BK-204", "CARD-7"]]);
  });

  it("does nothing when the person refuses", async () => {
    const { library, reservations } = fakeLibrary();
    const result = await runTool(call({ bookId: "BK-204" }), [reserveBook(library)], session, no);
    expect(result.isError).toBe(true);
    expect(reservations).toEqual([]);
  });

  it.each([{ bookId: "BK-999" }, { bookId: 204 }, {}])("tells the model what to fix for %o", async (input) => {
    const { library, reservations } = fakeLibrary();
    const result = await runTool(call(input), [reserveBook(library)], session, yes);
    expect(result.isError).toBe(true);
    expect(result.content).toMatch(/BK-/);
    expect(reservations).toEqual([]);
  });

  it("lists the existing tools when the name is unknown", async () => {
    const { library } = fakeLibrary();
    const result = await runTool(call({}, "book_reserve"), [reserveBook(library)], session, yes);
    expect(result).toMatchObject({ isError: true });
    expect(result.content).toContain("reserve_book");
  });

  it("keeps the details of a breakdown away from the model", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const { library } = fakeLibrary();
    library.reserve = async () => {
      throw new Error("connect ECONNREFUSED 10.0.0.12:5432");
    };
    const result = await runTool(call({ bookId: "BK-204" }), [reserveBook(library)], session, yes);
    expect(result.isError).toBe(true);
    expect(result.content).not.toContain("10.0.0.12");
    expect(log).toHaveBeenCalledOnce();
  });
});
