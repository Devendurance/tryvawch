import { readFile } from "node:fs/promises";
import type { FastifyInstance } from "fastify";
import { Prisma } from "@prisma/client";
import { prisma } from "@vawch/db";
import { ErrorCodes, VawchError } from "@vawch/shared";
import { authenticate } from "../auth.js";
import { documentText, storeDocument } from "../services/storage.js";
import { extractInvoice } from "../services/extraction.js";
import { buildExtractionReceipt } from "../services/receipts.js";

function parseDate(value: string, field: string): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new VawchError(ErrorCodes.INVALID_INPUT, `${field} is not a valid date`, 400);
  }
  return date;
}

export async function invoiceRoutes(app: FastifyInstance): Promise<void> {
  app.post("/invoices", async (request, reply) => {
    const workspace = await authenticate(request);

    let data: Buffer;
    let filename = "invoice.txt";
    let mimeType = "text/plain";

    if (request.isMultipart()) {
      const file = await request.file();
      if (!file) {
        throw new VawchError(ErrorCodes.INVALID_INPUT, "No file was uploaded", 400);
      }
      filename = file.filename;
      mimeType = file.mimetype;
      data = await file.toBuffer();
    } else {
      const body = request.body as { text?: string; filename?: string } | undefined;
      if (!body?.text) {
        throw new VawchError(ErrorCodes.INVALID_INPUT, "Provide a file or invoice text", 400);
      }
      filename = body.filename ?? "invoice.txt";
      data = Buffer.from(body.text, "utf8");
    }

    const text = await documentText(data, mimeType);
    const stored = await storeDocument({
      workspaceId: workspace.id,
      filename,
      mimeType,
      data,
    });

    const existing = await prisma.invoice.findUnique({
      where: {
        workspaceId_documentHash: {
          workspaceId: workspace.id,
          documentHash: stored.sha256,
        },
      },
    });
    if (existing) {
      throw new VawchError(
        ErrorCodes.DUPLICATE_INVOICE,
        "This invoice document has already been received.",
        409,
        { invoiceId: existing.id },
      );
    }

    const result = await extractInvoice({ text, filename });
    const extraction = result.extraction;

    const vendor = await prisma.vendor.findFirst({
      where: {
        workspaceId: workspace.id,
        name: { equals: extraction.vendorName, mode: "insensitive" },
      },
    });

    try {
      const invoice = await prisma.invoice.create({
        data: {
          workspaceId: workspace.id,
          vendorId: vendor?.id ?? null,
          documentHash: stored.sha256,
          invoiceNumber: extraction.invoiceNumber,
          issueDate: parseDate(extraction.issueDate, "issueDate"),
          dueDate: extraction.dueDate ? parseDate(extraction.dueDate, "dueDate") : null,
          currency: extraction.currency,
          subtotal: extraction.subtotal,
          tax: extraction.tax,
          total: extraction.total,
          status: vendor && extraction.confidence >= 0.8 ? "READY" : "NEEDS_REVIEW",
          poReference: extraction.poReference,
          confidence: extraction.confidence,
          lines: { create: extraction.lines },
          documents: {
            create: {
              filename: stored.filename,
              mimeType: stored.mimeType,
              size: stored.size,
              sha256: stored.sha256,
              storagePath: stored.storagePath,
            },
          },
          extractionReceipts: {
            create: buildExtractionReceipt({
              documentHash: stored.sha256,
              model: result.model,
              promptVersion: result.promptVersion,
              rawResponseHash: result.rawResponseHash,
              extraction,
            }),
          },
        },
        include: {
          lines: true,
          vendor: true,
          documents: true,
          extractionReceipts: true,
        },
      });

      return reply.status(201).send({ invoice, extraction: result });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new VawchError(
          ErrorCodes.DUPLICATE_INVOICE,
          "This invoice document has already been received.",
          409,
        );
      }
      throw error;
    }
  });

  app.get("/invoices", async (request) => {
    const workspace = await authenticate(request);
    const invoices = await prisma.invoice.findMany({
      where: { workspaceId: workspace.id },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { vendor: true, lines: true, paymentIntents: true },
    });
    return { invoices };
  });

  app.get("/invoices/:id", async (request) => {
    const workspace = await authenticate(request);
    const { id } = request.params as { id: string };
    const invoice = await prisma.invoice.findFirst({
      where: { id, workspaceId: workspace.id },
      include: {
        vendor: true,
        lines: true,
        documents: true,
        extractionReceipts: { orderBy: { createdAt: "desc" }, take: 1 },
        paymentIntents: { orderBy: { createdAt: "desc" } },
        reconciliations: { orderBy: { createdAt: "desc" } },
      },
    });
    if (!invoice) throw new VawchError(ErrorCodes.NOT_FOUND, "Invoice not found", 404);
    return { invoice };
  });

  app.post("/invoices/:id/extract", async (request) => {
    const workspace = await authenticate(request);
    const { id } = request.params as { id: string };
    const invoice = await prisma.invoice.findFirst({
      where: { id, workspaceId: workspace.id },
      include: { documents: { orderBy: { createdAt: "desc" }, take: 1 } },
    });
    if (!invoice) throw new VawchError(ErrorCodes.NOT_FOUND, "Invoice not found", 404);
    const document = invoice.documents[0];
    if (!document) throw new VawchError(ErrorCodes.NOT_FOUND, "Invoice document not found", 404);

    const data = await readFile(document.storagePath);
    const text = await documentText(data, document.mimeType);
    const result = await extractInvoice({ text, filename: document.filename });
    const extraction = result.extraction;

    const updated = await prisma.$transaction(async (tx) => {
      await tx.invoiceLine.deleteMany({ where: { invoiceId: invoice.id } });
      return tx.invoice.update({
        where: { id: invoice.id },
        data: {
          invoiceNumber: extraction.invoiceNumber,
          issueDate: parseDate(extraction.issueDate, "issueDate"),
          dueDate: extraction.dueDate ? parseDate(extraction.dueDate, "dueDate") : null,
          subtotal: extraction.subtotal,
          tax: extraction.tax,
          total: extraction.total,
          poReference: extraction.poReference,
          confidence: extraction.confidence,
          status: extraction.confidence >= 0.8 ? "READY" : "NEEDS_REVIEW",
          lines: { create: extraction.lines },
          extractionReceipts: {
            create: buildExtractionReceipt({
              documentHash: document.sha256,
              model: result.model,
              promptVersion: result.promptVersion,
              rawResponseHash: result.rawResponseHash,
              extraction,
            }),
          },
        },
        include: { lines: true, vendor: true, extractionReceipts: true },
      });
    });

    return { invoice: updated, extraction: result };
  });
}
