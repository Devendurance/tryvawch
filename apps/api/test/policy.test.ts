import { describe, expect, it } from "vitest";
import { decidePolicy, type PolicyRecord } from "../src/services/policy.js";

const policy: PolicyRecord = {
  perTxCap: "1000000000",
  dailyCap: "5000000000",
  monthlyBudget: "20000000000",
  autopilotCap: "100000000",
  approvalThreshold1: "100000000",
  approvalThreshold2: "500000000",
  requiredApprovals: 2,
  autopilotEnabled: true,
  versionHash: "policy-v1",
};

const verified = { status: "VERIFIED" };
const pending = { status: "PENDING" };
const noDuplicate = { duplicate: false };

describe("policy engine", () => {
  it("allows a clean low-value invoice and marks it autopilot eligible", () => {
    const decision = decidePolicy(
      { amount: "50000000", confidence: 0.98 },
      policy,
      verified,
      noDuplicate,
    );
    expect(decision.decision).toBe("allow");
    expect(decision.requiredApprovals).toBe(0);
    expect(decision.autopilotEligible).toBe(true);
  });

  it("blocks an unverified vendor", () => {
    const decision = decidePolicy(
      { amount: "50000000", confidence: 0.98 },
      policy,
      pending,
      noDuplicate,
    );
    expect(decision.decision).toBe("block");
    expect(decision.autopilotEligible).toBe(false);
  });

  it("blocks a duplicate invoice", () => {
    const decision = decidePolicy(
      { amount: "50000000", confidence: 0.98 },
      policy,
      verified,
      { duplicate: true, reason: "Duplicate invoice." },
    );
    expect(decision.decision).toBe("block");
    expect(decision.reasons).toContain("Duplicate invoice.");
  });

  it("blocks an amount above the per-transaction cap", () => {
    const decision = decidePolicy(
      { amount: "1000000001", confidence: 0.98 },
      policy,
      verified,
      noDuplicate,
    );
    expect(decision.decision).toBe("block");
  });

  it("requires one approver at the first threshold", () => {
    const decision = decidePolicy(
      { amount: "200000000", confidence: 0.98 },
      policy,
      verified,
      noDuplicate,
    );
    expect(decision.decision).toBe("review");
    expect(decision.requiredApprovals).toBe(1);
  });

  it("requires two approvers at the second threshold", () => {
    const decision = decidePolicy(
      { amount: "600000000", confidence: 0.98 },
      policy,
      verified,
      noDuplicate,
    );
    expect(decision.decision).toBe("review");
    expect(decision.requiredApprovals).toBe(2);
  });

  it("reviews low-confidence extraction", () => {
    const decision = decidePolicy(
      { amount: "50000000", confidence: 0.7 },
      policy,
      verified,
      noDuplicate,
    );
    expect(decision.decision).toBe("review");
    expect(decision.reasons.join(" ")).toMatch(/confidence/i);
  });

  it("reviews a PO mismatch", () => {
    const decision = decidePolicy(
      { amount: "50000000", confidence: 0.98, poReference: "PO-1042", poMatch: false },
      policy,
      verified,
      noDuplicate,
    );
    expect(decision.decision).toBe("review");
    expect(decision.reasons.join(" ")).toMatch(/purchase order/i);
  });

  it("disables autopilot when the policy disables it", () => {
    const decision = decidePolicy(
      { amount: "50000000", confidence: 0.98 },
      { ...policy, autopilotEnabled: false },
      verified,
      noDuplicate,
    );
    expect(decision.decision).toBe("allow");
    expect(decision.autopilotEligible).toBe(false);
  });
});
