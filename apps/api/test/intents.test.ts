import { describe, expect, it } from "vitest";
import { privateKeyToAccount } from "viem/accounts";
import { recoverTypedDataAddress } from "viem";
import { buildTypedData, hashIntent } from "../src/services/intents.js";

const account = privateKeyToAccount(
  "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d",
);
const vault = "0x1234567890123456789012345678901234567890" as const;
const payee = "0x1111111111111111111111111111111111111111" as const;
const nonce = `0x${"ab".repeat(32)}` as const;
const policyHash = `0x${"cd".repeat(32)}` as const;

const typedData = buildTypedData({
  chainId: 44005,
  verifyingContract: vault,
  intentHash: hashIntent({
    workspaceId: "ws_1",
    invoiceId: "inv_1",
    payee,
    amount: "1200000",
    nonce,
  }),
  invoiceHash: `0x${"ef".repeat(32)}`,
  payee,
  amount: "1200000",
  expiresAt: 1_800_000_000,
  policyHash,
  nonce,
});

describe("payment intent typed data", () => {
  it("hashes deterministically", () => {
    const a = hashIntent({ workspaceId: "ws_1", invoiceId: "inv_1", payee, amount: "1200000", nonce });
    const b = hashIntent({ workspaceId: "ws_1", invoiceId: "inv_1", payee, amount: "1200000", nonce });
    const c = hashIntent({ workspaceId: "ws_1", invoiceId: "inv_2", payee, amount: "1200000", nonce });
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });

  it("recovers the signer", async () => {
    const signature = await account.signTypedData({
      domain: typedData.domain,
      types: typedData.types,
      primaryType: typedData.primaryType,
      message: typedData.message,
    });
    const recovered = await recoverTypedDataAddress({
      domain: typedData.domain,
      types: typedData.types,
      primaryType: typedData.primaryType,
      message: typedData.message,
      signature,
    });
    expect(recovered.toLowerCase()).toBe(account.address.toLowerCase());
  });

  it("uses the Aevum chain and vault domain", () => {
    expect(typedData.domain.chainId).toBe(44005);
    expect(typedData.domain.verifyingContract).toBe(vault);
    expect(typedData.primaryType).toBe("PaymentIntent");
  });
});
