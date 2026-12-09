import fs from "node:fs";
import os from "node:os";
import { PrismaClient } from "@prisma/client";
import {
  createPublicClient,
  createWalletClient,
  defineChain,
  http,
  keccak256,
  parseAbi,
  toHex,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";

const RPC = "https://rpc-test.qday.info";
const chain = defineChain({
  id: 44005,
  name: "QDay Aevum Testnet",
  nativeCurrency: { name: "tQDAY", symbol: "tQDAY", decimals: 18 },
  rpcUrls: { default: { http: [RPC] } },
});

const keys = JSON.parse(
  fs.readFileSync(`${os.homedir()}/.config/vawch/keys.json`, "utf8"),
);
const deployment = JSON.parse(fs.readFileSync("docs/deployments.json", "utf8"));
if (!deployment.vault || !deployment.closeRegistry || !deployment.vendorRegistry) {
  throw new Error("Deploy the contracts first.");
}

const account = privateKeyToAccount(keys.deployer.private_key);
const wallet = createWalletClient({ account, chain, transport: http(RPC) });
const publicClient = createPublicClient({ chain, transport: http(RPC) });
const prisma = new PrismaClient();

const vaultAbi = parseAbi([
  "function setPolicy(bytes32 policyHash, uint256 perTxCap, uint256 dailyCap, uint256 autopilotCap, uint256 requiredApprovals)",
  "function setApprover(address approver, bool allowed)",
  "function setAgent(address agent, bool allowed)",
  "function setPayeeAllowed(address payee, bool allowed)",
]);
const closeAbi = parseAbi(["function setAnchorer(address anchorer, bool allowed)"]);
const vendorAbi = parseAbi([
  "function setVendor(bytes32 vendorId, address payee, bytes32 identityHash)",
]);

async function write(address, abi, functionName, args) {
  const hash = await wallet.writeContract({
    address,
    abi,
    functionName,
    args,
    account,
    chain,
    type: "legacy",
  });
  await publicClient.waitForTransactionReceipt({ hash });
  console.log(functionName, hash);
  return hash;
}

const policy = await prisma.approvalPolicy.findFirst({
  where: { active: true },
  orderBy: { createdAt: "desc" },
});
if (!policy) throw new Error("No active policy.");
const vendor = await prisma.vendor.findFirst({ where: { name: "Acme Cloud" } });
if (!vendor) throw new Error("Seed vendor Acme Cloud not found.");

const policyHash = policy.versionHash.startsWith("0x")
  ? policy.versionHash
  : `0x${policy.versionHash}`;
const vendorId = keccak256(toHex("acme"));

await write(deployment.vault, vaultAbi, "setPolicy", [
  policyHash,
  BigInt(policy.perTxCap),
  BigInt(policy.dailyCap),
  BigInt(policy.autopilotCap),
  BigInt(policy.requiredApprovals),
]);
await write(deployment.vault, vaultAbi, "setApprover", [keys.approver1.address, true]);
await write(deployment.vault, vaultAbi, "setApprover", [keys.approver2.address, true]);
await write(deployment.vault, vaultAbi, "setAgent", [keys.agent.address, true]);
await write(deployment.vault, vaultAbi, "setPayeeAllowed", [vendor.payoutAddress, true]);
await write(deployment.closeRegistry, closeAbi, "setAnchorer", [keys.relayer.address, true]);
await write(deployment.vendorRegistry, vendorAbi, "setVendor", [
  vendorId,
  vendor.payoutAddress,
  keccak256(toHex(vendor.identityHash ?? vendor.id)),
]);

deployment.policyHash = policyHash;
deployment.vendorId = vendorId;
deployment.approvers = [keys.approver1.address, keys.approver2.address];
deployment.agent = keys.agent.address;
deployment.relayer = keys.relayer.address;
deployment.status = "configured";
fs.writeFileSync("docs/deployments.json", `${JSON.stringify(deployment, null, 2)}\n`);
await prisma.$disconnect();
console.log("Configured", deployment.vault);
