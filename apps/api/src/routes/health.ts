import type { FastifyInstance } from "fastify";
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
      },
    };
  });
}
