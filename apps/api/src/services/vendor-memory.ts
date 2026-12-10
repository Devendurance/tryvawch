import { prisma } from "@vawch/db";

export type VendorHistory = {
  invoiceCount: number;
  paidCount: number;
  totalPaid: string;
  firstSeen: string | null;
  lastSeen: string | null;
  addressChanges: number;
  lastAddressChange: string | null;
  pendingAddressChange: {
    newAddress: string;
    activateAfter: string;
  } | null;
};

export async function getVendorHistory(
  workspaceId: string,
  vendorId: string,
): Promise<VendorHistory> {
  const [invoices, addressHistory] = await Promise.all([
    prisma.invoice.findMany({
      where: { workspaceId, vendorId },
      orderBy: { createdAt: "desc" },
      select: { status: true, total: true, createdAt: true },
    }),
    prisma.vendorAddressHistory.findMany({
      where: { vendorId },
      orderBy: { requestedAt: "desc" },
      select: { newAddress: true, requestedAt: true, activateAfter: true, activatedAt: true },
    }),
  ]);

  const paid = invoices.filter((invoice) => ["PAID", "RECONCILED"].includes(invoice.status));
  const totalPaid = paid.reduce((sum, invoice) => sum + BigInt(invoice.total), 0n).toString();
  const pending = addressHistory.find((entry) => !entry.activatedAt);

  return {
    invoiceCount: invoices.length,
    paidCount: paid.length,
    totalPaid,
    firstSeen: invoices.at(-1)?.createdAt.toISOString() ?? null,
    lastSeen: invoices[0]?.createdAt.toISOString() ?? null,
    addressChanges: addressHistory.length,
    lastAddressChange: addressHistory[0]?.requestedAt.toISOString() ?? null,
    pendingAddressChange: pending
      ? {
          newAddress: pending.newAddress,
          activateAfter: pending.activateAfter.toISOString(),
        }
      : null,
  };
}
