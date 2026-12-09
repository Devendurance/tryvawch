import type { FastifyInstance } from "fastify";
import { prisma } from "@vawch/db";
import { ErrorCodes, VawchError } from "@vawch/shared";
import { authenticate } from "../auth.js";
import { env } from "../env.js";
import { sendEmail } from "../services/email.js";

export async function notificationRoutes(app: FastifyInstance): Promise<void> {
  app.post("/notifications/approval/:intentId", async (request) => {
    const workspace = await authenticate(request);
    const { intentId } = request.params as { intentId: string };
    const body = request.body as { to?: string[] } | undefined;

    const intent = await prisma.paymentIntent.findFirst({
      where: { id: intentId, workspaceId: workspace.id },
      include: { invoice: { include: { vendor: true } }, approvals: true },
    });
    if (!intent) throw new VawchError(ErrorCodes.NOT_FOUND, "Payment intent not found", 404);

    const to = body?.to?.length
      ? body.to
      : env.NOTIFICATION_EMAIL
        ? [env.NOTIFICATION_EMAIL]
        : [];
    if (to.length === 0) {
      throw new VawchError(
        ErrorCodes.INVALID_INPUT,
        "No recipient. Set NOTIFICATION_EMAIL or pass { to: [...] }.",
        400,
      );
    }

    const result = await sendEmail({
      to,
      subject: `Approval needed: ${intent.invoice.invoiceNumber}`,
      text: [
        `Vawch needs approval for ${intent.invoice.invoiceNumber}.`,
        `Vendor: ${intent.invoice.vendor?.name ?? "unknown"}`,
        `Amount: ${intent.amount} tUSD8 base units`,
        `Intent: ${intent.id}`,
        `Approvals: ${intent.approvals.length}/${intent.requiredApprovals}`,
        "",
        `Review: ${env.APP_URL}/approve/${intent.id}`,
      ].join("\n"),
      html: `<p>Vawch needs approval for <strong>${intent.invoice.invoiceNumber}</strong>.</p>
<p>Vendor: ${intent.invoice.vendor?.name ?? "unknown"}<br/>
Amount: ${intent.amount} tUSD8 base units<br/>
Intent: ${intent.id}<br/>
Approvals: ${intent.approvals.length}/${intent.requiredApprovals}</p>
<p><a href="${env.APP_URL}/approve/${intent.id}">Review and approve</a></p>`,
    });

    return { ok: true, id: result.id ?? null, to };
  });
}
