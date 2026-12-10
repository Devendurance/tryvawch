export interface Workspace {
  id: string;
  name: string;
  slug: string;
  autopilotEnabled: boolean;
  walletAddress?: string | null;
}

export interface ApprovalPolicy {
  id: string;
  name: string;
  perTxCap: string;
  dailyCap: string;
  monthlyBudget: string;
  autopilotCap: string;
  approvalThreshold1: string;
  approvalThreshold2: string;
  requiredApprovals: number;
  autopilotEnabled: boolean;
  versionHash: string;
  active: boolean;
  createdAt: string;
}

export interface Vendor {
  id: string;
  name: string;
  legalName: string | null;
  taxId: string | null;
  payoutAddress: string;
  identityHash: string | null;
  status: string;
  verifiedAt: string | null;
}

export interface InvoiceLine {
  id: string;
  description: string;
  quantity: string;
  unitPrice: string;
  amount: string;
  tax: string;
}

export interface InvoiceDocument {
  id: string;
  filename: string;
  mimeType: string;
  size: number;
  sha256: string;
  storagePath: string;
  createdAt?: string;
}

export interface ExtractionReceipt {
  id: string;
  documentHash: string;
  model: string;
  promptVersion: string;
  rawResponseHash: string;
  fields: Record<string, unknown>;
  confidence: number | null;
  corrections: unknown;
  createdAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  subtotal: string;
  tax: string;
  total: string;
  status: string;
  poReference: string | null;
  confidence: number | null;
  documentHash?: string;
  createdAt: string;
  vendor: Vendor | null;
  lines?: InvoiceLine[];
  documents?: InvoiceDocument[];
  extractionReceipts?: ExtractionReceipt[];
  paymentIntents?: PaymentIntent[];
  reconciliations?: Reconciliation[];
}

export interface PolicyDecision {
  reasons: string[];
  decision: string;
  policyVersion: string;
  autopilotEligible: boolean;
  requiredApprovals: number;
}

export interface Approval {
  id: string;
  intentId: string;
  approverAddress: string;
  role: string;
  decision: string;
  signature: string;
  signedAt: string;
  createdAt: string;
}

export interface PaymentIntent {
  id: string;
  invoiceId: string;
  vendorId: string;
  payee: string;
  amount: string;
  token: string;
  chainId: number;
  policyVersion: string;
  nonce: string;
  expiresAt: string;
  status: string;
  intentHash: string;
  typedData?: unknown;
  signatures?: string | null;
  txHash: string | null;
  requiredApprovals: number;
  executionMode: string;
  policyDecision: PolicyDecision;
  createdAt: string;
  updatedAt?: string;
  approvals?: Approval[];
  payment?: Payment | null;
  invoice?: Invoice;
  paymentEvents?: unknown[];
}

export interface AgentStep {
  id: string;
  agent: string;
  stepIndex: number;
  status: string;
  toolName: string | null;
  input: Record<string, unknown> | null;
  output: Record<string, unknown> | null;
  latencyMs: number | null;
  hash: string;
  createdAt: string;
}

export interface AgentRun {
  id: string;
  task: string;
  status: string;
  input: Record<string, unknown> | null;
  output: Record<string, unknown> | null;
  error: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
  steps?: AgentStep[];
}

export interface Payment {
  id: string;
  intentId: string;
  txHash: string;
  fromAddress: string;
  toAddress: string;
  amount: string;
  status: string;
  blockNumber: number | null;
  confirmedAt: string | null;
}

export interface Reconciliation {
  id: string;
  paymentId: string;
  invoiceId: string;
  intentId: string;
  status: string;
  reason: string;
  createdAt: string;
  payment?: Payment;
  invoice?: Invoice;
}

export interface ClosePeriod {
  id: string;
  periodId: string;
  status: string;
  root: string;
  leafCount: number;
  metadataHash: string;
  anchorTx: string;
  anchoredAt: string;
  createdAt: string;
}

export interface CloseLeaf {
  id: string;
  closePeriodId: string;
  leafType: string;
  recordId: string;
  leafHash: string;
  proof: string[] | null;
  createdAt: string;
}

export interface ProofLeaf {
  id: string;
  closePeriodId: string;
  leafType: string;
  recordId: string;
  leafHash: string;
  proof: string[];
  createdAt: string;
  closePeriod: ClosePeriod;
}

export interface VerifyResult {
  valid: boolean;
  local: boolean;
  onChain: boolean;
  root: string;
  anchorTx: string;
  leafHash: string;
  proof: string[];
}

export interface ApiErrorBody {
  error: { code: string; message: string; details: unknown; requestId: string };
}

export interface RegistryAgent {
  registry: string;
  agentId: string;
  name: string;
  symbol: string;
  version: string;
  owner: string;
  wallet: string;
  uri: string;
  chainId: number;
}

export interface InvoiceExplanation {
  invoiceId: string;
  invoiceNumber: string;
  summary: string;
  nextAction: string;
  source: "llm" | "deterministic";
  policy: {
    decision: string;
    reasons: string[];
    requiredApprovals: number;
    policyVersion: string;
  };
  duplicate: {
    duplicate: boolean;
    reason?: string;
    existingInvoiceId?: string;
  };
  payability: {
    payable: boolean;
    reason?: string;
    identity?: unknown;
  };
  history: {
    invoiceCount: number;
    paidCount: number;
    totalPaid: string;
    firstSeen: string | null;
    lastSeen: string | null;
    addressChanges: number;
    lastAddressChange: string | null;
    pendingAddressChange: {
      newAddress: string;
      activateAfter: string;
    } | null;
  } | null;
}
