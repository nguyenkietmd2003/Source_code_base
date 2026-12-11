import { describe, expect, it } from "vitest";
import { FakeHealthIndicator } from "#tests/support/fake-health-indicator.ts";
import { HealthService } from "./health-service.ts";

describe("HealthService", () => {
  it("reports ok when every indicator is up", async () => {
    const service = new HealthService(
      [new FakeHealthIndicator("database"), new FakeHealthIndicator("redis")],
      100,
    );

    const report = await service.checkReadiness();

    expect(report.status).toBe("ok");
    expect(report.checks.map((check) => check.status)).toEqual(["up", "up"]);
  });

  it("reports error with the failing indicator message", async () => {
    const service = new HealthService(
      [new FakeHealthIndicator("database"), new FakeHealthIndicator("redis").failWith("refused")],
      100,
    );

    const report = await service.checkReadiness();

    expect(report.status).toBe("error");
    expect(report.checks[1]).toMatchObject({ name: "redis", status: "down", error: "refused" });
  });

  it("marks a slow indicator as down after the timeout", async () => {
    const service = new HealthService([new FakeHealthIndicator("rabbitmq").respondAfter(200)], 20);

    const report = await service.checkReadiness();

    expect(report.checks[0]?.status).toBe("down");
    expect(report.checks[0]?.error).toMatch(/timed out/);
  });

  it("is ok when there are no indicators", async () => {
    expect((await new HealthService([], 100).checkReadiness()).status).toBe("ok");
  });
});
