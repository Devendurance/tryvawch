import { prisma } from "@vawch/db";
import { hashLeaf } from "../services/merkle.js";
import { publish } from "./events.js";

const stepCounters = new Map<string, number>();

export function resetStepCounter(runId: string): void {
  stepCounters.set(runId, 0);
}

export async function emit(input: {
  runId: string;
  agent: string;
  type: string;
  payload: Record<string, unknown>;
  toolName?: string;
}) {
  let stepIndex = stepCounters.get(input.runId);
  if (stepIndex === undefined) {
    const last = await prisma.agentStep.findFirst({
      where: { runId: input.runId },
      orderBy: { stepIndex: "desc" },
    });
    stepIndex = (last?.stepIndex ?? -1) + 1;
  }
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
