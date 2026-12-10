import { prisma } from "@vawch/db";
import { listInvoices } from "../agents/tools.js";
import { hasLlm, llmJson } from "./llm.js";

export type RoutedAction =
  | { action: "list_invoices"; reply?: string }
  | { action: "explain_invoice"; invoiceId: string; reply?: string }
  | { action: "stage_payment"; invoiceId: string; reply?: string }
  | { action: "review_inbox"; reply?: string }
  | { action: "record_goods_receipt"; poNumber: string; amount?: string; reply?: string }
  | { action: "reconcile"; reply?: string }
  | { action: "prepare_close"; periodId: string; reply?: string }
  | { action: "answer"; reply: string };

const ACTIONS = new Set([
  "list_invoices",
  "explain_invoice",
  "stage_payment",
  "review_inbox",
  "record_goods_receipt",
  "reconcile",
  "prepare_close",
  "answer",
]);

function displayAmount(value: string): string {
  return (Number(value) / 1_000_000).toFixed(2);
}

function stringField(record: Record<string, unknown>, key: string): string | undefined {
  const value = record[key];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

async function resolveInvoiceId(workspaceId: string, value: string): Promise<string | null> {
  const byId = await prisma.invoice.findFirst({
    where: { id: value, workspaceId },
    select: { id: true },
  });
  if (byId) return byId.id;
  const byNumber = await prisma.invoice.findFirst({
    where: { invoiceNumber: value, workspaceId },
    select: { id: true },
  });
  return byNumber?.id ?? null;
}

export async function routeChat(input: {
  workspaceId: string;
  message: string;
}): Promise<RoutedAction | null> {
  if (!hasLlm()) return null;

  const invoices = await listInvoices(input.workspaceId);
  const context = invoices
    .slice(0, 12)
    .map(
      (invoice) =>
        `- ${invoice.invoiceNumber} | ${invoice.vendor?.name ?? "unknown vendor"} | ${displayAmount(invoice.total)} tUSD8 | ${invoice.status} | id ${invoice.id}`,
    )
    .join("\n");

  let raw: unknown;
  try {
    raw = await llmJson({
      system: `You are Vawch's bounded AP assistant. Choose exactly one action from the allowed list.
You can read, explain, stage a payment for approval, review the inbox, record a goods receipt, reconcile, and prepare a close.
You cannot approve or execute a payment. Never invent an invoice id, invoice number, PO number, or period.
Return JSON only:
{"action":"list_invoices"|"explain_invoice"|"stage_payment"|"review_inbox"|"record_goods_receipt"|"reconcile"|"prepare_close"|"answer","invoiceId":"...","poNumber":"...","amount":"...","periodId":"...","reply":"..."}
Rules:
- Use the invoice id from the context when the user names an invoice. If the user gives an invoice number, return that number in invoiceId and the server will resolve it.
- For "review the inbox", "what needs attention", "batch review", or "stage the clean ones", choose review_inbox.
- For a question or a general explanation, choose answer and put a concise grounded reply in reply.
- The reply is one or two sentences. Do not claim a payment was sent.`,
      user: `Recent invoices:\n${context}\n\nUser: ${input.message}`,
    });
  } catch {
    return null;
  }

  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const action = stringField(record, "action");
  if (!action || !ACTIONS.has(action)) return null;
  const reply = stringField(record, "reply");

  if (action === "list_invoices") return { action, reply };
  if (action === "review_inbox") return { action, reply };
  if (action === "reconcile") return { action, reply };

  if (action === "answer") {
    return reply ? { action, reply } : null;
  }

  if (action === "explain_invoice" || action === "stage_payment") {
    const value = stringField(record, "invoiceId");
    if (!value) return null;
    const invoiceId = await resolveInvoiceId(input.workspaceId, value);
    if (!invoiceId) {
      return {
        action: "answer",
        reply: `I could not find ${value} in this workspace.`,
      };
    }
    return { action, invoiceId, reply };
  }

  if (action === "record_goods_receipt") {
    const poNumber = stringField(record, "poNumber");
    if (!poNumber) return null;
    return {
      action,
      poNumber: poNumber.toUpperCase().replace(/\s+/g, "-").replace(/^PO-?/, "PO-"),
      amount: stringField(record, "amount"),
      reply,
    };
  }

  if (action === "prepare_close") {
    const periodId = stringField(record, "periodId") ?? new Date().toISOString().slice(0, 7);
    return { action, periodId, reply };
  }

  return null;
}
