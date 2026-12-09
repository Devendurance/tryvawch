import { describe, expect, it } from "vitest";
import { formatUsd8, parseUsd8 } from "../src/money.js";

describe("tUSD8 money", () => {
  it("parses whole and fractional amounts", () => {
    expect(parseUsd8("1.23")).toBe(1_230_000n);
    expect(parseUsd8("0.000001")).toBe(1n);
    expect(parseUsd8("100")).toBe(100_000_000n);
  });

  it("rejects too many decimals and negative values", () => {
    expect(() => parseUsd8("1.0000001")).toThrow();
    expect(() => parseUsd8("-1")).toThrow();
    expect(() => parseUsd8("abc")).toThrow();
  });

  it("formats base units without trailing zeros", () => {
    expect(formatUsd8(1_230_000n)).toBe("1.23");
    expect(formatUsd8(1n)).toBe("0.000001");
    expect(formatUsd8(100_000_000n)).toBe("100");
  });
});
