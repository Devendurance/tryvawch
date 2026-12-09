import { afterAll, describe, expect, it } from "vitest";
import { buildServer } from "../src/server.js";

const app = await buildServer();

afterAll(async () => {
  await app.close();
});

describe("health", () => {
  it("returns ok", async () => {
    const response = await app.inject({ method: "GET", url: "/health" });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ ok: true, service: "vawch-api", chainId: 44005 });
  });

  it("rejects /me without an API key", async () => {
    const response = await app.inject({ method: "GET", url: "/me" });
    expect(response.statusCode).toBe(401);
    expect(response.json().error.code).toBe("UNAUTHORIZED");
  });
});
