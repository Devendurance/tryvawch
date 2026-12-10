import { createHash } from "node:crypto";
import type { Vendor } from "@prisma/client";

export interface VendorIdentity {
  verified: boolean;
  source: "local" | "none";
  computed?: string;
  identityHash?: string | null;
  reason: string;
}

/**
 * A deterministic vendor identity hash from the legal identity and payout
 * address. The same value is written to the local vendor record and can be
 * compared with the identity hash stored in the VendorRegistry.
 */
export function computeVendorIdentity(
  vendor: Pick<Vendor, "name" | "legalName" | "taxId" | "payoutAddress">,
): string {
  const material = `${vendor.legalName ?? vendor.name}|${vendor.taxId ?? ""}|${vendor.payoutAddress.toLowerCase()}`;
  return `0x${createHash("sha256").update(material).digest("hex")}`;
}

export function verifyVendorIdentity(vendor: Vendor | null): VendorIdentity {
  if (!vendor) {
    return { verified: false, source: "none", reason: "No vendor linked." };
  }
  const computed = computeVendorIdentity(vendor);
  if (!vendor.identityHash) {
    return {
      verified: false,
      source: "local",
      computed,
      identityHash: null,
      reason: "No identity hash on the vendor.",
    };
  }
  const verified =
    vendor.identityHash.toLowerCase() === computed.toLowerCase();
  return {
    verified,
    source: "local",
    computed,
    identityHash: vendor.identityHash,
    reason: verified
      ? "Identity hash matches."
      : "Identity hash does not match the vendor record.",
  };
}
