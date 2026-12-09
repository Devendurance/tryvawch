import { prisma } from "@vawch/db";

export interface DuplicateInput {
  workspaceId: string;
  invoiceId?: string;
  documentHash: string;
  invoiceNumber: string;
  vendorId?: string | null;
  total: string;
  issueDate: Date;
}

export interface DuplicateResult {
  duplicate: boolean;
  reason?: string;
  existingInvoiceId?: string;
}

export async function checkDuplicate(input: DuplicateInput): Promise<DuplicateResult> {
  const exclude = input.invoiceId ? { id: { not: input.invoiceId } } : {};

  const byDocument = await prisma.invoice.findFirst({
    where: {
      workspaceId: input.workspaceId,
      documentHash: input.documentHash,
      ...exclude,
    },
  });
  if (byDocument) {
    return {
      duplicate: true,
      reason: "This invoice document has already been received.",
      existingInvoiceId: byDocument.id,
    };
  }

  if (!input.vendorId) return { duplicate: false };

  const byNumber = await prisma.invoice.findFirst({
    where: {
      workspaceId: input.workspaceId,
      vendorId: input.vendorId,
      invoiceNumber: input.invoiceNumber,
      ...exclude,
    },
  });
  if (byNumber) {
    return {
      duplicate: true,
      reason: "This invoice number has already been received from this vendor.",
      existingInvoiceId: byNumber.id,
    };
  }

  const windowStart = new Date(input.issueDate.getTime() - 3 * 24 * 60 * 60 * 1000);
  const windowEnd = new Date(input.issueDate.getTime() + 3 * 24 * 60 * 60 * 1000);
  const fuzzy = await prisma.invoice.findFirst({
    where: {
      workspaceId: input.workspaceId,
      vendorId: input.vendorId,
      total: input.total,
      issueDate: { gte: windowStart, lte: windowEnd },
      ...exclude,
    },
  });
  if (fuzzy) {
    return {
      duplicate: true,
      reason:
        "A matching invoice with the same vendor, amount, and a nearby date already exists.",
      existingInvoiceId: fuzzy.id,
    };
  }

  return { duplicate: false };
}
