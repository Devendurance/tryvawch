import { describe, expect, it } from "vitest";
import { chunkRanges } from "../src/services/indexer.js";
import { classifyPayment } from "../src/services/reconciliation.js";

describe("indexer chunking", () => {
  it("splits a range into 1,000-block windows", () => {
    const ranges = chunkRanges(0n, 2500n);
    expect(ranges).toHaveLength(3);
    expect(ranges[0]).toEqual({ fromBlock: 0n, toBlock: 999n });
    expect(ranges[1]).toEqual({ fromBlock: 1000n, toBlock: 1999n });
    expect(ranges[2]).toEqual({ fromBlock: 2000n, toBlock: 2500n });
  });

  it("returns no ranges when end is before start", () => {
    expect(chunkRanges(10n, 5n)).toEqual([]);
  });
});

describe("reconciliation classification", () => {
  const base = {
    amount: "1200000",
    invoiceTotal: "1200000",
    payee: "0x1111111111111111111111111111111111111111",
    vendorPayee: "0x1111111111111111111111111111111111111111",
    duplicate: false,
  };

  it("matches a clean payment", () => {
    expect(classifyPayment(base).status).toBe("MATCHED");
  });

  it("flags a short payment", () => {
    expect(classifyPayment({ ...base, amount: "1100000" }).status).toBe("AMOUNT_MISMATCH");
  });

  it("flags a vendor mismatch", () => {
    expect(
      classifyPayment({ ...base, payee: "0x2222222222222222222222222222222222222222" }).status,
    ).toBe("VENDOR_MISMATCH");
  });

  it("flags a duplicate payment", () => {
    expect(classifyPayment({ ...base, duplicate: true }).status).toBe("DUPLICATE_PAYMENT");
  });
});
