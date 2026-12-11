import { createHash, randomBytes } from "node:crypto";
import { parseAbi } from "viem";
import { prisma } from "@vawch/db";
import { env } from "../env.js";
import { aevum, publicClient, safeGasPrice, vaultOwnerAccount, walletFor } from "./chain.js";

const vaultAbi = parseAbi([
  "function setApprover(address approver, bool allowed)",
  "function approvers(address) view returns (bool)",
  "function setPayeeAllowed(address payee, bool allowed)",
  "function allowedPayees(address) view returns (bool)",
]);

// The shared testnet vault commits to one policy hash. Wallet workspaces use
// the same caps and thresholds, so their intents pass the on-chain check.
const ONCHAIN_POLICY_HASH = "0x7d0edf8a8d26935451537b70eb6ba91a9a21414b0bbbd0ecb36f52ecf1dee6c6";

export type VaultWriteResult =
  { ok: true; already: boolean; txHash?: string } | { ok: false; error: string };

export async function ensureVaultApprover(address: `0x${string}`): Promise<VaultWriteResult> {
  if (!env.VAULT_ADDRESS || !env.VAULT_OWNER_PRIVATE_KEY) {
    return { ok: false, error: "The vault owner key is not configured." };
  }
  try {
    const already = await publicClient.readContract({
      address: env.VAULT_ADDRESS as `0x${string}`,
      abi: vaultAbi,
      functionName: "approvers",
      args: [address],
    });
    if (already) return { ok: true, already: true };

    const owner = vaultOwnerAccount();
    const wallet = walletFor(owner);
    const hash = await wallet.writeContract({
      address: env.VAULT_ADDRESS as `0x${string}`,
      abi: vaultAbi,
      functionName: "setApprover",
      args: [address, true],
      account: owner,
      chain: aevum,
      type: "legacy",
      gasPrice: await safeGasPrice(),
    });
    // Do not block the login on the receipt. The transaction confirms in the
    // background while the person sets up their workspace.
    return { ok: true, already: false, txHash: hash };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Could not add the wallet to the vault.",
    };
  }
}

export async function ensureVaultPayee(payee: `0x${string}`): Promise<VaultWriteResult> {
  if (!env.VAULT_ADDRESS || !env.VAULT_OWNER_PRIVATE_KEY) {
    return { ok: false, error: "The vault owner key is not configured." };
  }
  try {
    const already = await publicClient.readContract({
      address: env.VAULT_ADDRESS as `0x${string}`,
      abi: vaultAbi,
      functionName: "allowedPayees",
      args: [payee],
    });
    if (already) return { ok: true, already: true };

    const owner = vaultOwnerAccount();
    const wallet = walletFor(owner);
    const hash = await wallet.writeContract({
      address: env.VAULT_ADDRESS as `0x${string}`,
      abi: vaultAbi,
      functionName: "setPayeeAllowed",
      args: [payee, true],
      account: owner,
      chain: aevum,
      type: "legacy",
      gasPrice: await safeGasPrice(),
    });
    return { ok: true, already: false, txHash: hash };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Could not allow the payee on the vault.",
    };
  }
}

export async function ensureWalletWorkspace(input: { address: string; name?: string | null }) {
  const address = input.address.toLowerCase();
  const existing = await prisma.workspace.findUnique({ where: { walletAddress: address } });
  if (existing) {
    if (input.name && existing.name !== input.name) {
      const updated = await prisma.workspace.update({
        where: { id: existing.id },
        data: { name: input.name },
      });
      return { workspace: updated, created: false };
    }
    return { workspace: existing, created: false };
  }

  const apiKey = randomBytes(24).toString("hex");
  const workspace = await prisma.workspace.create({
    data: {
      name: input.name?.trim() || "Wallet workspace",
      slug: `wallet-${address.slice(2)}`,
      apiKeyHash: createHash("sha256").update(apiKey).digest("hex"),
      walletAddress: address,
      autopilotEnabled: false,
      policies: {
        create: {
          name: "Wallet policy",
          perTxCap: "1000000000",
          dailyCap: "5000000000",
          monthlyBudget: "20000000000",
          autopilotCap: "100000000",
          approvalThreshold1: "500000",
          approvalThreshold2: "1000000",
          requiredApprovals: 2,
          autopilotEnabled: false,
          versionHash: ONCHAIN_POLICY_HASH,
          active: true,
        },
      },
    },
  });

  return { workspace, created: true };
}
