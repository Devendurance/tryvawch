import { prisma } from "@vawch/db";
import { hashLeaf } from "../services/merkle.js";
import { publish } from "./events.js";
import {
  closePeriod,
  createIntentForInvoice,
  explainInvoice,
  reconcile,
} from "./tools.js";

const stepCounters = new Map<string, number>();

async function emit(input: {
  runId: string;
  agent: string;
  type: string;
  payload: Record<string, unknown>;
  toolName?: string;
}) {
  const stepIndex = stepCounters.get(input.runId) ?? 0;
  stepCounters.set(input.runId, stepIndex + 1);
  const timestamp = new Date().toISOString();
  const hash = hashLeaf({
    runId: input.runId,
    agent: input.agent,
    type: input.type,
    payload: input.payload,
    timestamp,
  });

  await prisma.agentStep.create({
    data: {
      runId: input.runId,
      agent: input.agent,
      stepIndex,
      status: input.type,
      toolName: input.toolName,
      input: input.payload as object,
      hash,
    },
  });

  publish({
    runId: input.runId,
    agent: input.agent,
    type: input.type as never,
    payload: input.payload,
    hash,
    timestamp,
  });
}

export async function createRun(input: {
  workspaceId: string;
  task: string;
  input: Record<string, unknown>;
}) {
  return prisma.agentRun.create({
    data: {
      workspaceId: input.workspaceId,
      task: input.task,
      input: input.input as object,
      status: "QUEUED",
    },
  });
}

export async function runTask(runId: string): Promise<void> {
  const run = await prisma.agentRun.findUnique({ where: { id: runId } });
  if (!run) return;

  stepCounters.set(runId, 0);
  await prisma.agentRun.update({
    where: { id: runId },
    data: { status: "RUNNING", startedAt: new Date() },
  });
  await emit({ runId, agent: "orchestrator", type: "run.started", payload: { task: run.task } });

  try {
    let output: Record<string, unknown> = {};
    const input = run.input as Record<string, unknown>;

    switch (run.task) {
      case "ingest_invoice":
        output = await runIngest(runId, run.workspaceId, String(input.invoiceId ?? ""));
        break;
      case "explain_invoice":
        output = await runExplain(runId, run.workspaceId, String(input.invoiceId ?? ""));
        break;
      case "reconcile":
        output = await runReconcile(runId, run.workspaceId);
        break;
      case "prepare_close":
        output = await runClose(runId, run.workspaceId, String(input.periodId ?? ""));
        break;
      default:
        throw new Error(`Unknown task: ${run.task}`);
    }

    const waiting = output.waitingForApproval === true;
    await prisma.agentRun.update({
      where: { id: runId },
      data: {
        status: waiting ? "WAITING_FOR_APPROVAL" : "COMPLETED",
        output: output as object,
        finishedAt: new Date(),
      },
    });
    await emit({
      runId,
      agent: "orchestrator",
      type: waiting ? "run.waiting_for_approval" : "run.completed",
      payload: output,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await prisma.agentRun.update({
      where: { id: runId },
      data: { status: "FAILED", error: message, finishedAt: new Date() },
    });
    await emit({
      runId,
      agent: "orchestrator",
      type: "run.failed",
      payload: { error: message },
    });
  }
}

async function runIngest(runId: string, workspaceId: string, invoiceId: string) {
  await emit({ runId, agent: "clerk", type: "agent.spawned", payload: { task: "read the invoice" } });
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, workspaceId },
    include: { vendor: true, lines: true, extractionReceipts: { take: 1 } },
  });
  if (!invoice) throw new Error("Invoice not found.");
  await emit({
    runId,
    agent: "clerk",
    type: "step.completed",
    toolName: "get_invoice",
    payload: {
      invoiceNumber: invoice.invoiceNumber,
      vendor: invoice.vendor?.name ?? null,
      total: invoice.total,
      lines: invoice.lines.length,
      confidence: invoice.confidence,
    },
  });

  await emit({ runId, agent: "scout", type: "agent.spawned", payload: { task: "verify vendor and duplicate" } });
  const payability = invoice.vendorId
    ? await import("../services/vendors.js").then((module) =>
        module.getVendorPayability(workspaceId, invoice.vendorId as string),
      )
    : { payable: false, reason: "No vendor linked." };
  const duplicate = await import("../services/duplicates.js").then((module) =>
    module.checkDuplicate({
      workspaceId,
      invoiceId: invoice.id,
      documentHash: invoice.documentHash,
      invoiceNumber: invoice.invoiceNumber,
      vendorId: invoice.vendorId,
      total: invoice.total,
      issueDate: invoice.issueDate,
    }),
  );
  await emit({
    runId,
    agent: "scout",
    type: "step.completed",
    toolName: "check_vendor",
    payload: { payability, duplicate },
  });

  await emit({ runId, agent: "auditor", type: "agent.spawned", payload: { task: "match and apply policy" } });
  const policy = await import("../services/policy.js").then((module) =>
    module.evaluatePolicy({
      workspaceId,
      invoiceId: invoice.id,
      vendorId: invoice.vendorId,
      documentHash: invoice.documentHash,
      invoiceNumber: invoice.invoiceNumber,
      issueDate: invoice.issueDate,
      amount: invoice.total,
      confidence: invoice.confidence ?? 0,
      poReference: invoice.poReference,
    }),
  );
  await emit({
    runId,
    agent: "auditor",
    type: "step.completed",
    toolName: "evaluate_policy",
    payload: policy,
  });

  if (policy.decision === "block") {
    return { decision: policy.decision, reasons: policy.reasons };
  }

  await emit({ runId, agent: "treasurer", type: "agent.spawned", payload: { task: "prepare payment" } });
  const { intent } = await createIntentForInvoice(workspaceId, invoice.id);
  await emit({
    runId,
    agent: "treasurer",
    type: "step.completed",
    toolName: "create_payment_intent",
    payload: {
      intentId: intent.id,
      status: intent.status,
      executionMode: intent.executionMode,
      amount: intent.amount,
    },
  });

  if (intent.status === "PENDING_APPROVAL") {
    return { decision: policy.decision, intentId: intent.id, waitingForApproval: true };
  }

  return { decision: policy.decision, intentId: intent.id, executionMode: intent.executionMode };
}

async function runExplain(runId: string, workspaceId: string, invoiceId: string) {
  await emit({ runId, agent: "auditor", type: "agent.spawned", payload: { task: "explain exception" } });
  const explanation = await explainInvoice(workspaceId, invoiceId);
  await emit({
    runId,
    agent: "auditor",
    type: "step.completed",
    toolName: "explain_invoice",
    payload: {
      invoiceNumber: explanation.invoice.invoiceNumber,
      policy: explanation.policy,
      duplicate: explanation.duplicate,
      payability: explanation.payability,
    },
  });
  return { explanation: explanation.policy.reasons };
}

async function runReconcile(runId: string, workspaceId: string) {
  await emit({ runId, agent: "reconciler", type: "agent.spawned", payload: { task: "match payments" } });
  const result = await reconcile(workspaceId);
  await emit({
    runId,
    agent: "reconciler",
    type: "step.completed",
    toolName: "reconcile_workspace",
    payload: result,
  });
  return result;
}

async function runClose(runId: string, workspaceId: string, periodId: string) {
  await emit({ runId, agent: "closer", type: "agent.spawned", payload: { task: "anchor close" } });
  const result = await closePeriod(workspaceId, periodId);
  await emit({
    runId,
    agent: "closer",
    type: "step.completed",
    toolName: "anchor_close",
    payload: result,
  });
  return result;
}
