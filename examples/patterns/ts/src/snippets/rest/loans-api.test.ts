import { expect, test } from "vitest";
import { handle } from "./loans-api";

const call = (method: string, path: string, body?: unknown) =>
  handle(new Request(`https://library.example${path}`, { method, body: body === undefined ? undefined : JSON.stringify(body) }));

test("POST creates a loan: 201 and its address in Location", async () => {
  const created = await call("POST", "/loans", { bookId: "b1", memberId: "m7" });
  expect(created.status).toBe(201);
  const loan = await created.json();
  expect(created.headers.get("Location")).toBe(`/loans/${loan.id}`);

  const read = await call("GET", `/loans/${loan.id}`);
  expect(read.status).toBe(200);
  expect(await read.json()).toEqual(loan);
});

test("a book already on loan gives 409, as a problem+json document", async () => {
  await call("POST", "/loans", { bookId: "b2", memberId: "m7" });
  const second = await call("POST", "/loans", { bookId: "b2", memberId: "m8" });
  expect(second.status).toBe(409);
  expect(second.headers.get("Content-Type")).toBe("application/problem+json");
  expect(await second.json()).toMatchObject({ status: 409 });
});

test("DELETE can be repeated: same result, same response", async () => {
  const loan = await (await call("POST", "/loans", { bookId: "b3", memberId: "m7" })).json();
  expect((await call("DELETE", `/loans/${loan.id}`)).status).toBe(204);
  expect((await call("DELETE", `/loans/${loan.id}`)).status).toBe(204);
  expect((await call("GET", `/loans/${loan.id}`)).status).toBe(404);
});

test("an unexpected method gives 405 with the Allow header the RFC requires", async () => {
  const response = await call("PUT", "/loans");
  expect(response.status).toBe(405);
  expect(response.headers.get("Allow")).toBe("POST");
  expect((await call("GET", "/books")).status).toBe(404);
});
