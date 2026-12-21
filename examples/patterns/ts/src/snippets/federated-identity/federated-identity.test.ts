import { expect, test } from "vitest";
import { type Claims, identify } from "./id-token";
import { fingerprint, type Pending, type Provider, startLogin } from "./login";

const provider: Provider = {
  issuer: "https://login.dupont.example",
  authorizeUrl: "https://login.dupont.example/authorize",
  clientId: "expense-reports",
  redirectUri: "https://expenses.example/callback",
};
const pending: Pending = { state: "s", nonce: "n-1", verifier: "v" };
const now = new Date("2026-06-01T08:00:00Z");
const claims: Claims = {
  iss: provider.issuer,
  sub: "24400320",
  aud: "expense-reports",
  exp: now.getTime() / 1000 + 300,
  nonce: "n-1",
};

test("the fingerprint matches the example of RFC 7636, appendix B", () => {
  expect(fingerprint("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk")).toBe(
    "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
  );
});

test("the browser sees the fingerprint, never the verifier", () => {
  const { url, pending } = startLogin(provider);
  const sent = new URL(url).searchParams;
  expect(sent.get("code_challenge")).toBe(fingerprint(pending.verifier));
  expect(url).not.toContain(pending.verifier);
  expect(sent.get("redirect_uri")).toBe(provider.redirectUri);
  expect(pending.verifier.length).toBeGreaterThanOrEqual(43); // minimum set by RFC 7636
});

test("every sign-in draws new values", () => {
  const [first, second] = [startLogin(provider).pending, startLogin(provider).pending];
  expect(first.state).not.toBe(second.state);
  expect(first.nonce).not.toBe(second.nonce);
  expect(first.verifier).not.toBe(second.verifier);
});

test("a valid token gives the issuer and the subject", () => {
  const person = { issuer: provider.issuer, subject: "24400320" };
  expect(identify(claims, provider, pending, now)).toEqual(person);
  expect(identify({ ...claims, aud: ["expense-reports"] }, provider, pending, now)).toEqual(person);
});

test.each<[string, Partial<Claims>]>([
  ["another issuer", { iss: "https://login.other.example" }],
  ["another application", { aud: "calendar" }],
  ["an extra audience", { aud: ["expense-reports", "calendar"] }],
  ["the exact second of expiry", { exp: now.getTime() / 1000 }],
  ["another sign-in", { nonce: "n-0" }],
  ["a missing nonce", { nonce: undefined }],
])("refuses %s", (_, change) => {
  expect(() => identify({ ...claims, ...change }, provider, pending, now)).toThrow();
});
