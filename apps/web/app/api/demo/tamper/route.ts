import type { NextRequest } from "next/server";
import { encodePacked, keccak256, type Hex } from "viem";
import { api } from "@/lib/api";
import { getSession } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function computeRoot(leaf: string, proof: string[]): string {
  let computed = leaf as Hex;
  for (const sibling of proof as Hex[]) {
    const [left, right] =
      computed.toLowerCase() <= sibling.toLowerCase() ? [computed, sibling] : [sibling, computed];
    computed = keccak256(encodePacked(["bytes32", "bytes32"], [left, right]));
  }
  return computed;
}

function flipBit(hash: string): string {
  const value = BigInt(hash) ^ 1n;
  return `0x${value.toString(16).padStart(64, "0")}`;
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: { message: "Start a demo session first." } }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    recordId?: string;
  } | null;
  if (!body?.recordId) {
    return Response.json({ error: { message: "recordId is required." } }, { status: 400 });
  }

  try {
    const { leaf } = await api.proof(body.recordId);
    const anchored = leaf.closePeriod.root;
    const originalRoot = computeRoot(leaf.leafHash, leaf.proof);
    const tamperedLeaf = flipBit(leaf.leafHash);
    const tamperedRoot = computeRoot(tamperedLeaf, leaf.proof);

    return Response.json({
      recordId: body.recordId,
      leafType: leaf.leafType,
      leafHash: leaf.leafHash,
      tamperedLeaf,
      proofLength: leaf.proof.length,
      anchoredRoot: anchored,
      originalRoot,
      tamperedRoot,
      originalMatches: originalRoot.toLowerCase() === anchored.toLowerCase(),
      tamperedMatches: tamperedRoot.toLowerCase() === anchored.toLowerCase(),
    });
  } catch {
    return Response.json(
      { error: { message: "That record is not part of the anchored close." } },
      { status: 404 },
    );
  }
}
