import { expect, test } from "vitest";
import { loadConfig } from "./config";

test("a complete environment gives a typed configuration", () => {
  expect(
    loadConfig({ PAYMENTS_API_URL: "https://pay.example", PAYMENT_TIMEOUT_MS: "5000", NEW_CHECKOUT: "true" }),
  ).toEqual({ paymentsApiUrl: "https://pay.example", paymentTimeoutMs: 5000, newCheckout: true });
});

test("optional values fall back to their defaults", () => {
  expect(loadConfig({ PAYMENTS_API_URL: "https://pay.example" })).toEqual({
    paymentsApiUrl: "https://pay.example",
    paymentTimeoutMs: 3000,
    newCheckout: false,
  });
});

test("every error is reported at once, and the application does not start", () => {
  expect(() => loadConfig({ PAYMENT_TIMEOUT_MS: "0", NEW_CHECKOUT: "yes" })).toThrow(
    "Configuration invalide : PAYMENTS_API_URL doit être une adresse ; PAYMENT_TIMEOUT_MS doit être un entier positif ; NEW_CHECKOUT doit valoir true ou false",
  );
  expect(() => loadConfig({ PAYMENTS_API_URL: "https://pay.example", PAYMENT_TIMEOUT_MS: "2.5" })).toThrow(
    "PAYMENT_TIMEOUT_MS",
  );
});
