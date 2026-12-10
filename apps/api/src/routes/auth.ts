import type { FastifyInstance } from "fastify";
import { verifyMessage } from "viem";
import { ErrorCodes, VawchError } from "@vawch/shared";
import { ensureVaultApprover, ensureWalletWorkspace } from "../services/wallet-workspaces.js";
import { signWalletToken } from "../wallet-auth.js";

const ADDRESS = /^0x[a-fA-F0-9]{40}$/;
const SIGNATURE = /^0x[a-fA-F0-9]{130}$/;

function loginWindow(message: string): boolean {
  const issued = message.match(/Issued At:\s*([^\n]+)/i)?.[1]?.trim();
  if (!issued) return false;
  const time = new Date(issued).getTime();
  if (!Number.isFinite(time)) return false;
  const age = Date.now() - time;
  return age >= -60_000 && age <= 10 * 60 * 1000;
}

export async function authRoutes(app: FastifyInstance): Promise<void> {
  app.post("/auth/wallet", async (request) => {
    const body = request.body as
      { address?: string; message?: string; signature?: string; name?: string } | undefined;
    const address = body?.address?.trim();
    const message = body?.message;
    const signature = body?.signature?.trim();

    if (!address || !ADDRESS.test(address)) {
      throw new VawchError(ErrorCodes.INVALID_INPUT, "A valid wallet address is required", 400);
    }
    if (!signature || !SIGNATURE.test(signature)) {
      throw new VawchError(ErrorCodes.INVALID_INPUT, "A valid signature is required", 400);
    }
    if (!message || message.length > 2000 || !loginWindow(message)) {
      throw new VawchError(
        ErrorCodes.INVALID_INPUT,
        "The login message is invalid or expired",
        400,
      );
    }
    if (!message.toLowerCase().includes(`address: ${address.toLowerCase()}`)) {
      throw new VawchError(ErrorCodes.INVALID_INPUT, "The login address does not match", 400);
    }

    const valid = await verifyMessage({
      address: address as `0x${string}`,
      message,
      signature: signature as `0x${string}`,
    });
    if (!valid) {
      throw new VawchError(ErrorCodes.UNAUTHORIZED, "The wallet signature is invalid", 401);
    }

    const { workspace, created } = await ensureWalletWorkspace({
      address,
      name: body?.name,
    });
    const approver = await ensureVaultApprover(address as `0x${string}`);
    const token = signWalletToken({ workspaceId: workspace.id, address });

    return {
      token,
      address: address.toLowerCase(),
      created,
      approver,
      workspace: {
        id: workspace.id,
        name: workspace.name,
        slug: workspace.slug,
        walletAddress: workspace.walletAddress,
      },
    };
  });
}
