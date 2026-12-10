import { prisma } from "@vawch/db";
import { ErrorCodes, VawchError } from "@vawch/shared";
import { verifyVendorIdentity, type VendorIdentity } from "./identity.js";

export interface VendorPayability {
  payable: boolean;
  reason?: string;
  identity?: VendorIdentity;
}

export async function getVendorPayability(
  workspaceId: string,
  vendorId: string,
): Promise<VendorPayability> {
  const vendor = await prisma.vendor.findFirst({
    where: { id: vendorId, workspaceId },
    include: {
      addressHistory: {
        where: { activatedAt: null },
        orderBy: { requestedAt: "desc" },
        take: 1,
      },
    },
  });

  if (!vendor) {
    return {
      payable: false,
      reason: "Vendor not found.",
      identity: verifyVendorIdentity(null),
    };
  }
  const identity = verifyVendorIdentity(vendor);
  if (vendor.status !== "VERIFIED") {
    return {
      payable: false,
      reason: "Vendor is not verified yet.",
      identity,
    };
  }

  const pending = vendor.addressHistory[0];
  if (pending) {
    if (new Date() < pending.activateAfter) {
      return {
        payable: false,
        reason: `Payout address change is in its 48-hour cool-off until ${pending.activateAfter.toISOString()}.`,
        identity,
      };
    }
    return {
      payable: false,
      reason: "A payout address change is ready to activate. Activate it before paying.",
      identity,
    };
  }

  return { payable: true, identity };
}

export async function verifyVendor(workspaceId: string, vendorId: string) {
  const vendor = await prisma.vendor.findFirst({ where: { id: vendorId, workspaceId } });
  if (!vendor) throw new VawchError(ErrorCodes.NOT_FOUND, "Vendor not found", 404);
  return prisma.vendor.update({
    where: { id: vendor.id },
    data: { status: "VERIFIED", verifiedAt: new Date() },
  });
}

export async function requestVendorAddressChange(input: {
  workspaceId: string;
  vendorId: string;
  newAddress: string;
  requestedBy: string;
}) {
  const vendor = await prisma.vendor.findFirst({
    where: { id: input.vendorId, workspaceId: input.workspaceId },
  });
  if (!vendor) throw new VawchError(ErrorCodes.NOT_FOUND, "Vendor not found", 404);
  if (vendor.payoutAddress.toLowerCase() === input.newAddress.toLowerCase()) {
    throw new VawchError(ErrorCodes.CONFLICT, "That is already the vendor's payout address", 409);
  }

  const activateAfter = new Date(Date.now() + 48 * 60 * 60 * 1000);
  return prisma.vendorAddressHistory.create({
    data: {
      vendorId: vendor.id,
      oldAddress: vendor.payoutAddress,
      newAddress: input.newAddress,
      activateAfter,
      requestedBy: input.requestedBy,
    },
  });
}

export async function activateVendorAddress(input: {
  workspaceId: string;
  vendorId: string;
}) {
  const vendor = await prisma.vendor.findFirst({
    where: { id: input.vendorId, workspaceId: input.workspaceId },
  });
  if (!vendor) throw new VawchError(ErrorCodes.NOT_FOUND, "Vendor not found", 404);

  const pending = await prisma.vendorAddressHistory.findFirst({
    where: { vendorId: vendor.id, activatedAt: null },
    orderBy: { requestedAt: "desc" },
  });
  if (!pending) {
    throw new VawchError(ErrorCodes.CONFLICT, "No pending address change", 409);
  }
  if (new Date() < pending.activateAfter) {
    throw new VawchError(
      ErrorCodes.ADDRESS_COOL_OFF,
      `The 48-hour cool-off ends at ${pending.activateAfter.toISOString()}.`,
      409,
    );
  }

  return prisma.$transaction(async (tx) => {
    await tx.vendorAddressHistory.update({
      where: { id: pending.id },
      data: { activatedAt: new Date() },
    });
    return tx.vendor.update({
      where: { id: vendor.id },
      data: { payoutAddress: pending.newAddress },
    });
  });
}
