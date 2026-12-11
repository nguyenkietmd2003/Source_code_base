import type { HealthIndicator } from "#/shared/infrastructure/health/health-indicator.ts";

export class FakeHealthIndicator implements HealthIndicator {
  readonly name: string;
  private failure: Error | undefined;
  private delayMs = 0;

  constructor(name: string) {
    this.name = name;
  }

  failWith(message: string): this {
    this.failure = new Error(message);
    return this;
  }

  respondAfter(delayMs: number): this {
    this.delayMs = delayMs;
    return this;
  }

  async check(): Promise<void> {
    if (this.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    }
    if (this.failure !== undefined) {
      throw this.failure;
    }
  }
}
