import type { FastifyInstance } from "fastify";
import { prisma } from "@vawch/db";
import { ErrorCodes, VawchError, VendorInputSchema, AddressSchema } from "@vawch/shared";
import { authenticate } from "../auth.js";
import { computeVendorIdentity } from "../services/identity.js";
import { ensureVaultPayee } from "../services/wallet-workspaces.js";
import {
  activateVendorAddress,
  getVendorPayability,
  requestVendorAddressChange,
  verifyVendor,
} from "../services/vendors.js";

export async function vendorRoutes(app: FastifyInstance): Promise<void> {
  app.get("/vendors", async (request) => {
    const workspace = await authenticate(request);
    const vendors = await prisma.vendor.findMany({
      where: { workspaceId: workspace.id },
      orderBy: { name: "asc" },
      include: { addressHistory: { orderBy: { requestedAt: "desc" }, take: 3 } },
    });
    return { vendors };
  });

  app.post("/vendors", async (request, reply) => {
    const workspace = await authenticate(request);
    const input = VendorInputSchema.parse(request.body);
    const identityHash =
      input.identityHash ??
      computeVendorIdentity({
        name: input.name,
        legalName: input.legalName,
        taxId: input.taxId,
        payoutAddress: input.payoutAddress,
      });
    const vendor = await prisma.vendor.create({
      data: {
        workspaceId: workspace.id,
        name: input.name,
        legalName: input.legalName,
        taxId: input.taxId,
        payoutAddress: input.payoutAddress,
        identityHash,
        status: "PENDING",
      },
    });
    return reply.status(201).send({ vendor });
  });

  app.get("/vendors/:id/payability", async (request) => {
    const workspace = await authenticate(request);
    const { id } = request.params as { id: string };
    return getVendorPayability(workspace.id, id);
  });

  app.post("/vendors/:id/verify", async (request) => {
    const workspace = await authenticate(request);
    const { id } = request.params as { id: string };
    const vendor = await verifyVendor(workspace.id, id);
    const payee = await ensureVaultPayee(vendor.payoutAddress as `0x${string}`);
    return { vendor, payee };
  });

  app.post("/vendors/:id/address-change", async (request, reply) => {
    const workspace = await authenticate(request);
    const { id } = request.params as { id: string };
    const body = request.body as { payoutAddress?: string; requestedBy?: string } | undefined;
    const newAddress = AddressSchema.parse(body?.payoutAddress);
    const history = await requestVendorAddressChange({
      workspaceId: workspace.id,
      vendorId: id,
      newAddress,
      requestedBy: body?.requestedBy ?? "api",
    });
    return reply.status(201).send({ addressChange: history });
  });

  app.post("/vendors/:id/activate-address", async (request) => {
    const workspace = await authenticate(request);
    const { id } = request.params as { id: string };
    const vendor = await activateVendorAddress({ workspaceId: workspace.id, vendorId: id });
    return { vendor };
  });

  app.delete("/vendors/:id", async (request) => {
    const workspace = await authenticate(request);
    const { id } = request.params as { id: string };
    const vendor = await prisma.vendor.findFirst({
      where: { id, workspaceId: workspace.id },
    });
    if (!vendor) throw new VawchError(ErrorCodes.NOT_FOUND, "Vendor not found", 404);
    await prisma.vendor.update({
      where: { id: vendor.id },
      data: { status: "FROZEN" },
    });
    return { ok: true };
  });
}
