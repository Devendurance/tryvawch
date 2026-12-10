import Fastify, { type FastifyInstance, type FastifyRequest } from "fastify";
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
import { webhookRoutes } from "./routes/webhooks.js";
import { notificationRoutes } from "./routes/notifications.js";
import { authRoutes } from "./routes/auth.js";
import { demoRoutes } from "./routes/demo.js";
import { registryRoutes } from "./routes/registry.js";

export async function buildServer(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL ?? "info",
    },
    bodyLimit: 10 * 1024 * 1024,
  });

  app.addContentTypeParser("application/json", { parseAs: "string" }, (request, body, done) => {
    const raw = typeof body === "string" ? body : body.toString("utf8");
    (request as FastifyRequest & { rawBody?: string }).rawBody = raw;
    if (raw.trim().length === 0) {
      done(null, {});
      return;
    }
    try {
      done(null, JSON.parse(raw));
    } catch (error) {
      done(error as Error, undefined);
    }
  });

  await app.register(cors, { origin: true });
  await app.register(multipart, {
    limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  });

  registerErrorHandler(app);
  await app.register(healthRoutes);
  await app.register(authRoutes);
  await app.register(demoRoutes);
  await app.register(registryRoutes);
  await app.register(invoiceRoutes);
  await app.register(vendorRoutes);
  await app.register(paymentRoutes);
  await app.register(reconciliationRoutes);
  await app.register(closeRoutes);
  await app.register(agentRoutes);
  await app.register(exportRoutes);
  await app.register(webhookRoutes);
  await app.register(notificationRoutes);

  return app;
}
