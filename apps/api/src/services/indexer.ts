import { parseAbiItem, type Hex } from "viem";
import { prisma } from "@vawch/db";
import { env } from "../env.js";
import { publicClient } from "./chain.js";

const paymentEvent = parseAbiItem(
  "event PaymentExecuted(bytes32 indexed intentHash, bytes32 indexed invoiceHash, address indexed payee, uint256 amount, address[] approvers, bytes32 policyHash)",
);
const autopilotEvent = parseAbiItem(
  "event AutopilotPaymentExecuted(bytes32 indexed intentHash, bytes32 indexed invoiceHash, address indexed payee, uint256 amount, address agent, bytes32 policyHash)",
);

export interface BlockRange {
  fromBlock: bigint;
  toBlock: bigint;
}

export function chunkRanges(fromBlock: bigint, toBlock: bigint, size = 1000n): BlockRange[] {
  if (toBlock < fromBlock) return [];
  const ranges: BlockRange[] = [];
  let cursor = fromBlock;
  while (cursor <= toBlock) {
    const end = cursor + size - 1n > toBlock ? toBlock : cursor + size - 1n;
    ranges.push({ fromBlock: cursor, toBlock: end });
    cursor = end + 1n;
  }
  return ranges;
}

export async function indexPayments(input: {
  workspaceId: string;
  fromBlock?: bigint;
  toBlock?: bigint;
}): Promise<{ indexed: number; ranges: number; latestBlock: string }> {
  if (!env.VAULT_ADDRESS) throw new Error("VAULT_ADDRESS is not configured.");
  const vault = env.VAULT_ADDRESS as `0x${string}`;
  const latest = await publicClient.getBlockNumber();
  const from = input.fromBlock ?? BigInt(env.VAULT_DEPLOY_BLOCK);
  const to = input.toBlock ?? latest;
  const ranges = chunkRanges(from, to);

  let indexed = 0;
  for (const range of ranges) {
    const logs = await getLogsWithRetry(vault, range);
    for (const log of logs) {
      const args = log.args;
      if (!args.intentHash) continue;

      const intent = await prisma.paymentIntent.findUnique({
        where: { intentHash: args.intentHash },
      });

      await prisma.paymentEvent.upsert({
        where: {
          txHash_logIndex: {
            txHash: log.transactionHash,
            logIndex: Number(log.logIndex),
          },
        },
        update: {},
        create: {
          intentId: intent?.id ?? null,
          paymentId: null,
          txHash: log.transactionHash,
          logIndex: Number(log.logIndex),
          eventName: log.eventName ?? "PaymentExecuted",
          payload: {
            intentHash: args.intentHash,
            invoiceHash: args.invoiceHash,
            payee: args.payee,
            amount: args.amount?.toString(),
            policyHash: args.policyHash,
          },
          blockNumber: Number(log.blockNumber),
        },
      });

      if (intent) {
        const payment = await prisma.payment.findUnique({ where: { intentId: intent.id } });
        if (payment) {
          await prisma.payment.update({
            where: { id: payment.id },
            data: {
              status: "CONFIRMED",
              blockNumber: Number(log.blockNumber),
              confirmedAt: new Date(),
            },
          });
        }
      }
      indexed++;
    }
  }

  return { indexed, ranges: ranges.length, latestBlock: latest.toString() };
}

async function getLogsWithRetry(
  address: `0x${string}`,
  range: BlockRange,
  attempts = 3,
) {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await publicClient.getLogs({
        address,
        events: [paymentEvent, autopilotEvent],
        fromBlock: range.fromBlock,
        toBlock: range.toBlock,
      });
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 250 * 2 ** attempt));
    }
  }
  throw lastError;
}
