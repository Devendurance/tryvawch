import type { NextRequest } from "next/server";
import { API_URL, authToken } from "@/lib/api";
import { getSession } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(_request: NextRequest) {
  const session = await getSession();
  if (!session?.name) {
    return Response.json({ error: { message: "Start a demo session first." } }, { status: 401 });
  }
  if (session.mode === "wallet") {
    return Response.json(
      { error: { message: "The demo reset is only available in the demo workspace." } },
      { status: 403 },
    );
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}/demo/cycle`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${await authToken()}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });
  } catch {
    return Response.json(
      { error: { message: "The Vawch API did not answer. Try again in a moment." } },
      { status: 502 },
    );
  }

  const data = (await response.json().catch(() => null)) as {
    invoiceId?: string;
    invoiceNumber?: string;
    intentId?: string;
    amount?: string;
    error?: { message?: string };
  } | null;

  if (!response.ok || !data?.intentId) {
    return Response.json(
      { error: { message: data?.error?.message ?? "The demo cycle could not be staged." } },
      { status: response.status === 200 ? 502 : response.status },
    );
  }

  return Response.json({
    ok: true,
    invoiceId: data.invoiceId,
    invoiceNumber: data.invoiceNumber,
    amount: data.amount,
    approvalUrl: `/approvals/${data.intentId}`,
  });
}
