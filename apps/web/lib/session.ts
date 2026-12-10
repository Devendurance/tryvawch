import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const SECRET = process.env.SESSION_SECRET ?? "vawch-demo-session-v1";
const COOKIE = "vawch_session";

export type SessionMode = "demo" | "wallet";

export type Session = {
  role: "controller" | "approver";
  exp: number;
  name?: string;
  tz?: string;
  mode?: SessionMode;
  walletAddress?: string;
  workspaceId?: string;
  workspaceToken?: string;
};

function signature(payload: string): string {
  return createHmac("sha256", SECRET).update(payload).digest("base64url");
}

export function signSession(session: Session): string {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  return `${payload}.${signature(payload)}`;
}

function isAddress(value: unknown): boolean {
  return typeof value === "string" && /^0x[a-fA-F0-9]{40}$/.test(value);
}

export function verifySession(token: string | undefined): Session | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  const expected = signature(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Session;
    if (typeof parsed.exp !== "number" || parsed.exp < Date.now()) return null;
    if (parsed.role !== "controller" && parsed.role !== "approver") return null;
    if (parsed.name !== undefined && typeof parsed.name !== "string") return null;
    if (parsed.tz !== undefined && typeof parsed.tz !== "string") return null;
    if (parsed.mode !== undefined && parsed.mode !== "demo" && parsed.mode !== "wallet") {
      return null;
    }
    if (parsed.walletAddress !== undefined && !isAddress(parsed.walletAddress)) return null;
    if (parsed.workspaceId !== undefined && typeof parsed.workspaceId !== "string") return null;
    if (parsed.workspaceToken !== undefined && typeof parsed.workspaceToken !== "string") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  return verifySession(store.get(COOKIE)?.value);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  };
}

export const SESSION_COOKIE = COOKIE;
export const SESSION_MAX_AGE = 60 * 60 * 8;
