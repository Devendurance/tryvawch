import { explainInvoice } from "../agents/tools.js";
import { hasLlm, llmJson } from "./llm.js";
import { getVendorHistory, type VendorHistory } from "./vendor-memory.js";

type Explanations = {
  summary: string;
  nextAction: string;
};

function deterministic(input: {
  duplicate: { duplicate: boolean; reason?: string };
  policy: { decision: string; reasons: string[]; requiredApprovals: number };
  payability: { payable: boolean; reason?: string };
  status: string;
}): Explanations {
  if (input.duplicate.duplicate) {
    return {
      summary: `This invoice looks like a duplicate. ${input.duplicate.reason ?? ""}`.trim(),
      nextAction: "Open the existing invoice or hold this one as an exception.",
    };
  }
  if (input.policy.decision === "block") {
    return {
      summary: `Policy blocked this payment. ${input.policy.reasons.join(" ")}`.trim(),
      nextAction: "Fix the blocking issue before staging the payment.",
    };
  }
  if (!input.payability.payable) {
    return {
      summary: `The vendor is not payable yet. ${input.payability.reason ?? ""}`.trim(),
      nextAction: "Verify the vendor or resolve the payout address change.",
    };
  }
  if (input.status === "NEEDS_REVIEW") {
    return {
      summary: "This invoice needs a person to review the extraction and policy checks.",
      nextAction: "Open the invoice, check the extraction receipt and confirm the amount.",
    };
  }
  if (input.policy.requiredApprovals > 0) {
    return {
      summary: `This invoice is clean and needs ${input.policy.requiredApprovals} approvals.`,
      nextAction: "Open the approval page and collect the signatures.",
    };
  }
  return {
    summary: "This invoice is clean and inside policy.",
    nextAction: "Stage the payment. Autopilot may handle it.",
  };
}

function historyLine(history: VendorHistory | null): string {
  if (!history) return "";
  const parts = [
    `${history.invoiceCount} invoice${history.invoiceCount === 1 ? "" : "s"}`,
    `${history.paidCount} paid`,
    `${history.addressChanges} address change${history.addressChanges === 1 ? "" : "s"}`,
  ];
  return `Vendor history: ${parts.join(", ")}.`;
}

function tusd(value: string): string {
  return `${(Number(value) / 1_000_000).toFixed(2)} tUSD8`;
}

export async function explainInvoiceWithContext(workspaceId: string, invoiceId: string) {
  const data = await explainInvoice(workspaceId, invoiceId);
  const history = data.invoice.vendorId
    ? await getVendorHistory(workspaceId, data.invoice.vendorId)
    : null;
  const fallback = deterministic({
    duplicate: data.duplicate,
    policy: data.policy,
    payability: data.payability,
    status: data.invoice.status,
  });
  const base = {
    invoiceId: data.invoice.id,
    invoiceNumber: data.invoice.invoiceNumber,
    policy: data.policy,
    duplicate: data.duplicate,
    payability: {
      payable: data.payability.payable,
      reason: data.payability.reason,
      identity: data.payability.identity,
    },
    history,
  };

  if (hasLlm()) {
    try {
      const facts = {
        invoice: {
          number: data.invoice.invoiceNumber,
          vendor: data.invoice.vendor?.name ?? null,
          total: tusd(data.invoice.total),
          status: data.invoice.status,
          confidence: data.invoice.confidence,
          poReference: data.invoice.poReference,
        },
        policy: {
          decision: data.policy.decision,
          reasons: data.policy.reasons,
          requiredApprovals: data.policy.requiredApprovals,
        },
        duplicate: {
          duplicate: data.duplicate.duplicate,
          reason: data.duplicate.reason ?? null,
        },
        payability: {
          payable: data.payability.payable,
          reason: data.payability.reason ?? null,
        },
        history: history
          ? {
              invoiceCount: history.invoiceCount,
              paidCount: history.paidCount,
              totalPaid: tusd(history.totalPaid),
              addressChanges: history.addressChanges,
              pendingAddressChange: history.pendingAddressChange,
            }
          : null,
      };
      const result = (await llmJson({
        system:
          "You are Vawch's AP reviewer. Use only the JSON facts. Do not invent facts. Do not claim a payment was made. Return JSON with exactly two string fields: summary (one or two sentences, max 45 words) and nextAction (one concrete step). Use the tUSD8 amounts exactly as given. Never show raw base-unit integers. Never approve or execute a payment.",
        user: JSON.stringify(facts),
      })) as { summary?: unknown; nextAction?: unknown };
      if (typeof result.summary === "string" && result.summary.trim()) {
        return {
          ...base,
          summary: result.summary.trim().slice(0, 500),
          nextAction:
            typeof result.nextAction === "string" && result.nextAction.trim()
              ? result.nextAction.trim().slice(0, 300)
              : fallback.nextAction,
          source: "llm" as const,
        };
      }
    } catch {
      // Fall back to the deterministic explanation.
    }
  }

  return {
    ...base,
    summary: `${fallback.summary} ${historyLine(history)}`.trim(),
    nextAction: fallback.nextAction,
    source: "deterministic" as const,
  };
}
