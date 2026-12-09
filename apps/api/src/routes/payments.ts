import type { FastifyInstance } from "fastify";
import { prisma } from "@vawch/db";
import { AddressSchema, ErrorCodes, VawchError } from "@vawch/shared";
import { authenticate } from "../auth.js";
import { evaluatePolicy } from "../services/policy.js";
import { createPaymentIntent } from "../services/intents.js";
import { enqueueJob } from "../services/jobs.js";
import { approveIntent, executeIntent, getIntent, rejectIntent } from "../services/payments.js";

const SignatureSchema = /^0x[a-fA-F0-9]{130}$/;

export async function paymentRoutes(app: FastifyInstance): Promise<void> {
  app.post("/payment-intents", async (request, reply) => {
    const workspace = await authenticate(request);
    const body = request.body as { invoiceId?: string; idempotencyKey?: string } | undefined;
    if (!body?.invoiceId) {
      throw new VawchError(ErrorCodes.INVALID_INPUT, "invoiceId is required", 400);
    }

    const invoice = await prisma.invoice.findFirst({
      where: { id: body.invoiceId, workspaceId: workspace.id },
      include: { vendor: true },
    });
    if (!invoice) throw new VawchError(ErrorCodes.NOT_FOUND, "Invoice not found", 404);

    const policy = await evaluatePolicy({
      workspaceId: workspace.id,
      invoiceId: invoice.id,
      vendorId: invoice.vendorId,
      documentHash: invoice.documentHash,
      invoiceNumber: invoice.invoiceNumber,
      issueDate: invoice.issueDate,
      amount: invoice.total,
      confidence: invoice.confidence ?? 0,
      poReference: invoice.poReference,
    });

    const { intent, typedData } = await createPaymentIntent({
      workspaceId: workspace.id,
      invoice,
      policy,
      idempotencyKey: body.idempotencyKey,
    });

    let queuedForAutopilot = false;
    if (intent.executionMode === "AUTOPILOT" && intent.status === "APPROVED") {
      await enqueueJob({
        workspaceId: workspace.id,
        type: "AUTOPILOT_EXECUTE",
        payload: { intentId: intent.id },
      });
      queuedForAutopilot = true;
    }

    return reply.status(201).send({ intent, typedData, policy, queuedForAutopilot });
  });

  app.get("/payment-intents", async (request) => {
    const workspace = await authenticate(request);
    const intents = await prisma.paymentIntent.findMany({
      where: { workspaceId: workspace.id },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { invoice: true, vendor: true, approvals: true, payment: true },
    });
    return { intents };
  });

  app.get("/payment-intents/:id", async (request) => {
    const workspace = await authenticate(request);
    const { id } = request.params as { id: string };
    const intent = await prisma.paymentIntent.findFirst({
      where: { id, workspaceId: workspace.id },
      include: {
        invoice: { include: { vendor: true } },
        approvals: true,
        payment: true,
        paymentEvents: true,
      },
    });
    if (!intent) throw new VawchError(ErrorCodes.NOT_FOUND, "Payment intent not found", 404);
    return { intent };
  });

  app.post("/payment-intents/:id/approve", async (request) => {
    const workspace = await authenticate(request);
    const { id } = request.params as { id: string };
    const body = request.body as { approver?: string; signature?: string } | undefined;
    const approver = AddressSchema.parse(body?.approver);
    if (!body?.signature || !SignatureSchema.test(body.signature)) {
      throw new VawchError(ErrorCodes.INVALID_INPUT, "A valid 65-byte signature is required", 400);
    }

    const intent = await prisma.paymentIntent.findFirst({
      where: { id, workspaceId: workspace.id },
    });
    if (!intent) throw new VawchError(ErrorCodes.NOT_FOUND, "Payment intent not found", 404);

    const result = await approveIntent({
      intentId: intent.id,
      approver,
      signature: body.signature,
    });
    return result;
  });

  app.post("/payment-intents/:id/execute", async (request) => {
    const workspace = await authenticate(request);
    const { id } = request.params as { id: string };
    const intent = await prisma.paymentIntent.findFirst({
      where: { id, workspaceId: workspace.id },
    });
    if (!intent) throw new VawchError(ErrorCodes.NOT_FOUND, "Payment intent not found", 404);
    return executeIntent(intent.id);
  });

  app.post("/payment-intents/:id/reject", async (request) => {
    const workspace = await authenticate(request);
    const { id } = request.params as { id: string };
    const body = request.body as { reason?: string } | undefined;
    const intent = await prisma.paymentIntent.findFirst({
      where: { id, workspaceId: workspace.id },
    });
    if (!intent) throw new VawchError(ErrorCodes.NOT_FOUND, "Payment intent not found", 404);
    return rejectIntent(intent.id, body?.reason ?? "Rejected by approver");
  });

  app.get("/payment-intents/:id/full", async (request) => {
    const workspace = await authenticate(request);
    const { id } = request.params as { id: string };
    const intent = await getIntent(id);
    if (intent.workspaceId !== workspace.id) {
      throw new VawchError(ErrorCodes.NOT_FOUND, "Payment intent not found", 404);
    }
    return { intent };
  });
}
