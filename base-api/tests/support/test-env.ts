export const VALID_TEST_ENV: Record<string, string> = {
  NODE_ENV: "test",
  DATABASE_URL: "postgresql://app:app@localhost:5432/app",
  REDIS_URL: "redis://localhost:6379",
  RABBITMQ_URL: "amqp://guest:guest@localhost:5672",
  LOG_LEVEL: "silent",
};

export function buildTestEnv(
  overrides: Record<string, string | undefined> = {},
): Record<string, string | undefined> {
  return { ...VALID_TEST_ENV, ...overrides };
}
