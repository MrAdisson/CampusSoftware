import { expect, test } from "vitest";
import { nextTraceparent } from "./traceparent";

const W3C_EXAMPLE = "00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01";
const SHAPE = /^00-[0-9a-f]{32}-[0-9a-f]{16}-[0-9a-f]{2}$/;

test("keeps the trace ID and the flags, replaces the span ID", () => {
  const next = nextTraceparent(W3C_EXAMPLE);
  const [, traceId, spanId, flags] = next.split("-");
  expect(traceId).toBe("0af7651916cd43dd8448eb211c80319c");
  expect(spanId).not.toBe("b7ad6b7169203331");
  expect(flags).toBe("01");
  expect(next).toMatch(SHAPE);
});

test("starts a new trace when there is no header", () => {
  expect(nextTraceparent(null)).toMatch(SHAPE);
  expect(nextTraceparent(null).split("-")[1]).not.toBe(nextTraceparent(null).split("-")[1]);
});

test("ignores the invalid headers the standard lists: all zeros, uppercase", () => {
  for (const invalid of [
    "00-00000000000000000000000000000000-b7ad6b7169203331-01",
    "00-0af7651916cd43dd8448eb211c80319c-0000000000000000-01",
    "00-0AF7651916CD43DD8448EB211C80319C-b7ad6b7169203331-01",
  ]) {
    expect(nextTraceparent(invalid).split("-")[1]).not.toBe("0af7651916cd43dd8448eb211c80319c");
  }
});
