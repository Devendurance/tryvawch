import { prisma } from "@vawch/db";
import { emit } from "./steps.js";
import { reconcile } from "./tools.js";

/**
 * Continue a full-loop run after the payment has been confirmed.
 * The Reconciler and Closer steps are only real once money has moved.
 */
export async function resumeFullLoop(input: {
  workspaceId: string;
  invoiceId: string;
  intentId: string;
}): Promise<void> {
  const run = await prisma.agentRun.findFirst({
    where: {
      workspaceId: input.workspaceId,
      task: "full_loop",
      status: { in: ["WAITING_FOR_APPROVAL", "COMPLETED"] },
    },
    orderBy: { createdAt: "desc" },
  });
  if (!run) return;

  const output = run.output as { intentId?: string } | null;
  if (output?.intentId !== input.intentId) return;

  const already = await prisma.agentStep.findFirst({
    where: { runId: run.id, agent: "reconciler", status: "step.completed" },
  });
  if (already) return;

  const periodId = new Date().toISOString().slice(0, 7);

  await emit({
    runId: run.id,
    agent: "reconciler",
    type: "agent.spawned",
    payload: { task: "match payment" },
  });
  const reconciliation = await reconcile(run.workspaceId);
  await emit({
    runId: run.id,
    agent: "reconciler",
    type: "step.completed",
    toolName: "reconcile_workspace",
    payload: reconciliation,
  });

  await emit({
    runId: run.id,
    agent: "closer",
    type: "agent.spawned",
    payload: { task: "assemble close" },
  });
  const close = await prisma.closePeriod.findFirst({
    where: { workspaceId: run.workspaceId, periodId },
  });
  const closePayload = close
    ? {
        periodId,
        status: close.status,
        root: close.root,
        leafCount: close.leafCount,
        anchorTx: close.anchorTx,
      }
    : {
        periodId,
        status: "not_prepared",
        reason: "No anchored close for this period.",
      };
  await emit({
    runId: run.id,
    agent: "closer",
    type: "step.completed",
    toolName: "inspect_close",
    payload: closePayload,
  });

  const merged = {
    ...(run.output as object),
    ...reconciliation,
    ...closePayload,
  };
  await prisma.agentRun.update({
    where: { id: run.id },
    data: {
      status: "COMPLETED",
      output: merged,
      finishedAt: new Date(),
    },
  });
  await emit({
    runId: run.id,
    agent: "orchestrator",
    type: "run.completed",
    payload: merged,
  });
}
