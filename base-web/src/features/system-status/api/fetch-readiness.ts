import { z } from "zod";
import { apiClient } from "@/shared/lib/api/client";
import type { components } from "@/shared/lib/api/schema";

export type HealthCheckResult = components["schemas"]["HealthCheckResult"];

export type ReadinessResult = {
  isReady: boolean;
  checks: HealthCheckResult[];
};

const failedChecksSchema = z
  .array(
    z.object({
      name: z.string(),
      status: z.enum(["up", "down"]),
      durationMs: z.number(),
      error: z.string().optional(),
    }),
  )
  .catch([]);

export async function fetchReadiness(): Promise<ReadinessResult> {
  const { data, error } = await apiClient.GET("/health/ready");
  if (data !== undefined) {
    return { isReady: true, checks: data.data.checks };
  }
  return { isReady: false, checks: failedChecksSchema.parse(error.error.details) };
}
