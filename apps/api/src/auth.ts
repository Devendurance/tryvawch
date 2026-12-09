import { createHash } from "node:crypto";
import type { FastifyRequest } from "fastify";
import type { Workspace } from "@prisma/client";
import { prisma } from "@vawch/db";
import { ErrorCodes, VawchError } from "@vawch/shared";

export async function authenticate(request: FastifyRequest): Promise<Workspace> {
  const header = request.headers.authorization;
  const key = header?.startsWith("Bearer ") ? header.slice("Bearer ".length).trim() : undefined;

  if (!key) {
    throw new VawchError(ErrorCodes.UNAUTHORIZED, "Missing API key", 401);
  }

  const apiKeyHash = createHash("sha256").update(key).digest("hex");
  const workspace = await prisma.workspace.findFirst({ where: { apiKeyHash } });

  if (!workspace) {
    throw new VawchError(ErrorCodes.UNAUTHORIZED, "Invalid API key", 401);
  }

  return workspace;
}
