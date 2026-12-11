export type HealthIndicator = {
  readonly name: string;
  check(): Promise<void>;
};
