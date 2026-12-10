import type { FastifyInstance } from "fastify";
import { parseAbi } from "viem";
import { ErrorCodes, VawchError } from "@vawch/shared";
import { authenticate } from "../auth.js";
import { publicClient } from "../services/chain.js";

const REGISTRY = "0xF45E7f39Caba1d2055f613970575a7e7069636Be" as const;
const abi = parseAbi([
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function getVersion() view returns (string)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function getAgentWallet(uint256 agentId) view returns (address)",
  "function tokenURI(uint256 tokenId) view returns (string)",
]);

export async function registryRoutes(app: FastifyInstance): Promise<void> {
  app.get("/registry/agents/:id", async (request) => {
    await authenticate(request);
    const { id } = request.params as { id: string };
    if (!/^\d+$/.test(id)) {
      throw new VawchError(ErrorCodes.INVALID_INPUT, "The agent id must be a number", 400);
    }
    const agentId = BigInt(id);
    try {
      const [name, symbol, version, owner, wallet, uri] = await Promise.all([
        publicClient.readContract({ address: REGISTRY, abi, functionName: "name" }),
        publicClient.readContract({ address: REGISTRY, abi, functionName: "symbol" }),
        publicClient.readContract({ address: REGISTRY, abi, functionName: "getVersion" }),
        publicClient.readContract({
          address: REGISTRY,
          abi,
          functionName: "ownerOf",
          args: [agentId],
        }),
        publicClient.readContract({
          address: REGISTRY,
          abi,
          functionName: "getAgentWallet",
          args: [agentId],
        }),
        publicClient.readContract({
          address: REGISTRY,
          abi,
          functionName: "tokenURI",
          args: [agentId],
        }),
      ]);
      return {
        registry: REGISTRY,
        agentId: agentId.toString(),
        name,
        symbol,
        version,
        owner,
        wallet,
        uri,
        chainId: 44005,
      };
    } catch {
      throw new VawchError(ErrorCodes.NOT_FOUND, `Agent ${id} was not found in the registry`, 404);
    }
  });
}
