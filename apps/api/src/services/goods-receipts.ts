import { createHash } from "node:crypto";
import { prisma } from "@vawch/db";
import { ErrorCodes, VawchError } from "@vawch/shared";

export async function recordGoodsReceipt(input: {
  workspaceId: string;
  poNumber: string;
  amount?: string;
}) {
  const po = await prisma.purchaseOrder.findUnique({
    where: {
      workspaceId_poNumber: {
        workspaceId: input.workspaceId,
        poNumber: input.poNumber,
      },
    },
  });
  if (!po) {
    throw new VawchError(ErrorCodes.NOT_FOUND, `Purchase order ${input.poNumber} not found`, 404);
  }

  const amount = input.amount ?? po.amount;
  if (BigInt(amount) <= 0n) {
    throw new VawchError(ErrorCodes.INVALID_INPUT, "The receipt amount must be positive", 400);
  }
  if (BigInt(amount) > BigInt(po.amount)) {
    throw new VawchError(
      ErrorCodes.INVALID_INPUT,
      "The receipt amount is above the purchase order",
      400,
    );
  }

  const receivedAt = new Date();
  const evidenceHash = `0x${createHash("sha256")
    .update(`${po.poNumber}|${amount}|${receivedAt.toISOString()}`)
    .digest("hex")}`;
  const receipt = await prisma.goodsReceipt.create({
    data: {
      workspaceId: input.workspaceId,
      purchaseOrderId: po.id,
      receivedAt,
      amount,
      evidenceHash,
    },
  });

  return { receipt, po };
}
