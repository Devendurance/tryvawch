import type { FastifyInstance } from "fastify";
import { prisma } from "@vawch/db";
import { ErrorCodes, VawchError } from "@vawch/shared";
import { authenticate } from "../auth.js";
import { buildAndAnchorClose, getProof, verifyRecord } from "../services/proof.js";

export async function closeRoutes(app: FastifyInstance): Promise<void> {
  app.get("/close/latest", async (request) => {
    const workspace = await authenticate(request);
    const close = await prisma.closePeriod.findFirst({
      where: { workspaceId: workspace.id },
      orderBy: { createdAt: "desc" },
    });
    if (!close) return { close: null, leaves: [] };
    const leaves = await prisma.closeLeaf.findMany({
      where: { closePeriodId: close.id },
      orderBy: { createdAt: "asc" },
    });
    return { close, leaves };
  });

  app.post("/close", async (request) => {
    const workspace = await authenticate(request);
    const body = request.body as { periodId?: string } | undefined;
    if (!body?.periodId) {
      throw new VawchError(ErrorCodes.INVALID_INPUT, "periodId is required (YYYY-MM)", 400);
    }
    return buildAndAnchorClose({ workspaceId: workspace.id, periodId: body.periodId });
  });

  app.get("/proof/:recordId", async (request) => {
    const workspace = await authenticate(request);
    const { recordId } = request.params as { recordId: string };
    const leaf = await getProof(recordId);
    if (leaf.closePeriod.workspaceId !== workspace.id) {
      throw new VawchError(ErrorCodes.NOT_FOUND, "Proof not found", 404);
    }
    return { leaf };
  });

  app.get("/verify/:recordId", async (request) => {
    const workspace = await authenticate(request);
    const { recordId } = request.params as { recordId: string };
    const leaf = await getProof(recordId);
    if (leaf.closePeriod.workspaceId !== workspace.id) {
      throw new VawchError(ErrorCodes.NOT_FOUND, "Proof not found", 404);
    }
    return verifyRecord(recordId);
  });
}
