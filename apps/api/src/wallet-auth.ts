import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "./env.js";

export type WalletToken = {
  workspaceId: string;
  address: string;
  exp: number;
};

const TOKEN_TTL = 8 * 60 * 60 * 1000;

function signature(payload: string): string {
  return createHmac("sha256", env.AUTH_SECRET).update(payload).digest("base64url");
}

export function signWalletToken(input: { workspaceId: string; address: string }): string {
  const payload = Buffer.from(
    JSON.stringify({
      workspaceId: input.workspaceId,
      address: input.address.toLowerCase(),
      exp: Date.now() + TOKEN_TTL,
    } satisfies WalletToken),
  ).toString("base64url");
  return `${payload}.${signature(payload)}`;
}

export function verifyWalletToken(token: string): WalletToken | null {
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = signature(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as WalletToken;
    if (typeof parsed.exp !== "number" || parsed.exp < Date.now()) return null;
    if (typeof parsed.workspaceId !== "string" || parsed.workspaceId.length === 0) return null;
    if (typeof parsed.address !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(parsed.address)) {
      return null;
    }
    return { ...parsed, address: parsed.address.toLowerCase() };
  } catch {
    return null;
  }
}
