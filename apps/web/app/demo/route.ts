import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  getSession,
  signSession,
  sessionCookieOptions,
} from "@/lib/session";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const requested = url.searchParams.get("next");
  const next =
    requested && requested.startsWith("/") && !requested.startsWith("//") ? requested : "/desk";

  const session = await getSession();
  if (!session?.name) {
    const start = new URL("/start", url);
    start.searchParams.set("next", next);
    return NextResponse.redirect(start);
  }

  const host = request.headers.get("host") ?? url.host;
  const protocol = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  const response = NextResponse.redirect(`${protocol}://${host}${next}`);
  response.cookies.set(
    SESSION_COOKIE,
    signSession({
      role: "controller",
      exp: Date.now() + SESSION_MAX_AGE * 1000,
      name: session.name,
      tz: session.tz,
      mode: "demo",
    }),
    sessionCookieOptions(),
  );
  return response;
}
