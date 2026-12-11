import type { Response } from "express";

export type ResponseMeta = Record<string, unknown>;

export type SuccessBody = {
  data: unknown;
  meta?: ResponseMeta;
};

export type ErrorBody = {
  error: {
    code: string;
    message: string;
    details: readonly unknown[];
    requestId: string;
  };
};

export type SendSuccessOptions = {
  status?: number;
  meta?: ResponseMeta;
};

export function sendSuccess(res: Response, data: unknown, options: SendSuccessOptions = {}): void {
  const body: SuccessBody = options.meta === undefined ? { data } : { data, meta: options.meta };
  res.status(options.status ?? 200).json(body);
}

export function sendError(
  res: Response,
  status: number,
  error: Omit<ErrorBody["error"], "requestId">,
): void {
  const body: ErrorBody = { error: { ...error, requestId: readRequestId(res) } };
  res.status(status).json(body);
}

function readRequestId(res: Response): string {
  const requestId: unknown = res.locals.requestId;
  return typeof requestId === "string" ? requestId : "unknown";
}
