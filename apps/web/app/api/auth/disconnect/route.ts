import {
  getSession,
  signSession,
  sessionCookieOptions,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
} from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const session = await getSession();
  if (!session) {
    return Response.json({ ok: true });
  }

  const response = Response.json({ ok: true });
  const token = signSession({
    role: "controller",
    exp: Date.now() + SESSION_MAX_AGE * 1000,
    name: session.name,
    tz: session.tz,
    mode: "demo",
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
