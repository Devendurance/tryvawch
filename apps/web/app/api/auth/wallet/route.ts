import type { NextRequest } from "next/server";
import { API_URL } from "@/lib/api";
import {
  getSession,
  signSession,
  sessionCookieOptions,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
} from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ADDRESS = /^0x[a-fA-F0-9]{40}$/;

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session?.name) {
    return Response.json(
      { error: { message: "Enter your name before connecting a wallet." } },
      { status: 401 },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    address?: string;
    message?: string;
    signature?: string;
  } | null;
  if (!body?.address || !ADDRESS.test(body.address)) {
    return Response.json(
      { error: { message: "A valid wallet address is required." } },
      { status: 400 },
    );
  }
  if (!body.message || !body.signature) {
    return Response.json(
      { error: { message: "The wallet signature is missing." } },
      { status: 400 },
    );
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${API_URL}/auth/wallet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        address: body.address,
        message: body.message,
        signature: body.signature,
        name: session.name,
      }),
      cache: "no-store",
    });
  } catch {
    return Response.json(
      { error: { message: "The Vawch API did not answer. Try again in a moment." } },
      { status: 502 },
    );
  }

  const data = (await upstream.json().catch(() => null)) as {
    token?: string;
    address?: string;
    created?: boolean;
    approver?: { ok: boolean; error?: string; txHash?: string; already?: boolean };
    workspace?: { id: string; name: string };
    error?: { message?: string };
  } | null;

  if (!upstream.ok || !data?.token || !data.workspace) {
    return Response.json(
      { error: { message: data?.error?.message ?? "The wallet could not be verified." } },
      { status: upstream.status === 200 ? 502 : upstream.status },
    );
  }

  const response = Response.json({
    ok: true,
    created: data.created ?? false,
    approver: data.approver,
    workspace: data.workspace,
  });
  const token = signSession({
    role: "controller",
    exp: Date.now() + SESSION_MAX_AGE * 1000,
    name: session.name,
    tz: session.tz,
    mode: "wallet",
    walletAddress: data.address ?? body.address.toLowerCase(),
    workspaceId: data.workspace.id,
    workspaceToken: data.token,
  });
  const cookie = sessionCookieOptions();
  response.headers.append(
    "Set-Cookie",
    `${SESSION_COOKIE}=${token}; Path=${cookie.path}; Max-Age=${SESSION_MAX_AGE}; SameSite=Lax${
      cookie.secure ? "; Secure" : ""
    }; HttpOnly`,
  );
  return response;
}
