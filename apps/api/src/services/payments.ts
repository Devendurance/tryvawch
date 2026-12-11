import { parseAbi, recoverTypedDataAddress, type Address, type Hex } from "viem";
import { prisma } from "@vawch/db";
import { ErrorCodes, VawchError, type PaymentIntentTypedData } from "@vawch/shared";
import { env } from "../env.js";
import { resumeFullLoop } from "../agents/resume.js";
import { agentAccount, aevum, publicClient, relayerAccount, safeGasPrice, walletFor } from "./chain.js";
import { enqueueJob } from "./jobs.js";
import { vaultAddress } from "./intents.js";

export const vaultAbi = parseAbi([
  "function executePayment((bytes32 intentHash,bytes32 invoiceHash,address payee,uint256 amount,uint256 expiresAt,bytes32 policyHash,bytes32 nonce) intent, bytes[] approverSignatures)",
  "function executeAutopilot((bytes32 intentHash,bytes32 invoiceHash,address payee,uint256 amount,uint256 expiresAt,bytes32 policyHash,bytes32 nonce) intent, bytes agentSignature)",
]);

function toContractIntent(typedData: PaymentIntentTypedData) {
  return {
    intentHash: typedData.message.intentHash,
    invoiceHash: typedData.message.invoiceHash,
    payee: typedData.message.payee,
    amount: BigInt(typedData.message.amount),
    expiresAt: BigInt(typedData.message.expiresAt),
    policyHash: typedData.message.policyHash,
    nonce: typedData.message.nonce,
  };
}

export async function approveIntent(input: {
  intentId: string;
  approver: string;
  signature: string;
}) {
  const intent = await prisma.paymentIntent.findUnique({
    where: { id: input.intentId },
    include: { approvals: true },
  });
  if (!intent) throw new VawchError(ErrorCodes.NOT_FOUND, "Payment intent not found", 404);
  if (intent.status !== "PENDING_APPROVAL" && intent.status !== "APPROVED") {
    throw new VawchError(ErrorCodes.CONFLICT, "This intent is not awaiting approval.", 409);
  }

  const typedData = intent.typedData as unknown as PaymentIntentTypedData;
  const recovered = await recoverTypedDataAddress({
    domain: typedData.domain,
    types: typedData.types,
    primaryType: typedData.primaryType,
    message: typedData.message,
    signature: input.signature as Hex,
  });

  if (recovered.toLowerCase() !== input.approver.toLowerCase()) {
    throw new VawchError(ErrorCodes.UNAUTHORIZED, "Signature does not match approver.", 401);
  }

  const existing = intent.approvals.find(
    (approval) => approval.approverAddress.toLowerCase() === input.approver.toLowerCase(),
  );
  if (existing) {
    throw new VawchError(ErrorCodes.CONFLICT, "This approver already signed.", 409);
  }

  const approval = await prisma.approval.create({
    data: {
      intentId: intent.id,
      approverAddress: input.approver,
      role: "APPROVER",
      decision: "APPROVED",
      signature: input.signature,
      signedAt: new Date(),
    },
  });

  const approvalCount = intent.approvals.length + 1;
  if (approvalCount >= intent.requiredApprovals) {
    await prisma.paymentIntent.update({
      where: { id: intent.id },
      data: { status: "APPROVED" },
    });
  }

  return { approval, approved: approvalCount >= intent.requiredApprovals };
}

export async function rejectIntent(intentId: string, reason: string) {
  const intent = await prisma.paymentIntent.findUnique({ where: { id: intentId } });
  if (!intent) throw new VawchError(ErrorCodes.NOT_FOUND, "Payment intent not found", 404);
  if (intent.status === "CONFIRMED" || intent.status === "RECONCILED") {
    throw new VawchError(ErrorCodes.CONFLICT, "This intent is already settled.", 409);
  }
  await prisma.paymentIntent.update({
    where: { id: intent.id },
    data: { status: "CANCELLED" },
  });
  return { ok: true, reason };
}

export async function executeIntent(intentId: string) {
  const intent = await prisma.paymentIntent.findUnique({
    where: { id: intentId },
    include: { approvals: true, invoice: true, vendor: true },
  });
  if (!intent) throw new VawchError(ErrorCodes.NOT_FOUND, "Payment intent not found", 404);
  if (intent.status !== "APPROVED") {
    throw new VawchError(ErrorCodes.APPROVAL_REQUIRED, "This intent is not fully approved.", 409);
  }

  const typedData = intent.typedData as unknown as PaymentIntentTypedData;
  const contractIntent = toContractIntent(typedData);
  const vault = vaultAddress();
  if (!env.RELAYER_PRIVATE_KEY) {
    throw new VawchError(
      ErrorCodes.PAYMENT_FAILED,
      "Relayer is not configured. No payment was sent.",
      503,
    );
  }
  const relayer = relayerAccount();
  const wallet = walletFor(relayer);
  const gasPrice = await safeGasPrice();

  let hash: Hex;
  try {
    if (intent.executionMode === "AUTOPILOT") {
      if (!env.AGENT_PRIVATE_KEY) {
        throw new VawchError(
          ErrorCodes.PAYMENT_FAILED,
          "Agent key is not configured. No autopilot payment was sent.",
          503,
        );
      }
      const agent = agentAccount();
      const agentSignature = await agent.signTypedData({
        domain: typedData.domain,
        types: typedData.types,
        primaryType: typedData.primaryType,
        message: typedData.message,
      });
      hash = await wallet.writeContract({
        address: vault,
        abi: vaultAbi,
        functionName: "executeAutopilot",
        args: [contractIntent, agentSignature],
        account: relayer,
        chain: aevum,
        type: "legacy",
        gasPrice,
      });
    } else {
      const signatures = intent.approvals
        .map((approval) => approval.signature)
        .filter((signature): signature is string => Boolean(signature)) as Hex[];
      if (signatures.length < intent.requiredApprovals) {
        throw new VawchError(ErrorCodes.APPROVAL_REQUIRED, "Not enough approver signatures.", 409);
      }
      hash = await wallet.writeContract({
        address: vault,
        abi: vaultAbi,
        functionName: "executePayment",
        args: [contractIntent, signatures],
        account: relayer,
        chain: aevum,
        type: "legacy",
        gasPrice,
      });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await prisma.paymentIntent.update({
      where: { id: intent.id },
      data: { status: "FAILED", txHash: null },
    });
    throw new VawchError(ErrorCodes.PAYMENT_FAILED, message, 422);
  }

  await prisma.$transaction([
    prisma.paymentIntent.update({
      where: { id: intent.id },
      data: { status: "SUBMITTED", txHash: hash },
    }),
    prisma.payment.create({
      data: {
        intentId: intent.id,
        txHash: hash,
        fromAddress: relayer.address,
        toAddress: intent.payee,
        amount: intent.amount,
        status: "PENDING",
      },
    }),
  ]);

  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  const payment = await prisma.payment.findUnique({ where: { txHash: hash } });

  try {
    await prisma.$transaction([
      prisma.paymentIntent.update({
        where: { id: intent.id },
        data: { status: "CONFIRMED" },
      }),
      ...(payment
        ? [
            prisma.payment.update({
              where: { id: payment.id },
              data: {
                status: receipt.status === "success" ? "CONFIRMED" : "FAILED",
                blockNumber: Number(receipt.blockNumber),
                confirmedAt: new Date(),
              },
            }),
          ]
        : []),
      prisma.invoice.update({
        where: { id: intent.invoiceId },
        data: { status: receipt.status === "success" ? "PAID" : "FAILED" },
      }),
    ]);
  } catch (error) {
    await prisma.paymentIntent.update({
      where: { id: intent.id },
      data: { status: "FAILED" },
    });
    throw new VawchError(
      ErrorCodes.PAYMENT_FAILED,
      error instanceof Error ? error.message : "Could not record the payment.",
      500,
    );
  }

  if (receipt.status === "success") {
    if (payment) {
      await enqueueJob({
        workspaceId: intent.workspaceId,
        type: "DEMO_RECYCLE",
        payload: { paymentId: payment.id },
      }).catch(() => undefined);
    }
    void resumeFullLoop({
      workspaceId: intent.workspaceId,
      invoiceId: intent.invoiceId,
      intentId: intent.id,
    }).catch(() => undefined);
  }

  return {
    txHash: hash,
    blockNumber: Number(receipt.blockNumber),
    status: receipt.status,
    explorerUrl: `https://explorer-test.qday.info/tx/${hash}`,
  };
}

export async function getIntent(intentId: string) {
  const intent = await prisma.paymentIntent.findUnique({
    where: { id: intentId },
    include: {
      approvals: true,
      payment: true,
      invoice: { include: { vendor: true } },
      paymentEvents: true,
    },
  });
  if (!intent) throw new VawchError(ErrorCodes.NOT_FOUND, "Payment intent not found", 404);
  return intent;
}
