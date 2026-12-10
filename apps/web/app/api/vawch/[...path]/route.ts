import type { NextRequest } from "next/server";
import { API_URL, authToken } from "@/lib/api";
import { getSession } from "@/lib/session";

type Context = { params: Promise<{ path: string[] }> };

async function proxy(request: NextRequest, context: Context) {
  const session = await getSession();
  if (!session) {
    return Response.json(
      {
        error: {
          code: "UNAUTHORIZED",
          message: "Start a demo session to use the API.",
          details: null,
          requestId: "web",
        },
      },
      { status: 401 },
    );
  }

  const { path } = await context.params;
  const target = `${API_URL}/${path.join("/")}${request.nextUrl.search}`;
  const headers = new Headers();
  headers.set("Authorization", `Bearer ${await authToken()}`);

  const accept = request.headers.get("accept");
  if (accept) headers.set("Accept", accept);
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  let body: BodyInit | undefined;
  if (hasBody) {
    body = contentType?.includes("application/json")
      ? await request.text()
      : await request.arrayBuffer();
  }

  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });
  } catch {
    return Response.json(
      {
        error: {
          code: "UPSTREAM_UNAVAILABLE",
          message: "The Vawch API did not answer. Try again in a moment.",
          details: null,
          requestId: "web",
        },
      },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers();
  const upstreamType = upstream.headers.get("content-type");
  if (upstreamType) responseHeaders.set("Content-Type", upstreamType);

  if (upstreamType?.includes("text/event-stream")) {
    responseHeaders.set("Cache-Control", "no-cache, no-transform");
    responseHeaders.set("Connection", "keep-alive");
    responseHeaders.set("X-Accel-Buffering", "no");
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
export const dynamic = "force-dynamic";
