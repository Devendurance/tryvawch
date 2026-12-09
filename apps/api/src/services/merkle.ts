import { createHash } from "node:crypto";
import { encodePacked, keccak256, type Hex } from "viem";

export interface MerkleTree {
  root: Hex;
  layers: Hex[][];
  proofs: Hex[][];
}

export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`).join(",")}}`;
}

export function hashLeaf(value: unknown): Hex {
  return `0x${createHash("sha256").update(canonicalJson(value)).digest("hex")}`;
}

export function hashPair(a: Hex, b: Hex): Hex {
  const [left, right] = a.toLowerCase() <= b.toLowerCase() ? [a, b] : [b, a];
  return keccak256(encodePacked(["bytes32", "bytes32"], [left, right]));
}

export function buildMerkle(leaves: Hex[]): MerkleTree {
  if (leaves.length === 0) throw new Error("Cannot build a Merkle tree with no leaves.");

  const layers: Hex[][] = [leaves.slice()];
  while (layers[layers.length - 1].length > 1) {
    const current = layers[layers.length - 1];
    const next: Hex[] = [];
    for (let i = 0; i < current.length; i += 2) {
      const left = current[i];
      const right = current[i + 1] ?? current[i];
      next.push(hashPair(left, right));
    }
    layers.push(next);
  }

  const proofs: Hex[][] = leaves.map((_, index) => {
    const proof: Hex[] = [];
    let cursor = index;
    for (let level = 0; level < layers.length - 1; level++) {
      const layer = layers[level];
      const siblingIndex = cursor % 2 === 0 ? cursor + 1 : cursor - 1;
      const sibling = layer[siblingIndex] ?? layer[cursor];
      proof.push(sibling);
      cursor = Math.floor(cursor / 2);
    }
    return proof;
  });

  return { root: layers[layers.length - 1][0], layers, proofs };
}

export function verifyProof(leaf: Hex, proof: Hex[], root: Hex): boolean {
  let computed = leaf;
  for (const sibling of proof) {
    computed = hashPair(computed, sibling);
  }
  return computed.toLowerCase() === root.toLowerCase();
}
