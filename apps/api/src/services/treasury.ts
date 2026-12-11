import { createHash } from "node:crypto";
import { parseAbi } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { prisma } from "@vawch/db";
import { env } from "../env.js";
import { aevum, publicClient, safeGasPrice, walletFor } from "./chain.js";

const erc20 = parseAbi(["function transfer(address to, uint256 amount) returns (bool)"]);

export type RecycleResult =
  { skipped: true; reason: string } | { skipped: false; txHash: string; status: string };

/**
 * Demo-only treasury recycling. When the demo vendor is paid, the treasury
 * sends the same amount back to the vault so the next judge can approve the
 * same flow. This is not part of the production money model.
 */
export async function recycleDemoPayment(paymentId: string): Promise<RecycleResult> {
  if (!env.TREASURY_PRIVATE_KEY || !env.DEMO_TREASURY_ADDRESS || !env.VAULT_ADDRESS) {
    return { skipped: true, reason: "Treasury is not configured." };
  }

  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: {
      intent: {
        include: {
          workspace: true,
          invoice: { include: { vendor: true } },
        },
      },
    },
  });
  if (!payment) return { skipped: true, reason: "Payment not found." };

  const workspace = payment.intent.workspace;
  const vendor = payment.intent.invoice.vendor;
  if (workspace.slug !== "demo") {
    return { skipped: true, reason: "Not the demo workspace." };
  }
  if (!vendor || vendor.payoutAddress.toLowerCase() !== env.DEMO_TREASURY_ADDRESS.toLowerCase()) {
    return { skipped: true, reason: "Payee is not the demo treasury." };
  }

  const treasury = privateKeyToAccount(env.TREASURY_PRIVATE_KEY as `0x${string}`);
  const wallet = walletFor(treasury);
  const gasPrice = await safeGasPrice();
  const hash = await wallet.writeContract({
    address: env.TUSD8_ADDRESS as `0x${string}`,
    abi: erc20,
    functionName: "transfer",
    args: [env.VAULT_ADDRESS as `0x${string}`, BigInt(payment.amount)],
    account: treasury,
    chain: aevum,
    type: "legacy",
    gasPrice,
  });
  const receipt = await publicClient.waitForTransactionReceipt({
    hash,
    timeout: 240_000,
  });

  const payload = {
    paymentId,
    amount: payment.amount,
    txHash: hash,
    status: receipt.status,
  };
  const auditHash = `0x${createHash("sha256").update(JSON.stringify(payload)).digest("hex")}`;
  await prisma.auditEvent.create({
    data: {
      workspaceId: workspace.id,
      actor: "treasury",
      action: "DEMO_RECYCLE",
      targetType: "payment",
      targetId: paymentId,
      payload,
      hash: auditHash,
    },
  });

  return { skipped: false, txHash: hash, status: receipt.status };
}
