export type WorkspaceRole = "OWNER" | "ADMIN" | "CONTROLLER" | "APPROVER" | "VIEWER";

export type VendorStatus = "PENDING" | "VERIFIED" | "FROZEN";

export type InvoiceStatus =
  | "RECEIVED"
  | "EXTRACTING"
  | "NEEDS_REVIEW"
  | "READY"
  | "BLOCKED"
  | "SCHEDULED"
  | "PAID"
  | "RECONCILED"
  | "FAILED";

export type IntentStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "SUBMITTED"
  | "CONFIRMED"
  | "RECONCILED"
  | "FAILED"
  | "CANCELLED";

export type ReconciliationStatus =
  | "MATCHED"
  | "AMOUNT_MISMATCH"
  | "UNMATCHED_PAYMENT"
  | "UNMATCHED_INVOICE"
  | "DUPLICATE_PAYMENT"
  | "VENDOR_MISMATCH"
  | "PENDING";

export type AgentRunStatus =
  | "QUEUED"
  | "RUNNING"
  | "WAITING_FOR_APPROVAL"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED";

export type AgentName =
  | "orchestrator"
  | "clerk"
  | "scout"
  | "auditor"
  | "treasurer"
  | "reconciler"
  | "chaser"
  | "closer";

export interface PaymentIntentTypedData {
  domain: {
    name: string;
    version: string;
    chainId: number;
    verifyingContract: `0x${string}`;
  };
  types: Record<string, Array<{ name: string; type: string }>>;
  primaryType: string;
  message: {
    intentHash: `0x${string}`;
    invoiceHash: `0x${string}`;
    payee: `0x${string}`;
    amount: string;
    expiresAt: string;
    policyHash: `0x${string}`;
    nonce: `0x${string}`;
  };
}
