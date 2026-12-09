import type { FastifyInstance } from "fastify";
import { prisma } from "@vawch/db";
import { authenticate } from "../auth.js";

export function toCsv(rows: Array<Record<string, unknown>>, columns: string[]): string {
  const escape = (value: unknown): string => {
    if (value === null || value === undefined) return "";
    const text = String(value);
    if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
    return text;
  };
  const header = columns.join(",");
  const body = rows.map((row) => columns.map((column) => escape(row[column])).join(","));
  return [header, ...body].join("\n");
}

export async function exportRoutes(app: FastifyInstance): Promise<void> {
  app.get("/exports/ledger.csv", async (request, reply) => {
    const workspace = await authenticate(request);
    const entries = await prisma.ledgerEntry.findMany({
      where: { workspaceId: workspace.id },
      orderBy: { createdAt: "asc" },
      include: {
        invoice: { include: { vendor: true } },
        payment: true,
      },
    });

    const rows = entries.map((entry) => ({
      date: entry.createdAt.toISOString(),
      account: entry.account,
      debit: entry.debit,
      credit: entry.credit,
      currency: entry.currency,
      memo: entry.memo,
      invoice_number: entry.invoice?.invoiceNumber ?? "",
      vendor: entry.invoice?.vendor?.name ?? "",
      invoice_total: entry.invoice?.total ?? "",
      payment_tx: entry.payment?.txHash ?? "",
      payment_status: entry.payment?.status ?? "",
    }));

    const csv = toCsv(rows, [
      "date",
      "account",
      "debit",
      "credit",
      "currency",
      "memo",
      "invoice_number",
      "vendor",
      "invoice_total",
      "payment_tx",
      "payment_status",
    ]);

    return reply
      .header("content-type", "text/csv; charset=utf-8")
      .header("content-disposition", 'attachment; filename="vawch-ledger.csv"')
      .send(csv);
  });

  app.get("/exports/audit.json", async (request) => {
    const workspace = await authenticate(request);
    const [invoices, receipts, intents, approvals, payments, ledger, reconciliations, runs, closes] =
      await Promise.all([
        prisma.invoice.findMany({
          where: { workspaceId: workspace.id },
          include: { vendor: true, lines: true },
          orderBy: { createdAt: "asc" },
        }),
        prisma.extractionReceipt.findMany({
          where: { invoice: { workspaceId: workspace.id } },
          orderBy: { createdAt: "asc" },
        }),
        prisma.paymentIntent.findMany({
          where: { workspaceId: workspace.id },
          orderBy: { createdAt: "asc" },
        }),
        prisma.approval.findMany({
          where: { intent: { workspaceId: workspace.id } },
          orderBy: { signedAt: "asc" },
        }),
        prisma.payment.findMany({
          where: { intent: { workspaceId: workspace.id } },
          orderBy: { createdAt: "asc" },
        }),
        prisma.ledgerEntry.findMany({
          where: { workspaceId: workspace.id },
          orderBy: { createdAt: "asc" },
        }),
        prisma.reconciliation.findMany({
          where: { workspaceId: workspace.id },
          orderBy: { createdAt: "asc" },
        }),
        prisma.agentRun.findMany({
          where: { workspaceId: workspace.id },
          include: { steps: { orderBy: { stepIndex: "asc" } } },
          orderBy: { createdAt: "asc" },
        }),
        prisma.closePeriod.findMany({
          where: { workspaceId: workspace.id },
          include: { leaves: true },
          orderBy: { createdAt: "asc" },
        }),
      ]);

    return {
      generatedAt: new Date().toISOString(),
      workspace: { id: workspace.id, name: workspace.name, slug: workspace.slug },
      counts: {
        invoices: invoices.length,
        receipts: receipts.length,
        intents: intents.length,
        approvals: approvals.length,
        payments: payments.length,
        ledgerEntries: ledger.length,
        reconciliations: reconciliations.length,
        agentRuns: runs.length,
        closePeriods: closes.length,
      },
      invoices,
      extractionReceipts: receipts,
      paymentIntents: intents,
      approvals,
      payments,
      ledgerEntries: ledger,
      reconciliations,
      agentRuns: runs,
      closePeriods: closes,
    };
  });
}
