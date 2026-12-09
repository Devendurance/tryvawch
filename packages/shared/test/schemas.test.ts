import { describe, expect, it } from "vitest";
import { InvoiceExtractionSchema } from "../src/schemas.js";

const valid = {
  vendorName: "Acme Cloud",
  vendorLegalName: null,
  invoiceNumber: "INV-1042",
  issueDate: "2026-12-01",
  dueDate: "2026-12-15",
  currency: "tUSD8",
  lines: [
    {
      description: "Compute",
      quantity: "1",
      unitPrice: "1200000",
      amount: "1200000",
      tax: "0",
    },
  ],
  subtotal: "1200000",
  tax: "0",
  total: "1200000",
  payoutAddress: "0x456569838f1d43009A91ebA4263147Afd7233483",
  poReference: null,
  confidence: 0.98,
};

describe("InvoiceExtractionSchema", () => {
  it("accepts a valid extraction", () => {
    expect(InvoiceExtractionSchema.parse(valid).invoiceNumber).toBe("INV-1042");
  });

  it("rejects a bad payout address", () => {
    expect(() =>
      InvoiceExtractionSchema.parse({ ...valid, payoutAddress: "0x123" }),
    ).toThrow();
  });

  it("rejects non-integer base units", () => {
    expect(() => InvoiceExtractionSchema.parse({ ...valid, total: "1.2" })).toThrow();
  });
});
