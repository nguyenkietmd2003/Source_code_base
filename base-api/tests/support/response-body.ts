import type { Response } from "supertest";
import { z } from "zod";

const errorBodySchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.array(z.unknown()),
    requestId: z.string(),
  }),
});

const successBodySchema = z.object({
  data: z.unknown(),
  meta: z.record(z.string(), z.unknown()).optional(),
});

export type ErrorResponseBody = z.infer<typeof errorBodySchema>;
export type SuccessResponseBody = z.infer<typeof successBodySchema>;

export function readErrorBody(response: Response): ErrorResponseBody["error"] {
  return errorBodySchema.parse(response.body).error;
}

export function readSuccessBody(response: Response): SuccessResponseBody {
  return successBodySchema.parse(response.body);
}
