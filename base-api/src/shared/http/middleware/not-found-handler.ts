import type { RequestHandler } from "express";
import { COMMON_ERROR_CODES } from "#/shared/http/error-codes.ts";
import { sendError } from "#/shared/http/response-envelope.ts";

export function notFoundHandler(): RequestHandler {
  return (req, res) => {
    sendError(res, 404, {
      code: COMMON_ERROR_CODES.ROUTE_NOT_FOUND,
      message: `Route ${req.method} ${req.path} not found`,
      details: [],
    });
  };
}
