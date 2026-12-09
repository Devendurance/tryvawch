import type { FastifyInstance } from "fastify";
import { prisma } from "@vawch/db";
import { ErrorCodes, VawchError } from "@vawch/shared";
import { authenticate } from "../auth.js";
import { indexPayments } from "../services/indexer.js";
import { reconcileWorkspace } from "../services/reconciliation.js";

export async function reconciliationRoutes(app: FastifyInstance): Promise<void> {
  app.post("/index", async (request) => {
    const workspace = await authenticate(request);
    const body = request.body as { fromBlock?: string; toBlock?: string } | undefined;
    return indexPayments({
      workspaceId: workspace.id,
      fromBlock: body?.fromBlock ? BigInt(body.fromBlock) : undefined,
      toBlock: body?.toBlock ? BigInt(body.toBlock) : undefined,
    });
  });

  app.post("/reconcile", async (request) => {
    const workspace = await authenticate(request);
    return reconcileWorkspace(workspace.id);
  });

  app.get("/reconciliations", async (request) => {
    const workspace = await authenticate(request);
    const reconciliations = await prisma.reconciliation.findMany({
      where: { workspaceId: workspace.id },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { payment: true, invoice: true, intent: true },
    });
    return { reconciliations };
  });

  app.get("/reconciliations/:id", async (request) => {
    const workspace = await authenticate(request);
    const { id } = request.params as { id: string };
    const reconciliation = await prisma.reconciliation.findFirst({
      where: { id, workspaceId: workspace.id },
      include: { payment: true, invoice: true, intent: true },
    });
    if (!reconciliation) {
      throw new VawchError(ErrorCodes.NOT_FOUND, "Reconciliation not found", 404);
    }
    return { reconciliation };
  });
}
