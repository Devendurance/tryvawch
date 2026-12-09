import type { PolicyDecision } from "@vawch/shared";
import { prisma } from "@vawch/db";
import { checkDuplicate } from "./duplicates.js";
import { getVendorPayability } from "./vendors.js";

export interface PolicyRecord {
  perTxCap: string;
  dailyCap: string;
  monthlyBudget: string;
  autopilotCap: string;
  approvalThreshold1: string;
  approvalThreshold2: string;
  requiredApprovals: number;
  autopilotEnabled: boolean;
  versionHash: string;
}

export interface PolicyInput {
  amount: string;
  confidence: number;
  poReference?: string | null;
  poMatch?: boolean | null;
}

export interface PolicyVendor {
  status: string;
}

export function decidePolicy(
  input: PolicyInput,
  policy: PolicyRecord,
  vendor: PolicyVendor,
  duplicate: { duplicate: boolean; reason?: string },
): PolicyDecision {
  const reasons: string[] = [];
  const amount = BigInt(input.amount);
  const perTxCap = BigInt(policy.perTxCap);
  const monthlyBudget = BigInt(policy.monthlyBudget);
  const threshold1 = BigInt(policy.approvalThreshold1);
  const threshold2 = BigInt(policy.approvalThreshold2);
  const autopilotCap = BigInt(policy.autopilotCap);

  if (vendor.status !== "VERIFIED") {
    reasons.push("Vendor is not verified yet.");
  }
  if (duplicate.duplicate) {
    reasons.push(duplicate.reason ?? "Duplicate invoice.");
  }
  if (amount > perTxCap) {
    reasons.push("Amount is above the per-transaction cap.");
  }
  if (amount > monthlyBudget) {
    reasons.push("Amount is above the monthly budget.");
  }

  if (reasons.length > 0) {
    return {
      decision: "block",
      reasons,
      requiredApprovals: 0,
      autopilotEligible: false,
      policyVersion: policy.versionHash,
    };
  }

  const reviewReasons: string[] = [];
  if (input.confidence < 0.8) {
    reviewReasons.push("Extraction confidence is below 80%.");
  }
  if (input.poReference && input.poMatch === false) {
    reviewReasons.push("Invoice does not match the referenced purchase order.");
  }

  const requiredApprovals =
    amount >= threshold2 ? 2 : amount >= threshold1 ? 1 : 0;

  const approvalReasons: string[] = [];
  if (requiredApprovals > 0) {
    approvalReasons.push(
      requiredApprovals === 2
        ? "This amount needs two approvers."
        : "This amount needs one approver.",
    );
  }

  const autopilotEligible =
    policy.autopilotEnabled &&
    requiredApprovals === 0 &&
    reviewReasons.length === 0 &&
    input.confidence >= 0.95 &&
    amount <= autopilotCap &&
    (!input.poReference || input.poMatch === true);

  const decision =
    reviewReasons.length > 0 || requiredApprovals > 0 ? "review" : "allow";

  const finalReasons = [...reviewReasons, ...approvalReasons];
  if (!autopilotEligible && requiredApprovals === 0) {
    finalReasons.push("Autopilot is not available for this invoice.");
  }

  return {
    decision,
    reasons: finalReasons,
    requiredApprovals,
    autopilotEligible,
    policyVersion: policy.versionHash,
  };
}

export async function evaluatePolicy(input: {
  workspaceId: string;
  invoiceId?: string;
  vendorId: string | null;
  documentHash: string;
  invoiceNumber: string;
  issueDate: Date;
  amount: string;
  confidence: number;
  poReference?: string | null;
}): Promise<PolicyDecision> {
  const policy = await prisma.approvalPolicy.findFirst({
    where: { workspaceId: input.workspaceId, active: true },
    orderBy: { createdAt: "desc" },
  });
  if (!policy) {
    return {
      decision: "block",
      reasons: ["No active approval policy."],
      requiredApprovals: 0,
      autopilotEligible: false,
      policyVersion: "none",
    };
  }

  if (!input.vendorId) {
    return {
      decision: "block",
      reasons: ["Vendor is not linked to this invoice."],
      requiredApprovals: 0,
      autopilotEligible: false,
      policyVersion: policy.versionHash,
    };
  }

  const vendor = await prisma.vendor.findFirst({
    where: { id: input.vendorId, workspaceId: input.workspaceId },
  });
  if (!vendor) {
    return {
      decision: "block",
      reasons: ["Vendor not found."],
      requiredApprovals: 0,
      autopilotEligible: false,
      policyVersion: policy.versionHash,
    };
  }

  const payability = await getVendorPayability(input.workspaceId, vendor.id);
  const duplicate = await checkDuplicate({
    workspaceId: input.workspaceId,
    invoiceId: input.invoiceId,
    documentHash: input.documentHash,
    invoiceNumber: input.invoiceNumber,
    vendorId: vendor.id,
    total: input.amount,
    issueDate: input.issueDate,
  });

  let poMatch: boolean | null = null;
  if (input.poReference) {
    const po = await prisma.purchaseOrder.findUnique({
      where: {
        workspaceId_poNumber: {
          workspaceId: input.workspaceId,
          poNumber: input.poReference,
        },
      },
    });
    poMatch = po ? po.amount === input.amount : false;
  }

  const decision = decidePolicy(
    {
      amount: input.amount,
      confidence: input.confidence,
      poReference: input.poReference,
      poMatch,
    },
    {
      perTxCap: policy.perTxCap,
      dailyCap: policy.dailyCap,
      monthlyBudget: policy.monthlyBudget,
      autopilotCap: policy.autopilotCap,
      approvalThreshold1: policy.approvalThreshold1,
      approvalThreshold2: policy.approvalThreshold2,
      requiredApprovals: policy.requiredApprovals,
      autopilotEnabled: policy.autopilotEnabled,
      versionHash: policy.versionHash,
    },
    { status: payability.payable ? "VERIFIED" : "PENDING" },
    duplicate,
  );

  if (!payability.payable && payability.reason) {
    return {
      ...decision,
      decision: "block",
      autopilotEligible: false,
      reasons: [payability.reason, ...decision.reasons],
    };
  }

  return decision;
}
