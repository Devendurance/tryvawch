import type { NextRequest } from "next/server";
import { privateKeyToAccount } from "viem/accounts";
import { API_KEY, API_URL, api } from "@/lib/api";
import { getSession } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: { message: "Start a demo session first." } }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    intentId?: string;
  } | null;
  if (!body?.intentId) {
    return Response.json({ error: { message: "intentId is required." } }, { status: 400 });
  }

  const rawKey = process.env.VAWCH_DEMO_APPROVER_KEY;
  if (!rawKey) {
    return Response.json(
      {
        error: {
          message:
            "Demo signing is not configured. Set VAWCH_DEMO_APPROVER_KEY to an approver key for the testnet demo.",
        },
      },
      { status: 501 },
    );
  }

  const account = privateKeyToAccount(
    (rawKey.startsWith("0x") ? rawKey : `0x${rawKey}`) as `0x${string}`,
  );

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

  type Eip712 = {
    domain: Record<string, unknown>;
    types: Record<string, Array<{ name: string; type: string }>>;
    primaryType: string;
    message: Record<string, unknown>;
  };
  const typed = intent.typedData as Eip712;
  const primary = typed.primaryType;
  const fields = typed.types[primary] ?? [];
  const message: Record<string, unknown> = { ...typed.message };
  for (const field of fields) {
    if (field.type.startsWith("uint") || field.type.startsWith("int")) {
      const value = message[field.name];
      if (typeof value === "string") message[field.name] = BigInt(value);
    }
  }

  let signature: string;
  try {
    signature = await account.signTypedData({
      domain: typed.domain,
      types: typed.types,
      primaryType: primary,
      message,
    } as unknown as Parameters<typeof account.signTypedData>[0]);
  } catch (caught) {
    return Response.json(
      {
        error: {
          message:
            caught instanceof Error ? `Signing failed: ${caught.message}` : "Signing failed.",
        },
      },
      { status: 500 },
    );
  }

  const approveResponse = await fetch(`${API_URL}/payment-intents/${intent.id}/approve`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ approver: account.address, signature }),
  });
  const approveBody = await approveResponse.json().catch(() => null);
  if (!approveResponse.ok) {
    return Response.json(
      {
        error: {
          message: approveBody?.error?.message ?? "The approval was rejected by the API.",
        },
      },
      { status: approveResponse.status },
    );
  }

  const required = intent.requiredApprovals;
  const approvals = (approveBody?.approvals ?? approveBody?.intent?.approvals ?? []) as Array<{
    decision: string;
  }>;
  const signed = approvals.filter((a) => a.decision === "APPROVED").length;
  const readyToExecute = signed >= required;

  if (!readyToExecute) {
    return Response.json({
      approval: approveBody,
      execution: null,
      message: `Signature recorded. ${Math.max(required - signed, 0)} more required.`,
    });
  }

  const executeResponse = await fetch(`${API_URL}/payment-intents/${intent.id}/execute`, {
    method: "POST",
    headers: { Authorization: `Bearer ${API_KEY}` },
  });
  const executeBody = await executeResponse.json().catch(() => null);

  return Response.json(
    {
      approval: approveBody,
      execution: executeBody,
      message: executeResponse.ok
        ? "Payment executed on Aevum."
        : "Signatures complete. Execution did not finish.",
    },
    { status: executeResponse.ok ? 200 : 502 },
  );
}
