import type { HealthIndicator } from "./health-indicator.ts";

export type HealthCheckResult = {
  name: string;
  status: "up" | "down";
  durationMs: number;
  error?: string;
};

export type ReadinessReport = {
  status: "ok" | "error";
  checks: HealthCheckResult[];
};

export class HealthService {
  private readonly indicators: readonly HealthIndicator[];
  private readonly timeoutMs: number;

  constructor(indicators: readonly HealthIndicator[], timeoutMs: number) {
    this.indicators = indicators;
    this.timeoutMs = timeoutMs;
  }

  async checkReadiness(): Promise<ReadinessReport> {
    const checks = await Promise.all(this.indicators.map((indicator) => this.runCheck(indicator)));
    const status = checks.every((check) => check.status === "up") ? "ok" : "error";
    return { status, checks };
  }

  private async runCheck(indicator: HealthIndicator): Promise<HealthCheckResult> {
    const startedAt = performance.now();
    try {
      await withTimeout(indicator.check(), this.timeoutMs);
      return { name: indicator.name, status: "up", durationMs: elapsedSince(startedAt) };
    } catch (error) {
      return {
        name: indicator.name,
        status: "down",
        durationMs: elapsedSince(startedAt),
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }
}

function elapsedSince(startedAt: number): number {
  return Math.round(performance.now() - startedAt);
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Health check timed out after ${String(timeoutMs)}ms`));
    }, timeoutMs);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timer);
  }
}
