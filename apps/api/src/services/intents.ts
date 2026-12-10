import { randomUUID } from "node:crypto";
import { encodePacked, keccak256, toHex } from "viem";
import { Prisma, type Invoice, type Vendor } from "@prisma/client";
import type { PaymentIntentTypedData, PolicyDecision } from "@vawch/shared";
import { prisma } from "@vawch/db";
import { ErrorCodes, VawchError } from "@vawch/shared";
import { env } from "../env.js";

export function vaultAddress(): `0x${string}` {
  if (!env.VAULT_ADDRESS) {
    throw new VawchError(
      ErrorCodes.PAYMENT_FAILED,
      "Vault is not deployed or VAULT_ADDRESS is not configured.",
      503,
    );
  }
  return env.VAULT_ADDRESS as `0x${string}`;
}

export function buildTypedData(input: {
  chainId: number;
  verifyingContract: `0x${string}`;
  intentHash: `0x${string}`;
  invoiceHash: `0x${string}`;
  payee: `0x${string}`;
  amount: string;
  expiresAt: number;
  policyHash: `0x${string}`;
  nonce: `0x${string}`;
}): PaymentIntentTypedData {
  return {
    domain: {
      name: "VawchVault",
      version: "1",
      chainId: input.chainId,
      verifyingContract: input.verifyingContract,
    },
    types: {
      PaymentIntent: [
        { name: "intentHash", type: "bytes32" },
        { name: "invoiceHash", type: "bytes32" },
        { name: "payee", type: "address" },
        { name: "amount", type: "uint256" },
        { name: "expiresAt", type: "uint256" },
        { name: "policyHash", type: "bytes32" },
        { name: "nonce", type: "bytes32" },
      ],
    },
    primaryType: "PaymentIntent",
    message: {
      intentHash: input.intentHash,
      invoiceHash: input.invoiceHash,
      payee: input.payee,
      amount: input.amount,
      expiresAt: input.expiresAt.toString(),
      policyHash: input.policyHash,
      nonce: input.nonce,
    },
  };
}

export function hashIntent(input: {
  workspaceId: string;
  invoiceId: string;
  payee: `0x${string}`;
  amount: string;
  nonce: `0x${string}`;
}): `0x${string}` {
  return keccak256(
    encodePacked(
      ["string", "string", "address", "uint256", "bytes32"],
      [input.workspaceId, input.invoiceId, input.payee, BigInt(input.amount), input.nonce],
    ),
  );
}

export async function createPaymentIntent(input: {
  workspaceId: string;
  invoice: Invoice & { vendor: Vendor | null };
  policy: PolicyDecision;
  idempotencyKey?: string;
}): Promise<{
  intent: Awaited<ReturnType<typeof prisma.paymentIntent.create>>;
  typedData: PaymentIntentTypedData;
}> {
  if (input.policy.decision === "block") {
    throw new VawchError(
      ErrorCodes.POLICY_BLOCKED,
      input.policy.reasons.join(" ") || "Policy blocked this payment.",
      422,
      { reasons: input.policy.reasons },
    );
  }
  if (!input.invoice.vendor) {
    throw new VawchError(ErrorCodes.VENDOR_NOT_PAYABLE, "Invoice has no linked vendor.", 422);
  }
  if (input.invoice.status !== "READY" && input.invoice.status !== "NEEDS_REVIEW") {
    throw new VawchError(ErrorCodes.CONFLICT, "Invoice is not ready for payment.", 409);
  }

  const idempotencyKey =
    input.idempotencyKey ?? `invoice:${input.invoice.id}:${input.policy.policyVersion}`;
  const existing = await prisma.paymentIntent.findUnique({
    where: {
      workspaceId_idempotencyKey: {
        workspaceId: input.workspaceId,
        idempotencyKey,
      },
    },
  });
  if (existing) {
    return {
      intent: existing,
      typedData: existing.typedData as unknown as PaymentIntentTypedData,
    };
  }

  const nonce = keccak256(toHex(randomUUID()));
  const invoiceHash = keccak256(toHex(input.invoice.documentHash));
  const policyHash = (
    input.policy.policyVersion.startsWith("0x")
      ? input.policy.policyVersion
      : `0x${input.policy.policyVersion}`
  ) as `0x${string}`;
  const intentHash = hashIntent({
    workspaceId: input.workspaceId,
    invoiceId: input.invoice.id,
    payee: input.invoice.vendor.payoutAddress as `0x${string}`,
    amount: input.invoice.total,
    nonce,
  });
  const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60;
  const typedData = buildTypedData({
    chainId: env.CHAIN_ID,
    verifyingContract: vaultAddress(),
    intentHash,
    invoiceHash,
    payee: input.invoice.vendor.payoutAddress as `0x${string}`,
    amount: input.invoice.total,
    expiresAt,
    policyHash,
    nonce,
  });

  const status =
    input.policy.requiredApprovals > 0 || input.policy.decision === "review"
      ? "PENDING_APPROVAL"
      : "APPROVED";

  try {
    const intent = await prisma.paymentIntent.create({
      data: {
        workspaceId: input.workspaceId,
        invoiceId: input.invoice.id,
        vendorId: input.invoice.vendor.id,
        payee: input.invoice.vendor.payoutAddress,
        amount: input.invoice.total,
        token: env.TUSD8_ADDRESS,
        chainId: env.CHAIN_ID,
        policyVersion: input.policy.policyVersion,
        idempotencyKey,
        nonce,
        expiresAt: new Date(expiresAt * 1000),
        status,
        intentHash,
        typedData: typedData as unknown as object,
        requiredApprovals: input.policy.autopilotEligible
          ? 0
          : Math.max(input.policy.requiredApprovals, 1),
        executionMode: input.policy.autopilotEligible ? "AUTOPILOT" : "MANUAL",
        policyDecision: input.policy as unknown as object,
      },
    });

    return { intent, typedData };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const existing = await prisma.paymentIntent.findUnique({
        where: {
          workspaceId_idempotencyKey: { workspaceId: input.workspaceId, idempotencyKey },
        },
      });
      if (existing) {
        return {
          intent: existing,
          typedData: existing.typedData as unknown as PaymentIntentTypedData,
        };
      }
    }
    throw error;
  }
}
