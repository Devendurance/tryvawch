import type { NextRequest } from "next/server";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  getSession,
  signSession,
  sessionCookieOptions,
} from "@/lib/session";
import { cleanName, cleanTimeZone } from "@/lib/identity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as {
    name?: string;
    tz?: string;
  } | null;
  const name = cleanName(body?.name);
  if (!name) {
    return Response.json({ error: { message: "Enter your name to continue." } }, { status: 400 });
  }
  const tz = cleanTimeZone(body?.tz);
  const current = await getSession();
  const wallet = current?.mode === "wallet" ? current : null;

  const response = Response.json({ ok: true, name, tz });
  const token = signSession({
    role: current?.role ?? "controller",
    exp: Date.now() + SESSION_MAX_AGE * 1000,
    name,
    tz,
    mode: wallet ? "wallet" : "demo",
    walletAddress: wallet?.walletAddress,
    workspaceId: wallet?.workspaceId,
    workspaceToken: wallet?.workspaceToken,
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
