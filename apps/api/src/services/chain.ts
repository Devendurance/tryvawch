import {
  createPublicClient,
  createWalletClient,
  defineChain,
  http,
  type Account,
  type Chain,
  type PublicClient,
  type WalletClient,
} from "viem";
import { privateKeyToAccount, type PrivateKeyAccount } from "viem/accounts";
import { env } from "../env.js";

export const aevum: Chain = defineChain({
  id: env.CHAIN_ID,
  name: "QDay Aevum Testnet",
  nativeCurrency: { name: "tQDAY", symbol: "tQDAY", decimals: 18 },
  rpcUrls: {
    default: { http: [env.RPC_URL] },
  },
  blockExplorers: {
    default: { name: "Aevum Explorer", url: "https://explorer-test.qday.info" },
  },
});

export const publicClient: PublicClient = createPublicClient({
  chain: aevum,
  transport: http(env.RPC_URL),
});

export function relayerAccount(): PrivateKeyAccount {
  if (!env.RELAYER_PRIVATE_KEY) {
    throw new Error("RELAYER_PRIVATE_KEY is not configured.");
  }
  return privateKeyToAccount(env.RELAYER_PRIVATE_KEY as `0x${string}`);
}

export function agentAccount(): PrivateKeyAccount {
  if (!env.AGENT_PRIVATE_KEY) {
    throw new Error("AGENT_PRIVATE_KEY is not configured.");
  }
  return privateKeyToAccount(env.AGENT_PRIVATE_KEY as `0x${string}`);
}

export function vaultOwnerAccount(): PrivateKeyAccount {
  if (!env.VAULT_OWNER_PRIVATE_KEY) {
    throw new Error("VAULT_OWNER_PRIVATE_KEY is not configured.");
  }
  return privateKeyToAccount(env.VAULT_OWNER_PRIVATE_KEY as `0x${string}`);
}

export function walletFor(account: Account): WalletClient {
  return createWalletClient({
    account,
    chain: aevum,
    transport: http(env.RPC_URL),
  });
}
