import type { ZodOpenApiPathsObject } from "zod-openapi";
import { z } from "zod";
import { errorResponseSchema, jsonContent, successResponseSchema } from "./response-schemas.ts";

export const livenessSchema = z.object({ status: z.literal("ok") }).meta({ id: "Liveness" });

export const healthCheckResultSchema = z
  .object({
    name: z.string(),
    status: z.enum(["up", "down"]),
    durationMs: z.number().int(),
    error: z.string().optional(),
  })
  .meta({ id: "HealthCheckResult" });

export const readinessSchema = z
  .object({
    status: z.enum(["ok", "error"]),
    checks: z.array(healthCheckResultSchema),
  })
  .meta({ id: "Readiness" });

export const healthOpenApiPaths: ZodOpenApiPathsObject = {
  "/health/live": {
    get: {
      operationId: "getLiveness",
      tags: ["Health"],
      summary: "Process is alive",
      responses: {
        "200": {
          description: "Alive",
          content: jsonContent(successResponseSchema(livenessSchema)),
        },
      },
    },
  },
  "/health/ready": {
    get: {
      operationId: "getReadiness",
      tags: ["Health"],
      summary: "Every enabled dependency is reachable",
      responses: {
        "200": {
          description: "Ready",
          content: jsonContent(successResponseSchema(readinessSchema)),
        },
        "503": { description: "Not ready", content: jsonContent(errorResponseSchema) },
      },
    },
  },
};
