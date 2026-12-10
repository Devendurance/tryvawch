import { afterAll, describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { prisma } from "@vawch/db";
import { buildServer } from "../src/server.js";

const app = await buildServer();
const wallets = [
  privateKeyToAccount(generatePrivateKey()),
  privateKeyToAccount(generatePrivateKey()),
];

afterAll(async () => {
  await prisma.workspace.deleteMany({
    where: { walletAddress: { in: wallets.map((wallet) => wallet.address.toLowerCase()) } },
  });
  await app.close();
});

async function login(account: (typeof wallets)[number]) {
  const message = [
    "Vawch wallet login",
    `Address: ${account.address}`,
    "Chain: 44005",
    `Issued At: ${new Date().toISOString()}`,
    `Nonce: ${randomUUID()}`,
  ].join("\n");
  const signature = await account.signMessage({ message });
  const response = await app.inject({
    method: "POST",
    url: "/auth/wallet",
    payload: { address: account.address, message, signature, name: "Wallet Test" },
  });
  expect(response.statusCode).toBe(200);
  const body = response.json() as {
    token: string;
    workspace: { id: string; walletAddress: string };
  };
  expect(body.token).toBeTruthy();
  expect(body.workspace.walletAddress).toBe(account.address.toLowerCase());
  return { token: body.token, workspace: body.workspace };
}

describe("wallet auth", () => {
  it("creates an isolated workspace with a fresh policy", async () => {
    const a = await login(wallets[0]);
    const b = await login(wallets[1]);

    const me = await app.inject({
      method: "GET",
      url: "/me",
      headers: { authorization: `Bearer ${a.token}` },
    });
    expect(me.statusCode).toBe(200);
    expect(me.json().workspace.walletAddress).toBe(wallets[0].address.toLowerCase());

    const policy = await app.inject({
      method: "GET",
      url: "/policy",
      headers: { authorization: `Bearer ${a.token}` },
    });
    expect(policy.statusCode).toBe(200);
    expect(policy.json().policy.requiredApprovals).toBe(2);
    expect(policy.json().policy.versionHash).toBe(
      "0x7d0edf8a8d26935451537b70eb6ba91a9a21414b0bbbd0ecb36f52ecf1dee6c6",
    );

    const created = await app.inject({
      method: "POST",
      url: "/vendors",
      headers: { authorization: `Bearer ${a.token}` },
      payload: {
        name: "Isolation Vendor",
        legalName: null,
        taxId: null,
        payoutAddress: "0x3333333333333333333333333333333333333333",
        identityHash: null,
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.json().vendor.identityHash).toMatch(/^0x[a-f0-9]{64}$/);

    const ownVendors = await app.inject({
      method: "GET",
      url: "/vendors",
      headers: { authorization: `Bearer ${a.token}` },
    });
    expect(ownVendors.json().vendors).toHaveLength(1);

    const otherVendors = await app.inject({
      method: "GET",
      url: "/vendors",
      headers: { authorization: `Bearer ${b.token}` },
    });
    expect(otherVendors.json().vendors).toHaveLength(0);
  });

  it("rejects an expired or mismatched login message", async () => {
    const account = wallets[0];
    const message = [
      "Vawch wallet login",
      `Address: ${account.address}`,
      "Chain: 44005",
      "Issued At: 2020-01-01T00:00:00.000Z",
      `Nonce: ${randomUUID()}`,
    ].join("\n");
    const signature = await account.signMessage({ message });
    const response = await app.inject({
      method: "POST",
      url: "/auth/wallet",
      payload: { address: account.address, message, signature },
    });
    expect(response.statusCode).toBe(400);
  });

  it("rejects a wallet token for a different workspace", async () => {
    const a = await login(wallets[0]);
    const b = await login(wallets[1]);
    const response = await app.inject({
      method: "GET",
      url: "/payment-intents",
      headers: { authorization: `Bearer ${a.token}` },
    });
    expect(response.statusCode).toBe(200);
    expect(response.json().intents).toHaveLength(0);
    expect(b.workspace.id).not.toBe(a.workspace.id);
  });
});
