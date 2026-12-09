import { describe, expect, it } from "vitest";
import { buildMerkle, hashLeaf, verifyProof } from "../src/services/merkle.js";

describe("Merkle close tree", () => {
  it("builds a tree and verifies every leaf", () => {
    const leaves = [hashLeaf({ id: 1 }), hashLeaf({ id: 2 }), hashLeaf({ id: 3 })];
    const tree = buildMerkle(leaves);
    leaves.forEach((leaf, index) => {
      expect(verifyProof(leaf, tree.proofs[index], tree.root)).toBe(true);
    });
  });

  it("rejects a tampered leaf", () => {
    const leaves = [hashLeaf({ id: 1 }), hashLeaf({ id: 2 }), hashLeaf({ id: 3 })];
    const tree = buildMerkle(leaves);
    expect(verifyProof(hashLeaf({ id: 99 }), tree.proofs[1], tree.root)).toBe(false);
  });

  it("is order independent for pairs", () => {
    const a = hashLeaf({ id: "a" });
    const b = hashLeaf({ id: "b" });
    const tree1 = buildMerkle([a, b]);
    const tree2 = buildMerkle([b, a]);
    expect(tree1.root).toBe(tree2.root);
  });
});
