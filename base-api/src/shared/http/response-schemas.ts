import { z } from "zod";

export const errorResponseSchema = z
  .object({
    error: z.object({
      code: z.string().meta({ examples: ["ROUTE_NOT_FOUND"] }),
      message: z.string(),
      details: z.array(z.unknown()),
      requestId: z.string(),
    }),
  })
  .meta({ id: "ErrorResponse" });

export function successResponseSchema<T extends z.ZodType>(data: T): z.ZodObject<{ data: T }> {
  return z.object({ data });
}

export type JsonContent = { "application/json": { schema: z.ZodType } };

export function jsonContent(schema: z.ZodType): JsonContent {
  return { "application/json": { schema } };
}
