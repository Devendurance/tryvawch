import { prisma } from "@vawch/db";

export async function enqueueJob(input: {
  workspaceId?: string;
  type: string;
  payload: object;
  runAt?: Date;
}) {
  return prisma.job.create({
    data: {
      workspaceId: input.workspaceId,
      type: input.type,
      payload: input.payload,
      runAt: input.runAt ?? new Date(),
    },
  });
}

export async function claimJob() {
  const job = await prisma.job.findFirst({
    where: { status: "QUEUED", runAt: { lte: new Date() } },
    orderBy: { runAt: "asc" },
  });
  if (!job) return null;

  const claimed = await prisma.job.updateMany({
    where: { id: job.id, status: "QUEUED" },
    data: { status: "RUNNING", attempts: { increment: 1 } },
  });
  if (claimed.count === 0) return null;
  return prisma.job.findUnique({ where: { id: job.id } });
}

export async function completeJob(id: string) {
  await prisma.job.update({
    where: { id },
    data: { status: "SUCCEEDED" },
  });
}

export async function failJob(id: string, error: string) {
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) return;
  if (job.attempts >= 3) {
    await prisma.job.update({
      where: { id },
      data: { status: "DEAD", lastError: error },
    });
    return;
  }
  await prisma.job.update({
    where: { id },
    data: {
      status: "QUEUED",
      lastError: error,
      runAt: new Date(Date.now() + 2 ** job.attempts * 1000),
    },
  });
}
