import { createHash } from "node:crypto";
import type { FastifyRequest } from "fastify";
import type { Workspace } from "@prisma/client";
import { prisma } from "@vawch/db";
import { ErrorCodes, VawchError } from "@vawch/shared";
import { verifyWalletToken } from "./wallet-auth.js";

export async function authenticate(request: FastifyRequest): Promise<Workspace> {
  const header = request.headers.authorization;
  const key = header?.startsWith("Bearer ") ? header.slice("Bearer ".length).trim() : undefined;

  if (!key) {
    throw new VawchError(ErrorCodes.UNAUTHORIZED, "Missing API key", 401);
  }

  if (key.includes(".")) {
    const token = verifyWalletToken(key);
    if (token) {
      const workspace = await prisma.workspace.findUnique({ where: { id: token.workspaceId } });
      if (
        workspace?.walletAddress &&
        workspace.walletAddress.toLowerCase() === token.address.toLowerCase()
      ) {
        return workspace;
      }
    }
    throw new VawchError(ErrorCodes.UNAUTHORIZED, "Invalid wallet session", 401);
  }

  const apiKeyHash = createHash("sha256").update(key).digest("hex");
  const workspace = await prisma.workspace.findFirst({ where: { apiKeyHash } });

  if (!workspace) {
    throw new VawchError(ErrorCodes.UNAUTHORIZED, "Invalid API key", 401);
  }

  return workspace;
}
