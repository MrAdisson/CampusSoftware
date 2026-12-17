import { expect, test } from "vitest";
import { cache, type Middleware, pipeline, type Req, requireToken, timing } from "./pipeline";

const invoices = async (req: Req) => ({ status: 200, body: `factures pour ${req.token}` });

test("aller dans l'ordre, retour en sens inverse", async () => {
  const log: string[] = [];
  const layer = (name: string): Middleware => async (_req, next) => {
    log.push(`→ ${name}`);
    const res = await next();
    log.push(`← ${name}`);
    return res;
  };
  await pipeline([layer("A"), layer("B")], invoices)({ path: "/" });
  expect(log).toEqual(["→ A", "→ B", "← B", "← A"]);
});

test("l'authentification court-circuite : la route n'est pas appelée", async () => {
  let called = false;
  const app = pipeline([requireToken("secret")], async () => { called = true; return { status: 200, body: "" }; });
  expect((await app({ path: "/factures" })).status).toBe(401);
  expect(called).toBe(false);
});

test("le cache avant l'authentification sert une page privée à un inconnu", async () => {
  const wrong = pipeline([cache(), requireToken("secret")], invoices);
  await wrong({ path: "/factures", token: "secret" });
  expect((await wrong({ path: "/factures" })).status).toBe(200); // la fuite

  const right = pipeline([requireToken("secret"), cache()], invoices);
  await right({ path: "/factures", token: "secret" });
  expect((await right({ path: "/factures" })).status).toBe(401);
});

test("la durée couvre tout ce qui est à l'intérieur", async () => {
  let t = 0;
  const seen: number[] = [];
  const app = pipeline([timing((_p, ms) => seen.push(ms), () => t)], async () => { t += 40; return { status: 200, body: "" }; });
  await app({ path: "/" });
  expect(seen).toEqual([40]);
});
