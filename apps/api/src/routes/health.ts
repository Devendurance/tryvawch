import type { FastifyInstance } from "fastify";
import { prisma } from "@vawch/db";
import { authenticate } from "../auth.js";
import { env } from "../env.js";

export async function healthRoutes(app: FastifyInstance): Promise<void> {
  app.get("/health", async () => ({
    ok: true,
    service: "vawch-api",
    chainId: env.CHAIN_ID,
    time: new Date().toISOString(),
  }));

  app.get("/me", async (request) => {
    const workspace = await authenticate(request);
    return {
      workspace: {
        id: workspace.id,
        name: workspace.name,
        slug: workspace.slug,
        autopilotEnabled: workspace.autopilotEnabled,
        walletAddress: workspace.walletAddress,
      },
    };
  });

  app.get("/policy", async (request) => {
    const workspace = await authenticate(request);
    const policy = await prisma.approvalPolicy.findFirst({
      where: { workspaceId: workspace.id, active: true },
      orderBy: { createdAt: "desc" },
    });
    return { policy };
  });
}
