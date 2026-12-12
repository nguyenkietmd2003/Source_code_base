import { http, HttpResponse } from "msw";

const API_URL = "http://api.test";

export const readinessHandlers = {
  ready: () =>
    http.get(`${API_URL}/health/ready`, () =>
      HttpResponse.json({
        data: {
          status: "ok",
          checks: [
            { name: "database", status: "up", durationMs: 12 },
            { name: "redis", status: "up", durationMs: 3 },
          ],
        },
      }),
    ),
  notReady: () =>
    http.get(`${API_URL}/health/ready`, () =>
      HttpResponse.json(
        {
          error: {
            code: "HEALTH_CHECK_FAILED",
            message: "One or more dependencies are unavailable",
            details: [{ name: "redis", status: "down", durationMs: 2000, error: "timeout" }],
            requestId: "req-1",
          },
        },
        { status: 503 },
      ),
    ),
  unreachable: () => http.get(`${API_URL}/health/ready`, () => HttpResponse.error()),
};
