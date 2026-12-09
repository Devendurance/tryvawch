import { prisma } from "@vawch/db";
import { checkDuplicate } from "../services/duplicates.js";
import { evaluatePolicy } from "../services/policy.js";
import { createPaymentIntent } from "../services/intents.js";
import { getVendorPayability } from "../services/vendors.js";
import { reconcileWorkspace } from "../services/reconciliation.js";
import { buildAndAnchorClose } from "../services/proof.js";

export async function listInvoices(workspaceId: string) {
  return prisma.invoice.findMany({
    where: { workspaceId },
    orderBy: { createdAt: "desc" },
    take: 25,
    include: { vendor: true, paymentIntents: true },
  });
}

export async function getInvoice(workspaceId: string, invoiceId: string) {
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, workspaceId },
    include: {
      vendor: true,
      lines: true,
      extractionReceipts: { orderBy: { createdAt: "desc" }, take: 1 },
      paymentIntents: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!invoice) throw new Error("Invoice not found.");
  return invoice;
}

export async function explainInvoice(workspaceId: string, invoiceId: string) {
  const invoice = await getInvoice(workspaceId, invoiceId);
  const duplicate = await checkDuplicate({
    workspaceId,
    invoiceId: invoice.id,
    documentHash: invoice.documentHash,
    invoiceNumber: invoice.invoiceNumber,
    vendorId: invoice.vendorId,
    total: invoice.total,
    issueDate: invoice.issueDate,
  });
  const policy = await evaluatePolicy({
    workspaceId,
    invoiceId: invoice.id,
    vendorId: invoice.vendorId,
    documentHash: invoice.documentHash,
    invoiceNumber: invoice.invoiceNumber,
    issueDate: invoice.issueDate,
    amount: invoice.total,
    confidence: invoice.confidence ?? 0,
    poReference: invoice.poReference,
  });
  const payability = invoice.vendorId
    ? await getVendorPayability(workspaceId, invoice.vendorId)
    : { payable: false, reason: "No vendor linked." };
  return { invoice, duplicate, policy, payability };
}

export async function createIntentForInvoice(workspaceId: string, invoiceId: string) {
  const invoice = await getInvoice(workspaceId, invoiceId);
  const policy = await evaluatePolicy({
    workspaceId,
    invoiceId: invoice.id,
    vendorId: invoice.vendorId,
    documentHash: invoice.documentHash,
    invoiceNumber: invoice.invoiceNumber,
    issueDate: invoice.issueDate,
    amount: invoice.total,
    confidence: invoice.confidence ?? 0,
    poReference: invoice.poReference,
  });
  return createPaymentIntent({ workspaceId, invoice, policy });
}

export async function reconcile(workspaceId: string) {
  return reconcileWorkspace(workspaceId);
}

export async function closePeriod(workspaceId: string, periodId: string) {
  return buildAndAnchorClose({ workspaceId, periodId });
}
