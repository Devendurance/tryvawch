import { NextResponse } from "next/server";
import { api } from "@/lib/api";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session?.name) {
    const start = new URL("/start", request.url);
    start.searchParams.set("next", "/demo/approval");
    return NextResponse.redirect(start);
  }

  try {
    const { intents } = await api.intents();
    const pending = intents.find((intent) =>
      ["PENDING_APPROVAL", "APPROVED", "STAGED"].includes(intent.status),
    );
    if (pending) {
      return NextResponse.redirect(new URL(`/approvals/${pending.id}`, request.url));
    }
  } catch {
    // Fall through to the approvals list.
  }
  return NextResponse.redirect(new URL("/approvals", request.url));
}
