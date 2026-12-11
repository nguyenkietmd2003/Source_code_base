import { Router } from "express";
import type { HealthService } from "#/shared/infrastructure/health/health-service.ts";
import { COMMON_ERROR_CODES } from "./error-codes.ts";
import { sendError, sendSuccess } from "./response-envelope.ts";

export function createHealthRouter(healthService: HealthService): Router {
  const router = Router();

  router.get("/live", (_req, res) => {
    sendSuccess(res, { status: "ok" });
  });

  router.get("/ready", async (_req, res) => {
    const report = await healthService.checkReadiness();
    if (report.status === "ok") {
      sendSuccess(res, report);
      return;
    }
    sendError(res, 503, {
      code: COMMON_ERROR_CODES.HEALTH_CHECK_FAILED,
      message: "One or more dependencies are unavailable",
      details: report.checks.filter((check) => check.status === "down"),
    });
  });

  return router;
}
