import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import { registerErrorHandler } from "./errors.js";
import { healthRoutes } from "./routes/health.js";
import { invoiceRoutes } from "./routes/invoices.js";
import { vendorRoutes } from "./routes/vendors.js";
import { paymentRoutes } from "./routes/payments.js";
import { reconciliationRoutes } from "./routes/reconciliation.js";
import { closeRoutes } from "./routes/close.js";
import { agentRoutes } from "./routes/agent.js";
import { exportRoutes } from "./routes/exports.js";

export async function buildServer(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL ?? "info",
    },
    bodyLimit: 10 * 1024 * 1024,
  });

  await app.register(cors, { origin: true });
  await app.register(multipart, {
    limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  });

  registerErrorHandler(app);
  await app.register(healthRoutes);
  await app.register(invoiceRoutes);
  await app.register(vendorRoutes);
  await app.register(paymentRoutes);
  await app.register(reconciliationRoutes);
  await app.register(closeRoutes);
  await app.register(agentRoutes);
  await app.register(exportRoutes);

  return app;
}
