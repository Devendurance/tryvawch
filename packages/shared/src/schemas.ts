import { z } from "zod";

export const AddressSchema = z.string().regex(/^0x[a-fA-F0-9]{40}$/, "Invalid address");
export const TxHashSchema = z.string().regex(/^0x[a-fA-F0-9]{64}$/, "Invalid transaction hash");
export const Bytes32Schema = z.string().regex(/^0x[a-fA-F0-9]{64}$/, "Invalid bytes32");
export const BaseUnitsSchema = z.string().regex(/^\d+$/, "Expected integer base units");

export const InvoiceLineSchema = z.object({
  description: z.string().min(1),
  quantity: z.string().regex(/^\d+(\.\d+)?$/),
  unitPrice: BaseUnitsSchema,
  amount: BaseUnitsSchema,
  tax: BaseUnitsSchema,
});

export const InvoiceExtractionSchema = z.object({
  vendorName: z.string().min(1),
  vendorLegalName: z.string().nullable(),
  invoiceNumber: z.string().min(1),
  issueDate: z.string().min(1),
  dueDate: z.string().nullable(),
  currency: z.literal("tUSD8"),
  lines: z.array(InvoiceLineSchema).min(1),
  subtotal: BaseUnitsSchema,
  tax: BaseUnitsSchema,
  total: BaseUnitsSchema,
  payoutAddress: AddressSchema.nullable(),
  poReference: z.string().nullable(),
  confidence: z.number().min(0).max(1),
});

export const PolicyDecisionSchema = z.object({
  decision: z.enum(["allow", "review", "block"]),
  reasons: z.array(z.string()),
  requiredApprovals: z.number().int().min(0).max(4),
  autopilotEligible: z.boolean(),
  policyVersion: z.string(),
});

export const PaymentIntentPayloadSchema = z.object({
  workspaceId: z.string().min(1),
  invoiceId: z.string().min(1),
  vendorId: z.string().min(1),
  payee: AddressSchema,
  amount: BaseUnitsSchema,
  token: AddressSchema,
  chainId: z.number().int().positive(),
  policyVersion: z.string().min(1),
  idempotencyKey: z.string().min(1),
  nonce: Bytes32Schema,
  expiresAt: z.number().int().positive(),
});

export const VendorInputSchema = z.object({
  name: z.string().min(1),
  legalName: z.string().nullable(),
  taxId: z.string().nullable(),
  payoutAddress: AddressSchema,
  identityHash: Bytes32Schema.nullable(),
});

export const AgentEventSchema = z.object({
  runId: z.string().min(1),
  agent: z.string().min(1),
  type: z.enum([
    "run.created",
    "run.started",
    "agent.spawned",
    "step.started",
    "step.tool_call",
    "step.observation",
    "step.completed",
    "run.waiting_for_approval",
    "run.completed",
    "run.failed",
    "run.cancelled",
    "payment.pending",
    "payment.confirmed",
    "payment.failed",
    "reconciliation.matched",
    "reconciliation.exception",
    "close.anchored",
  ]),
  payload: z.record(z.string(), z.unknown()),
  hash: z.string().optional(),
  timestamp: z.string().datetime(),
});

export type InvoiceExtraction = z.infer<typeof InvoiceExtractionSchema>;
export type InvoiceLine = z.infer<typeof InvoiceLineSchema>;
export type PolicyDecision = z.infer<typeof PolicyDecisionSchema>;
export type PaymentIntentPayload = z.infer<typeof PaymentIntentPayloadSchema>;
export type VendorInput = z.infer<typeof VendorInputSchema>;
export type AgentEvent = z.infer<typeof AgentEventSchema>;
