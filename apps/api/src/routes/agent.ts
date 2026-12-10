import type { FastifyInstance } from "fastify";
import { prisma } from "@vawch/db";
import { ErrorCodes, VawchError, parseUsd8, type AgentEvent } from "@vawch/shared";
import { authenticate } from "../auth.js";
import { env } from "../env.js";
import { hasLlm, llmText } from "../services/llm.js";
import { createRun, runTask } from "../agents/orchestrator.js";
import { subscribe } from "../agents/events.js";
import { listInvoices } from "../agents/tools.js";
import { routeChat } from "../services/chat-router.js";

const TASKS = new Set([
  "ingest_invoice",
  "explain_invoice",
  "reconcile",
  "prepare_close",
  "full_loop",
  "goods_receipt",
  "review_inbox",
]);

function stepToEvent(step: {
  runId: string;
  agent: string;
  status: string;
  input: unknown;
  output: unknown;
  hash: string | null;
  createdAt: Date;
}): AgentEvent {
  return {
    runId: step.runId,
    agent: step.agent,
    type: step.status as AgentEvent["type"],
    payload: (step.output ?? step.input ?? {}) as Record<string, unknown>,
    hash: step.hash ?? undefined,
    timestamp: step.createdAt.toISOString(),
  };
}

export async function agentRoutes(app: FastifyInstance): Promise<void> {
  app.post("/agent-runs", async (request, reply) => {
    const workspace = await authenticate(request);
    const body = request.body as
      { task?: string; invoiceId?: string; periodId?: string } | undefined;
    if (!body?.task || !TASKS.has(body.task)) {
      throw new VawchError(ErrorCodes.INVALID_INPUT, "A valid task is required", 400);
    }

    const run = await createRun({
      workspaceId: workspace.id,
      task: body.task,
      input: {
        invoiceId: body.invoiceId,
        periodId: body.periodId,
      },
    });

    void runTask(run.id);
    return reply.status(202).send({ runId: run.id, status: run.status });
  });

  app.get("/agent-runs", async (request) => {
    const workspace = await authenticate(request);
    const runs = await prisma.agentRun.findMany({
      where: { workspaceId: workspace.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return { runs };
  });

  app.get("/agent-runs/:id", async (request) => {
    const workspace = await authenticate(request);
    const { id } = request.params as { id: string };
    const run = await prisma.agentRun.findFirst({
      where: { id, workspaceId: workspace.id },
      include: { steps: { orderBy: { stepIndex: "asc" } } },
    });
    if (!run) throw new VawchError(ErrorCodes.NOT_FOUND, "Agent run not found", 404);
    return { run };
  });

  app.get("/agent-runs/:id/events", async (request, reply) => {
    const workspace = await authenticate(request);
    const { id } = request.params as { id: string };
    const run = await prisma.agentRun.findFirst({
      where: { id, workspaceId: workspace.id },
      include: { steps: { orderBy: { stepIndex: "asc" } } },
    });
    if (!run) throw new VawchError(ErrorCodes.NOT_FOUND, "Agent run not found", 404);

    reply.hijack();
    reply.raw.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "Access-Control-Allow-Origin": "*",
    });

    for (const step of run.steps) {
      reply.raw.write(`data: ${JSON.stringify(stepToEvent(step))}\n\n`);
    }

    const unsubscribe = subscribe(id, (event) => {
      reply.raw.write(`data: ${JSON.stringify(event)}\n\n`);
    });
    const heartbeat = setInterval(() => reply.raw.write(": ping\n\n"), 15000);

    request.raw.on("close", () => {
      clearInterval(heartbeat);
      unsubscribe();
    });
  });

  app.post("/agent-runs/:id/cancel", async (request) => {
    const workspace = await authenticate(request);
    const { id } = request.params as { id: string };
    const run = await prisma.agentRun.findFirst({
      where: { id, workspaceId: workspace.id },
    });
    if (!run) throw new VawchError(ErrorCodes.NOT_FOUND, "Agent run not found", 404);
    await prisma.agentRun.update({
      where: { id: run.id },
      data: { status: "CANCELLED", finishedAt: new Date() },
    });
    return { ok: true };
  });

  app.post("/chat", async (request) => {
    const workspace = await authenticate(request);
    const body = request.body as { message?: string } | undefined;
    const message = body?.message?.trim();
    if (!message) throw new VawchError(ErrorCodes.INVALID_INPUT, "message is required", 400);

    const lower = message.toLowerCase();
    const invoiceId = message.match(/[a-z0-9]{20,}/i)?.[0];
    const periodId = message.match(/\b(20\d{2}-\d{2})\b/)?.[1];

    const receiptMatch =
      message.match(
        /(?:goods\s+)?receipt\s+(?:for\s+)?(PO[-\s]?\d+)(?:\s+(?:amount\s+)?([\d,]+(?:\.\d{1,6})?))?/i,
      ) ??
      message.match(
        /(?:received|delivered)\s+([\d,]+(?:\.\d{1,6})?)\s+(?:against|for)\s+(PO[-\s]?\d+)/i,
      );
    if (receiptMatch) {
      const first = receiptMatch[1] ?? "";
      const second = receiptMatch[2] ?? "";
      const amountRaw = /^[\d,]+/.test(first) ? first : second;
      const poRaw = /^[\d,]+/.test(first) ? second : first;
      const poNumber = poRaw.toUpperCase().replace(/\s+/g, "-").replace(/^PO-?/, "PO-");
      const po = await prisma.purchaseOrder.findUnique({
        where: {
          workspaceId_poNumber: { workspaceId: workspace.id, poNumber },
        },
      });
      if (!po) {
        return { reply: `I could not find ${poNumber} in this workspace.` };
      }
      const amount = amountRaw ? parseUsd8(amountRaw.replace(/,/g, "")).toString() : undefined;
      const run = await createRun({
        workspaceId: workspace.id,
        task: "goods_receipt",
        input: { poNumber, amount },
      });
      void runTask(run.id);
      return {
        reply: `Recording a goods receipt for ${poNumber}. The Auditor is logging it now.`,
        runId: run.id,
        tool: "record_goods_receipt",
      };
    }

    const routed = await routeChat({ workspaceId: workspace.id, message });
    if (routed) {
      if (routed.action === "list_invoices") {
        const invoices = await listInvoices(workspace.id);
        return {
          reply: routed.reply ?? `You have ${invoices.length} recent invoices.`,
          tool: "list_invoices",
          invoices: invoices.map((invoice) => ({
            id: invoice.id,
            number: invoice.invoiceNumber,
            vendor: invoice.vendor?.name ?? null,
            total: invoice.total,
            status: invoice.status,
          })),
        };
      }
      if (routed.action === "answer") {
        return { reply: routed.reply, tool: "answer" };
      }
      if (routed.action === "review_inbox") {
        const run = await createRun({
          workspaceId: workspace.id,
          task: "review_inbox",
          input: {},
        });
        void runTask(run.id);
        return {
          reply:
            "Reviewing the inbox now. I will stage the clean invoices and hold the exceptions.",
          runId: run.id,
          tool: "review_inbox",
        };
      }
      if (routed.action === "explain_invoice") {
        const run = await createRun({
          workspaceId: workspace.id,
          task: "explain_invoice",
          input: { invoiceId: routed.invoiceId },
        });
        void runTask(run.id);
        return {
          reply: routed.reply ?? "Pulling the policy, vendor history and duplicate record.",
          runId: run.id,
          tool: "explain_invoice",
        };
      }
      if (routed.action === "stage_payment") {
        const run = await createRun({
          workspaceId: workspace.id,
          task: "ingest_invoice",
          input: { invoiceId: routed.invoiceId },
        });
        void runTask(run.id);
        return {
          reply: routed.reply ?? "Preparing a payment intent. I will pause if it needs approval.",
          runId: run.id,
          tool: "stage_payment",
        };
      }
      if (routed.action === "reconcile") {
        const run = await createRun({
          workspaceId: workspace.id,
          task: "reconcile",
          input: {},
        });
        void runTask(run.id);
        return {
          reply: routed.reply ?? "Reconciling confirmed payments now.",
          runId: run.id,
          tool: "reconcile",
        };
      }
      if (routed.action === "prepare_close") {
        const run = await createRun({
          workspaceId: workspace.id,
          task: "prepare_close",
          input: { periodId: routed.periodId },
        });
        void runTask(run.id);
        return {
          reply: routed.reply ?? `Closing ${routed.periodId}. Building the Merkle tree now.`,
          runId: run.id,
          tool: "prepare_close",
        };
      }
      if (routed.action === "record_goods_receipt") {
        const po = await prisma.purchaseOrder.findUnique({
          where: {
            workspaceId_poNumber: {
              workspaceId: workspace.id,
              poNumber: routed.poNumber,
            },
          },
        });
        if (!po) {
          return {
            reply: `I could not find ${routed.poNumber} in this workspace.`,
            tool: "record_goods_receipt",
          };
        }
        const amount = routed.amount
          ? parseUsd8(routed.amount.replace(/,/g, "")).toString()
          : undefined;
        const run = await createRun({
          workspaceId: workspace.id,
          task: "goods_receipt",
          input: { poNumber: routed.poNumber, amount },
        });
        void runTask(run.id);
        return {
          reply: routed.reply ?? `Recording a goods receipt for ${routed.poNumber}.`,
          runId: run.id,
          tool: "record_goods_receipt",
        };
      }
    }

    if (lower.includes("review") && (lower.includes("inbox") || lower.includes("batch"))) {
      const run = await createRun({
        workspaceId: workspace.id,
        task: "review_inbox",
        input: {},
      });
      void runTask(run.id);
      return {
        reply: "Reviewing the inbox now. I will stage the clean invoices and hold the exceptions.",
        runId: run.id,
        tool: "review_inbox",
      };
    }

    if (lower.includes("close") && periodId) {
      const run = await createRun({
        workspaceId: workspace.id,
        task: "prepare_close",
        input: { periodId },
      });
      void runTask(run.id);
      return {
        reply: `Closing ${periodId}. I’m building the Merkle tree and anchoring it on Aevum now.`,
        runId: run.id,
        tool: "prepare_close",
      };
    }

    if (lower.includes("reconcile")) {
      const run = await createRun({
        workspaceId: workspace.id,
        task: "reconcile",
        input: {},
      });
      void runTask(run.id);
      return { reply: "Reconciling confirmed payments now.", runId: run.id, tool: "reconcile" };
    }

    if (lower.includes("explain") && invoiceId) {
      const run = await createRun({
        workspaceId: workspace.id,
        task: "explain_invoice",
        input: { invoiceId },
      });
      void runTask(run.id);
      return {
        reply: "Pulling the policy and vendor checks for that invoice.",
        runId: run.id,
        tool: "explain_invoice",
      };
    }

    if ((lower.includes("pay") || lower.includes("stage")) && invoiceId) {
      const run = await createRun({
        workspaceId: workspace.id,
        task: "ingest_invoice",
        input: { invoiceId },
      });
      void runTask(run.id);
      return {
        reply: "Preparing a payment intent. I’ll pause if it needs approval.",
        runId: run.id,
        tool: "stage_payment",
      };
    }

    if (lower.includes("list") || lower.includes("invoice")) {
      const invoices = await listInvoices(workspace.id);
      return {
        reply: `You have ${invoices.length} recent invoices.`,
        tool: "list_invoices",
        invoices: invoices.map((invoice) => ({
          id: invoice.id,
          number: invoice.invoiceNumber,
          vendor: invoice.vendor?.name ?? null,
          total: invoice.total,
          status: invoice.status,
        })),
      };
    }

    if (hasLlm()) {
      try {
        const invoices = await listInvoices(workspace.id);
        const context = invoices
          .slice(0, 10)
          .map(
            (invoice) =>
              `${invoice.invoiceNumber} | ${invoice.vendor?.name ?? "unknown vendor"} | ${invoice.total} | ${invoice.status} | ${invoice.id}`,
          )
          .join("\n");
        const text = await llmText({
          system:
            "You are Vawch, an accounts-payable assistant. Be concise and concrete. Never claim a payment was sent unless the context says it was.",
          user: `Recent invoices:\n${context}\n\nUser: ${message}`,
        });
        return { reply: text, tool: "answer" };
      } catch {
        // Fall through to the deterministic help text.
      }
    }

    return {
      reply:
        "I can list invoices, explain why one is blocked, stage a payment, review the inbox, reconcile, or close a period. Try “review the inbox” or “explain INV-EMAIL-002”.",
      tool: "answer",
    };
  });
}
