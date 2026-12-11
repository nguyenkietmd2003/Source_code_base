import type { ErrorRequestHandler } from "express";
import type { Logger } from "#/shared/application/logger.ts";
import { DomainError } from "#/shared/domain/domain-error.ts";
import { toHttpStatus } from "#/shared/http/domain-error-status.ts";
import { COMMON_ERROR_CODES } from "#/shared/http/error-codes.ts";
import { sendError } from "#/shared/http/response-envelope.ts";

type BodyParserError = Error & { type: string; status: number };

function isBodyParserError(error: unknown): error is BodyParserError {
  return error instanceof Error && "type" in error && "status" in error;
}

export function errorHandler(logger: Logger): ErrorRequestHandler {
  return (error: unknown, _req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }
    if (error instanceof DomainError) {
      sendError(res, toHttpStatus(error.kind), {
        code: error.code,
        message: error.message,
        details: error.details,
      });
      return;
    }
    if (isBodyParserError(error) && error.type === "entity.parse.failed") {
      sendError(res, 400, {
        code: COMMON_ERROR_CODES.MALFORMED_REQUEST_BODY,
        message: "Request body is not valid JSON",
        details: [],
      });
      return;
    }
    if (isBodyParserError(error) && error.type === "entity.too.large") {
      sendError(res, 413, {
        code: COMMON_ERROR_CODES.PAYLOAD_TOO_LARGE,
        message: "Request body is too large",
        details: [],
      });
      return;
    }
    logger.error({ err: error }, "Unhandled error");
    sendError(res, 500, {
      code: COMMON_ERROR_CODES.INTERNAL_ERROR,
      message: "Internal server error",
      details: [],
    });
  };
}
