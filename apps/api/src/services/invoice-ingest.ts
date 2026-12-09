import { Prisma } from "@prisma/client";
import { prisma } from "@vawch/db";
import { ErrorCodes, VawchError } from "@vawch/shared";
import { documentText, storeDocument } from "./storage.js";
import { extractInvoice } from "./extraction.js";
import { buildExtractionReceipt } from "./receipts.js";

function parseDate(value: string, field: string): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new VawchError(ErrorCodes.INVALID_INPUT, `${field} is not a valid date`, 400);
  }
  return date;
}

export async function ingestInvoice(input: {
  workspaceId: string;
  filename: string;
  mimeType: string;
  data: Buffer;
  text?: string;
}) {
  const text = input.text ?? (await documentText(input.data, input.mimeType));
  const stored = await storeDocument({
    workspaceId: input.workspaceId,
    filename: input.filename,
    mimeType: input.mimeType,
    data: input.data,
  });

  const existing = await prisma.invoice.findUnique({
    where: {
      workspaceId_documentHash: {
        workspaceId: input.workspaceId,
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

  const result = await extractInvoice({ text, filename: input.filename });
  const extraction = result.extraction;

  const vendor = await prisma.vendor.findFirst({
    where: {
      workspaceId: input.workspaceId,
      name: { equals: extraction.vendorName, mode: "insensitive" },
    },
  });

  try {
    const invoice = await prisma.invoice.create({
      data: {
        workspaceId: input.workspaceId,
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

    return { invoice, extraction: result };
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
}
