import { prisma } from "@vawch/db";
import { emit, resetStepCounter } from "./steps.js";
import { closePeriod, createIntentForInvoice, explainInvoice, reconcile } from "./tools.js";
import { recordGoodsReceipt } from "../services/goods-receipts.js";
import { getVendorHistory } from "../services/vendor-memory.js";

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
  if (!run || run.status === "CANCELLED") return;

  resetStepCounter(runId);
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
      case "full_loop":
        output = await runFullLoop(
          runId,
          run.workspaceId,
          String(input.invoiceId ?? ""),
          input.periodId ? String(input.periodId) : undefined,
        );
        break;
      case "goods_receipt":
        output = await runGoodsReceipt(
          runId,
          run.workspaceId,
          String(input.poNumber ?? ""),
          input.amount ? String(input.amount) : undefined,
        );
        break;
      case "review_inbox":
        output = await runReviewInbox(runId, run.workspaceId);
        break;
      default:
        throw new Error(`Unknown task: ${run.task}`);
    }

    const waitingForReview = output.waitingForReview === true;
    const waitingForApproval = output.waitingForApproval === true;
    const status = waitingForReview
      ? "WAITING_FOR_REVIEW"
      : waitingForApproval
        ? "WAITING_FOR_APPROVAL"
        : "COMPLETED";
    if (
      (await prisma.agentRun.findUnique({ where: { id: runId }, select: { status: true } }))
        ?.status === "CANCELLED"
    ) {
      return;
    }
    await prisma.agentRun.update({
      where: { id: runId },
      data: {
        status,
        output: output as object,
        finishedAt: new Date(),
      },
    });
    await emit({
      runId,
      agent: "orchestrator",
      type: waitingForReview
        ? "run.waiting_for_review"
        : waitingForApproval
          ? "run.waiting_for_approval"
          : "run.completed",
      payload: output,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (
      (await prisma.agentRun.findUnique({ where: { id: runId }, select: { status: true } }))
        ?.status === "CANCELLED"
    ) {
      return;
    }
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

type BatchEntry = {
  invoiceId: string;
  invoiceNumber: string;
  vendor: string | null;
  amount: string;
  intentId?: string;
  status?: string;
  requiredApprovals?: number;
  reason?: string;
};

async function runReviewInbox(runId: string, workspaceId: string) {
  const candidates = await prisma.invoice.findMany({
    where: { workspaceId, status: { in: ["READY", "NEEDS_REVIEW"] } },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: {
      vendor: true,
      paymentIntents: { orderBy: { createdAt: "desc" } },
    },
  });

  const staged: BatchEntry[] = [];
  const held: BatchEntry[] = [];
  const alreadyStaged: BatchEntry[] = [];

  for (const invoice of candidates) {
    const active = invoice.paymentIntents.find((intent) =>
      ["PENDING_APPROVAL", "APPROVED", "SUBMITTED"].includes(intent.status),
    );
    if (active) {
      alreadyStaged.push({
        invoiceId: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        vendor: invoice.vendor?.name ?? null,
        amount: invoice.total,
        intentId: active.id,
        status: active.status,
        reason: "An intent already exists.",
      });
      continue;
    }

    const data = await explainInvoice(workspaceId, invoice.id);
    const poMismatch = data.policy.reasons.some((reason) =>
      reason.toLowerCase().includes("purchase order"),
    );
    const reason = data.duplicate.duplicate
      ? (data.duplicate.reason ?? "Duplicate invoice.")
      : data.policy.decision === "block"
        ? data.policy.reasons.join(" ") || "Policy blocked the invoice."
        : !data.payability.payable
          ? (data.payability.reason ?? "Vendor is not payable.")
          : (invoice.confidence ?? 0) < 0.8
            ? "Extraction confidence is below 80%."
            : poMismatch
              ? "Invoice does not match the referenced purchase order."
              : null;

    if (reason) {
      held.push({
        invoiceId: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        vendor: invoice.vendor?.name ?? null,
        amount: invoice.total,
        reason,
      });
      await emit({
        runId,
        agent: "chaser",
        type: "step.completed",
        toolName: "batch_hold",
        payload: { invoiceNumber: invoice.invoiceNumber, reason },
      });
      continue;
    }

    try {
      const result = await createIntentForInvoice(workspaceId, invoice.id);
      staged.push({
        invoiceId: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        vendor: invoice.vendor?.name ?? null,
        amount: invoice.total,
        intentId: result.intent.id,
        status: result.intent.status,
        requiredApprovals: result.intent.requiredApprovals,
      });
      await emit({
        runId,
        agent: "treasurer",
        type: "step.completed",
        toolName: "batch_stage",
        payload: {
          invoiceNumber: invoice.invoiceNumber,
          intentId: result.intent.id,
          status: result.intent.status,
          amount: invoice.total,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not stage the invoice.";
      held.push({
        invoiceId: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        vendor: invoice.vendor?.name ?? null,
        amount: invoice.total,
        reason: message,
      });
      await emit({
        runId,
        agent: "chaser",
        type: "step.completed",
        toolName: "batch_hold",
        payload: { invoiceNumber: invoice.invoiceNumber, reason: message },
      });
    }
  }

  const summary = `Reviewed ${candidates.length} invoices. ${staged.length} staged, ${held.length} held, ${alreadyStaged.length} already staged.`;
  const totalStaged = staged.reduce((sum, item) => sum + BigInt(item.amount), 0n).toString();
  const plan = {
    summary,
    reviewed: candidates.length,
    staged,
    held,
    alreadyStaged,
    totalStaged,
  };
  await emit({
    runId,
    agent: "orchestrator",
    type: "step.completed",
    toolName: "review_inbox",
    payload: plan,
  });
  return { decision: "batch", ...plan };
}

async function runGoodsReceipt(
  runId: string,
  workspaceId: string,
  poNumber: string,
  amount?: string,
) {
  await emit({
    runId,
    agent: "auditor",
    type: "agent.spawned",
    payload: { task: "record the goods receipt" },
  });
  const result = await recordGoodsReceipt({ workspaceId, poNumber, amount });
  await emit({
    runId,
    agent: "auditor",
    type: "step.completed",
    toolName: "record_goods_receipt",
    payload: {
      receiptId: result.receipt.id,
      poNumber: result.po.poNumber,
      amount: result.receipt.amount,
      receivedAt: result.receipt.receivedAt.toISOString(),
    },
  });
  return {
    receiptId: result.receipt.id,
    poNumber: result.po.poNumber,
    amount: result.receipt.amount,
    status: "recorded",
  };
}

async function runIngest(runId: string, workspaceId: string, invoiceId: string) {
  await emit({
    runId,
    agent: "clerk",
    type: "agent.spawned",
    payload: { task: "read the invoice" },
  });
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

  await emit({
    runId,
    agent: "scout",
    type: "agent.spawned",
    payload: { task: "verify vendor and duplicate" },
  });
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
  const history = invoice.vendorId ? await getVendorHistory(workspaceId, invoice.vendorId) : null;
  await emit({
    runId,
    agent: "scout",
    type: "step.completed",
    toolName: "check_vendor",
    payload: { payability, duplicate, history },
  });

  await emit({
    runId,
    agent: "auditor",
    type: "agent.spawned",
    payload: { task: "match and apply policy" },
  });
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
  const goodsReceipt = invoice.poReference
    ? await prisma.goodsReceipt.findFirst({
        where: {
          workspaceId,
          purchaseOrder: { poNumber: invoice.poReference },
        },
        orderBy: { receivedAt: "desc" },
      })
    : null;
  await emit({
    runId,
    agent: "auditor",
    type: "step.completed",
    toolName: "evaluate_policy",
    payload: {
      ...policy,
      goodsReceipt: goodsReceipt
        ? {
            amount: goodsReceipt.amount,
            receivedAt: goodsReceipt.receivedAt.toISOString(),
          }
        : null,
    },
  });

  if (policy.decision === "block" || duplicate.duplicate) {
    const reason = duplicate.duplicate
      ? (duplicate.reason ?? "A duplicate invoice was found.")
      : policy.reasons.join(" ");
    await emit({
      runId,
      agent: "chaser",
      type: "chaser.loop",
      toolName: "route_exception",
      payload: {
        loop: 1,
        reason,
        status: "waiting_for_person",
        existingInvoiceId: duplicate.existingInvoiceId ?? null,
      },
    });
    return {
      decision: policy.decision,
      reasons: policy.reasons,
      loop: 1,
      waitingForReview: true,
    };
  }

  await emit({
    runId,
    agent: "treasurer",
    type: "agent.spawned",
    payload: { task: "prepare payment" },
  });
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
  await emit({
    runId,
    agent: "auditor",
    type: "agent.spawned",
    payload: { task: "explain exception" },
  });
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
  if (explanation.policy.decision === "block" || explanation.duplicate.duplicate) {
    await emit({
      runId,
      agent: "chaser",
      type: "chaser.loop",
      toolName: "route_exception",
      payload: {
        loop: 1,
        reason: explanation.duplicate.reason ?? explanation.policy.reasons.join(" "),
        status: "waiting_for_person",
        existingInvoiceId: explanation.duplicate.existingInvoiceId ?? null,
      },
    });
    return {
      explanation: explanation.policy.reasons,
      loop: 1,
      waitingForReview: true,
    };
  }
  return { explanation: explanation.policy.reasons };
}

async function runReconcile(runId: string, workspaceId: string) {
  await emit({
    runId,
    agent: "reconciler",
    type: "agent.spawned",
    payload: { task: "match payments" },
  });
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

async function waitForPayment(intentId: string, timeoutMs: number) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const payment = await prisma.payment.findFirst({
      where: { intentId, status: "CONFIRMED" },
    });
    if (payment) return payment;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return null;
}

async function runInspectClose(runId: string, workspaceId: string, periodId: string) {
  await emit({
    runId,
    agent: "closer",
    type: "agent.spawned",
    payload: { task: "assemble close" },
  });
  const close = await prisma.closePeriod.findFirst({
    where: { workspaceId, periodId },
  });
  if (!close) {
    const payload = {
      periodId,
      status: "not_prepared",
      reason: "No anchored close for this period.",
    };
    await emit({
      runId,
      agent: "closer",
      type: "step.completed",
      toolName: "inspect_close",
      payload,
    });
    return { closer: "not_prepared", periodId };
  }
  const payload = {
    periodId,
    status: close.status,
    root: close.root,
    leafCount: close.leafCount,
    anchorTx: close.anchorTx,
  };
  await emit({
    runId,
    agent: "closer",
    type: "step.completed",
    toolName: "inspect_close",
    payload,
  });
  return {
    closer: "anchored",
    periodId,
    closeRoot: close.root,
    closeLeafCount: close.leafCount,
    closeAnchorTx: close.anchorTx,
  };
}

async function runFullLoop(
  runId: string,
  workspaceId: string,
  invoiceId: string,
  periodId?: string,
) {
  const ingest = await runIngest(runId, workspaceId, invoiceId);
  if (ingest.waitingForReview) return ingest;

  if (ingest.waitingForApproval) {
    await emit({
      runId,
      agent: "reconciler",
      type: "agent.waiting",
      payload: {
        task: "match payment",
        reason: "Waiting for the payment to execute.",
      },
    });
    await emit({
      runId,
      agent: "closer",
      type: "agent.waiting",
      payload: {
        task: "assemble close",
        reason: "Waiting for reconciliation.",
      },
    });
    return { ...ingest, reconciler: "waiting", closer: "waiting" };
  }

  const intentId = String(ingest.intentId ?? "");
  const payment = intentId ? await waitForPayment(intentId, 10_000) : null;
  if (!payment) {
    await emit({
      runId,
      agent: "reconciler",
      type: "agent.waiting",
      payload: {
        task: "match payment",
        reason: "Payment submitted, waiting for confirmation.",
      },
    });
    await emit({
      runId,
      agent: "closer",
      type: "agent.waiting",
      payload: {
        task: "assemble close",
        reason: "Waiting for reconciliation.",
      },
    });
    return { ...ingest, reconciler: "waiting", closer: "waiting" };
  }

  const reconciliation = await runReconcile(runId, workspaceId);
  const close = await runInspectClose(
    runId,
    workspaceId,
    periodId ?? new Date().toISOString().slice(0, 7),
  );
  return { ...ingest, ...reconciliation, ...close };
}
