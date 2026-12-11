import { prisma } from "@vawch/db";
import { encodePacked, keccak256, parseAbi, toHex, type Hex } from "viem";
import { env } from "../env.js";
import { aevum, publicClient, relayerAccount, safeGasPrice, walletFor } from "./chain.js";
import { buildMerkle, hashLeaf, verifyProof } from "./merkle.js";

const closeAbi = parseAbi([
  "function anchorClose(bytes32 periodId, bytes32 root, uint32 leafCount, bytes32 metadataHash)",
  "function verifyLeaf(bytes32 periodId, bytes32 leaf, bytes32[] proof) view returns (bool)",
]);

export interface CloseLeafInput {
  leafType: string;
  recordId: string;
  payload: unknown;
}

export function periodBounds(periodId: string): { start: Date; end: Date } {
  const match = /^(\d{4})-(\d{2})$/.exec(periodId);
  if (!match) throw new Error("periodId must be YYYY-MM");
  const year = Number(match[1]);
  const month = Number(match[2]);
  return {
    start: new Date(Date.UTC(year, month - 1, 1)),
    end: new Date(Date.UTC(year, month, 1)),
  };
}

export async function collectCloseLeaves(workspaceId: string, periodId: string) {
  const { start, end } = periodBounds(periodId);
  const leaves: CloseLeafInput[] = [];

  const invoices = await prisma.invoice.findMany({
    where: { workspaceId, createdAt: { gte: start, lt: end } },
    include: { extractionReceipts: true },
  });
  for (const invoice of invoices) {
    leaves.push({
      leafType: "invoice",
      recordId: invoice.id,
      payload: {
        id: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        total: invoice.total,
        documentHash: invoice.documentHash,
        status: invoice.status,
      },
    });
    for (const receipt of invoice.extractionReceipts) {
      leaves.push({
        leafType: "extraction",
        recordId: receipt.id,
        payload: {
          id: receipt.id,
          invoiceId: receipt.invoiceId,
          documentHash: receipt.documentHash,
          model: receipt.model,
          promptVersion: receipt.promptVersion,
          rawResponseHash: receipt.rawResponseHash,
          confidence: receipt.confidence,
        },
      });
    }
  }

  const intents = await prisma.paymentIntent.findMany({
    where: { workspaceId, createdAt: { gte: start, lt: end } },
    include: { approvals: true, payment: true },
  });
  for (const intent of intents) {
    leaves.push({
      leafType: "intent",
      recordId: intent.id,
      payload: {
        id: intent.id,
        intentHash: intent.intentHash,
        invoiceId: intent.invoiceId,
        payee: intent.payee,
        amount: intent.amount,
        status: intent.status,
      },
    });
    for (const approval of intent.approvals) {
      leaves.push({
        leafType: "approval",
        recordId: approval.id,
        payload: {
          id: approval.id,
          intentId: approval.intentId,
          approver: approval.approverAddress,
          decision: approval.decision,
          signedAt: approval.signedAt.toISOString(),
        },
      });
    }
    if (intent.payment) {
      leaves.push({
        leafType: "payment",
        recordId: intent.payment.id,
        payload: {
          id: intent.payment.id,
          txHash: intent.payment.txHash,
          amount: intent.payment.amount,
          to: intent.payment.toAddress,
          status: intent.payment.status,
          blockNumber: intent.payment.blockNumber,
        },
      });
    }
  }

  const ledger = await prisma.ledgerEntry.findMany({
    where: { workspaceId, createdAt: { gte: start, lt: end } },
  });
  for (const entry of ledger) {
    leaves.push({
      leafType: "ledger",
      recordId: entry.id,
      payload: {
        id: entry.id,
        account: entry.account,
        debit: entry.debit,
        credit: entry.credit,
        memo: entry.memo,
      },
    });
  }

  const runs = await prisma.agentRun.findMany({
    where: { workspaceId, createdAt: { gte: start, lt: end } },
    include: { steps: true },
  });
  for (const run of runs) {
    for (const step of run.steps) {
      leaves.push({
        leafType: "agent",
        recordId: step.id,
        payload: {
          id: step.id,
          runId: step.runId,
          agent: step.agent,
          stepIndex: step.stepIndex,
          status: step.status,
          toolName: step.toolName,
          hash: step.hash,
        },
      });
    }
  }

  return leaves;
}

export async function buildAndAnchorClose(input: { workspaceId: string; periodId: string }) {
  const leaves = await collectCloseLeaves(input.workspaceId, input.periodId);
  if (leaves.length === 0) throw new Error("No records to close for this period.");

  const hashed = leaves.map((leaf) => ({
    ...leaf,
    leafHash: hashLeaf({ type: leaf.leafType, id: leaf.recordId, payload: leaf.payload }),
  }));
  const tree = buildMerkle(hashed.map((leaf) => leaf.leafHash));

  const period = await prisma.closePeriod.upsert({
    where: {
      workspaceId_periodId: { workspaceId: input.workspaceId, periodId: input.periodId },
    },
    update: {
      status: "DRAFT",
      root: tree.root,
      leafCount: hashed.length,
      anchorTx: null,
      anchoredAt: null,
    },
    create: {
      workspaceId: input.workspaceId,
      periodId: input.periodId,
      status: "DRAFT",
      root: tree.root,
      leafCount: hashed.length,
    },
  });

  await prisma.closeLeaf.deleteMany({ where: { closePeriodId: period.id } });
  await prisma.closeLeaf.createMany({
    data: hashed.map((leaf, index) => ({
      closePeriodId: period.id,
      leafType: leaf.leafType,
      recordId: leaf.recordId,
      leafHash: leaf.leafHash,
      proof: tree.proofs[index] as unknown as object,
    })),
  });

  let anchorTx: string | null = null;
  if (env.CLOSE_REGISTRY_ADDRESS && env.RELAYER_PRIVATE_KEY) {
    const account = relayerAccount();
    const wallet = walletFor(account);
    const periodIdBytes = keccak256(toHex(input.periodId));
    const metadataHash = keccak256(
      toHex(JSON.stringify({ periodId: input.periodId, leafCount: hashed.length })),
    );
    const hash = await wallet.writeContract({
      address: env.CLOSE_REGISTRY_ADDRESS as `0x${string}`,
      abi: closeAbi,
      functionName: "anchorClose",
      args: [periodIdBytes, tree.root, hashed.length, metadataHash],
      account,
      chain: aevum,
      type: "legacy",
      gasPrice: await safeGasPrice(),
    });
    await publicClient.waitForTransactionReceipt({ hash });
    anchorTx = hash;
    await prisma.closePeriod.update({
      where: { id: period.id },
      data: {
        status: "ANCHORED",
        anchorTx,
        anchoredAt: new Date(),
        metadataHash,
      },
    });
  }

  return {
    periodId: input.periodId,
    root: tree.root,
    leafCount: hashed.length,
    anchorTx,
    explorerUrl: anchorTx ? `https://explorer-test.qday.info/tx/${anchorTx}` : null,
  };
}

export async function getProof(recordId: string) {
  const leaf = await prisma.closeLeaf.findFirst({
    where: { recordId },
    include: { closePeriod: true },
    orderBy: { createdAt: "desc" },
  });
  if (!leaf) throw new Error("No close leaf for this record.");
  return leaf;
}

async function recomputeLeafHash(leaf: {
  leafType: string;
  recordId: string;
}): Promise<Hex | null> {
  if (leaf.leafType !== "invoice") return null;
  const invoice = await prisma.invoice.findUnique({ where: { id: leaf.recordId } });
  if (!invoice) return null;
  return hashLeaf({
    type: "invoice",
    id: invoice.id,
    payload: {
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      total: invoice.total,
      documentHash: invoice.documentHash,
      status: invoice.status,
    },
  });
}

export async function verifyRecord(recordId: string) {
  const leaf = await getProof(recordId);
  const proof = (leaf.proof as unknown as Hex[]) ?? [];
  const root = leaf.closePeriod.root as Hex | null;
  if (!root) return { valid: false, reason: "Close period has no root." };

  const expectedLeaf = await recomputeLeafHash(leaf);
  if (expectedLeaf && expectedLeaf.toLowerCase() !== leaf.leafHash.toLowerCase()) {
    return {
      valid: false,
      local: false,
      onChain: null,
      reason: "Record changed after the close was anchored.",
      root,
      anchorTx: leaf.closePeriod.anchorTx,
      leafHash: leaf.leafHash,
      expectedLeaf,
      proof,
    };
  }

  const valid = verifyProof(leaf.leafHash as Hex, proof, root);
  let onChain: boolean | null = null;
  if (env.CLOSE_REGISTRY_ADDRESS) {
    try {
      onChain = await publicClient.readContract({
        address: env.CLOSE_REGISTRY_ADDRESS as `0x${string}`,
        abi: closeAbi,
        functionName: "verifyLeaf",
        args: [keccak256(toHex(leaf.closePeriod.periodId)), leaf.leafHash as Hex, proof],
      });
    } catch {
      onChain = null;
    }
  }

  return {
    valid: valid && (onChain === null || onChain),
    local: valid,
    onChain,
    root,
    anchorTx: leaf.closePeriod.anchorTx,
    leafHash: leaf.leafHash,
    proof,
  };
}
