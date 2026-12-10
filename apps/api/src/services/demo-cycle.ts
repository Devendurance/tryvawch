import { prisma } from "@vawch/db";
import { ErrorCodes, VawchError, parseUsd8 } from "@vawch/shared";
import { createRun, runTask } from "../agents/orchestrator.js";
import { ingestInvoice } from "./invoice-ingest.js";
import { createPaymentIntent } from "./intents.js";
import { evaluatePolicy } from "./policy.js";

const VENDOR_NAME = "Northwind Hosting";
const CYCLE_AMOUNTS = [
  "1.25",
  "1.50",
  "1.75",
  "1.10",
  "1.20",
  "1.30",
  "1.40",
  "1.60",
  "1.70",
  "1.80",
];

function stamp(): string {
  return Date.now().toString(36).toUpperCase();
}

async function chooseAmount(workspaceId: string, vendorId: string): Promise<string> {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - 3);
  const end = new Date();
  end.setUTCHours(23, 59, 59, 999);
  end.setUTCDate(end.getUTCDate() + 3);

  for (const candidate of CYCLE_AMOUNTS) {
    const amount = parseUsd8(candidate).toString();
    const used = await prisma.invoice.findFirst({
      where: {
        workspaceId,
        vendorId,
        total: amount,
        issueDate: { gte: start, lte: end },
      },
      select: { id: true },
    });
    if (!used) return amount;
  }

  for (let index = 0; index < 20; index += 1) {
    const candidate = (100 + Math.floor(Math.random() * 100)) / 100;
    const amount = parseUsd8(candidate.toFixed(2)).toString();
    const used = await prisma.invoice.findFirst({
      where: {
        workspaceId,
        vendorId,
        total: amount,
        issueDate: { gte: start, lte: end },
      },
      select: { id: true },
    });
    if (!used) return amount;
  }

  throw new VawchError(
    ErrorCodes.CONFLICT,
    "The demo has too many invoices in the duplicate window. Clear the cycle invoices and try again.",
    409,
  );
}

export async function createDemoCycle(workspaceId: string) {
  const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } });
  if (!workspace || workspace.slug !== "demo") {
    throw new VawchError(ErrorCodes.UNAUTHORIZED, "Only the demo workspace can cycle.", 403);
  }

  const vendor = await prisma.vendor.findFirst({
    where: { workspaceId, name: VENDOR_NAME },
  });
  if (!vendor) {
    throw new VawchError(ErrorCodes.NOT_FOUND, "The demo vendor is missing.", 404);
  }

  const amount = await chooseAmount(workspaceId, vendor.id);
  const amountText = (Number(amount) / 1_000_000).toFixed(2);
  const id = stamp();
  const invoiceNumber = `INV-DEMO-CYCLE-${id}`;
  const poNumber = `PO-CYCLE-${id}`;
  const issueDate = new Date().toISOString().slice(0, 10);
  const due = new Date();
  due.setUTCDate(due.getUTCDate() + 21);
  const dueDate = due.toISOString().slice(0, 10);

  await prisma.purchaseOrder.create({
    data: {
      workspaceId,
      vendorId: vendor.id,
      poNumber,
      amount,
      currency: "tUSD8",
      status: "OPEN",
    },
  });

  const text = `${vendor.name}
${vendor.legalName ?? vendor.name}
Tax ID ${vendor.taxId ?? ""}

INVOICE ${invoiceNumber}
Issued: ${issueDate}
Due: ${dueDate}
Currency: tUSD8
Payout: ${vendor.payoutAddress}

Description: Managed hosting
Quantity: 1
Unit price: ${amountText}
Amount: ${amountText}

Subtotal: ${amountText}
Tax: 0.00
Total: ${amountText}
PO Reference: ${poNumber}
`;

  const ingest = await ingestInvoice({
    workspaceId,
    filename: `${invoiceNumber}.txt`,
    mimeType: "text/plain",
    data: Buffer.from(text, "utf8"),
    text,
  });
  const invoice = ingest.invoice;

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
  if (policy.decision === "block") {
    throw new VawchError(
      ErrorCodes.POLICY_BLOCKED,
      policy.reasons.join(" ") || "The demo cycle was blocked by policy.",
      422,
    );
  }

  const { intent } = await createPaymentIntent({
    workspaceId,
    invoice,
    policy,
  });
  const run = await createRun({
    workspaceId,
    task: "full_loop",
    input: { invoiceId: invoice.id },
  });
  void runTask(run.id);

  return {
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    intentId: intent.id,
    runId: run.id,
    amount: invoice.total,
    poNumber,
  };
}
