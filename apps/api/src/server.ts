import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import { registerErrorHandler } from "./errors.js";
import { healthRoutes } from "./routes/health.js";
import { invoiceRoutes } from "./routes/invoices.js";
import { vendorRoutes } from "./routes/vendors.js";
import { paymentRoutes } from "./routes/payments.js";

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

  return app;
}
