import type { NextRequest } from "next/server";
import { createPublicClient, http, parseAbi } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { API_URL, api, authToken } from "@/lib/api";
import { getSession } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RPC_URL = process.env.VAWCH_RPC_URL ?? "https://rpc-test.qday.info";
const VAULT_ADDRESS = (process.env.VAWCH_VAULT_ADDRESS ??
  "0xCE3E9A05aD5344a961198e9878E2EfBaD17ec4AC") as `0x${string}`;
const TUSD8_ADDRESS = (process.env.VAWCH_TUSD8_ADDRESS ??
  "0x456569838f1d43009A91ebA4263147Afd7233483") as `0x${string}`;

const erc20 = parseAbi(["function balanceOf(address) view returns (uint256)"]);
const vaultApprovers = parseAbi(["function approvers(address) view returns (bool)"]);
const vaultPayees = parseAbi(["function allowedPayees(address) view returns (bool)"]);

type Eip712 = {
  domain: Record<string, unknown>;
  types: Record<string, Array<{ name: string; type: string }>>;
  primaryType: string;
  message: Record<string, unknown>;
};

function demoKeys(): string[] {
  return [process.env.VAWCH_DEMO_APPROVER_KEY, process.env.VAWCH_DEMO_APPROVER_KEY_2]
    .map((key) => key?.trim())
    .filter((key): key is string => Boolean(key));
}

async function signTyped(typed: Eip712, rawKey: string) {
  const account = privateKeyToAccount(
    (rawKey.startsWith("0x") ? rawKey : `0x${rawKey}`) as `0x${string}`,
  );
  const primary = typed.primaryType;
  const fields = typed.types[primary] ?? [];
  const message: Record<string, unknown> = { ...typed.message };
  for (const field of fields) {
    if (field.type.startsWith("uint") || field.type.startsWith("int")) {
      const value = message[field.name];
      if (typeof value === "string") message[field.name] = BigInt(value);
    }
  }
  const signature = await account.signTypedData({
    domain: typed.domain,
    types: typed.types,
    primaryType: primary,
    message,
  } as unknown as Parameters<typeof account.signTypedData>[0]);
  return { address: account.address, signature };
}

async function vaultBalance(): Promise<bigint> {
  const client = createPublicClient({ transport: http(RPC_URL) });
  return client.readContract({
    address: TUSD8_ADDRESS,
    abi: erc20,
    functionName: "balanceOf",
    args: [VAULT_ADDRESS],
  });
}

async function waitForApprover(address: string, timeoutMs = 120_000): Promise<boolean> {
  const client = createPublicClient({ transport: http(RPC_URL) });
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const ok = await client.readContract({
        address: VAULT_ADDRESS,
        abi: vaultApprovers,
        functionName: "approvers",
        args: [address as `0x${string}`],
      });
      if (ok) return true;
    } catch {
      // Retry until the timeout.
    }
    await new Promise((resolve) => setTimeout(resolve, 5_000));
  }
  return false;
}

async function waitForPayee(payee: string, timeoutMs = 120_000): Promise<boolean> {
  const client = createPublicClient({ transport: http(RPC_URL) });
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const ok = await client.readContract({
        address: VAULT_ADDRESS,
        abi: vaultPayees,
        functionName: "allowedPayees",
        args: [payee as `0x${string}`],
      });
      if (ok) return true;
    } catch {
      // Retry until the timeout.
    }
    await new Promise((resolve) => setTimeout(resolve, 5_000));
  }
  return false;
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: { message: "Start a demo session first." } }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    intentId?: string;
    execute?: boolean;
    walletSignature?: string;
    approver?: string;
  } | null;
  if (!body?.intentId) {
    return Response.json({ error: { message: "intentId is required." } }, { status: 400 });
  }

  const token = await authToken();
  const authHeader = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

  let intent;
  try {
    const data = await api.intentFull(body.intentId);
    intent = data.intent;
  } catch {
    return Response.json({ error: { message: "Payment intent not found." } }, { status: 404 });
  }

  if (!intent.typedData) {
    return Response.json(
      { error: { message: "This intent has no EIP-712 typed data." } },
      { status: 400 },
    );
  }

  const amount = BigInt(intent.amount);
  try {
    const balance = await vaultBalance();
    if (balance < amount) {
      const format = (value: bigint) => (Number(value) / 1_000_000).toFixed(2);
      return Response.json(
        {
          error: {
            message: `The vault holds ${format(balance)} tUSD8, but this payment needs ${format(amount)}. Fund the vault before approving.`,
          },
        },
        { status: 409 },
      );
    }
  } catch {
    // If the RPC is unavailable, let the API make the final call.
  }

  const payeeReady = await waitForPayee(intent.payee);
  if (!payeeReady) {
    return Response.json(
      {
        error: {
          message: "The vendor payee is still being allowed on the vault. Try again in a moment.",
        },
      },
      { status: 409 },
    );
  }

  const typed = intent.typedData as Eip712;
  const existing = new Set(
    (intent.approvals ?? [])
      .filter((approval) => approval.decision === "APPROVED")
      .map((approval) => approval.approverAddress.toLowerCase()),
  );
  let signed = existing.size;
  let lastApproval: unknown = null;
  const errors: string[] = [];

  async function record(approver: string, signature: string) {
    const response = await fetch(`${API_URL}/payment-intents/${intent!.id}/approve`, {
      method: "POST",
      headers: authHeader,
      body: JSON.stringify({ approver, signature }),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      errors.push(payload?.error?.message ?? "The approval was rejected by the API.");
      return false;
    }
    existing.add(approver.toLowerCase());
    signed += 1;
    lastApproval = payload;
    return true;
  }

  if (session.mode === "wallet") {
    if (!session.walletAddress) {
      return Response.json(
        { error: { message: "The wallet session is missing an address." } },
        { status: 401 },
      );
    }
    if (!body.walletSignature) {
      return Response.json(
        { error: { message: "Sign the payment with your connected wallet first." } },
        { status: 400 },
      );
    }
    if (body.approver && body.approver.toLowerCase() !== session.walletAddress.toLowerCase()) {
      return Response.json(
        { error: { message: "The signature does not match the connected wallet." } },
        { status: 401 },
      );
    }
    const ready = await waitForApprover(session.walletAddress);
    if (!ready) {
      return Response.json(
        {
          error: {
            message: "The vault approver transaction is still confirming. Try again in a moment.",
          },
        },
        { status: 409 },
      );
    }
    if (!existing.has(session.walletAddress.toLowerCase())) {
      await record(session.walletAddress, body.walletSignature);
    }
  }

  const keys = demoKeys();
  if (keys.length === 0 && session.mode !== "wallet") {
    return Response.json(
      {
        error: {
          message:
            "Demo signing is not configured. Set VAWCH_DEMO_APPROVER_KEY and VAWCH_DEMO_APPROVER_KEY_2 on the server.",
        },
      },
      { status: 501 },
    );
  }

  for (const key of keys) {
    if (signed >= intent.requiredApprovals) break;
    let signer;
    try {
      signer = await signTyped(typed, key);
    } catch (caught) {
      errors.push(caught instanceof Error ? caught.message : "Signing failed.");
      continue;
    }
    if (existing.has(signer.address.toLowerCase())) continue;
    await record(signer.address, signer.signature);
  }

  if (signed < intent.requiredApprovals) {
    return Response.json(
      {
        error: {
          message:
            errors[0] ??
            `Only ${signed} of ${intent.requiredApprovals} signatures are available. Configure both demo approver keys.`,
        },
      },
      { status: 409 },
    );
  }

  if (body.execute === false) {
    return Response.json({
      approval: lastApproval,
      execution: null,
      message: `${signed} of ${intent.requiredApprovals} signatures recorded.`,
    });
  }

  const executeResponse = await fetch(`${API_URL}/payment-intents/${intent.id}/execute`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  const executeBody = await executeResponse.json().catch(() => null);

  if (!executeResponse.ok) {
    return Response.json(
      {
        approval: lastApproval,
        execution: executeBody,
        error: {
          message:
            executeBody?.error?.message ??
            "Signatures are complete, but the payment did not execute.",
        },
      },
      { status: executeResponse.status === 409 ? 409 : 502 },
    );
  }

  return Response.json({
    approval: lastApproval,
    execution: executeBody,
    message: "Payment executed on Aevum.",
  });
}
