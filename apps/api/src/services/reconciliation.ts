import { prisma } from "@vawch/db";
import type { ReconciliationStatus } from "@vawch/shared";

export function classifyPayment(input: {
  amount: string;
  invoiceTotal: string;
  payee: string;
  vendorPayee: string;
  duplicate: boolean;
}): { status: ReconciliationStatus; reason: string } {
  if (input.duplicate) {
    return { status: "DUPLICATE_PAYMENT", reason: "More than one payment exists for this intent." };
  }
  if (input.payee.toLowerCase() !== input.vendorPayee.toLowerCase()) {
    return { status: "VENDOR_MISMATCH", reason: "Payment went to an address that is not the vendor's current payout address." };
  }
  if (BigInt(input.amount) !== BigInt(input.invoiceTotal)) {
    return {
      status: "AMOUNT_MISMATCH",
      reason: "The settled amount does not match the invoice total.",
    };
  }
  return { status: "MATCHED", reason: "Payment matches the invoice, vendor, and amount." };
}

export async function reconcilePayment(paymentId: string) {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { intent: { include: { invoice: { include: { vendor: true } } } } },
  });
  if (!payment) throw new Error("Payment not found");

  const duplicateCount = await prisma.payment.count({
    where: { intentId: payment.intentId },
  });
  const vendor = payment.intent.invoice.vendor;
  const result = classifyPayment({
    amount: payment.amount,
    invoiceTotal: payment.intent.invoice.total,
    payee: payment.toAddress,
    vendorPayee: vendor?.payoutAddress ?? "",
    duplicate: duplicateCount > 1,
  });

  const reconciliation = await prisma.reconciliation.create({
    data: {
      workspaceId: payment.intent.workspaceId,
      paymentId: payment.id,
      invoiceId: payment.intent.invoiceId,
      intentId: payment.intentId,
      status: result.status,
      reason: result.reason,
    },
  });

  if (result.status === "MATCHED") {
    await prisma.$transaction([
      prisma.invoice.update({
        where: { id: payment.intent.invoiceId },
        data: { status: "RECONCILED" },
      }),
      prisma.paymentIntent.update({
        where: { id: payment.intentId },
        data: { status: "RECONCILED" },
      }),
      prisma.ledgerEntry.create({
        data: {
          workspaceId: payment.intent.workspaceId,
          invoiceId: payment.intent.invoiceId,
          paymentId: payment.id,
          intentId: payment.intentId,
          account: "Accounts Payable",
          debit: payment.amount,
          credit: "0",
          memo: `Invoice ${payment.intent.invoice.invoiceNumber}`,
        },
      }),
      prisma.ledgerEntry.create({
        data: {
          workspaceId: payment.intent.workspaceId,
          invoiceId: payment.intent.invoiceId,
          paymentId: payment.id,
          intentId: payment.intentId,
          account: "Cash - tUSD8",
          debit: "0",
          credit: payment.amount,
          memo: `Payment ${payment.txHash}`,
        },
      }),
    ]);
  }

  return reconciliation;
}

export async function reconcileWorkspace(workspaceId: string) {
  const payments = await prisma.payment.findMany({
    where: {
      status: "CONFIRMED",
      intent: { workspaceId },
      reconciliations: { none: {} },
    },
    select: { id: true },
  });

  const results = [];
  for (const payment of payments) {
    results.push(await reconcilePayment(payment.id));
  }
  return { reconciled: results.length, results };
}
