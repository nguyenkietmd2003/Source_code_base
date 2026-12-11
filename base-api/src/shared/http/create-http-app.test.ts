import { Router } from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { DomainError } from "#/shared/domain/domain-error.ts";
import { buildTestHttpApp } from "#tests/support/build-test-http-app.ts";
import { FakeHealthIndicator } from "#tests/support/fake-health-indicator.ts";
import { readErrorBody, readSuccessBody } from "#tests/support/response-body.ts";

function buildFailingRouter(): Router {
  const router = Router();
  router.get("/domain-error", () => {
    throw new DomainError("USER_NOT_FOUND", "not_found", "User not found", {
      details: [{ id: "1" }],
    });
  });
  router.get("/unexpected-error", () => {
    throw new Error("database password leaked in message");
  });
  router.post("/echo", (req, res) => {
    const body: unknown = req.body;
    res.json({ data: body });
  });
  return router;
}

describe("HTTP app", () => {
  it("serves liveness", async () => {
    const response = await request(buildTestHttpApp()).get("/health/live");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: { status: "ok" } });
  });

  it("returns 200 on readiness when dependencies are up", async () => {
    const app = buildTestHttpApp({ indicators: [new FakeHealthIndicator("database")] });

    const response = await request(app).get("/health/ready");

    expect(response.status).toBe(200);
    expect(readSuccessBody(response).data).toMatchObject({
      status: "ok",
      checks: [{ name: "database", status: "up" }],
    });
  });

  it("returns 503 on readiness when a dependency is down", async () => {
    const app = buildTestHttpApp({
      indicators: [new FakeHealthIndicator("database").failWith("connection refused")],
    });

    const response = await request(app).get("/health/ready");

    expect(response.status).toBe(503);
    expect(readErrorBody(response)).toMatchObject({
      code: "HEALTH_CHECK_FAILED",
      details: [{ name: "database", status: "down", error: "connection refused" }],
    });
  });

  it("returns the error envelope for unknown routes", async () => {
    const response = await request(buildTestHttpApp()).get("/api/v1/missing");

    expect(response.status).toBe(404);
    expect(readErrorBody(response)).toMatchObject({ code: "ROUTE_NOT_FOUND", details: [] });
    expect(readErrorBody(response).requestId).toBe(response.headers["x-request-id"]);
  });

  it("maps domain errors to their http status", async () => {
    const app = buildTestHttpApp({ apiRouters: [buildFailingRouter()] });

    const response = await request(app).get("/api/v1/domain-error");

    expect(response.status).toBe(404);
    expect(readErrorBody(response)).toMatchObject({
      code: "USER_NOT_FOUND",
      details: [{ id: "1" }],
    });
  });

  it("hides internal details of unexpected errors", async () => {
    const app = buildTestHttpApp({ apiRouters: [buildFailingRouter()] });

    const response = await request(app).get("/api/v1/unexpected-error");

    expect(response.status).toBe(500);
    expect(readErrorBody(response)).toMatchObject({
      code: "INTERNAL_ERROR",
      message: "Internal server error",
    });
  });

  it("rejects malformed json", async () => {
    const app = buildTestHttpApp({ apiRouters: [buildFailingRouter()] });

    const response = await request(app)
      .post("/api/v1/echo")
      .set("content-type", "application/json")
      .send("{invalid");

    expect(response.status).toBe(400);
    expect(readErrorBody(response).code).toBe("MALFORMED_REQUEST_BODY");
  });

  it("rejects bodies over the configured limit", async () => {
    const app = buildTestHttpApp({
      apiRouters: [buildFailingRouter()],
      env: { HTTP_BODY_LIMIT: "10b" },
    });

    const response = await request(app).post("/api/v1/echo").send({ value: "more than ten bytes" });

    expect(response.status).toBe(413);
    expect(readErrorBody(response).code).toBe("PAYLOAD_TOO_LARGE");
  });

  it("propagates a valid incoming request id", async () => {
    const response = await request(buildTestHttpApp())
      .get("/health/live")
      .set("x-request-id", "abc-123");

    expect(response.headers["x-request-id"]).toBe("abc-123");
  });

  it("replaces an unsafe incoming request id", async () => {
    const response = await request(buildTestHttpApp())
      .get("/health/live")
      .set("x-request-id", "<script>");

    expect(response.headers["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("sets security headers and allows only whitelisted origins", async () => {
    const app = buildTestHttpApp({ env: { HTTP_CORS_ORIGINS: "https://app.example.com" } });

    const allowed = await request(app).get("/health/live").set("origin", "https://app.example.com");
    const denied = await request(app).get("/health/live").set("origin", "https://evil.example.com");

    expect(allowed.headers["access-control-allow-origin"]).toBe("https://app.example.com");
    expect(denied.headers["access-control-allow-origin"]).toBeUndefined();
    expect(allowed.headers["x-content-type-options"]).toBe("nosniff");
    expect(allowed.headers["x-powered-by"]).toBeUndefined();
  });
});
