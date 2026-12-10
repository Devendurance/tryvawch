import type { FastifyInstance } from "fastify";
import { authenticate } from "../auth.js";
import { createDemoCycle } from "../services/demo-cycle.js";

export async function demoRoutes(app: FastifyInstance): Promise<void> {
  app.post("/demo/cycle", async (request) => {
    const workspace = await authenticate(request);
    return createDemoCycle(workspace.id);
  });
}
