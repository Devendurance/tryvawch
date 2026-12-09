import { createHmac, timingSafeEqual } from "node:crypto";
import type { FastifyInstance, FastifyRequest } from "fastify";
import { ErrorCodes, VawchError } from "@vawch/shared";
import { prisma } from "@vawch/db";
import { env } from "../env.js";
import { ingestInvoice } from "../services/invoice-ingest.js";

function verifySvix(
  request: FastifyRequest,
  rawBody: string,
  secret: string,
): boolean {
  const id = request.headers["svix-id"];
  const timestamp = request.headers["svix-timestamp"];
  const signature = request.headers["svix-signature"];
  if (typeof id !== "string" || typeof timestamp !== "string" || typeof signature !== "string") {
    return false;
  }

  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const expected = createHmac("sha256", key)
    .update(`${id}.${timestamp}.${rawBody}`)
    .digest("base64");

  return signature.split(" ").some((part) => {
    if (!part.startsWith("v1,")) return false;
    const provided = Buffer.from(part.slice(3));
    const expectedBuffer = Buffer.from(expected);
    return (
      provided.length === expectedBuffer.length &&
      timingSafeEqual(provided, expectedBuffer)
    );
  });
}

interface ResendAttachment {
  id: string;
  filename: string;
  content_type: string;
  download_url: string;
}

interface ResendReceivedEvent {
  type: string;
  data?: {
    email_id?: string;
    from?: string;
    to?: string[];
    subject?: string;
    text?: string;
    html?: string;
    attachments?: Array<{ id: string; filename: string; content_type: string }>;
  };
}

export async function webhookRoutes(app: FastifyInstance): Promise<void> {
  app.post("/webhooks/resend", async (request, reply) => {
    if (!env.RESEND_WEBHOOK_SECRET) {
      throw new VawchError(
        ErrorCodes.INTERNAL,
        "Resend webhook secret is not configured.",
        503,
      );
    }

    const rawBody = (request as FastifyRequest & { rawBody?: string }).rawBody ?? "";
    if (!verifySvix(request, rawBody, env.RESEND_WEBHOOK_SECRET)) {
      throw new VawchError(ErrorCodes.UNAUTHORIZED, "Invalid webhook signature.", 401);
    }

    const event = request.body as ResendReceivedEvent;
    if (event.type !== "email.received" || !event.data?.email_id) {
      return { ok: true, ignored: true };
    }

    const workspace = await prisma.workspace.findUnique({ where: { slug: "demo" } });
    if (!workspace) throw new VawchError(ErrorCodes.NOT_FOUND, "Demo workspace not found.", 404);

    const emailId = event.data.email_id;
    const ingested: string[] = [];
    const errors: string[] = [];

    const emailResponse = await fetch(
      `https://api.resend.com/emails/receiving/${emailId}`,
      {
        headers: { authorization: `Bearer ${env.RESEND_API_KEY ?? ""}` },
      },
    );
    const email = (await emailResponse.json()) as {
      text?: string;
      html?: string;
      subject?: string;
    };

    const attachmentsResponse = await fetch(
      `https://api.resend.com/emails/receiving/${emailId}/attachments`,
      {
        headers: { authorization: `Bearer ${env.RESEND_API_KEY ?? ""}` },
      },
    );
    const attachmentsJson = (await attachmentsResponse.json()) as {
      data?: ResendAttachment[];
    };

    for (const attachment of attachmentsJson.data ?? []) {
      try {
        const download = await fetch(attachment.download_url);
        if (!download.ok) throw new Error(`Attachment download failed: ${download.status}`);
        const buffer = Buffer.from(await download.arrayBuffer());
        const result = await ingestInvoice({
          workspaceId: workspace.id,
          filename: attachment.filename,
          mimeType: attachment.content_type || "application/octet-stream",
          data: buffer,
        });
        ingested.push(result.invoice.id);
      } catch (error) {
        errors.push(error instanceof Error ? error.message : String(error));
      }
    }

    if (ingested.length === 0 && (email.text || event.data.text)) {
      try {
        const text = email.text ?? event.data.text ?? "";
        const result = await ingestInvoice({
          workspaceId: workspace.id,
          filename: `${email.subject ?? event.data.subject ?? "email"}.txt`,
          mimeType: "text/plain",
          data: Buffer.from(text, "utf8"),
          text,
        });
        ingested.push(result.invoice.id);
      } catch (error) {
        errors.push(error instanceof Error ? error.message : String(error));
      }
    }

    return reply.status(200).send({ ok: true, ingested, errors });
  });
}
